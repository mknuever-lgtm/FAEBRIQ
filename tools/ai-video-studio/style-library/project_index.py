"""Read-only navigation over explicit project checkpoints; production notes stay authoritative."""
from pathlib import Path
from datetime import datetime, timezone
import copy
import hashlib
import json
import re
import sys
import threading
from library import BASE, STUDIO

REGISTRY = BASE / 'projects.json'
STATE_LOCK = threading.RLock()
TOKEN = re.compile(r'^[a-z0-9][a-z0-9-]*$')
START_REQUEST = re.compile(r'[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}')
MIME = {
    '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
    '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
    '.srt': 'text/plain; charset=utf-8', '.json': 'text/plain; charset=utf-8',
    '.csv': 'text/plain; charset=utf-8', '.zip': 'application/zip',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}
IMAGES = {'.jpg', '.jpeg', '.png', '.webp'}
VIDEOS = {'.mp4', '.mov'}


def registry():
    # An empty installation has no projects until its assistant registers one.
    if not REGISTRY.exists():
        return {'schema_version': 1, 'projects': []}
    data = json.loads(REGISTRY.read_text(encoding='utf-8'))
    if not isinstance(data, dict) or not isinstance(data.get('projects'), list):
        raise ValueError('Invalid project navigation index')
    return data


def resolve(project, relative):
    """Require an existing, supported file inside this exact project, even through symlinks."""
    if not TOKEN.fullmatch(project['id']) or not isinstance(relative, str):
        raise ValueError('Invalid project or path')
    root = (STUDIO / 'projects' / project['id']).resolve()
    projects_root = (STUDIO / 'projects').resolve()
    if projects_root.parent != STUDIO.resolve() or root.parent != projects_root:
        raise ValueError('Project root leaves projects folder')
    raw = Path(relative)
    if raw.is_absolute() or '..' in raw.parts or any(p.startswith('.') for p in raw.parts):
        raise ValueError('Use project-relative paths')
    target = (root / raw).resolve()
    if not target.is_relative_to(root) or target.suffix.lower() not in MIME or not target.is_file():
        raise ValueError('Missing or unsupported project file')
    return target


def files(project):
    """The sole allowlist for /project-files/: no arbitrary path or directory route."""
    paths = [n['path'] for n in project.get('source_notes', [])]
    if project.get('cover_path'):
        paths.append(project['cover_path'])
    for artifact in project.get('artifacts', []):
        if artifact.get('path'):
            paths.append(artifact['path'])
        for frame in artifact.get('frames', []):
            paths.append(frame['path'])
        for download in artifact.get('downloads', []):
            paths.append(download['path'])
    # Appended last so existing numeric /project-files/ slots keep their meaning.
    if isinstance(project.get('reference_poster_source'), str):
        paths.append(project['reference_poster_source'])
    return list(dict.fromkeys(paths))


def get_file(project_id, slot):
    if not TOKEN.fullmatch(project_id) or not re.fullmatch(r'0|[1-9][0-9]*', slot):
        raise ValueError('Unknown project file')
    project = next(p for p in registry()['projects'] if p['id'] == project_id)
    target = resolve(project, files(project)[int(slot)])
    return target, MIME[target.suffix.lower()]


def get_asset(project_id, file_id):
    """Stable allowlisted file IDs survive inserting another version into the index."""
    if not TOKEN.fullmatch(project_id) or not re.fullmatch(r'[a-f0-9]{64}', file_id):
        raise ValueError('Unknown project asset')
    project = next(p for p in registry()['projects'] if p['id'] == project_id)
    relative = next(name for name in files(project) if hashlib.sha256(name.encode()).hexdigest() == file_id)
    target = resolve(project, relative)
    return target, MIME[target.suffix.lower()]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def primary_files(artifact):
    return list(dict.fromkeys(([artifact['path']] if artifact.get('path') else []) +
                             [f['path'] for f in artifact.get('frames', [])] +
                             [d['path'] for d in artifact.get('downloads', [])]))


def revision(project):
    """Optimistic guard over navigation, current decisions and exact checkpoint file stats."""
    parts = [json.dumps(project, sort_keys=True)]
    plan_path = STUDIO / 'projects' / project['id'] / 'technique-plan.json'
    if plan_path.exists():
        try: parts.append('technique-plan:' + digest(resolve(project, 'technique-plan.json')))
        except (OSError, ValueError): parts.append('unavailable-technique-plan')
    for note in project.get('source_notes', []):
        try:
            parts.append(digest(resolve(project, note['path'])))
        except (OSError, ValueError):
            parts.append('missing:' + note['path'])
    artifact = next(a for a in project['artifacts'] if a['id'] == project['primary_artifact'])
    for path in primary_files(artifact):
        try:
            info = resolve(project, path).stat()
            parts.append(f'{path}:{info.st_size}:{info.st_mtime_ns}')
        except (OSError, ValueError):
            parts.append('missing:' + path)
    return hashlib.sha256('\n'.join(parts).encode()).hexdigest()


_CATALOG_COUNTS = (None, {})
_LIBRARY_POSTERS = (None, {})


def dist_image(relative):
    """A saved studio image such as a library poster: an existing jpg/png/webp inside dist."""
    if not isinstance(relative, str) or not relative:
        return ''
    raw = Path(relative)
    if raw.is_absolute() or '..' in raw.parts or raw.suffix.lower() not in IMAGES:
        return ''
    dist = (REGISTRY.parent / 'dist').resolve()
    target = (dist / raw).resolve()
    return relative if target.is_relative_to(dist) and target.is_file() else ''


def library_poster(reference_id):
    """The poster of the Reference Library entry this project explicitly links to."""
    global _LIBRARY_POSTERS
    if not isinstance(reference_id, str) or not TOKEN.fullmatch(reference_id):
        return ''
    path = REGISTRY.with_name('catalog.json')
    try:
        info = path.stat()
    except OSError:
        return ''
    stamp = (str(path), info.st_mtime_ns, info.st_size)
    if _LIBRARY_POSTERS[0] != stamp:
        posters = {}
        try:
            for entry in json.loads(path.read_text(encoding='utf-8')).get('entries', []):
                if isinstance(entry, dict) and isinstance(entry.get('id'), str) and isinstance(entry.get('poster'), str):
                    posters[entry['id']] = entry['poster']
        except (OSError, ValueError, AttributeError, TypeError):
            posters = {}
        _LIBRARY_POSTERS = (stamp, posters)
    return dist_image(_LIBRARY_POSTERS[1].get(reference_id))


def choose_cover(project, expose):
    """The project card's picture, so a project never needs a hand-picked cover to show one.

    Order: the chosen cover_path or legacy dist cover, the linked library poster, a prepared
    reference_poster_source, then the first image or video of the newest registered work
    (primary artifact first). A video is returned as cover_video; the browser shows a frame
    from it, so nothing is generated or written. No picture leaves the placeholder."""
    def project_url(path, kinds):
        if not isinstance(path, str) or Path(path).suffix.lower() not in kinds:
            return ''
        record = {'path': path}
        expose(record)
        return record.get('url', '')

    url = project_url(project.get('cover_path'), IMAGES) or dist_image(project.get('cover'))
    if url:
        return {'cover': url, 'cover_source': 'chosen'}
    url = library_poster(project.get('reference_id'))
    if url:
        return {'cover': url, 'cover_source': 'library'}
    url = project_url(project.get('reference_poster_source'), IMAGES)
    if url:
        return {'cover': url, 'cover_source': 'poster'}
    artifacts = project.get('artifacts', [])
    ordered = [a for a in artifacts if a.get('id') == project.get('primary_artifact')]
    ordered += [a for a in artifacts if a.get('id') != project.get('primary_artifact')]
    for artifact in ordered:
        paths = ([artifact['path']] if artifact.get('path') else []) + [f.get('path') for f in artifact.get('frames', [])]
        for path in paths:
            url = project_url(path, IMAGES)
            if url:
                return {'cover': url, 'cover_source': 'artifact'}
            url = project_url(path, VIDEOS)
            if url:
                return {'cover_video': url, 'cover_source': 'video'}
    return {}


def when(value):
    """A timezone-aware datetime from a saved ISO date, or None."""
    if not isinstance(value, str) or not value:
        return None
    try:
        parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)


def project_dates(project, mtimes=None):
    """Dates for sorting Projects. Read-only: nothing is written back to the registry.

    created_at is the date register.py saved for the project. Older projects have none, so the
    project folder's creation time stands in where the file system records one (created_source
    says which). updated_at is the newest registered file or saved review decision. mtimes holds
    modification times the caller already read for registered paths, so files are not looked up twice."""
    created, source = when(project.get('created_at')), 'registered'
    if created is None:
        source = None
        try:
            born = (STUDIO / 'projects' / project['id']).stat().st_birthtime
            created, source = datetime.fromtimestamp(born, timezone.utc), 'folder'
        except (AttributeError, OSError, ValueError, OverflowError):
            pass
    latest, known = None, mtimes or {}
    for relative in files(project):
        try:
            stamp = known[relative] if relative in known else resolve(project, relative).stat().st_mtime
            changed = datetime.fromtimestamp(stamp, timezone.utc)
        except (OSError, ValueError, OverflowError):
            continue
        latest = changed if latest is None or changed > latest else latest
    decided = when((project.get('review_decision') or {}).get('at'))
    if decided and (latest is None or decided > latest):
        latest = decided
    # A copied folder can be newer than the files in it; a project is never updated before it began.
    if created and (latest is None or created > latest):
        latest = created
    return {'created_at': created.isoformat() if created else None, 'created_source': source,
            'updated_at': latest.isoformat() if latest else None}


def cataloged_examples(source_path):
    """Technique examples in the library whose source is this exact project file."""
    global _CATALOG_COUNTS
    path = REGISTRY.with_name('catalog.json')
    try:
        stamp = path.stat().st_mtime_ns
    except OSError:
        return 0
    if _CATALOG_COUNTS[0] != stamp:
        counts = {}
        try:
            for family in json.loads(path.read_text(encoding='utf-8')).get('techniques', []):
                for example in family.get('examples', []):
                    counts[example.get('source_path')] = counts.get(example.get('source_path'), 0) + 1
        except (OSError, ValueError, AttributeError, TypeError):
            counts = {}
        _CATALOG_COUNTS = (stamp, counts)
    return _CATALOG_COUNTS[1].get(source_path, 0)


def review_options(project):
    artifact = next(a for a in project['artifacts'] if a['id'] == project['primary_artifact'])
    kind = artifact.get('approval_kind') or ('spoken_cut' if artifact.get('role') == 'assembly' else
            'storyboard' if artifact['type'] == 'board' and project.get('format') != 'presentation' else 'final')
    previous = project.get('review_decision', {})
    approved = (previous.get('action') == 'approve' and previous.get('artifact_id') == artifact['id'] and
                previous.get('version') == artifact.get('version'))
    action = 'reopen' if project.get('state') == 'final' or approved else 'approve'
    label = 'Reopen for changes' if action == 'reopen' else {
        'spoken_cut': 'Approve spoken cut', 'storyboard': 'Approve storyboard',
        'final': 'Approve section & mark final' if project.get('format') == 'presentation' else 'Approve & mark final',
    }.get(kind, 'Approve checkpoint')
    technique_state = None
    if kind == 'final' and artifact['type'] == 'video':
        from technique_upkeep import prepared
        try:
            plan = prepared(project, artifact)
            technique_state = {'prepared': plan is not None, 'count': len(plan['examples']) if plan else 0}
        except (OSError, ValueError, KeyError):
            technique_state = {'prepared': False, 'count': 0}
        technique_state['cataloged'] = cataloged_examples(f"projects/{project['id']}/{artifact.get('path', '')}")
    return {'action': action, 'kind': kind, 'label': label, 'artifact_id': artifact['id'], 'techniques': technique_state,
            'version': artifact.get('version', ''), 'checkpoint': artifact.get('label', 'Review'),
            'revision': revision(project), 'decided_at': previous.get('at'),
            'enabled': not project.get('stale') and artifact.get('available', True) and
                       artifact['type'] in ['video', 'board', 'carousel'] and artifact.get('role') != 'history' and
                       kind in ['spoken_cut', 'storyboard', 'final']}


def public_index():
    with STATE_LOCK:
        return _public_index()


def _public_index():
    data = copy.deepcopy(registry())
    for project in data['projects']:
        registered, mtimes = files(project), {}
        def expose(record):
            try:
                target = resolve(project, record['path'])
                record['url'] = f"/project-assets/{project['id']}/{hashlib.sha256(record['path'].encode()).hexdigest()}"
                record['available'] = True
            except (OSError, ValueError):
                record['available'] = False
                record.pop('url', None)
                return
            try:
                mtimes[record['path']] = target.stat().st_mtime
            except OSError:
                pass  # The date falls back to a fresh lookup; availability is unaffected.
        project['stale'] = False
        for note in project.get('source_notes', []):
            expose(note)
            try:
                if digest(resolve(project, note['path'])) != note.get('sha256'):
                    project['stale'] = True
            except (OSError, ValueError):
                project['stale'] = True
        cover = choose_cover(project, expose)
        project.pop('cover', None)
        project.update(cover)
        for artifact in project.get('artifacts', []):
            if artifact.get('path'):
                expose(artifact)
            for frame in artifact.get('frames', []):
                expose(frame)
            for download in artifact.get('downloads', []):
                expose(download)
            if artifact.get('frames'):
                artifact['available'] = all(f['available'] for f in artifact['frames'])
        # Dates reuse the file lookups above instead of resolving every registered file again.
        project.update(project_dates(project, mtimes))
        # Compute the revision from the raw entry, never from response-only URLs/availability.
        raw = next(p for p in registry()['projects'] if p['id'] == project['id'])
        project['review'] = review_options(raw)
        project['review']['enabled'] = project['review']['enabled'] and not project['stale']
        primary = next(a for a in project['artifacts'] if a['id'] == project['primary_artifact'])
        project['review']['enabled'] = project['review']['enabled'] and primary.get('available', False)
        if any(not d['available'] for d in primary.get('downloads', [])):
            project['review']['enabled'] = False
    return data


def starter_request(project):
    if 'starter_request_id' not in project:
        return None
    value = project['starter_request_id']
    if project.get('format') != 'video' or not isinstance(value, str) or not START_REQUEST.fullmatch(value):
        raise ValueError('Use the copied script starter request ID for a video project')
    return value


def validate():
    projects = registry()['projects']
    ids = [p['id'] for p in projects]
    if len(ids) != len(set(ids)):
        raise ValueError('Duplicate project ID')
    requests = [value for project in projects if (value := starter_request(project))]
    if len(requests) != len(set(requests)):
        raise ValueError('Duplicate script starter request ID')
    for project in projects:
        artifact_ids = [a['id'] for a in project['artifacts']]
        if len(artifact_ids) != len(set(artifact_ids)):
            raise ValueError('Duplicate artifact ID')
        if project['primary_artifact'] not in artifact_ids:
            raise ValueError('Unknown primary artifact')
        for relative in files(project):
            resolve(project, relative)
        for note in project['source_notes']:
            if note['sha256'] != digest(resolve(project, note['path'])):
                raise ValueError(f"Stale navigation: {project['id']} / {note['path']}")
    return {'projects': len(projects), 'artifacts': sum(len(p['artifacts']) for p in projects),
            'files': sum(len(files(p)) for p in projects)}


if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] != 'validate':
        raise SystemExit('Usage: python style-library/project_index.py validate')
    print(json.dumps(validate()))

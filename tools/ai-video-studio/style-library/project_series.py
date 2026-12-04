"""Owner series of projects: a name, an ordered set of project IDs and notes the editing chat keeps.

A project belongs to at most one active series. Series never edit projects.json, project folders,
approvals or the library; they only group projects so the Studio can filter them and the chat can
reuse a recurring look. The private file is style-library/series.json and starts absent.
"""
import argparse
import copy
from datetime import datetime, timezone
import hashlib
import json
import re
import sys
import uuid
from pathlib import Path
import project_index as index
import review_actions as storage

SERIES_ID = re.compile(r'^series-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')
NOTES_LIMIT = 20000
ACTIONS = {'create': {'name', 'projects', 'move'}, 'rename': {'id', 'name'}, 'add': {'id', 'projects', 'move'},
           'remove': {'id', 'projects'}, 'undo_remove': {'id', 'index'}, 'delete': {'id'}, 'restore': {'id'}}


def target():
    storage.check_storage()
    path = storage.BASE / 'series.json'
    if path.is_symlink() or path.resolve() != path.absolute():
        raise storage.ReviewError('The series file needs a safe local path.', 503)
    return path


def active(data):
    return [s for s in data['series'] if not s.get('deleted_at')]


def read():
    path = target()
    if not path.exists():
        return path, {'schema_version': 1, 'series': [], 'requests': {}}, None
    if path.stat().st_size > 8_000_000:
        raise storage.ReviewError('Series need attention. Existing records are preserved.', 503)
    raw = path.read_bytes()
    data = json.loads(raw)
    if (not isinstance(data, dict) or data.get('schema_version') != 1 or not isinstance(data.get('series'), list) or
            not isinstance(data.get('requests', {}), dict) or
            any(not isinstance(s, dict) or not isinstance(s.get('projects'), list) for s in data['series'])):
        raise storage.ReviewError('The series file could not be read. Existing records are preserved.', 503)
    ids = [s.get('id') for s in data['series']]
    if len(ids) != len(set(ids)):
        raise storage.ReviewError('Series IDs need attention.', 503)
    members = [p for s in active(data) for p in s['projects']]
    if len(members) != len(set(members)):
        raise storage.ReviewError('A project is listed in more than one series. Existing records are preserved.', 503)
    return path, data, hashlib.sha256(raw).hexdigest()


def current():
    with index.STATE_LOCK:
        _, data, revision = read()
        return {'schema_version': 1, 'series': data['series'], 'revision': revision}


def name(value):
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > 80 or any(ord(c) < 32 for c in value):
        raise storage.ReviewError('Give the series a name of up to 80 characters.', 400)
    return value.strip()


def project_ids(value, known=None, minimum=1):
    if not isinstance(value, list) or not minimum <= len(value) <= 500:
        raise storage.ReviewError('Choose up to 500 projects.', 400)
    if any(not isinstance(p, str) or not index.TOKEN.fullmatch(p) for p in value):
        raise storage.ReviewError('Choose saved projects.', 400)
    if known is not None and any(p not in known for p in value):
        raise storage.ReviewError('A chosen project is not registered in this studio. Refresh and try again.', 404)
    return list(dict.fromkeys(value))


def snapshot(record):
    return {k: copy.deepcopy(v) for k, v in record.items() if k != 'history'}


def save(body):
    action = body.get('action') if isinstance(body, dict) else None
    extra = ACTIONS.get(action)
    if extra is None or set(body) != {'action', 'revision', 'request_id'} | extra:
        raise storage.ReviewError('Use a valid series action.', 400)
    try:
        if not isinstance(body['request_id'], str) or str(uuid.UUID(body['request_id'])) != body['request_id']:
            raise ValueError()
    except (ValueError, TypeError, AttributeError):
        raise storage.ReviewError('Use a fresh series request.', 400)
    if 'move' in body and type(body['move']) is not bool:
        raise storage.ReviewError('Use a valid series action.', 400)
    with index.STATE_LOCK:
        path, data, revision = read()
        requests = data.setdefault('requests', {})
        previous = requests.get(body['request_id'])
        if previous:
            if previous['body'] != body:
                raise storage.ReviewError('That request ID has already been used.')
            return {**current(), 'series_id': previous['series_id'], 'duplicate': True, 'moved': previous.get('moved', [])}
        if body['revision'] != revision:
            raise storage.ReviewError('Series changed in another window. Refresh and try again.')
        registry_raw = index.REGISTRY.read_bytes() if index.REGISTRY.exists() else None
        known = {p['id'] for p in (json.loads(registry_raw) if registry_raw else {'projects': []})['projects']}
        stamp = datetime.now(timezone.utc).isoformat()
        record = next((s for s in data['series'] if s.get('id') == body.get('id')), None)
        if action != 'create' and record is None:
            raise storage.ReviewError('This series is unavailable.', 404)
        if record and record.get('deleted_at') and action != 'restore':
            raise storage.ReviewError('Restore this series before changing it.')
        if action in {'create', 'rename'}:
            title = name(body['name'])
            if any(s.get('id') != body.get('id') and not s.get('deleted_at') and s['name'].casefold() == title.casefold() for s in data['series']):
                raise storage.ReviewError('A series already has that name. Choose it or use another name.', 400)
        chosen = []
        if action in {'create', 'add'}:
            chosen = project_ids(body['projects'], known, 0 if action == 'create' else 1)
        if action == 'remove':
            # Removal can recover a project that is no longer registered.
            chosen = project_ids(body['projects'])
        moved = []
        if action in {'create', 'add'}:
            elsewhere = {p: s for s in active(data) if s is not record for p in s['projects'] if p in chosen}
            if elsewhere and not body['move']:
                first = next(iter(elsewhere.values()))
                raise storage.ReviewError(f"That project is already in “{first['name']}”. A project belongs to one series; choose to move it.", 409)
            for project, other in elsewhere.items():
                other.setdefault('history', []).append({'at': stamp, 'action': 'move_out', 'before': snapshot(other)})
                other['projects'] = [p for p in other['projects'] if p != project]
                other['updated_at'] = stamp
                moved.append({'project_id': project, 'from': other['id']})
        undone = None
        if action == 'undo_remove':
            history = record.get('history', [])
            if type(body['index']) is not int or not history or body['index'] != len(history) - 1 or history[-1]['action'] != 'remove':
                raise storage.ReviewError('This series changed after that removal. Review its current projects.')
            undone = copy.deepcopy(history[-1]['before']['projects'])
            claimed = {p for s in active(data) if s is not record for p in s['projects']}
            if any(p in claimed for p in undone):
                raise storage.ReviewError('A removed project is now in another series. Add it back from there instead.')
        if action == 'create':
            record = {'id': 'series-' + str(uuid.uuid4()), 'name': title, 'projects': [], 'notes': '',
                      'created_at': stamp, 'history': []}
            data['series'].append(record)
        else:
            record.setdefault('history', []).append({'at': stamp, 'action': action, 'before': snapshot(record)})
        if action == 'rename':
            record['name'] = title
        if action in {'create', 'add'}:
            record['projects'] += [p for p in chosen if p not in record['projects']]
        if action == 'remove':
            record['projects'] = [p for p in record['projects'] if p not in chosen]
        if action == 'undo_remove':
            record['projects'] = undone
        if action == 'delete':
            record['deleted_at'] = stamp
        if action == 'restore':
            if any(s['name'].casefold() == record['name'].casefold() for s in active(data)):
                raise storage.ReviewError('Another series now has this name. Rename that one before restoring.')
            claimed = {p for s in active(data) for p in s['projects']}
            kept = [p for p in record['projects'] if p not in claimed]
            moved = [{'project_id': p, 'kept_in': next(s['id'] for s in active(data) if p in s['projects'])}
                     for p in record['projects'] if p in claimed]
            record['projects'] = kept
            record.pop('deleted_at', None)
        record['updated_at'] = stamp
        requests[body['request_id']] = {'body': copy.deepcopy(body), 'series_id': record['id'], 'moved': moved}
        expected = {path: revision, index.REGISTRY.resolve(): hashlib.sha256(registry_raw).hexdigest() if registry_raw else None}
        storage.commit({path: storage.json_bytes(data)}, {'request_id': body['request_id'], 'operation': 'series-' + action}, expected)
        return {**current(), 'series_id': record['id'], 'moved': moved}


def save_notes(series_id, text, revision=None):
    """The editing chat records the series' recurring look and structure. The Studio shows it read-only."""
    if not isinstance(text, str) or len(text) > NOTES_LIMIT or '\x00' in text:
        raise storage.ReviewError(f'Keep series notes under {NOTES_LIMIT} characters.', 400)
    with index.STATE_LOCK:
        path, data, current_revision = read()
        if revision is not None and revision != current_revision:
            raise storage.ReviewError('Series changed since you read them. Read them again before saving notes.')
        record = next((s for s in active(data) if s['id'] == series_id), None)
        if record is None:
            raise storage.ReviewError('This series is unavailable.', 404)
        text = text.strip()
        if record.get('notes', '') == text:
            return show(series_id)
        stamp = datetime.now(timezone.utc).isoformat()
        record.setdefault('history', []).append({'at': stamp, 'action': 'notes', 'before': snapshot(record)})
        record['notes'] = text
        record['notes_updated_at'] = stamp
        record['updated_at'] = stamp
        request_id = str(uuid.uuid4())
        storage.commit({path: storage.json_bytes(data)}, {'request_id': request_id, 'operation': 'series-notes'}, {path: current_revision})
    return show(series_id)


def change(action, series_id, projects, move=False):
    """CLI helper for the editing chat, using the same guarded save as the Studio."""
    body = {'action': action, 'revision': current()['revision'], 'request_id': str(uuid.uuid4()), 'id': series_id, 'projects': projects}
    if action == 'add':
        body['move'] = move
    return save(body)


def find(series_id):
    if not isinstance(series_id, str) or not SERIES_ID.fullmatch(series_id):
        raise storage.ReviewError('Use the exact series ID from the copied link.', 400)
    _, data, revision = read()
    record = next((s for s in data['series'] if s['id'] == series_id), None)
    if record is None:
        raise storage.ReviewError('This series is not saved in this studio.', 404)
    return record, revision


def show(series_id):
    """Everything the editing chat needs from a #series= link: notes and the projects, newest first."""
    with index.STATE_LOCK:
        record, revision = find(series_id)
        projects = {p['id']: p for p in index.public_index()['projects']}
    episodes = []
    for project_id in record['projects']:
        p = projects.get(project_id)
        if p is None:
            episodes.append({'id': project_id, 'available': False})
            continue
        primary = next((a for a in p['artifacts'] if a['id'] == p['primary_artifact']), {})
        episodes.append({'id': p['id'], 'available': True, 'title': p['title'], 'subtitle': p.get('subtitle', ''),
                         'format': p.get('format'), 'state': p.get('state'), 'stage': p.get('stage'),
                         'created_at': p.get('created_at'), 'updated_at': p.get('updated_at'),
                         'primary_artifact': {'id': primary.get('id'), 'label': primary.get('label'), 'version': primary.get('version')},
                         'link': f"#project={p['id']}"})
    order = lambda e: (e.get('created_at') or '', e.get('updated_at') or '')
    episodes.sort(key=order, reverse=True)
    finished = [e for e in episodes if e.get('available') and e.get('state') in {'final', 'approved'}]
    return {'id': record['id'], 'name': record['name'], 'removed': bool(record.get('deleted_at')),
            'notes': record.get('notes', ''), 'notes_updated_at': record.get('notes_updated_at'),
            'link': f"#series={record['id']}", 'revision': revision,
            'latest_finished': finished[0]['id'] if finished else None, 'projects': episodes}


def series_for_project(project_id):
    with index.STATE_LOCK:
        _, data, _ = read()
    return next((s for s in active(data) if project_id in s['projects']), None)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('list', help='List active and removed series')
    show_parser = commands.add_parser('show', help='Read one series for a #series= link')
    show_parser.add_argument('series_id')
    find_parser = commands.add_parser('find', help='Show the series a project belongs to, if any')
    find_parser.add_argument('project_id')
    add_parser = commands.add_parser('add', help='Add registered projects to a series')
    add_parser.add_argument('series_id')
    add_parser.add_argument('project_ids', nargs='+')
    add_parser.add_argument('--move', action='store_true', help='Move projects that are in another series (only when the owner asked)')
    notes_parser = commands.add_parser('notes', help='Save the series notes from a UTF-8 text file')
    notes_parser.add_argument('series_id')
    notes_parser.add_argument('--file', required=True)
    notes_parser.add_argument('--revision', help='The revision printed by show; refuses if series changed since')
    args = parser.parse_args(argv)
    try:
        if args.command == 'list':
            data = current()
            result = {'revision': data['revision'], 'series': [{'id': s['id'], 'name': s['name'], 'projects': s['projects'],
                       'removed': bool(s.get('deleted_at'))} for s in data['series']]}
        elif args.command == 'show':
            result = show(args.series_id)
        elif args.command == 'find':
            record = series_for_project(args.project_id)
            result = {'project_id': args.project_id, 'series': {'id': record['id'], 'name': record['name']} if record else None}
        elif args.command == 'add':
            find(args.series_id)
            change('add', args.series_id, args.project_ids, args.move)
            result = show(args.series_id)
        else:
            find(args.series_id)
            result = save_notes(args.series_id, Path(args.file).read_text(encoding='utf-8'), args.revision)
    except storage.ReviewError as error:
        print(json.dumps({'error': str(error)}, ensure_ascii=False), file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

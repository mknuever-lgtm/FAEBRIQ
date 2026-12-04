"""Register an inspected checkpoint or reference; never approves a user's work."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import re
import sys
import tempfile
import os
import uuid

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'style-library'))
import library
import project_index as index
import prepare_assets
import review_actions as storage
from security import registered_file, MEDIA, NOTES

def atomic(path, data):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w',dir=path.parent,delete=False,encoding='utf-8') as f:
        f.write(json.dumps(data,indent=2,ensure_ascii=False)+'\n'); name=f.name
    os.replace(name,path)

def register(kind, manifest, replace=False, techniques=None):
    with index.STATE_LOCK:
        storage.check_storage()
        for journal in storage.JOURNALS.glob('*/transaction.json'):
            if json.loads(journal.read_text(encoding='utf-8')).get('state') == 'prepared':
                raise ValueError('An earlier save needs recovery before registering work.')
        return register_locked(kind, manifest, replace, techniques)

def register_locked(kind, manifest, replace, techniques=None):
    snapshots = {}
    for path in [index.REGISTRY, storage.CATALOG]:
        if path.is_symlink() or path.resolve() != path.absolute():
            raise ValueError('Registry must not be a symlink')
        snapshots[path.resolve()] = path.read_bytes() if path.exists() else None
    if techniques is not None and kind != 'reference':
        raise ValueError('Technique examples need a video reference.')
    projects = json.loads(snapshots[index.REGISTRY.resolve()]) if snapshots[index.REGISTRY.resolve()] is not None else {'schema_version': 1, 'projects': []}
    catalog = json.loads(snapshots[storage.CATALOG.resolve()]) if snapshots[storage.CATALOG.resolve()] is not None else {'schema_version': 4, 'entries': [], 'techniques': []}
    item=json.loads(Path(manifest).read_text(encoding='utf-8'))
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',item['id']):raise ValueError('Use a readable lowercase ID')
    if kind=='project':
        required={'title','format','summary','next_step','state','stage','primary_artifact','artifacts','source_notes'}
        if required-set(item):raise ValueError('Project descriptor missing: '+', '.join(sorted(required-set(item))))
        if item['state'] not in {'in_progress','review'}:raise ValueError('New registrations cannot claim approval; use explicit review controls or record actual user approval in chat')
        for path in index.files(item): index.resolve(item,path)
        for note in item['source_notes']:note['sha256']=index.digest(index.resolve(item,note['path']))
        if item['primary_artifact'] not in {a['id'] for a in item['artifacts']}:raise ValueError('Unknown primary checkpoint')
        item['synced_on']=datetime.now(timezone.utc).date().isoformat()
        item.setdefault('input_note','Source files, exact versions and decisions are saved with this project.')
        data=projects;target=index.REGISTRY;key='projects'
    else:
        required={'title','subtitle','version','collection','creator','creator_id','summary','tags','palette','traits','keep','avoid','moments','notes','poster','evidence'}
        if required-set(item):raise ValueError('Reference descriptor missing: '+', '.join(sorted(required-set(item))))
        if item['collection'] not in {'mine','reference'}:raise ValueError('Unknown collection')
        for path in [item.get('media_path'),*item.get('notes',[])]:
            if path:registered_file(ROOT,path,MEDIA|NOTES)
        poster=(ROOT/'style-library/dist'/item['poster']).resolve()
        if not poster.is_relative_to((ROOT/'style-library/dist/assets').resolve()) or not poster.is_file():raise ValueError('Create a genuine poster under dist/assets first')
        if item.get('delivery_status')=='final':raise ValueError('Register as review_pending; final requires an actual user decision')
        item['review_status']='review_pending' if item['collection']=='mine' else 'reference'
        data=catalog;target=storage.CATALOG;key='entries'
        source=library.source_key(item['source_url']) if item.get('source_url') else None
        if source and any(e['id']!=item['id'] and e.get('source_url') and library.source_key(e['source_url'])==source for e in data[key]):raise ValueError('That original source is already registered')
    existing=next((i for i,x in enumerate(data[key]) if x['id']==item['id']),None)
    if kind=='project':
        previous=data[key][existing].get('starter_request_id') if existing is not None else None
        if previous:
            item.setdefault('starter_request_id',previous)
            if item['starter_request_id']!=previous:
                raise ValueError('Keep the existing script starter request ID')
        request=index.starter_request(item)
        if request and any(row.get('starter_request_id')==request and row['id']!=item['id'] for row in data[key]):
            raise ValueError('This script starter request already has a project. Continue there.')
        previous_reference = data[key][existing].get('reference_id') if existing is not None else None
        if previous_reference:
            item.setdefault('reference_id', previous_reference)
        # Projects sort by this date. Keep a saved one; never synthesize one for an older record.
        previous_created = data[key][existing].get('created_at') if existing is not None else None
        if previous_created:
            item['created_at'] = previous_created
        elif item.get('created_at'):
            if index.when(item['created_at']) is None:
                raise ValueError('Use an ISO date for the project creation date.')
        elif existing is None:
            item['created_at'] = datetime.now(timezone.utc).isoformat()
        else:
            item.pop('created_at', None)
        if not item.get('reference_id'):
            matches = library.project_reference_candidates(item, catalog)
            if len(matches) > 1:raise ValueError('More than one library entry matches this checkpoint. Reconcile them before registration.')
            if matches:item['reference_id'] = matches[0]['id']
    else:
        previous = data[key][existing] if existing is not None else None
        if techniques is not None and previous:
            for field in ('reference_note', 'source_url', 'collection', 'added_via'):
                if field in previous:
                    item[field] = previous[field]
        date_fields = ['created_at', 'added_at', 'added_on']
        if previous is not None:
            for field in date_fields:
                if field in previous:item[field] = previous[field]
                elif any(previous.get(key) for key in date_fields):item.pop(field, None)
        elif not any(item.get(field) for field in date_fields):
            item['created_at'] = datetime.now(timezone.utc).isoformat()
        else:
            for field in date_fields:
                if item.get(field):
                    try:datetime.fromisoformat(item[field].replace('Z', '+00:00'))
                    except (AttributeError, TypeError, ValueError):raise ValueError('Use an ISO date for the reference creation date.')
    if existing is not None:
        if not replace:raise ValueError('ID already exists. Read its decisions, then use --replace intentionally.')
        saved = data[key][existing]
        if kind == 'project' and saved.get('review_decision') and not saved.get('approval'):
            keep_decisions(item, saved)
        elif saved.get('review_decision') or saved.get('approval'):
            if kind != 'reference' or techniques is None or not saved.get('approval') or any(item.get(k) != saved.get(k) for k in ['version', 'media_path']):
                raise ValueError('This record has saved approvals. Reconcile those explicitly before replacing its descriptor.')
            source_hash = index.digest(registered_file(ROOT, saved['media_path'], MEDIA))
            approved = any(library.catalog_path('projects', saved.get('project_id', ''), f['path']) == saved['media_path'] and f['sha256'] == source_hash for f in saved['approval'].get('files', []))
            if not approved:
                raise ValueError('The approved video changed. Preserve its approval and recheck the source.')
            for field in ['approval', 'review_status', 'delivery_status', 'project_id']:
                if field in saved:item[field] = saved[field]
        data[key][existing]=item
    # The Projects home lists projects.json in order, so a new project goes first.
    elif kind=='project':data[key].insert(0,item)
    else:data[key].append(item)
    changes = {}
    if kind == 'reference':
        if techniques is not None:
            plan = json.loads(Path(techniques).read_text(encoding='utf-8'))
            evidence_path = storage.BASE / 'runtime/source-evidence.json'
            if evidence_path.resolve() != evidence_path.absolute():
                raise ValueError('Source evidence must have a safe local path.')
            raw = evidence_path.read_bytes() if evidence_path.exists() else None
            snapshots[evidence_path] = raw
            records = json.loads(raw) if raw is not None else []
            source_file, digest = register_examples(catalog, item, plan, records)
            snapshots[source_file] = digest
            changes[evidence_path] = storage.json_bytes(records)
        elif previous and any(
            x['style_id'] == item['id'] and (x['source_version'], x['source_path']) != (item['version'], item.get('media_path'))
            for family in catalog.get('techniques', []) for x in family['examples']
        ):
            raise ValueError('Include rechecked existing technique examples when changing the source.')
    changes[target.resolve()] = storage.json_bytes(data)
    if kind == 'reference' and item['collection'] == 'mine':
        project = next((p for p in projects['projects'] if p['id'] == item.get('project_id')), None)
        if project and not project.get('reference_id'):
            matches = library.project_reference_candidates(project, catalog)
            if len(matches) > 1:raise ValueError('More than one library entry matches this checkpoint. Reconcile them before registration.')
            if matches:
                project['reference_id'] = matches[0]['id']
                changes[index.REGISTRY.resolve()] = storage.json_bytes(projects)
    if target.exists():
        backup=ROOT/'style-library/runtime/registration-backups'/f'{target.stem}-{hashlib.sha256(target.read_bytes()).hexdigest()}.json'
        if not backup.exists():atomic(backup,json.loads(target.read_text(encoding='utf-8')))
    expected = {path: hashlib.sha256(raw).hexdigest() if isinstance(raw, bytes) else raw
                for path, raw in snapshots.items()}
    storage.commit(changes, {'request_id': str(uuid.uuid4()), 'operation': 'register-'+kind, 'id': item['id']}, expected)
    return item['id']

def keep_decisions(item, saved):
    """Carry a project's studio decisions into its next checkpoint, keeping every approved file exactly."""
    decision = saved['review_decision']
    if item.get('review_decision', decision) != decision:
        raise ValueError('Only the studio records review decisions. Keep the saved review_decision as it is.')
    if not any(note['path'] == 'approval-state.json' for note in item['source_notes']):
        item['source_notes'].append({'label': 'Saved review decisions', 'path': 'approval-state.json'})
    try:
        state_file = index.resolve(item, 'approval-state.json')
        events = json.loads(state_file.read_text(encoding='utf-8'))['events']
    except (OSError, ValueError, KeyError, TypeError):
        raise ValueError('This project has a saved review decision, but its approval-state.json is unavailable. Restore it before registering.')
    if not any(isinstance(e, dict) and e.get('request_id') == decision.get('request_id') for e in events):
        raise ValueError('approval-state.json does not contain the saved review decision. Restore it before registering.')
    for note in item['source_notes']:
        if note['path'] == 'approval-state.json':
            note['sha256'] = index.digest(state_file)
    # The latest approval of each checkpoint stays registered with exactly the files the user approved.
    approved = {e['artifact_id']: e for e in events if isinstance(e, dict) and e.get('action') == 'approve'}
    artifacts = {a['id']: a for a in item['artifacts']}
    for artifact_id, event in approved.items():
        name = f"{event.get('label', 'checkpoint')} {event.get('version', '')}".strip()
        artifact = artifacts.get(artifact_id)
        if artifact is None or artifact.get('version', '') != event.get('version', ''):
            raise ValueError(f'Keep the approved {name} registered as artifact {artifact_id}. Give new work its own artifact ID and version.')
        registered = index.primary_files(artifact)
        for frozen in event.get('files', []):
            try:
                current = index.digest(index.resolve(item, frozen['path']))
            except (OSError, ValueError):
                current = None
            if frozen['path'] not in registered or current != frozen['sha256']:
                raise ValueError(f"The approved {name} file {frozen['path']} is missing or changed. Restore it and put new work in a new version.")
    if item['primary_artifact'] == decision.get('artifact_id'):
        # Refreshing notes for the decided checkpoint keeps the state that decision set.
        for field in ['state', 'stage', 'review_action']:
            if field in saved:
                item[field] = saved[field]
            else:
                item.pop(field, None)
    else:
        # A new checkpoint answers a reopen request, so it is ready for review rather than awaiting changes.
        item.pop('review_action', None)
    item['review_decision'] = decision


def register_examples(catalog, entry, plan, evidence_records):
    from technique_examples import register_examples as apply_examples
    return apply_examples(catalog, entry, plan, evidence_records, ROOT)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kind',choices=['project','reference'])
    parser.add_argument('manifest',type=Path)
    parser.add_argument('--replace',action='store_true')
    parser.add_argument('--techniques',type=Path,help='Inspected example descriptors for this video')
    args=parser.parse_args()
    try:print(register(args.kind,args.manifest,args.replace,args.techniques))
    except (ValueError,KeyError,OSError,TypeError,storage.ReviewError,prepare_assets.subprocess.CalledProcessError) as e:
        parser.exit(1,str(e)+'\n')

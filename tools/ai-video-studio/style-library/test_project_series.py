"""Series writes use temporary owner files; projects.json, project folders and the library never change."""
import contextlib
import http.client
from http.server import ThreadingHTTPServer
import io
import json
from pathlib import Path
import tempfile
import threading
import unittest
import uuid
from unittest.mock import patch
import project_index as index
import project_series as series
import review_actions as storage
from serve import Handler


class QuietHandler(Handler):
    def log_message(self, *args): pass


def project(project_id, title, created=None):
    record = {'id': project_id, 'title': title, 'subtitle': '', 'format': 'video', 'state': 'review', 'stage': 'edit',
              'summary': '', 'next_step': '', 'primary_artifact': 'v1', 'source_notes': [],
              'artifacts': [{'id': 'v1', 'label': 'Edit V01', 'type': 'video', 'version': 'V01', 'role': 'current', 'path': 'exports/v1.mp4'}]}
    if created:
        record['created_at'] = created
    return record


class SeriesTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name).resolve()
        self.base = self.root / 'style-library'
        self.base.mkdir()
        self.registry = self.base / 'projects.json'
        self.catalog = self.base / 'catalog.json'
        projects = [project('ep-one', 'Episode one', '2026-11-01T10:00:00+00:00'),
                    project('ep-two', 'Episode two', '2026-11-08T10:00:00+00:00'),
                    project('golf-one', 'Golf one', '2026-11-03T10:00:00+00:00')]
        for p in projects:
            (self.root / 'projects' / p['id'] / 'exports').mkdir(parents=True)
            (self.root / 'projects' / p['id'] / 'exports' / 'v1.mp4').write_bytes(b'video')
        self.registry.write_text(json.dumps({'schema_version': 1, 'projects': projects}), encoding='utf-8')
        self.catalog.write_text('{"entries":[],"techniques":[]}', encoding='utf-8')
        self.patches = [patch.object(index, 'STUDIO', self.root), patch.object(index, 'REGISTRY', self.registry),
                        patch.object(storage, 'BASE', self.base), patch.object(storage, 'CATALOG', self.catalog),
                        patch.object(storage, 'JOURNALS', self.base / 'runtime/review-actions')]
        for p in self.patches:
            p.start()

    def tearDown(self):
        for p in self.patches:
            p.stop()
        self.tmp.cleanup()

    def save(self, action, **kw):
        return series.save({'action': action, 'revision': series.current()['revision'], 'request_id': str(uuid.uuid4()), **kw})

    def create(self, name='Weekly AI news', projects=None, move=False):
        result = self.save('create', name=name, projects=projects or [], move=move)
        return next(s for s in result['series'] if s['id'] == result['series_id'])

    def record(self, series_id):
        return next(s for s in series.current()['series'] if s['id'] == series_id)

    def test_read_does_not_create_or_seed_owner_records(self):
        self.assertEqual(series.current(), {'schema_version': 1, 'series': [], 'revision': None})
        self.assertFalse((self.base / 'series.json').exists())

    def test_create_and_add_keep_projects_and_library_byte_identical(self):
        before = {p: p.read_bytes() for p in [self.registry, self.catalog]}
        s = self.create(projects=['ep-one'])
        self.assertTrue(series.SERIES_ID.fullmatch(s['id']))
        self.assertEqual(s['projects'], ['ep-one'])
        self.save('add', id=s['id'], projects=['ep-two', 'ep-one'], move=False)
        self.assertEqual(self.record(s['id'])['projects'], ['ep-one', 'ep-two'])
        for path, raw in before.items():
            self.assertEqual(path.read_bytes(), raw)

    def test_a_project_belongs_to_one_series_and_moves_only_when_asked(self):
        news = self.create(projects=['ep-one'])
        golf = self.create('Golf', projects=['golf-one'])
        with self.assertRaisesRegex(storage.ReviewError, 'already in “Weekly AI news”') as error:
            self.save('add', id=golf['id'], projects=['ep-one'], move=False)
        self.assertEqual(error.exception.status, 409)
        self.assertEqual(self.record(news['id'])['projects'], ['ep-one'])
        result = self.save('add', id=golf['id'], projects=['ep-one'], move=True)
        self.assertEqual(result['moved'], [{'project_id': 'ep-one', 'from': news['id']}])
        self.assertEqual(self.record(news['id'])['projects'], [])
        self.assertEqual(self.record(golf['id'])['projects'], ['golf-one', 'ep-one'])
        self.assertEqual(self.record(news['id'])['history'][-1]['action'], 'move_out')
        with self.assertRaisesRegex(storage.ReviewError, 'one series'):
            self.save('create', name='Third', projects=['golf-one'], move=False)

    def test_unknown_projects_and_invalid_requests_are_refused(self):
        s = self.create()
        with self.assertRaisesRegex(storage.ReviewError, 'not registered'):
            self.save('add', id=s['id'], projects=['missing'], move=False)
        for body in [{'action': 'add', 'id': s['id'], 'projects': ['../x'], 'move': False},
                     {'action': 'add', 'id': s['id'], 'projects': [], 'move': False},
                     {'action': 'add', 'id': s['id'], 'projects': ['ep-one'], 'move': 'yes'},
                     {'action': 'create', 'name': ' ', 'projects': [], 'move': False},
                     {'action': 'create', 'name': 'x' * 81, 'projects': [], 'move': False},
                     {'action': 'rename', 'id': s['id'], 'name': 'Ok', 'extra': 1},
                     {'action': 'notes', 'id': s['id']}]:
            with self.subTest(body=body), self.assertRaises(storage.ReviewError):
                self.save(**body)
        with self.assertRaisesRegex(storage.ReviewError, 'already has that name'):
            self.save('create', name='weekly ai NEWS', projects=[], move=False)

    def test_requests_are_idempotent_and_stale_revisions_are_refused(self):
        body = {'action': 'create', 'revision': None, 'request_id': str(uuid.uuid4()), 'name': 'Golf', 'projects': [], 'move': False}
        first = series.save(dict(body))
        again = series.save(dict(body))
        self.assertTrue(again['duplicate'])
        self.assertEqual(first['series_id'], again['series_id'])
        self.assertEqual(len(series.current()['series']), 1)
        with self.assertRaisesRegex(storage.ReviewError, 'already been used'):
            series.save({**body, 'name': 'Other'})
        with self.assertRaisesRegex(storage.ReviewError, 'another window'):
            series.save({**body, 'request_id': str(uuid.uuid4()), 'name': 'Later'})

    def test_remove_undo_rename_delete_and_restore_are_recoverable(self):
        s = self.create(projects=['ep-one', 'ep-two'])
        self.save('remove', id=s['id'], projects=['ep-two'])
        history = self.record(s['id'])['history']
        self.save('undo_remove', id=s['id'], index=len(history) - 1)
        self.assertEqual(self.record(s['id'])['projects'], ['ep-one', 'ep-two'])
        self.save('rename', id=s['id'], name='AI news')
        self.save('delete', id=s['id'])
        self.assertTrue(self.record(s['id'])['deleted_at'])
        self.assertIsNone(series.series_for_project('ep-one'))
        with self.assertRaisesRegex(storage.ReviewError, 'Restore this series'):
            self.save('add', id=s['id'], projects=['golf-one'], move=False)
        other = self.create('Golf', projects=['ep-two'])
        result = self.save('restore', id=s['id'])
        self.assertEqual(result['moved'], [{'project_id': 'ep-two', 'kept_in': other['id']}])
        restored = self.record(s['id'])
        self.assertNotIn('deleted_at', restored)
        self.assertEqual(restored['projects'], ['ep-one'])
        self.assertEqual(restored['name'], 'AI news')

    def test_undo_cannot_claim_a_project_another_series_took(self):
        s = self.create(projects=['ep-one'])
        self.save('remove', id=s['id'], projects=['ep-one'])
        index_after_remove = len(self.record(s['id'])['history']) - 1
        self.create('Golf', projects=['ep-one'])
        with self.assertRaisesRegex(storage.ReviewError, 'now in another series'):
            self.save('undo_remove', id=s['id'], index=index_after_remove)

    def test_a_hand_edited_file_listing_a_project_twice_is_reported_not_rewritten(self):
        path = self.base / 'series.json'
        raw = json.dumps({'schema_version': 1, 'requests': {}, 'series': [
            {'id': 'series-' + str(uuid.uuid4()), 'name': 'A', 'projects': ['ep-one']},
            {'id': 'series-' + str(uuid.uuid4()), 'name': 'B', 'projects': ['ep-one']}]}).encode()
        path.write_bytes(raw)
        with self.assertRaisesRegex(storage.ReviewError, 'more than one series'):
            series.current()
        self.assertEqual(path.read_bytes(), raw)

    def test_failed_commit_keeps_the_previous_file(self):
        s = self.create(projects=['ep-one'])
        before = (self.base / 'series.json').read_bytes()
        commit = storage.commit

        def changed(*args):
            self.registry.write_text(self.registry.read_text(encoding='utf-8') + ' ', encoding='utf-8')
            return commit(*args)
        with patch.object(storage, 'commit', side_effect=changed), self.assertRaises(storage.ReviewError):
            self.save('add', id=s['id'], projects=['ep-two'], move=False)
        self.assertEqual((self.base / 'series.json').read_bytes(), before)

    def test_show_lists_projects_newest_first_with_notes_for_the_chat(self):
        s = self.create(projects=['ep-one', 'ep-two'])
        shown = series.save_notes(s['id'], '  Lime tags, graphite outlines. Sting on the title.  ')
        self.assertEqual(shown['notes'], 'Lime tags, graphite outlines. Sting on the title.')
        self.assertTrue(shown['notes_updated_at'])
        self.assertEqual([p['id'] for p in shown['projects']], ['ep-two', 'ep-one'])
        self.assertEqual(shown['link'], '#series=' + s['id'])
        self.assertEqual(self.record(s['id'])['history'][-1]['action'], 'notes')
        with self.assertRaisesRegex(storage.ReviewError, 'changed since'):
            series.save_notes(s['id'], 'Other', revision='stale')
        with self.assertRaises(storage.ReviewError):
            series.save_notes(s['id'], 'x' * (series.NOTES_LIMIT + 1))
        with self.assertRaisesRegex(storage.ReviewError, 'exact series ID'):
            series.show('weekly-ai-news')

    def test_cli_add_and_notes_use_the_same_guards(self):
        s = self.create()
        notes = self.root / 'notes.md'
        notes.write_text('Open on the clipping wall.', encoding='utf-8')
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            self.assertEqual(series.main(['add', s['id'], 'ep-one']), 0)
        self.assertEqual(json.loads(out.getvalue())['projects'][0]['id'], 'ep-one')
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(series.main(['notes', s['id'], '--file', str(notes)]), 0)
        self.assertEqual(self.record(s['id'])['notes'], 'Open on the clipping wall.')
        other = self.create('Golf')
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            self.assertEqual(series.main(['add', other['id'], 'ep-one']), 1)
        self.assertIn('already in', err.getvalue())
        with contextlib.redirect_stdout(io.StringIO()) as found:
            series.main(['find', 'ep-one'])
        self.assertEqual(json.loads(found.getvalue())['series']['id'], s['id'])

    def test_http_guards_and_no_raw_owner_file_route(self):
        server = ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            host = f'127.0.0.1:{server.server_port}'

            def call(method, path, body=None, **headers):
                conn = http.client.HTTPConnection(host)
                conn.request(method, path, body, headers)
                response = conn.getresponse()
                data = response.read()
                conn.close()
                return response.status, data
            for path, headers, expected in [('/series', {'Origin': 'https://evil.example'}, 403), ('/series.json', {}, 404),
                                            ('/series?path=outside', {}, 400), ('/series', {}, 200)]:
                self.assertEqual(call('GET', path, **headers)[0], expected, path)
            body = json.dumps({'action': 'create', 'revision': None, 'request_id': str(uuid.uuid4()), 'name': 'Test', 'projects': [], 'move': False})
            good = {'Origin': 'http://' + host, 'Content-Type': 'application/json', 'X-Studio-Action': 'series'}
            self.assertEqual(call('POST', '/series', body, **{**good, 'X-Studio-Action': 'collections'})[0], 403)
            self.assertEqual(call('POST', '/series', body, **{**good, 'Origin': 'https://evil.example'})[0], 403)
            self.assertFalse((self.base / 'series.json').exists())
            status, data = call('POST', '/series', body, **good)
            self.assertEqual(status, 200)
            self.assertEqual(json.loads(data)['series'][0]['name'], 'Test')
        finally:
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == '__main__':
    unittest.main()

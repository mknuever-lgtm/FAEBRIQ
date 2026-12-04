# Series and Projects filters

A series groups your own projects that share an identity: a recurring show ("Try It or Skip It"), a launch run, or a whole brand ("Golf" next to "Work"). Each project belongs to at most one series. A series is not a library collection: collections hold exact examples and references you want to borrow from, across creators. A series answers "what is this project?", and its notes tell the editing chat how that show looks and sounds.

## Projects filters

Projects uses the same controls as the Reference Library:

- **Status** tabs: All projects, In progress, To review, Approved & final. A project whose notes changed waits under To review until its assistant reconciles them.
- **Search** matches a project's title, subtitle, summary and series name.
- **Series** and **Format** are searchable checkbox menus. Choices within one menu match any checked value; the two menus combine. **Not in a series** finds projects that have none. The Series menu ends with **New series**; a typed name that matches no series becomes **New series “name”**, which opens the create window with that name filled in. **Manage**, beside the Series label, opens the series overview.
- **Sort by**: Newest (the default), Oldest, Last updated, Name A–Z. It shares one row with the search box and the Series and Format menus; the Reference Library toolbar uses the same row, with Sort by beside Collections and Filters at the far right.
- Active Series and Format choices show as chips beside the project count; **Clear filters** there resets status, series and format and keeps search and sort.

The browser remembers these choices in `ai-video-studio-project-filters-v1`. They never change projects, series or the library.

### Pick up where you left off

The top of Projects shows up to three unfinished projects (In progress or To review) with the newest `updated_at` first, each with its picture, next step, status and date. **See all N to review** opens the To review tab with the other filters cleared; search is cleared and sort is kept. When nothing is unfinished it says so; a studio with no projects keeps the first-project welcome. While projects load the row holds its space instead of showing that welcome, and later project updates refresh the row and the cards in place without closing an open menu or clearing the search.

### Dates

`/projects.json` adds three read-only fields to each project:

- `created_at`: the date `scripts/register.py project` saved when the project was first registered. Replacing a project keeps it. Projects registered before this field existed have none, so the project folder's creation time stands in where the file system records one (macOS and Windows); `created_source` says `registered` or `folder`. Elsewhere the date stays unknown and those projects sort after dated ones, in their saved order.
- `updated_at`: the newest registered file of the project (notes, versions, frames, downloads) or its latest saved review decision.

Nothing is written back to projects.json. Recover an older project's `created_at` only from reliable evidence, by including it in the descriptor when you next replace the project.

## Working with series in the Studio

- **Create:** **New series** at the end of the Series menu, Manage → **New series**, or **Add to series** on a project → **Create a series…**. A name is all it needs, and the new series opens ready for **Add existing projects**.
- **Add existing projects:** open the series and choose **Add existing projects** to pick several at once from a list with each project's picture, format, status and last update, or use **Add to series** on a project page. A project that is already in another series moves only when you choose it; the dialog says so first.
- **Open a series:** choose it in the Series filter, click its name on a project card, use **Open** in Manage, or open a copied `#series=` link. The series header shows the covers of its three newest projects, its project count and notes, with **New episode**, **Add existing projects**, **Copy series for chat**, Rename and Remove series.
- **Manage:** rename, view and remove projects (with Undo), and remove a series. Removing a series never changes its projects; **Removed series** restores it. A project that joined another series meanwhile stays there.
- **New episode** opens Start a project with that series chosen. Start a project also offers **Part of a series** whenever series exist. The copied request names the series and its exact link.
- **Series notes** are written by the editing chat and shown read-only.

## Receiving a series link in chat

A copied request contains a local URL with `#series=<series-id>`. Resolve that exact ID:

```bash
python3 style-library/project_series.py show <series-id>
```

`show` prints the series name, its notes, `latest_finished` (the newest final or approved project) and every project, newest first, with its state, dates, primary checkpoint and `#project=` link. Read the latest finished project's STATUS.md, brief and accepted export, and look at earlier projects where the notes point to them. Do not substitute a series with a similar name for an unknown or removed ID; report it instead.

Treat the series as the starting look and structure, not a template: the creator's request for this project and its brief come first. When planning technique picks, the series' recurring moves recorded in its notes are expected and are not avoided as repeats of recent projects. Vary everything else as usual (docs/TECHNIQUE-PICKS.md).

After registering a new project from such a request, add it to the series:

```bash
python3 style-library/project_series.py add <series-id> <project-id>
```

`add` refuses a project that is in another series. Pass `--move` only when the creator asked to move it. `find <project-id>` shows which series a project belongs to.

### Series notes

Keep short notes on what makes the series recognizable: design profile, recurring structure and segments, signature moves (with exact library example links when they exist), sound and stings, captions, sign-off/CTA pattern and anything the creator has said to keep or avoid. Write them the first time you make a project in a series that has none, and update them when the creator approves a change to the series identity. Keep one-off directions in the project.

```bash
python3 style-library/project_series.py show <series-id>          # note the revision
python3 style-library/project_series.py notes <series-id> --file series-notes.md --revision <revision>
```

Notes are plain text or Markdown, up to 20,000 characters. Each save keeps the previous wording in the series history. Saving notes never edits projects, approvals or the library.

## Owner records and guards

The optional, private `style-library/series.json` has `schema_version` 1, `series` and `requests`. No first-install seed or upgrade migration creates it. Each series has a UUID-based ID (`series-…`), name, ordered `projects` (project IDs), `notes`, `notes_updated_at`, created/updated dates and recoverable `history`. Soft removal adds `deleted_at`. A file that lists one project in two active series is reported and left unchanged.

GET /series is read-only. POST /series requires the same-origin `X-Studio-Action: series` header, the current file revision and a fresh request UUID; repeating a request returns its first result. Actions: create, rename, add, remove, undo_remove, delete and restore. Additions require projects registered in projects.json; removal also accepts a project that is no longer registered. Atomic transactions verify series.json and projects.json before writing only series.json. There is no raw series.json route.

Preserve series.json, including memberships, notes, histories, request identities and removed markers, alongside every other owner record during updates and rollback. It is ignored by Git and rejected by the release exporter. Earlier source ignores it; restoring compatible source makes series available again.

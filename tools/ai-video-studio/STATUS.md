# AI Video Studio — 0.1.0-beta.19

Projects can be grouped into series: a recurring show, a launch run or a whole brand. A series header shows its newest covers and notes. **New episode** starts a project inside it, and a copied `#series=` link tells the editing chat which look to keep. Projects now filter like the Reference Library: status tabs, search, Series and Format menus, and Sort by on one row. Each project has a creation and a last-updated date. **Pick up where you left off** replaces Welcome back with your three most recent unfinished projects.

Collections can be filled from the library. **New collection** sits in the Collections menu, and a chosen collection offers **Add techniques**, **Add videos** or **Add carousels**. Membership stays exact: a technique adds the example its card shows, and a video or carousel adds the whole reference. The video and carousel pickers have My work / Other creators, and their search matches @handles and tags.

There is no owner-data migration and nothing is deleted. Series are saved in `style-library/series.json` once you make one. Dependency pins and renderer code are unchanged, so no setup rerun is needed; restart the studio after updating. The numbered GitHub release is authoritative for publication state.

## Previous release — 0.1.0-beta.18

Approving a step in the Studio no longer stops the project. After you approve a spoken cut or a storyboard, or reopen a version for changes, your editing chat can add the next stage. Before, its registration step refused any project with a saved decision. Every approval stays as it is: the chat cannot drop or change a file you approved, and new work gets its own version.

**Approve & mark final** no longer stops with "This library ID is already in use" when a project was never linked to its own library entry. Approval now uses that entry, moves it to the version you approved and keeps the earlier version's techniques with the earlier version. Entries from other projects are still refused.

Projects show a thumbnail even without a chosen cover: the library poster, the prepared poster, a storyboard frame or a frame from about one second into the video. Nothing is generated or written. A project with no picture at all, such as a script that hasn't been recorded, keeps the placeholder.

There is no owner-data migration and nothing is deleted. Dependency pins and renderer code are unchanged, so no setup rerun is needed. The numbered GitHub release is authoritative for publication state.

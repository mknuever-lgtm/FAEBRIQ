# AI Video Studio: FÆBRIQ's saved copy

Exact source of AI Video Studio **v0.1.0-beta.19** (published 2026/12/01, commit
96e7f33681ec0c4771114ea8ea21a3e20c210e10), from github.com/mattp68/ai-video-studio.
MIT licensed (see LICENSE). Copied 2026/12/04 so a new cloud session does not depend
on re-downloading it. Nothing in this folder was changed except this file.

Not included (rebuilt by setup, about 270 MB): .venv, node_modules, the render browser.
Not included (owner data, ignored by the studio's own .gitignore): studio projects,
catalogs, settings, renders. FÆ reel edit sources live in social/video/.

## Use it

    cp -r tools/ai-video-studio /home/user/ai-video-studio   # work outside the repo
    cd /home/user/ai-video-studio
    python3 scripts/setup.py          # project-local installs only
    python3 scripts/smoke.py          # synthetic check
    python3 style-library/start.py    # studio at http://127.0.0.1:4870

Needs Python 3.11+, Node 22.12+, npm, FFmpeg/FFprobe. Transcription is Apple Silicon only.

## Updating

A newer release is not applied here automatically. Check the Releases page (newest
first, betas included), follow its docs/UPDATING.md, then replace this folder with
the new tag's source and update the version line above.

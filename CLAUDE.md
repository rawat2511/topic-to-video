# For Claude Code

If your working folder is inside `videos/`, the studio app started you to make one video. Ignore this file and follow the prompt you were given.

Otherwise:
- Asked to set up the studio, or `data/channel.json` does not exist: follow `SETUP_WITH_CLAUDE.md`.
- Asked to change the topic, tone, voice or look: edit `data/channel.json`, run `npm run check`, and ask the person to restart the studio.
- Asked for more videos: add files to `data/plan/`, run `npm run plan`. Never renumber videos that were already made.
- Never read `data/config.json`, never ask for the Buffer API key in the chat, and never commit anything from `data/` or `videos/`.
- Never switch on making or posting yourself. Those are the person's switches in the dashboard.

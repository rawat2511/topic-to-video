# Set up the studio with Claude Code

This file is written for Claude Code. The person opens Claude Code in this folder and says:

> Read SETUP_WITH_CLAUDE.md and set this up for me.

Do the steps in order. Use plain words: the person may not be a programmer. Tell them what happens before anything slow.

## Step 1. Check the computer

Run `node --version`. If Node.js is missing or older than 20, give the person the link https://nodejs.org (LTS version), wait until it is installed, then go on.

Run `node setup.mjs --check`. Then tell the person what is missing and that setup downloads about 1 GB into this folder and their home folder. After their yes, run `node setup.mjs`. It works on Windows, macOS and Linux. It can take 10 minutes, so give it a long time limit or run it in the background.

If it stops, read its last lines. They say what to install. Ask before you install anything outside this folder.

You can ask the questions of step 2 while it runs.

## Step 2. Ask about the channel

Use AskUserQuestion when you have it. Ask in small groups of up to 4 questions, offer choices that fit what they already said, and let them write their own answer. Skip what they have already told you. If they say "you choose", choose, and say what you chose.

**Group A: the content** (always ask)
1. What is the channel about? Let them write freely. If it is broad ("fitness"), ask for the angle ("strength training at home, no equipment").
2. Who watches, and what do they already know? For example: complete beginners, software developers who use AI tools but do not know how they work, parents of small children.
3. What should viewers be able to do at the end? For example: ship their own AI agent, cook 30 dinners, hold a simple talk in Spanish.
4. Is it a course watched in order, or separate tips?

**Group B: how it sounds** (always ask)
1. Tone: friendly teacher, energetic, calm, funny, serious expert, or their own words. Ask for one sentence they would say, or a creator whose energy they like. Take the energy only: never copy a creator's words, name or voice.
2. Language, and the voice from the table below.
3. Length of a video: 30, 60 or 80 seconds, up to 110.
4. Words or topics to avoid, and things that must always be there (a disclaimer, a catchphrase, metric units).

**Group C: how it looks** (offer the defaults first)
1. The 3D robot as the host (default), or no character.
2. The bright default colours, or their brand colours.
3. The small floating 3D shapes at the edges: on (default) or off.
4. Music under the voice: normal (default), quiet or off.

**Group D: the plan and posting**
1. How many videos to plan now. Suggest 30 to 60 for a start. More can be added at any time, even thousands.
2. Videos posted a day (1 to 100, Instagram gets 50 at most), the time of the first post, and over how many hours (1 to 24). Suggest 1 to 5 a day for a new channel. Say that each video takes about 8 to 15 minutes to make and uses their Claude plan.
3. Channel name and Instagram name, if they have one.
4. Post to Instagram through Buffer, or only make the video files so they can upload them anywhere (YouTube Shorts, TikTok, a course page).

**Group E: only when it fits**
- Do they have material: a syllabus, scripts, a list of titles, a product page, a spreadsheet? Read it and use it instead of inventing.
- For health, money, law or children: which warnings are needed, and who checks the facts? Keep "Ask me before each post" on.
- For a business: the product, the offer and the call to action. Never invent prices, results or customer quotes.
- An intro video as the first post: yes (default) or no.
- Hashtags or a caption style they always use.

Show a short summary of all answers and ask if it is right before you write files.

### Voices

The voices are Kokoro voices and run on the person's own computer, free.

| Language | `lang` | Good choices |
|---|---|---|
| English, US | `en-us` | `af_heart` (woman, warm), `af_bella` (woman, lively), `am_michael` (man, clear, default), `am_fenrir` (man, strong) |
| English, UK | `en-gb` | `bf_emma` (woman), `bm_george` (man) |
| Spanish | `es` | `ef_dora` (woman), `em_alex` (man) |
| French | `fr-fr` | `ff_siwis` (woman) |
| Hindi | `hi` | `hf_alpha` (woman), `hm_omega` (man) |
| Italian | `it` | `if_sara` (woman), `im_nicola` (man) |
| Portuguese, Brazil | `pt-br` | `pf_dora` (woman), `pm_alex` (man) |

English is the best tested. For another language, make one video first and let a person who speaks it listen. Hindi uses a font from the computer. Japanese and Chinese do not work yet.

## Step 3. Write `data/channel.json`

Look at `examples/` for three complete ones. Only write what differs from the defaults in `tools/channel.mjs`. Save as UTF-8.

| Key | Meaning |
|---|---|
| `name`, `handle` | Channel name, Instagram name |
| `topic`, `audience`, `level`, `goal` | From group A, in full sentences |
| `tone`, `language` | From group B. The tone can be two or three sentences |
| `series` | `true`: a course, every video names the next one. `false`: separate tips |
| `intro` | `true`: the first post introduces the channel |
| `targetSeconds` | 20 to 110 |
| `voice` | `name`, `lang`, `speed` (0.7 to 1.4) |
| `music` | 0 is off, 0.5 is quiet, 1 is normal |
| `look.character` | `robot` or `none` |
| `look.shapes` | `true` or `false` |
| `look.colors` | Colour slots as `#RRGGBB`: `Y` opening, `V` idea, `CY` example, `PK` apply, `G` remember, `R` ending and accents, also `O`, `BL`, `D` (dark), `LV`. Give neighbours clearly different colours |
| `labels` | On-screen words in the channel's language: `video` ("Video"), `next` ("Next: video") |
| `caption` | `style`, `callToAction`, `hashtags` (a list) |
| `rules`, `avoid` | Lists of what to always and never do |
| `publish` | `buffer` or `none` (files only) |
| `posting` | `perDay`, `firstPost` ("09:00"), `windowHours`. Used at the first start. Later the dashboard decides |

Run `npm run check`. It names every mistake in the file.

## Step 4. Write the video plan

First show the person the list of modules, with one line and the number of videos for each. Change it until they like it. Then write one file per module: `data/plan/01-name.json`, `data/plan/02-name.json`:

```json
{ "phase": "Start here", "module": "1. Your first dough", "titles": ["Why does dough need rest?", "..."] }
```

- One idea per title, small enough for one video. A title is a question, a surprising claim or a result, not a chapter name.
- In a series, a video uses only what earlier videos explained.
- For more than 200 titles, write a few modules at a time. `npm run plan` finds repeated titles.

Run `npm run plan`. It writes `data/roadmap.json` with the numbers.

If the person has their own scripts, write `data/scripts.json`. The key is the video number:

```json
{ "1": { "voice": "The full voiceover...", "visuals": "What to show...", "caption": "The caption...", "sound": "Sound ideas..." } }
```

Videos without a script get one from Claude Code when they are made.

## Step 5. Test

Run `node setup.mjs --selftest`. It makes a short example video in `videos/_selftest/` with the chosen voice, colours and music. The words are a fixed English example, so for another language only judge the look. It always shows the robot, even when the channel has none. Tell the person where the file is and ask if they like the voice and colours. Change `data/channel.json` and test again until they do.

## Step 6. Hand over

Tell the person to start the studio themselves, so that it keeps running after you are done:
- Windows: double-click `START.bat`
- macOS and Linux: `./start.sh` in a terminal

Then:
1. In the dashboard, switch on **Keep making videos**. It makes one after the other until they switch it off, and uses their Claude plan while it runs. Watch the first two or three before going on.
2. To post to Instagram: change the Instagram account to a professional one (Creator is fine), connect it at https://publish.buffer.com, make an API key at https://publish.buffer.com/settings/api with read and write access to account, posts and assets, and paste it **in the dashboard**. Never ask for the key in the chat. The README section "How videos get to Instagram" explains every step. No Buffer connector (MCP) is needed.
3. Keep **Ask me before each post** on for the first week. Then switch on **Post to Instagram**.

Stop here. Never switch on making or posting yourself.

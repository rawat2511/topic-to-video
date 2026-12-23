# Topic to Video

Give it a topic. Claude Code asks how it should sound and look, plans the videos, and makes them one after the other. You watch each one, and Buffer posts it to Instagram. Or keep the files and upload them where you like.

Every video has a voiceover, drawn scenes, subtitles, music, sound effects, four thumbnails and a caption. It all runs on your own computer, on Windows, macOS or Linux.

https://github.com/user-attachments/assets/d513eb1c-def6-4de9-81e6-9ac2ee58100a

**New here?** Watch the setup video above (77 seconds, or [download it](https://github.com/rawat2511/topic-to-video/raw/main/docs/setup-video.mp4)), then follow the [setup guide](SETUP_GUIDE.md).

## What you need

| | Needed for | Where |
|---|---|---|
| **Claude Code**, signed in | Writes the scripts, scenes and captions. Uses your Claude plan | https://code.claude.com |
| **Node.js 20 or later** | Runs the dashboard | https://nodejs.org (LTS) |
| **Python 3.10 to 3.13** (3.12 is best) | Voice, music and video | https://www.python.org/downloads |
| **Google Chrome or Edge** | Draws the frames. Setup gets a browser if you have neither | https://www.google.com/chrome |
| **About 2 GB free space** | Tools and voice model, then about 20 MB per video | |
| Instagram **professional** account | Only to post by itself | Instagram app, account type: Creator is fine |
| **Buffer** account and API key | Only to post by itself. The free plan holds 10 waiting posts | https://buffer.com |

- **Windows:** in the Python installer, tick "Add python.exe to PATH".
- **macOS:** `brew install node python@3.12`. On an Intel Mac use Python 3.11 or 3.12.
- **Ubuntu and Debian:** you also need `sudo apt install python3-venv`.

## Set it up with Claude Code

```
git clone https://github.com/rawat2511/topic-to-video.git
cd topic-to-video
claude
```

Then write:

> Read SETUP_WITH_CLAUDE.md and set this up for me.

Claude Code installs the tools and asks you about:

- **Content:** topic, viewers and what they know, the goal, a course or separate tips, your own material
- **Sound:** tone, language, voice, length, music, what to always say and never say
- **Look:** robot host or none, your colours, floating shapes
- **Plan:** how many videos, how many a day and at what times, your channel name
- **Posting:** Instagram through Buffer, or only files

Then it writes your video plan, makes a test video and tells you how to start.

**Where the video topics come from:** from you. Claude Code turns your answers into a list of titles, and you approve it. It is saved in `data/plan/` on your computer. You can also give it your own spreadsheet, syllabus or scripts. More in the [setup guide](SETUP_GUIDE.md#where-the-video-topics-come-from).

### Or by hand

1. Run `SETUP.bat` (Windows) or `./setup.sh` (macOS, Linux).
2. Copy a file from `examples/` to `data/channel.json` and change it.
3. Write your titles in `data/plan/`, then run `npm run plan`. The format is in [SETUP_WITH_CLAUDE.md](SETUP_WITH_CLAUDE.md), steps 3 and 4.
4. Run `npm run selftest` and watch the test video.

## Every day

Start it with `START.bat` or `./start.sh`. The dashboard opens at http://localhost:4100.

- **Keep making videos** makes one video after the other, through your whole plan, until you switch it off. A progress bar shows the step and the time left. A video takes about 8 to 15 minutes.
- **Stop after this one** and **Stop now** are next to the progress bar. After Stop now, the script that was already written is kept for the next start.
- **The wall** shows every planned video. Click one to watch it, pick a thumbnail, change the caption, ask for a change, download it or skip it.
- **Ask me before each post** holds every video until you approve it.
- **Post to Instagram** sends finished videos to Buffer at your times, over up to 24 hours. Buffer posts them even when your computer is off.
- **The order never changes.** Videos are made and posted by number. One that failed or waits for your approval holds back the ones after it, so look in **Problems** and **To approve**. If you take a video back from Buffer and send it again, the waiting posts move so that it goes out before the higher numbers.
- **Start posting now** moves the posts that already wait in Buffer, so the next one goes out in a few minutes and the rest follow. With **or start at** you choose the time. Changing **First post** alone does not move posts that Buffer already has.

## How videos get to Instagram

The app does not log in to Instagram and never sees your Instagram password. It uses one outside service, **Buffer**, which is allowed to post to Instagram for you.

```
Your computer                      Buffer                        Instagram
makes the video  -- API key -->  keeps it until its time  -->  posts it as a reel
```

| Part | What it does | Who sets it up |
|---|---|---|
| **Instagram professional account** | Needed because Instagram does not let other apps post by themselves to personal accounts | You, in the Instagram app (Creator or Business) |
| **Buffer channel** | Connects that Instagram account to Buffer | You, on Buffer's website |
| **Buffer API key** | Lets this app upload videos and schedule posts in your Buffer account | You make it in Buffer and paste it in the dashboard |

You do **not** need a Buffer connector (MCP) in Claude, or a Meta developer account. The app talks to Buffer's API itself, so posting works without Claude. If you do add Buffer as a connector in Claude, you can also ask Claude about your posts and their numbers, but that is an extra.

### Connect it, once

1. In the Instagram app, open the settings for account type and switch to a **professional account**.
2. Make an account at https://buffer.com and connect Instagram at https://publish.buffer.com.
3. At https://publish.buffer.com/settings/api make an API key. Allow **account, posts and assets, read and write**. Without assets, videos cannot be uploaded.
4. Start the studio, paste the key under **Connect Instagram** and press **Connect**. A green dot with your Instagram name shows that it works.
5. Leave **Ask me before each post** on, then switch on **Post to Instagram**.

If Buffer has more than one Instagram account, the app takes the first one it finds. Check the name next to the green dot.

### What happens to each video

1. You approve it (when **Ask me before each post** is on).
2. The app adds the thumbnail you chose as the cover and uploads the video to Buffer.
3. It schedules a reel with the caption, also shown in your feed, with Instagram's AI label.
4. Buffer posts it at its time, even when your computer is off.
5. The app asks Buffer now and then if it went out, and shows the Instagram link.

### Limits

- **Buffer's free plan allows 1,000 requests per channel in 30 days,** and each scheduled post uses at least one. About 20 posts a day can go on all month. At 50 a day it runs out in under three weeks, and posting waits.
- Buffer allows 50 Instagram posts in 24 hours, stories included. You can set up to 100 videos a day, but this app never posts more than 50. The rest stays in stock.
- Buffer's free plan holds 10 waiting posts. The app sends the next ones as places free up, so your computer must be on from time to time.

### When posting does not work

| Message | What to do |
|---|---|
| Buffer did not accept the API key | Make a new key and paste it again |
| The key may not upload media | Make a new key that allows assets, read and write |
| No Instagram account is connected | Connect it on Buffer's website, then press **Check again** |
| This is a personal Instagram account | Switch it to professional, reconnect it in Buffer, then press **Check again** |
| "Look in Buffer first" | The app does not know if the post went out. Check in Buffer, then choose the matching button. This stops double posts |

**To disconnect:** delete the key in Buffer's API settings. The app can then do nothing in your account. Posts that Buffer already holds still go out, so delete those in Buffer too.

### YouTube Shorts too

1. Connect YouTube at https://publish.buffer.com/settings/channels, with the Google account that owns the channel.
2. Switch on **Post to YouTube** in the dashboard. A green dot shows your channel name.

- YouTube gets the same videos in the same order, starting with the first. A video goes there once it is posted or scheduled on Instagram, so you approve it once.
- **Buffer allows only a few Shorts a day:** 1 on the free plan when this was written (December 2026), more on paid plans. The app asks Buffer once a day for the current number, spreads the Shorts and keeps to it. YouTube therefore runs behind Instagram.
- The title is the video's title, the description is the caption, and the Short is marked as made with AI and not made for kids. Buffer cannot set a thumbnail for Shorts.
- A second channel also raises Buffer's free request limit from 1,000 to 2,000 in 30 days, shared by both.

**Not posting to Instagram?** Choose "files only" at setup. No Buffer or Instagram account is needed.

## What people use it for

- A course, from zero to a finished project (AI, coding, music theory)
- One tip a day (cooking, photography, spreadsheets)
- A language, one situation per video
- Explaining a product or an open source project, with your documentation as the source
- Revision videos for a class, with your syllabus as the plan

`examples/` has three complete channels to start from.

## Good to know

- **Check the facts.** Claude Code can be wrong. Watch every video before it goes out, above all for health, money, law or children.
- **AI label.** Posts carry Instagram's AI label, because the voice is computer-made. Please keep it on.
- **Usage.** Many videos a day can reach the limit of your Claude plan. The studio then pauses, shows when the limit resets, and goes on by itself at that time. This also uses the limit you need for other work, so switch it off when you need Claude yourself.
- **Private by default.** Git ignores your videos, plan, history and API key. The dashboard only answers on your own computer. The key is in `data/config.json`: never share that file.
- **What Claude Code may do.** While it makes a video, it can read and write files. It gets no terminal, no web and no connectors.

## Something does not work

| What you see | What to do |
|---|---|
| Anything | `npm run check` lists what is missing |
| "Set up your channel" in the dashboard | There is no plan yet. Do the setup with Claude Code |
| Claude Code does not start | Run `claude` once in a terminal and sign in |
| A tool does not start on Windows | Install the [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe) |
| `./setup.sh`: permission denied | `sh setup.sh` |
| Port 4100 is used by another program | macOS, Linux: `PORT=4200 ./start.sh`. PowerShell: `$env:PORT=4200; node server.mjs --open` |
| A video failed | Open it, read the message, press **Make it again**. More is in `data/log.txt` |

## Limits

It is built for one person, one channel and one computer.

- **One video at a time.** How many you get in a day depends on your computer and the limit of your Claude plan.
- **Your computer must stay awake.** Set sleep to "Never" while it is plugged in. On a Mac, `./start.sh` does this for you.
- **Disk space.** A video needs about 20 MB. Making pauses when less than 5 GB is free.
- **Plain files, no database.** Two studios on one folder would overwrite each other. For several channels, clone the repo once per channel and give each its own `PORT`.
- **Instagram and YouTube Shorts** for posting by itself, and YouTube only next to Instagram. For other sites, use files only and upload by hand.

## Files

| Path | What it is |
|---|---|
| `SETUP_GUIDE.md`, `docs/` | The setup guide and video for people |
| `SETUP_WITH_CLAUDE.md` | The setup that Claude Code follows |
| `setup.mjs` | Installs and checks everything (`--check`, `--selftest`) |
| `server.mjs`, `public/` | The app and its dashboard |
| `engine/` | Voice, sound, drawing and rendering, and the guide for making a video |
| `tools/` | Channel settings and the video plan |
| `data/` | Your channel. Never uploaded |
| `videos/` | Your videos. Never uploaded |

## License

[MIT](LICENSE). Fonts and other people's parts are in [THIRD_PARTY.md](THIRD_PARTY.md).

# Setup guide

https://github.com/user-attachments/assets/d513eb1c-def6-4de9-81e6-9ac2ee58100a

The video is 77 seconds long and has sound. No player above? [Download it](https://github.com/rawat2511/topic-to-video/raw/main/docs/setup-video.mp4). It follows the same five steps as this page.

| Step | What you do | Time it takes |
|---|---|---|
| [1](#step-1-install-four-things) | Install four things | 10 minutes, once |
| [2](#step-2-clone-it-then-ask-claude-code) | Clone the repo and ask Claude Code to set it up | about 10 minutes, mostly waiting |
| [3](#step-3-answer-its-questions) | Answer its questions | 5 to 10 minutes |
| [4](#step-4-connect-instagram) | Connect Instagram, if you want to post by itself | 10 minutes |
| [5](#step-5-start-the-studio) | Start the studio | 1 minute |

## Step 1. Install four things

1. **Claude Code**: https://code.claude.com. Run `claude` once and sign in. It uses your Claude plan.
2. **Node.js 20 or newer**: https://nodejs.org (LTS)
3. **Python 3.10 to 3.13** (3.12 is best): https://www.python.org/downloads
4. **Google Chrome or Edge**: https://www.google.com/chrome

You also need [Git](https://git-scm.com), or download the repo with **Code > Download ZIP**.

- **Windows:** tick "Add python.exe to PATH" in the Python installer.
- **macOS:** `brew install node python@3.12 git`. On an Intel Mac use Python 3.11 or 3.12.
- **Ubuntu, Debian:** `sudo apt install python3 python3-venv git`. Get Node.js from its website if your version is older than 20.

## Step 2. Clone it, then ask Claude Code

In a terminal (PowerShell on Windows), one line at a time:

```
git clone https://github.com/rawat2511/topic-to-video.git
cd topic-to-video
claude
```

Then write to Claude Code:

> Read SETUP_WITH_CLAUDE.md and set this up for me.

It checks your computer, tells you what is missing and installs the tools. Claude Code asks before it runs things.

## Step 3. Answer its questions

| It asks | For example |
|---|---|
| Topic | Strength training at home, without equipment |
| Viewers, and what they know | Busy beginners who have never trained |
| Goal | Finish a 20 minute workout three times a week |
| Course or separate tips | A course, watched in order |
| Tone | Calm and encouraging, a little funny |
| Language and voice | English, a woman's voice |
| Length | 60 seconds |
| Always say, never say | "Stop if it hurts." No promises about weight |
| Look | Robot or none, your colours, floating shapes |
| How many, how often | 40 videos, 2 a day from 7:00 |
| Posting | Instagram, or files only |

If you do not know an answer, write "you choose".

### Where the video topics come from

From you. There is no fixed list in this repo.

1. Claude Code uses your answers to suggest a list of modules, such as "1. Warm up" and "2. Push". You change it until you like it.
2. It writes the video titles for each module and saves them in `data/plan/`.
3. `npm run plan` joins them into one numbered list, `data/roadmap.json`. The studio makes the videos in that order.
4. The script of each video is written when its turn comes.

**You already have a list?** Give Claude Code your spreadsheet (as CSV or Excel), syllabus, document or scripts, and tell it to use those. It is read once: later changes in your spreadsheet do not arrive by themselves.

**More or other topics later?** Open Claude Code in the folder and write, for example, "Add 20 videos about stretching." Videos that were already made keep their numbers. Then restart the studio.

### Ideas

- **Coding:** Python for beginners, one idea a day
- **Cooking:** why food sticks, how to rest a steak
- **Languages:** Spanish for your next trip
- **Your product:** one feature per video
- **School:** a syllabus, one chapter at a time

Three complete examples are in [`examples/`](examples).

## Step 4. Connect Instagram

Skip this if you chose files only.

1. In the Instagram app, switch your account type to **professional** (Creator is fine).
2. Make an account at https://buffer.com and connect your Instagram at https://publish.buffer.com.
3. At https://publish.buffer.com/settings/api make an API key. Allow account, posts and assets, read and write.
4. Do step 5, then paste the key in the dashboard under **Connect Instagram**.

**Never paste the key in a chat, in the code or on GitHub.** You do not need a Buffer connector in Claude. How it works, the limits and the error messages are in the [README](README.md#how-videos-get-to-instagram).

## Step 5. Start the studio

- **Windows:** double-click `START.bat`
- **macOS and Linux:** `./start.sh`

The dashboard opens at http://localhost:4100. Keep the studio window open. On Windows it is minimised in the taskbar. You can close the browser.

1. Switch on **Keep making videos**. It makes one after the other until you switch it off or your Claude plan reaches its limit. A video takes about 8 to 15 minutes.
2. Watch it. Pick a thumbnail, change the caption or ask for a change.
3. Press **Approve this video**. Leave **Ask me before each post** on for the first week.
4. Switch on **Post to Instagram**.

With files only, press **Download video** instead.

## What stays on your computer

- `data/`: your topic, plan, history and API key
- `videos/`: every video you make

Git ignores both folders, so they are not uploaded when you push.

## Something does not work

Run `npm run check`. It lists what is missing. More answers are in the [README](README.md#something-does-not-work), or paste the error into Claude Code in this folder. Never paste your API key.

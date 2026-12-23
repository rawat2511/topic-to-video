// Topic to Video: plans the day, lets Claude Code make each video, and can schedule it on Instagram through Buffer.
// Everything about one channel (topic, tone, voice, look) is in data/channel.json.
// No npm packages needed. Start with: node server.mjs
import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { loadChannel, wordsFor } from './tools/channel.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const WIN = process.platform === 'win32'
const PORT = Number(process.env.PORT || 4100)
const MIN = 60e3
const at = (...p) => path.join(ROOT, ...p)
const pad = (n) => String(n).padStart(4, '0')
const dirOf = (no) => at('videos', pad(no))

// ---------- one studio at a time ----------
// If an older copy of the studio is still open, this newer one takes over. It happens before the saved data is read.
const stamp = () => Math.round(fs.statSync(fileURLToPath(import.meta.url)).mtimeMs)
const BUILD = stamp()
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const running = async () => { try { const j = await (await fetch(`http://127.0.0.1:${PORT}/api/state`, { signal: AbortSignal.timeout(4000) })).json(); return j.settings && j.slots ? j : null } catch { return null } }
const output = (cmd, args) => new Promise((ok) => { let o = ''; const c = spawn(cmd, args, { windowsHide: true }); c.stdout.on('data', (d) => (o += d)); c.on('error', () => ok('')); c.on('close', () => ok(o)) })
export function pidOnPort(text, port) { // from "netstat -ano": the program that listens has the far address 0.0.0.0:0
  for (const l of text.split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f[0] === 'TCP' && f[1]?.endsWith(':' + port) && f[2] === '0.0.0.0:0') return Number(f.at(-1)) || 0 }
  return 0
}
async function takeOver() {
  let old = await running()
  if (!old || old.build === BUILD) return
  console.log('An older copy of the studio is open. Replacing it...')
  for (let i = 0; i < 60 && old?.upcoming?.some((c) => c.status === 'sending'); i++) { await sleep(2000); old = await running() } // never cut off a post on its way
  const pid = WIN ? pidOnPort(await output('netstat', ['-ano', '-p', 'tcp']), PORT) : Number((await output('lsof', ['-ti', `tcp:${PORT}`, '-sTCP:LISTEN'])).trim())
  if (!pid || pid === process.pid) return
  if (WIN) await output('taskkill', ['/PID', String(pid), '/T', '/F']); else try { process.kill(pid) } catch {}
  for (let i = 0; i < 20 && (await running()); i++) await sleep(300)
}
await takeOver()

// ---------- saved data ----------
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return d } }
function writeJson(f, v) { const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(v, null, 1)); fs.renameSync(t, f) }
const CHANNEL = loadChannel(ROOT)
const FILES_ONLY = CHANNEL.publish === 'none'
const titles = readJson(at('data', 'roadmap.json'), [])
const NEEDS_SETUP = !titles.length
const ROADMAP = [...(CHANNEL.intro && titles.length ? [[0, 'Channel intro', 'Start here', 'Intro']] : []), ...titles]
const TITLES = new Map(ROADMAP.map((r) => [r[0], r]))
const SCRIPTS = readJson(at('data', 'scripts.json'), {})
const DEFAULTS = { perDay: 7, firstPost: '09:00', windowHours: 12, daysAhead: 1, make: false, publish: false, youtube: false, approve: true, model: '' }
const state = { items: {}, ...readJson(at('data', 'state.json'), {}) }
state.settings = { ...DEFAULTS, ...CHANNEL.posting, ...state.settings }
const config = readJson(at('data', 'config.json'), {})
const save = () => writeJson(at('data', 'state.json'), state)
const saveConfig = () => writeJson(at('data', 'config.json'), config)
const item = (no) => (state.items[no] ??= { status: 'waiting' })

// Work that was cut off by a restart
for (const it of Object.values(state.items)) {
  if (it.status === 'making') { it.status = 'waiting'; it.step = '' }
  if (it.status === 'waiting') it.error = '' // a fresh start tries again
  // The post may or may not have reached Buffer, so never send it again by itself.
  if (it.status === 'sending') { it.status = 'check'; it.error = 'The app closed while this was being sent. Look in Buffer first, then choose what to do.' }
}
if (fs.existsSync(path.join(dirOf(0), 'video.mp4')) && !state.items[0]) {
  state.items[0] = { status: 'ready', thumb: 1, caption: SCRIPTS['0']?.caption || '', readyAt: Date.now() }
}
save()

let notice = ''
let makingNo = null
let makePausedUntil = 0
const logLine = (no, text) => {
  const line = `${new Date().toLocaleString()}  ${text}\n`
  fsp.mkdir(at('data'), { recursive: true }).then(() => fsp.appendFile(at('data', 'log.txt'), `${no === null ? '' : '#' + no + ' '}${line}`)).catch(() => {})
}

// ---------- the plan ----------
const MAX_PER_DAY = 100
const POST_CAP = 50 // Buffer lets through 50 Instagram posts in 24 hours. More would come back as errors.
const postsOf = (s = state.settings) => Math.min(POST_CAP, Math.max(1, Math.round(s.perDay)))
// Minutes between two posts: spread over the hours chosen, but never closer than this.
function gapOf(s = state.settings) {
  const n = postsOf(s); if (n < 2) return 0
  const closest = n > 25 ? 10 : n > 13 ? 30 : 60, even = Math.floor((s.windowHours * 60) / (s.windowHours >= 24 ? n : n - 1))
  return Math.max(closest, s.windowHours > 14 ? even : Math.min(120, even))
}
export function slotsOf(day, s = state.settings) {
  const n = postsOf(s)
  const gap = gapOf(s)
  const [h, m] = s.firstPost.split(':').map(Number)
  return Array.from({ length: n }, (_, i) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m + i * gap).getTime())
}
// The post times that fall on one calendar day, also those that yesterday's round left after midnight.
const slotsOn = (d, s = state.settings) => [-1, 0].flatMap((k) => slotsOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + k), s)).filter((t) => new Date(t).toDateString() === d.toDateString())
const DONE = ['scheduled', 'posted', 'skipped', 'sending', 'check']
// The k-th video that is not out yet gets the k-th free time, so the watching order never changes.
export function plan(now = Date.now()) {
  const s = state.settings
  const taken = Object.values(state.items).filter((i) => ['scheduled', 'posted', 'sending', 'check'].includes(i.status) && i.dueAt).map((i) => i.dueAt)
  const last = Math.max(0, ...taken)
  const from = Math.max(now + 6 * MIN, last ? last + (Math.min(60, gapOf(s) || 60) - 1) * MIN : 0)
  const times = []
  const d = new Date(now)
  const todo = ROADMAP.filter((r) => !DONE.includes(state.items[r[0]]?.status))
  // Videos are made nonstop, so finished ones can lie many days ahead. Each of them, and the next one to make, gets a day.
  const need = 2 + todo.findLastIndex((r) => ['ready', 'making', 'failed'].includes(state.items[r[0]]?.status))
  for (let k = 0; k <= s.daysAhead || (times.length < Math.min(need, todo.length) && k < 1000); k++) {
    for (const t of slotsOn(new Date(d.getFullYear(), d.getMonth(), d.getDate() + k))) if (t >= from) times.push(t)
  }
  // "Start posting from ..." outside the usual hours: go on from that moment until the usual times begin.
  if (state.extraFrom) {
    const a = new Date(state.extraFrom), day = (k) => slotsOn(new Date(a.getFullYear(), a.getMonth(), a.getDate() + k))
    const gap = (gapOf(s) || 60) * MIN, usual = [...day(0), ...day(1), ...day(2)].find((t) => t >= state.extraFrom)
    for (let t = state.extraFrom; t <= usual - gap / 2; t += gap) if (t >= from) times.push(t)
    times.sort((x, y) => x - y)
  }
  const queue = todo.slice(0, times.length)
  return queue.map((r, i) => ({ no: r[0], at: times[i] }))
}

// ---------- running programs ----------
const PY = WIN ? at('.venv', 'Scripts', 'python.exe') : fs.existsSync(at('.venv', 'bin', 'python')) ? at('.venv', 'bin', 'python') : 'python3'
const children = new Set()
let stopNow = false // set by the Stop now button until the video being made has let go
const killTree = (p) => { if (WIN) spawn('taskkill', ['/pid', String(p.pid), '/T', '/F']); else p.kill('SIGKILL') }
function run(cmd, args, { cwd = ROOT, input, timeout = 20 * MIN, shell = false, onOut, making = false } = {}) {
  if (making && stopNow) return Promise.resolve({ code: 1, out: '', err: 'Stopped.' })
  return new Promise((resolve) => {
    let out = '', err = ''
    let p
    try {
      p = spawn(cmd, args, { cwd, shell, windowsHide: true, env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8', ...config.env } })
    } catch (e) { return resolve({ code: 1, out, err: String(e.message) }) }
    p.making = making; children.add(p)
    const timer = setTimeout(() => { err += '\nStopped: it took too long.'; killTree(p) }, timeout)
    p.stdout.on('data', (d) => { out += d; onOut?.(String(d)) }); p.stderr.on('data', (d) => (err += d))
    p.on('error', (e) => { clearTimeout(timer); children.delete(p); resolve({ code: 1, out, err: err + e.message }) })
    p.on('close', (code) => { clearTimeout(timer); children.delete(p); resolve({ code, out, err }) })
    p.stdin.on('error', () => {}); p.stdin.end(input ?? '')
  })
}
const py = (script, ...args) => run(PY, [at('engine', 'scripts', script), ...args], { making: true })
const tail = (r, n = 1200) => (r.err.trim() || r.out.trim()).slice(-n)

// Finds a Claude Code that starts. The npm copy on Windows can be an empty placeholder, so the native one comes first.
let claudeCmd = null
async function findClaude() {
  if (claudeCmd) return claudeCmd
  const native = path.join(os.homedir(), '.local', 'bin', WIN ? 'claude.exe' : 'claude')
  const tries = process.env.CLAUDE_CMD ? [[process.env.CLAUDE_CMD, false]] : [...(fs.existsSync(native) ? [[native, false]] : []), ['claude', WIN]]
  for (const [cmd, shell] of tries) {
    const r = await run(cmd, ['--version'], { timeout: 60e3, shell })
    if (r.code === 0 && /\d+\.\d+/.test(r.out)) return (claudeCmd = { cmd, shell, version: r.out.trim().split('\n')[0].slice(0, 60) })
  }
  return null
}
const CLAUDE_FIX = `It does not start on this computer. ${WIN ? 'Open PowerShell and run: irm https://claude.ai/install.ps1 | iex' : 'Open a terminal and run: curl -fsSL https://claude.ai/install.sh | bash'}   Then run "claude" once, sign in, and press Check again.`

// Claude Code may read and write files in the video's own folder. It gets no terminal, no web and no connectors.
async function claude(dir, prompt, session) {
  const args = ['-p', '--output-format', 'json', '--permission-mode', 'acceptEdits', '--tools', 'Read,Edit,Write,Glob,Grep', '--strict-mcp-config']
  if (state.settings.model) args.push('--model', state.settings.model)
  if (session) args.push('--resume', session)
  const c = await findClaude()
  if (!c) { checkHealth(); throw Object.assign(new Error('Claude Code: ' + CLAUDE_FIX), { fromClaude: true }) }
  const r = await run(c.cmd, args, { cwd: dir, input: prompt, timeout: 30 * MIN, shell: c.shell, making: true })
  let j; try { j = JSON.parse(r.out.trim().split('\n').pop()) } catch {}
  if (session && /No conversation found/i.test(r.out + r.err)) return claude(dir, `You are finishing one short teaching video in this folder. Read BRIEF.md, GUIDE.md, lines.json and video.js first.\n\n${prompt}`)
  if (!j || j.is_error || r.code) {
    const e = new Error('Claude Code: ' + String(j?.result || tail(r) || 'no answer').slice(0, 500)); e.fromClaude = true; throw e
  }
  return { session: j.session_id }
}

// ---------- making one video ----------
const brief = (no, note) => {
  const [, title, mod, phase] = TITLES.get(no)
  const i = ROADMAP.findIndex((r) => r[0] === no), next = ROADMAP[i + 1], prev = ROADMAP.slice(Math.max(0, i - 8), i)
  const s = SCRIPTS[no]
  const C = CHANNEL, [lo, hi] = wordsFor(C), list = (a) => a.map((x) => '- ' + x).join('\n')
  const place = no === 0 ? `This is the channel intro, the first post. Say who the channel is for, what viewers will be able to do, and how to follow along.\nSome of the videos that follow: ${ROADMAP.slice(1, 9).map((r) => r[1]).join(' | ')}`
    : C.series ? `Part of the series: ${phase}, module "${mod}".\nViewers have just watched: ${prev.map((r) => `${r[0]}. ${r[1]}`).join(' | ') || 'nothing yet'}`
    : `Section: ${phase}, "${mod}". Every video must make sense on its own.`
  const ending = C.series && next ? `The last part (next) names the next video, number ${next[0]}: ${next[1]}` : `The last part (next) is a short call to action: ${C.caption.callToAction}`
  return `# ${no === 0 ? title : `Video ${no}: ${title}`}

${place}
${ending}

## The channel
Name: ${C.name}${C.handle ? ` (${C.handle})` : ''}
Topic: ${C.topic}
Viewers: ${C.audience}. Level: ${C.level}.
${C.goal ? `What they can do in the end: ${C.goal}\n` : ''}Tone: ${C.tone}
Language of the voiceover, on-screen text, thumbnails and caption: ${C.language}
Robot character: ${C.look.character === 'none' ? 'NO. Do not call bot() or hero(). Fill the space with drawings of the topic.' : 'yes, in most scenes and on the thumbnails.'}
Length: about ${C.targetSeconds} seconds, which is ${lo} to ${hi} words.
Caption: ${C.caption.style} End with: ${C.caption.callToAction}${C.caption.hashtags.length ? ` Always use these hashtags: ${C.caption.hashtags.join(' ')}` : ''}
${C.rules.length ? `\nAlways:\n${list(C.rules)}\n` : ''}${C.avoid.length ? `\nNever:\n${list(C.avoid)}\n` : ''}${note ? `\n## What the owner wants changed this time\n${note}\n` : ''}
${s ? `## Voiceover (use it word for word, split into sentences)\n${s.voice}\n\n## Ideas for the visuals\n${s.visuals}\n\n## Caption\n${s.caption}\n\n## Sound ideas\n${s.sound}` : '## Script\nThere is none yet. Write it, and the caption, from the title and the channel details above.'}
`
}
// ---------- progress of the video being made ----------
const STAGES = [/Preparing/, /writing/, /Recording|fixing/, /looking/, /Rendering/]
const PACE = [3e3, 225e3, 300e3, 210e3, 240e3] // first guess per stage; every finished video makes it more exact
let prog = null
const stageTook = () => { prog.took[prog.stage] = Date.now() - prog.since }
function enterStage(no, text) {
  const k = STAGES.findIndex((r) => r.test(text)); if (k < 0) return
  if (prog?.no !== no || k === 0) prog = { no, stage: k, since: Date.now(), took: [], frames: 0, total: 0 }
  else if (k > prog.stage) { stageTook(); Object.assign(prog, { stage: k, since: Date.now() }) }
}
function learnPace() {
  stageTook()
  const old = state.pace || PACE
  state.pace = old.map((v, i) => Math.round(prog.took[i] ? (state.pace ? (v * 2 + prog.took[i]) / 3 : prog.took[i]) : v))
}
function progress(now = Date.now()) {
  if (makingNo === null || prog?.no !== makingNo) return null
  const pace = state.pace || PACE, { stage, since, frames, total } = prog, spent = now - since, usual = pace[stage]
  // Rendering counts real frames. The other stages go by their usual time and slow down when they take longer.
  const part = total ? Math.min(1, frames / total) : spent < usual ? 0.9 * spent / usual : 1 - 0.1 * usual / spent
  const sum = (a) => a.reduce((x, y) => x + y, 0)
  const left = (total && part > 0.05 ? spent / part * (1 - part) : usual * (1 - part)) + sum(pace.slice(stage + 1))
  return { no: makingNo, stage, pct: Math.min(99, Math.round((sum(pace.slice(0, stage)) + usual * part) / sum(pace) * 100)), left: Math.round(left) }
}
const step = (no, text) => { const it = item(no); it.step = text; enterStage(no, text); save(); logLine(no, text) }

async function make(no, note = '') {
  const it = item(no), dir = dirOf(no)
  makingNo = no
  Object.assign(it, { status: 'making', error: '', startedAt: Date.now() })
  try {
    step(no, 'Preparing the folder')
    // Cut off by the usage limit, a stop or a restart after the script was written? Go on from there and save usage.
    const goOn = !note && it.written && ['lines.json', 'video.js', 'engine.js'].every((f) => fs.existsSync(path.join(dir, f)))
    let r = { code: 0 }, session = it.session
    if (!goOn) {
    if (!note) await fsp.rm(dir, { recursive: true, force: true })
    r = await py('new_video.py', dir)
    if (r.code) throw new Error('Could not prepare the folder: ' + tail(r))
    await fsp.writeFile(path.join(dir, 'BRIEF.md'), brief(no, note))
    await fsp.copyFile(at('engine', 'GUIDE.md'), path.join(dir, 'GUIDE.md'))
    await fsp.copyFile(at('engine', 'examples', 'intro', 'video.js'), path.join(dir, 'example_intro_video.js'))
    await fsp.copyFile(at('engine', 'examples', 'intro', 'sfx.txt'), path.join(dir, 'example_intro_sfx.txt'))

    step(no, 'Claude Code is writing the script and the scenes')
    ;({ session } = await claude(dir, `You are making one short teaching video. Work only in this folder. You cannot run programs: the studio app runs the voice, sound and render steps after you.
Read BRIEF.md, then GUIDE.md (sections "The pattern", "Drawing", "Thumbnails"), then video.js, lines.json, sfx.txt and engine.js. example_intro_video.js is a finished video whose drawings you can reuse.
Then write these files:
- lines.json: the voiceover, one sentence per row, in the six parts, in order.
- video.js: tag '${no ? `${CHANNEL.labels.video} ${no}` : 'Intro'}', scenes drawn for THIS topic (replace every starter drawing and text), and exactly 4 thumbnails.
- sfx.txt: sounds that match what appears.
- caption.txt: the Instagram caption with its hashtags, nothing else.
Rules: every fact must be correct. Follow the tone, language and the Always and Never lists in BRIEF.md. Label invented numbers "example numbers" on screen. wd(part, line, word) must name a word that is really spoken in that line, in lower case. No text may overlap other text or the robot. Do not change engine.js or index.html.
${note ? 'Files from the last version are here. Change what the owner asked for in BRIEF.md and keep the rest.' : ''}`))
    Object.assign(it, { written: true, session }); save()
    } else logLine(no, 'Going on with the script from before')

    let spoken = '', sounded = ''
    const text = (f) => fsp.readFile(path.join(dir, f), 'utf8').catch(() => '')
    const steps = async () => {
      const lines = await text('lines.json'), sfx = await text('sfx.txt')
      let r = { code: 0 }
      if (lines !== spoken) {
      r = await py('voice.py', dir)
      if (r.code) return 'voice.py failed on lines.json:\n' + tail(r)
      const len = Number(/length ([\d.]+) s/.exec(r.out)?.[1])
      const top = Math.min(115, Math.round(CHANNEL.targetSeconds * 1.3)) // some room above the wanted length
      if (len >= top + 3) return `The voice is ${len} seconds long. It must stay under ${top} seconds. Cut words in lines.json without dropping a step of the explanation.`
      it.seconds = Math.round(len); spoken = lines; sounded = ''
      }
      if (sfx !== sounded || !sounded) {
        r = await py('audio.py', dir)
        if (r.code) return 'audio.py failed on sfx.txt:\n' + tail(r)
        sounded = sfx
      }
      r = await py('render.py', dir, '--check')
      if (r.code) return 'Drawing errors in video.js:\n' + tail(r)
      if (!fs.existsSync(path.join(dir, 'caption.txt'))) return 'caption.txt is missing. Write it.'
      return ''
    }
    let problem = ''
    for (let k = 0; k < 4; k++) {
      step(no, 'Recording the voice and checking the drawings')
      problem = await steps()
      if (!problem) break
      step(no, 'Claude Code is fixing a problem')
      ;({ session } = await claude(dir, `The studio app ran your files and found this:\n\n${problem}\n\nFix the files.`, session))
    }
    if (problem) throw new Error(problem)

    for (let k = 0; k < 2; k++) {
      step(no, 'Claude Code is looking at the pictures')
      await py('render.py', dir, '--stills'); await py('render.py', dir, 'video', '--thumbs')
      await fsp.rm(path.join(dir, 'REVIEW.txt'), { force: true })
      ;({ session } = await claude(dir, `Look at stills.jpg (two moments of each part, in order) and thumbs.jpg (the 4 thumbnails). Check for: text cut off or overlapping, the robot covering text, empty or generic scenes, drawings that do not explain the topic, wrong facts, thumbnails that are hard to read when small. Fix what is wrong in the files. Then write REVIEW.txt with one line: "OK" if you changed nothing, else "CHANGED". On a second line write the number (1 to 4) of the strongest thumbnail.`, session))
      const rev = await fsp.readFile(path.join(dir, 'REVIEW.txt'), 'utf8').catch(() => 'OK')
      it.thumb = Number(/^\s*([1-4])\s*$/m.exec(rev)?.[1]) || 1
      problem = await steps()
      if (problem) { ;({ session } = await claude(dir, `Your last change broke something:\n\n${problem}\n\nFix the files.`, session)); problem = await steps(); if (problem) throw new Error(problem) }
      if (!/CHANGED/i.test(rev)) break
    }

    step(no, 'Rendering the video')
    for (let k = 0; k < 2; k++) { // a second try costs minutes, making the whole video again costs a lot more
      Object.assign(prog, { frames: 0, total: 0 })
      r = await run(PY, [at('engine', 'scripts', 'render.py'), dir, 'video'], { making: true, onOut: (d) => {
        const t = /frames (\d+)/.exec(d); if (t) prog.total = Number(t[1])
        for (const m of d.matchAll(/drawn (\d+)/g)) prog.frames += Number(m[1])
      } })
      if (!r.code) break
      logLine(no, 'Render try ' + (k + 1) + ' failed: ' + tail(r, 300))
    }
    if (r.code || !fs.existsSync(path.join(dir, 'video.mp4'))) throw new Error('Render failed: ' + tail(r))
    Object.assign(it, { status: 'ready', step: '', approved: false, attempts: 0, version: Date.now(), readyAt: Date.now(), caption: (await fsp.readFile(path.join(dir, 'caption.txt'), 'utf8')).trim() })
    for (const f of ['sp', 'voice.wav', 'mix.wav', 'raw.wav', 'v44.wav', 'l.txt']) fsp.rm(path.join(dir, f), { recursive: true, force: true }).catch(() => {})
    learnPace(); delete it.written; delete it.session
    logLine(no, 'Ready')
  } catch (e) {
    logLine(no, stopNow ? 'Stopped by you' : 'Problem: ' + e.message)
    it.step = ''
    if (stopNow) Object.assign(it, { status: 'waiting', error: '' })
    else if (e.fromClaude) { // sign-in, usage limit or network: wait, do not blame the video
      Object.assign(it, { status: 'waiting', error: e.message }); makePausedUntil = resetTime(e.message) || Date.now() + 30 * MIN
      notice = `${e.message}. Making videos goes on by itself at ${new Date(makePausedUntil).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}.`
    } else {
      delete it.written; delete it.session
      it.attempts = (it.attempts || 0) + 1
      Object.assign(it, { status: it.attempts < 2 ? 'waiting' : 'failed', error: e.message })
    }
  }
  makingNo = null; stopNow = false; save()
}
// "You've hit your 5-hour limit · resets 11:30pm" or "... resets Dec 27, 3pm": when to go on, or 0 if it does not say.
export function resetTime(text, now = Date.now()) {
  const m = /resets?\s+(?:at\s+)?(?:([a-z]{3})[a-z]*\s+(\d{1,2})(?:,|\s+at)?\s+(?:at\s+)?)?(\d{1,2})(?::(\d\d))?\s*([ap])m/i.exec(text)
  if (!m) return 0
  const d = new Date(now); d.setHours((Number(m[3]) % 12) + (/p/i.test(m[5]) ? 12 : 0), Number(m[4] || 0), 0, 0)
  if (m[1]) {
    const mon = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase()) / 3; if (!Number.isInteger(mon) || mon < 0) return 0
    d.setMonth(mon, Number(m[2])); if (d.getTime() < now - 180 * 864e5) d.setFullYear(d.getFullYear() + 1)
  } else if (d.getTime() <= now) d.setDate(d.getDate() + 1)
  const wait = d.getTime() - now
  return wait > 0 && wait < (m[1] ? 8 * 864e5 : 6 * 3600e3) ? d.getTime() + MIN : 0
}
// One video needs about 20 MB. Leave the computer room to work.
const freeGB = () => { try { const f = fs.statfsSync(ROOT); return (f.bavail * f.bsize) / 1e9 } catch { return Infinity } }

// ---------- Buffer ----------
const API = process.env.BUFFER_API || 'https://api.buffer.com'
const UPLOAD = process.env.BUFFER_UPLOAD || 'https://uploads.buffer.com/uploads'
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { Authorization: `Bearer ${config.bufferKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) })
  if (r.status === 401) throw new Error('Buffer did not accept the API key.')
  if (r.status === 429) { publishPausedUntil = Date.now() + 60 * MIN; throw new Error('Buffer says there were too many requests. It is tried again in an hour. The free plan allows 1,000 requests in 30 days.') }
  const j = await r.json().catch(() => ({}))
  if (j.errors?.length) throw new Error('Buffer: ' + j.errors[0].message)
  if (!j.data) throw new Error(`Buffer answered ${r.status}.`)
  return j.data
}
async function findChannel() {
  const a = await gql('query { account { organizations { id name limits { scheduledPosts } } } }')
  for (const o of a.account.organizations) {
    const c = await gql('query($i: ChannelsInput!) { channels(input: $i) { id name service type } }', { i: { organizationId: o.id } })
    const ig = c.channels.find((x) => x.service === 'instagram')
    if (ig) {
      Object.assign(config, { orgId: o.id, limit: o.limits?.scheduledPosts || 10, channelId: ig.id, channelName: ig.name, channelType: ig.type })
      const yt = c.channels.find((x) => x.service === 'youtube')
      if (yt) config.youtube = { ...(config.youtube?.id === yt.id ? config.youtube : {}), id: yt.id, name: yt.name }; else delete config.youtube
      saveConfig()
      return
    }
  }
  delete config.channelId; delete config.channelName; saveConfig()
}
const channelReady = () => !FILES_ONLY && config.bufferKey && config.channelId && config.channelType !== 'profile'

// Sends a file to Buffer. Nothing is posted by this, so it can safely be repeated.
async function upload(no, file) {
  const body = await fsp.readFile(file)
  const b64 = (s) => Buffer.from(s).toString('base64')
  const up = await fetch(UPLOAD, { method: 'POST', body, headers: { Authorization: `Bearer ${config.bufferKey}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream', 'Upload-Length': String(body.length), 'Upload-Metadata': `filename ${b64(`video-${pad(no)}.mp4`)},organizationId ${b64(config.orgId)}` } })
  if (up.status === 403) throw new Error('The Buffer API key may not upload media. Make a new key that has assets:write and assets:read.')
  if (!up.ok) throw new Error(`Buffer refused the upload (${up.status}): ${(await up.text()).slice(0, 200)}`)
  return (await up.json()).id
}
async function publish(no, dueAt) {
  const it = item(no), dir = dirOf(no)
  // Everything before createPost can safely be repeated.
  const c = await run(PY, [at('engine', 'scripts', 'render.py'), dir, 'video', '--add-cover', String(it.thumb || 1)])
  const cover = Number(/cover_ms (\d+)/.exec(c.out)?.[1])
  if (c.code || !cover) throw new Error('Could not add the cover: ' + tail(c))
  const assetId = await upload(no, path.join(dir, 'video-post.mp4'))
  Object.assign(it, { status: 'sending', dueAt }); save()
  let d
  try {
    d = await gql(`mutation($i: CreatePostInput!) { createPost(input: $i) { ... on PostActionSuccess { post { id dueAt status } } ... on MutationError { message } } }`, {
      i: {
        channelId: config.channelId, text: it.caption, schedulingType: 'automatic', mode: 'customScheduled', dueAt: new Date(dueAt).toISOString(),
        assets: [{ video: { id: assetId, metadata: { thumbnailOffset: cover } } }],
        // The voice is computer-made and sounds real, so the post carries Instagram's AI label.
        metadata: { instagram: { type: 'reel', shouldShareToFeed: true, isAiGenerated: true } },
      },
    })
  } catch (e) { // no clear answer: it may have been created
    Object.assign(it, { status: 'check', error: `${e.message} Look in Buffer first: the post may already be there.` }); save(); return
  }
  if (!d.createPost?.post) { Object.assign(it, { status: 'ready' }); delete it.dueAt; throw new Error('Buffer: ' + (d.createPost?.message || 'the post was not created')) }
  Object.assign(it, { status: 'scheduled', postId: d.createPost.post.id, error: '' }); save()
  logLine(no, `Scheduled for ${new Date(dueAt).toLocaleString()}`)
}
// With all = true it also takes over times that were changed in Buffer itself.
async function syncPosts(all = false) {
  const open = Object.entries(state.items).filter(([, i]) => i.status === 'scheduled' && i.postId && (all || i.dueAt < Date.now() - 2 * MIN))
  const tube = Object.entries(state.items).filter(([, i]) => i.yt?.status === 'scheduled' && (all || i.yt.dueAt < Date.now() - 2 * MIN))
  if (!open.length && !tube.length) return
  const d = await gql(`query($i: PostsInput!) { posts(first: 50, input: $i) { edges { node { id status dueAt externalLink error { message } } } } }`, { i: { organizationId: config.orgId, sort: [{ field: 'dueAt', direction: 'desc' }], filter: { channelIds: [config.channelId, ...(tube.length && config.youtube ? [config.youtube.id] : [])], status: ['sent', 'error', ...(all ? ['scheduled', 'sending'] : [])] } } })
  const by = new Map(d.posts.edges.map((e) => [e.node.id, e.node]))
  for (const [no, i] of open) {
    const p = by.get(i.postId); if (!p) continue
    if (p.dueAt) i.dueAt = Date.parse(p.dueAt)
    if (!['sent', 'error'].includes(p.status)) continue
    if (p.status === 'sent') Object.assign(i, { status: 'posted', link: p.externalLink || '', error: '' })
    if (p.status === 'error') Object.assign(i, { status: 'check', error: 'Instagram did not accept it: ' + (p.error?.message || 'no reason given') })
    logLine(no, 'Buffer says: ' + p.status)
  }
  for (const [no, { yt }] of tube) {
    const p = by.get(yt.postId); if (!p) continue
    if (p.dueAt) yt.dueAt = Date.parse(p.dueAt)
    if (p.status === 'sent') Object.assign(yt, { status: 'posted', link: p.externalLink || '', error: '' })
    if (p.status === 'error') { // it did not go out: two more tries, then a person has to look
      const tries = (yt.tries || 0) + 1, error = 'YouTube did not accept it: ' + (p.error?.message || 'no reason given')
      state.items[no].yt = { status: tries < 3 ? 'retry' : 'check', tries, error }
    }
    if (['sent', 'error'].includes(p.status)) logLine(no, 'Buffer says about YouTube: ' + p.status)
  }
  save()
}

const MOVE = 'mutation($i: EditPostInput!) { editPost(input: $i) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }'
// A video that comes back late (taken back, made again, no longer skipped) must not end up behind higher numbers.
// The waiting posts share out the same times again, lowest number first.
async function keepOrder(tube = false) {
  const wait = Object.entries(state.items).map(([no, i]) => [no, tube ? i.yt || {} : i]).filter(([, i]) => i.status === 'scheduled' && i.postId && i.dueAt > Date.now() + 3 * MIN).sort((x, y) => x[0] - y[0])
  // The new times are written down first, so a move that was interrupted is finished and no time gets lost.
  const times = wait.map(([, i]) => i.moveTo || i.dueAt).sort((x, y) => x - y)
  if (wait.every(([, i], k) => i.dueAt === times[k])) return
  wait.forEach(([, i], k) => { i.moveTo = times[k] }); save()
  try {
    for (const [no, i] of wait) {
      if (i.dueAt !== i.moveTo && i.moveTo > Date.now() + MIN) {
        const d = await gql(MOVE, { i: { id: i.postId, mode: 'customScheduled', dueAt: new Date(i.moveTo).toISOString() } })
        if (!d.editPost?.post) throw new Error('Buffer did not move video ' + no + ': ' + (d.editPost?.message || 'no reason given'))
        i.dueAt = i.moveTo; logLine(no, 'Moved to ' + new Date(i.dueAt).toLocaleString() + ' to keep the order')
      }
      delete i.moveTo; save()
    }
  } catch (e) { if (tube) tubePausedUntil = Date.now() + 30 * MIN; else publishPausedUntil = Math.max(publishPausedUntil, Date.now() + 10 * MIN); throw e }
}

// ---------- YouTube Shorts ----------
// YouTube is a line of its own: the same videos in the same order, but only as many a day as Buffer allows there
// (free plan: 1). A video goes to YouTube once it is posted or scheduled on Instagram, so approving it once is enough.
let tubePausedUntil = 0, tubeBusy = false
const TUBE_DAY = 24 * 60 * MIN + 15 * MIN // Buffer counts 24 hours to the second, from the moment a Short really went out
const tubeReady = () => channelReady() && !!config.youtube?.id
const tubeLimit = () => config.youtube?.limit === null ? 50 : config.youtube?.limit ?? 1
async function readTubeLimit() {
  const d = await gql('query($i: DailyPostingLimitsInput!) { dailyPostingLimits(input: $i) { channelId limit } }', { i: { channelIds: [config.youtube.id] } })
  const l = d.dailyPostingLimits?.find((x) => x.channelId === config.youtube.id)
  if (l) Object.assign(config.youtube, { limit: l.limit }) // null: no limit
}
const nextTube = () => {
  const items = ROADMAP.map((r) => [r[0], state.items[r[0]]]).filter(([, i]) => i)
  const next = items.find(([no, i]) => ['scheduled', 'posted'].includes(i.status) && (!i.yt || i.yt.status === 'retry') && fs.existsSync(path.join(dirOf(no), 'video.mp4')))
  const limit = tubeLimit(); if (!next || limit < 1) return null
  const out = items.map(([, i]) => i.yt).filter((y) => y?.dueAt && ['scheduled', 'posted', 'check'].includes(y.status)).map((y) => y.dueAt).sort((a, b) => b - a)
  // Spread over the day, and never more than the limit in any 24 hours.
  const at = Math.max(Date.now() + 8 * MIN, out.length ? out[0] + TUBE_DAY / limit : 0, out[limit - 1] ? out[limit - 1] + TUBE_DAY : 0)
  return { no: next[0], at: Math.ceil(at / MIN) * MIN, waiting: items.filter(([, i]) => i.yt?.status === 'scheduled' && i.yt.dueAt > Date.now()).length, back: items.some(([no, i]) => no > next[0] && i.yt?.status === 'scheduled' && i.yt.dueAt > Date.now()) }
}
async function publishTube(no, dueAt) {
  const it = item(no), tries = it.yt?.tries
  const assetId = await upload(no, path.join(dirOf(no), 'video.mp4'))
  if (!['scheduled', 'posted'].includes(it.status) || !state.settings.youtube) return // taken back or switched off meanwhile
  const plain = (s) => s.replace(/[<>]/g, '') // YouTube refuses these two signs
  it.yt = { status: 'check', dueAt, tries, error: 'The studio stopped while sending it. Look in Buffer first: the Short may already be there.' }; save()
  let d
  try {
    d = await gql(`mutation($i: CreatePostInput!) { createPost(input: $i) { ... on PostActionSuccess { post { id dueAt status } } ... on MutationError { message } } }`, {
      i: {
        channelId: config.youtube.id, text: plain(it.caption || '').slice(0, 4900), schedulingType: 'automatic', mode: 'customScheduled', dueAt: new Date(dueAt).toISOString(),
        assets: [{ video: { id: assetId } }],
        metadata: { youtube: { type: 'short', title: plain((Number(no) === 0 && it.caption?.split('\n')[0].trim()) || TITLES.get(Number(no))[1]).slice(0, 100), categoryId: CHANNEL.youtubeCategory || '27', privacy: 'public', madeForKids: false, isAiGenerated: true } },
      },
    })
  } catch (e) { it.yt.error = `${e.message} Look in Buffer first: the Short may already be there.`; save(); throw e }
  if (!d.createPost?.post) { const m = d.createPost?.message || 'the Short was not created'; it.yt = { status: 'retry', tries, error: m }; tubePausedUntil = Date.now() + 360 * MIN; throw new Error('Buffer: ' + m) }
  it.yt = { status: 'scheduled', postId: d.createPost.post.id, dueAt, tries, error: '' }; save()
  logLine(no, `YouTube: scheduled for ${new Date(dueAt).toLocaleString()}`)
}
async function tickTube() {
  if (tubeBusy || publishing || !tubeReady() || !state.settings.youtube || Date.now() < Math.max(tubePausedUntil, publishPausedUntil) || !lastSync) return
  tubeBusy = true
  try {
    if (!(Date.now() - config.youtube.limitAt < 24 * 60 * MIN)) { // once a day; when Buffer gives no answer, the last known number stays
      config.youtube.limitAt = Date.now(); await readTubeLimit().catch((e) => logLine('YouTube', e.message)); saveConfig()
    }
    await keepOrder(true)
    const n = nextTube()
    // Three days wait in Buffer, so YouTube goes on for a while when this computer is off.
    // One that comes back late goes at once, so that keepOrder can put it before the higher numbers.
    if (n && n.waiting < (n.back ? config.limit || 10 : Math.min(config.limit || 10, 3 * tubeLimit()))) await publishTube(n.no, n.at)
  } catch (e) { notice = 'YouTube: ' + e.message; tubePausedUntil = Math.max(tubePausedUntil, Date.now() + 30 * MIN); logLine('YouTube', e.message); save() } finally { tubeBusy = false }
}

// ---------- the two loops ----------
let making = false, publishing = false, lastSync = 0
var publishPausedUntil = 0
async function tickMake() {
  if (making || !state.settings.make || Date.now() < makePausedUntil) return
  if (makePausedUntil) { makePausedUntil = 0; if (/goes on by itself|more room/.test(notice)) notice = '' } // the pause is over
  // Nonstop, in watching order, until it is switched off or Claude Code reaches its limit.
  const no = ROADMAP.find((r) => ['waiting', undefined].includes(state.items[r[0]]?.status))?.[0]
  if (no === undefined) return
  if (freeGB() < 5) { notice = 'Less than 5 GB is free on this disk. Making videos waits until there is more room.'; makePausedUntil = Date.now() + 30 * MIN; return }
  const next = { no }
  making = true
  try { await make(next.no, state.items[next.no]?.note || '') } finally { if (item(next.no).status === 'ready') delete item(next.no).note; making = false; save(); setTimeout(tickMake, 500) }
}
async function tickPublish() {
  if (publishing || !channelReady()) return
  publishing = true
  try {
    // Every look costs one of Buffer's monthly requests, so: once at the start, then every 2 hours.
    if (Date.now() - lastSync > 120 * MIN) { const first = !lastSync; lastSync = Date.now(); await syncPosts(first) }
    if (!state.settings.publish || Date.now() < publishPausedUntil) return
    await keepOrder()
    const waitingInBuffer = Object.values(state.items).filter((i) => i.status === 'scheduled' && i.dueAt > Date.now() - 5 * MIN).length
    const p = plan()[0]
    const it = p && state.items[p.no]
    // Strictly in order: a video that is not ready holds the ones after it.
    if (it?.status === 'ready' && p.at < new Date().setHours(24 * (state.settings.daysAhead + 1), 0, 0, 0) && (!state.settings.approve || it.approved) && waitingInBuffer < (config.limit || 10) && Object.values(state.items).filter((i) => ['scheduled', 'posted', 'sending', 'check'].includes(i.status) && Math.abs(i.dueAt - p.at) < 24 * 60 * MIN).length < POST_CAP) {
      try { await publish(p.no, p.at) } catch (e) { it.error = e.message; notice = e.message; publishPausedUntil = Math.max(publishPausedUntil, Date.now() + 10 * MIN); logLine(p.no, e.message); save() }
    }
  } catch (e) { notice = e.message } finally { publishing = false }
}

// ---------- health ----------
let health = []
async function checkHealth() {
  claudeCmd = null
  const v = async (name, cmd, args, fix) => { const r = await run(cmd, args, { timeout: 60e3 }); return { name, ok: r.code === 0, detail: r.code === 0 ? (r.out || r.err).trim().split('\n')[0].slice(0, 60) : fix } }
  health = await Promise.all([
    findClaude().then((c) => ({ name: 'Claude Code', ok: !!c, detail: c?.version || CLAUDE_FIX })),
    v('Python tools', PY, ['-c', 'import kokoro_onnx,soundfile,playwright,PIL,imageio_ffmpeg;print("ready")'], WIN ? 'Run SETUP.bat.' : 'Run ./setup.sh in a terminal.'),
  ])
  return health
}

// ---------- web server (this computer only) ----------
const view = () => {
  const now = Date.now(), planned = plan(now)
  const card = (no, dueAt) => {
    const it = state.items[no] || { status: 'waiting' }, [, title, mod, phase] = TITLES.get(Number(no)) || [no, 'Not in the plan any more', '', '']
    const has = (f) => fs.existsSync(path.join(dirOf(no), f))
    const { status, step: st, error, thumb, caption, approved, link, seconds, version, attempts } = it
    return { no: Number(no), title, module: mod, phase, at: dueAt ?? it.dueAt ?? null, status, step: st, error, thumb: thumb || 1, caption, approved, link, seconds, attempts, yt: it.yt && { status: it.yt.status, at: it.yt.dueAt || null, link: it.yt.link, error: it.yt.error }, v: version || 0, hasVideo: status !== 'making' && has('video.mp4'), hasThumbs: status !== 'making' && has('video-thumb-1.jpg') }
  }
  const items = Object.entries(state.items)
  const upcoming = [...items.filter(([, i]) => ['scheduled', 'sending'].includes(i.status)).map(([n]) => card(n)), ...planned.map((p) => card(p.no, p.at))].sort((a, b) => a.at - b.at)
  return {
    channel: { name: CHANNEL.name, filesOnly: FILES_ONLY }, needsSetup: NEEDS_SETUP, stopping: stopNow, maxPerDay: MAX_PER_DAY, progress: progress(now), build: BUILD, updated: stamp() !== BUILD, settings: state.settings, now, upcoming,
    posted: items.filter(([, i]) => i.status === 'posted').map(([n]) => card(n)).sort((a, b) => b.at - a.at),
    problems: items.filter(([, i]) => ['failed', 'check'].includes(i.status) || i.yt?.status === 'check').map(([n]) => card(n)),
    skipped: items.filter(([, i]) => i.status === 'skipped').map(([n]) => card(n)),
    slots: slotsOn(new Date(now)), gap: gapOf(), lastAt: slotsOf(new Date(now)).at(-1), postCap: POST_CAP, total: ROADMAP.length - 1, making: makingNo, notice, makePausedUntil: makePausedUntil > now ? makePausedUntil : 0,
    buffer: { key: !!config.bufferKey, channel: config.channelName || '', personal: config.channelType === 'profile', limit: config.limit || 10 }, health,
    youtube: { channel: config.youtube?.name || '', limit: tubeLimit(), next: tubeReady() ? (([no, i] = []) => i ? { no: Number(no), at: i.yt.dueAt, sent: true } : nextTube())(items.filter(([, i]) => i.yt?.status === 'scheduled' && i.yt.dueAt > now).sort((a, b) => a[1].yt.dueAt - b[1].yt.dueAt)[0]) : null },
  }
}
const pad2 = (n) => String(n).padStart(2, '0')
const bad = (m) => Object.assign(new Error(m), { user: true })
const actions = {
  settings(b) {
    const s = state.settings, num = (v, a, z) => { const n = Number(v); if (!(n >= a && n <= z)) throw bad(`Choose a number from ${a} to ${z}.`); return Math.round(n) }
    if ('perDay' in b) s.perDay = num(b.perDay, 1, MAX_PER_DAY)
    if ('windowHours' in b) s.windowHours = num(b.windowHours, 1, 24)
    if ('daysAhead' in b) s.daysAhead = num(b.daysAhead, 0, 3)
    if ('firstPost' in b) { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.firstPost)) throw bad('Choose a time.'); s.firstPost = b.firstPost }
    for (const k of ['make', 'approve']) if (k in b) s[k] = !!b[k]
    if ('publish' in b) { if (b.publish && FILES_ONLY) throw bad('This channel makes files only. Set "publish" to "buffer" in data/channel.json and restart to post by itself.'); if (b.publish && !channelReady()) throw bad('Connect Instagram first.'); s.publish = !!b.publish }
    if ('model' in b) { if (!/^[\w.\-]{0,60}$/.test(b.model)) throw bad('That is not a model name.'); s.model = b.model }
    if (b.make) { makePausedUntil = 0; notice = '' }
    if (b.publish) publishPausedUntil = 0
  },
  async buffer(b) {
    if (b.key) { if (!/^[\x21-\x7e]{10,400}$/.test(b.key.trim())) throw bad('That does not look like a Buffer API key.'); config.bufferKey = b.key.trim() }
    if (!config.bufferKey) throw bad('Paste your Buffer API key.')
    try { await findChannel() } catch (e) { if (b.key) { delete config.bufferKey; saveConfig() } throw bad(e.message) }
    saveConfig(); notice = ''
    if (!config.channelId) throw bad('The key works, but no Instagram account is connected in Buffer yet. Connect it at publish.buffer.com, then press Check again.')
    if (config.channelType === 'profile') throw bad('This is a personal Instagram account. Change it to a professional account in the Instagram app, reconnect it in Buffer, then press Check again.')
  },
  async youtube(b) {
    if (!b.on) { state.settings.youtube = false; return }
    if (!channelReady()) throw bad('Connect Instagram first.')
    if (!config.youtube) await findChannel().catch((e) => { throw bad(e.message) })
    if (!config.youtube) throw bad('YouTube is not connected in Buffer yet. Open publish.buffer.com/settings/channels, connect YouTube with the Google account that owns your channel, then switch this on again.')
    state.settings.youtube = true; tubePausedUntil = 0
  },
  async health() {
    const h = await checkHealth()
    if (h.every((x) => x.ok)) { // fixed: carry on at once
      makePausedUntil = 0; notice = ''
      for (const it of Object.values(state.items)) if (it.status === 'waiting') it.error = ''
    }
  },
  async item(b) {
    const no = Number(b.no); if (!TITLES.has(no)) throw bad('No such video.')
    const it = item(no), busy = ['making', 'sending'].includes(it.status)
    const need = (...s) => { if (!s.includes(it.status)) throw bad('That cannot be done at this moment. Refresh and look again.') }
    if (b.do === 'thumb') { need('ready'); it.thumb = Math.min(4, Math.max(1, Number(b.value) || 1)) }
    else if (b.do === 'caption') { need('ready'); const t = String(b.value || '').trim(); if (t.length > 2200) throw bad('Instagram captions can have 2,200 characters at most.'); it.caption = t }
    else if (b.do === 'approve') { need('ready'); it.approved = !!b.value }
    else if (b.do === 'used') { need('ready'); if (!FILES_ONLY) throw bad('This studio posts by itself.'); Object.assign(it, { status: 'posted', dueAt: Date.now(), link: '' }) }
    else if (b.do === 'skip') { if (busy || ['scheduled', 'posted'].includes(it.status)) need(); it.before = fs.existsSync(path.join(dirOf(no), 'video.mp4')) ? 'ready' : 'waiting'; it.status = 'skipped' }
    else if (b.do === 'unskip') { need('skipped'); it.status = it.before || 'waiting' }
    else if (b.do === 'remake') { need('ready', 'failed', 'check'); if (it.postId) throw bad('Take it back from Buffer first.'); delete it.written; delete it.session; Object.assign(it, { status: 'waiting', attempts: 0, error: '', note: String(b.value || '').slice(0, 2000) }); delete it.dueAt }
    else if (b.do === 'ytthere') { if (it.yt?.status === 'check') it.yt = { ...it.yt, status: 'posted', error: '' } }
    else if (b.do === 'ytagain') { if (it.yt?.status === 'check') delete it.yt }
    else if (b.do === 'takeback') {
      need('scheduled')
      if (tubeBusy) throw bad('A video is being sent to YouTube at this moment. Try again in a minute.')
      if (it.yt?.status === 'scheduled' && it.yt.dueAt > Date.now()) { // the same video waits for YouTube too
        const y = await gql('mutation($i: DeletePostInput!) { deletePost(input: $i) { __typename ... on MutationError { message } } }', { i: { id: it.yt.postId } })
        if (y.deletePost?.message) throw bad('Buffer: ' + y.deletePost.message)
        delete it.yt; save()
      }
      const d = await gql('mutation($i: DeletePostInput!) { deletePost(input: $i) { __typename ... on MutationError { message } } }', { i: { id: it.postId } })
      if (d.deletePost?.message) throw bad('Buffer: ' + d.deletePost.message)
      Object.assign(it, { status: 'ready', approved: false }); delete it.postId; delete it.dueAt; delete it.moveTo
      state.settings.publish = false; notice = 'Publishing is switched off, so this video is not sent again. Switch it on when you are done.'
    } else if (b.do === 'itsthere') { need('check'); Object.assign(it, { status: 'posted', error: '' }) }
    else if (b.do === 'notthere') { need('check'); Object.assign(it, { status: 'ready', error: '' }); delete it.postId; delete it.dueAt }
    else throw bad('Unknown action.')
  },
  dismiss() { notice = '' },
  // Moves the posts that wait in Buffer, in order, so that the first goes out now or at the time given.
  async startFrom(b) {
    const s = state.settings, now = Date.now(), clock = (t) => new Date(t).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })
    if (!channelReady()) throw bad('Connect Instagram first.')
    if (!s.publish) throw bad('Switch on Post to Instagram first.')
    if (b.at && !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.at)) throw bad('Choose a time.')
    if (publishing) throw bad('A video is being sent to Buffer at this moment. Try again in a minute.')
    publishing = true
    let moved = 0
    try {
      await syncPosts(true); lastSync = Date.now()
      const wait = Object.entries(state.items).filter(([, i]) => i.status === 'scheduled' && i.postId && i.dueAt > now).sort((x, y) => x[0] - y[0]) // by video number
      const soonest = Math.ceil((now + (wait.length ? 2 : 7) * MIN) / MIN) * MIN // a new video still has to be uploaded
      let t = soonest
      if (b.at) { const d = new Date(now), [h, m] = b.at.split(':'); d.setHours(h, m, 0, 0); t = d.getTime(); if (t < now - 5 * MIN) t += 864e5; t = Math.max(t, soonest) }
      const gap = (gapOf(s) || 60) * MIN
      const out = Object.values(state.items).filter((i) => ['posted', 'check', 'sending'].includes(i.status) && i.dueAt > t - 864e5).length
      if (out + wait.length > POST_CAP) throw bad(`${out} posts went out in the last 24 hours. With the waiting ones that is more than the ${POST_CAP} Buffer allows. Choose a later time.`)
      for (const [no, i] of wait) {
        delete i.moveTo
        const at = t + moved * gap
        if (Math.abs(at - i.dueAt) >= MIN) {
          const d = await gql(MOVE, { i: { id: i.postId, mode: 'customScheduled', dueAt: new Date(at).toISOString() } })
          if (!d.editPost?.post) throw new Error(d.editPost?.message || 'Buffer did not move the post.')
          i.dueAt = at; logLine(no, 'Moved to ' + clock(at)); save()
        }
        moved++
      }
      // Posting day and night: the whole plan follows this time. With fixed hours those stay, and only the gap until then is filled.
      if (s.windowHours >= 24) { const d = new Date(t); s.firstPost = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) } else state.extraFrom = t
      publishPausedUntil = 0; notice = ''
    } catch (e) { throw e.user ? e : bad(`${moved ? `${moved} posts were moved, then it stopped: ` : ''}${e.message}`) } finally { publishing = false; save() }
  },
  stop() { // stop at once; the script of the video being made is kept
    state.settings.make = false
    if (makingNo !== null) { stopNow = true; for (const p of children) if (p.making) killTree(p) }
  },
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' }
function sendFile(req, res, file, cache) {
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end() }
    const h = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': cache ? 'max-age=86400' : 'no-store' }
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
    if (m && (m[1] || m[2])) {
      const a = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2])), z = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1
      if (a > z || a >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end() }
      res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${st.size}`, 'Content-Length': z - a + 1 }); return fs.createReadStream(file, { start: a, end: z }).pipe(res)
    }
    res.writeHead(200, { ...h, 'Content-Length': st.size }); fs.createReadStream(file).pipe(res)
  })
}
const server = http.createServer(async (req, res) => {
  const host = (req.headers.host || '').split(':')[0]
  if (!['localhost', '127.0.0.1'].includes(host)) { res.writeHead(403); return res.end() }
  const url = new URL(req.url, 'http://localhost')
  const json = (c, v) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(v)) }
  if (req.method === 'GET') {
    if (url.pathname === '/') return sendFile(req, res, at('public', 'index.html'))
    if (url.pathname === '/api/state') return json(200, view())
    if (/^\/fonts\/[am]\.woff2$/.test(url.pathname)) return sendFile(req, res, at('engine', 'assets', path.basename(url.pathname)), true)
    const m = /^\/v\/(\d{4})\/(video\.mp4|video-thumb-[1-4]\.jpg)$/.exec(url.pathname)
    if (m) return sendFile(req, res, at('videos', m[1], m[2]), true)
    res.writeHead(404); return res.end()
  }
  // Another website open in the browser must not be able to press buttons here.
  if (req.method !== 'POST' || req.headers['x-studio'] !== '1') { res.writeHead(403); return res.end() }
  const act = Object.hasOwn(actions, url.pathname.slice(5)) && url.pathname.startsWith('/api/') ? actions[url.pathname.slice(5)] : null
  if (!act) return json(404, { error: 'Not found' })
  let raw = ''
  for await (const c of req) { raw += c; if (raw.length > 1e5) return json(413, { error: 'Too long' }) }
  try { await act(JSON.parse(raw || '{}')); save(); json(200, view()) } catch (e) { json(e.user ? 400 : 500, { error: e.message, state: view() }) }
})
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `The studio is already running: http://localhost:${PORT}\nYou can close this window.` : e.message); process.exit(1) })
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Topic to Video: http://localhost:${PORT}\nKeep this window open while videos are being made. Press Ctrl+C to stop.`)
  if (process.argv.includes('--open')) { const u = `http://localhost:${PORT}`; const c = WIN ? spawn('cmd', ['/c', 'start', '', u], { windowsHide: true }) : spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [u], { stdio: 'ignore' }); c.on('error', () => {}) }
  checkHealth()
  setInterval(tickMake, 5000); setInterval(tickPublish, Number(process.env.PUBLISH_EVERY || 15000)); setInterval(tickTube, Number(process.env.PUBLISH_EVERY || 20000))
})
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { stopNow = true; for (const c of children) killTree(c); setTimeout(() => process.exit(0), 300) })

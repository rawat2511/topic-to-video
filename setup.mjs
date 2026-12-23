// One setup for Windows, macOS and Linux.
//   node setup.mjs             installs what the studio needs into this folder
//   node setup.mjs --check     only looks, changes nothing
//   node setup.mjs --selftest  makes a short test video, without Claude Code and without posting
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadChannel } from './tools/channel.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url)), at = (...p) => path.join(ROOT, ...p)
const WIN = process.platform === 'win32', MAC = process.platform === 'darwin', arg = process.argv[2] || ''
const PY = WIN ? at('.venv', 'Scripts', 'python.exe') : at('.venv', 'bin', 'python')
const env = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' }
const quiet = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, env, ...o }); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() } }
const loud = (cmd, args, o = {}) => spawnSync(cmd, args, { stdio: 'inherit', env, ...o }).status === 0
let missing = 0
const good = (t) => console.log('  OK       ' + t), warn = (t) => console.log('  NOTE     ' + t), no = (t) => { missing++; console.log('  MISSING  ' + t) }
const stop = (t) => { console.error('\n' + t); process.exit(1) }

const TOOLS = 'import kokoro_onnx,soundfile,playwright,PIL,imageio_ffmpeg'
// Uses the same order as engine/scripts/render.py: Chrome, Edge, then Playwright's own Chromium.
const BROWSER = `import shutil
from playwright.sync_api import sync_playwright as P
with P() as p:
    e=shutil.which('google-chrome') or shutil.which('chromium')
    for o in ([{'executable_path':e}] if e else [{'channel':'chrome'},{'channel':'msedge'},{}]):
        try:
            b=p.chromium.launch(**o);print(b.version);b.close();break
        except Exception:pass
    else:raise SystemExit(1)`

function findPython() {
  const v = ['3.12', '3.13', '3.11', '3.10']
  const tries = [...(WIN ? v.map((x) => ['py', '-' + x]) : v.map((x) => ['python' + x])), ['python3'], ['python']]
  for (const [cmd, ...a] of tries) if (quiet(cmd, [...a, '-c', 'import sys;sys.exit(0 if (3,10)<=sys.version_info[:2]<(3,14) else 1)']).ok) return [cmd, ...a]
  return null
}
function claude() {
  const native = path.join(os.homedir(), '.local', 'bin', WIN ? 'claude.exe' : 'claude')
  for (const [c, shell] of [...(fs.existsSync(native) ? [[native, false]] : []), ['claude', WIN]]) { const r = quiet(c, ['--version'], { shell }); if (r.ok && /\d+\.\d+/.test(r.out)) return r.out.split('\n')[0] }
  return ''
}
function check() {
  console.log('\nWhat this computer has\n')
  good('Node.js ' + process.versions.node)
  if (!fs.existsSync(PY)) no('Python tools. Run setup: ' + (WIN ? 'SETUP.bat' : './setup.sh'))
  else {
    const t = quiet(PY, ['-c', TOOLS]); t.ok ? good('Python tools') : no('A Python tool does not start: ' + t.out.split('\n').pop())
    if (t.ok) { const b = quiet(PY, ['-c', BROWSER]); b.ok ? good('Browser ' + b.out) : no('A browser. Install Google Chrome, or run setup again') }
  }
  const m = path.join(os.homedir(), '.cache', 'kokoro')
  ;['kokoro-v1.0.int8.onnx', 'voices-v1.0.bin'].every((f) => fs.existsSync(path.join(m, f))) ? good('Voice model') : no('The voice model. Run setup')
  const c = claude()
  c ? good('Claude Code ' + c) : no('Claude Code. Install it from https://code.claude.com, run "claude" once and sign in')
  let n = 0; try { n = JSON.parse(fs.readFileSync(at('data', 'roadmap.json'), 'utf8')).length } catch {}
  if (fs.existsSync(at('data', 'channel.json'))) { const ch = loadChannel(ROOT); good(`Channel: ${ch.name}, ${ch.publish === 'none' ? 'makes files only' : 'posts through Buffer'}`) } else warn('No channel yet. Open Claude Code here and write: Read SETUP_WITH_CLAUDE.md and set this up for me')
  n ? good(`Plan: ${n} videos`) : warn('No video plan yet (data/roadmap.json)')
  console.log(missing ? `\n${missing} thing(s) missing.` : '\nEverything the studio needs is here.')
}

if (Number(process.versions.node.split('.')[0]) < 20) stop('Node.js 20 or later is needed. This is ' + process.versions.node + '. Get it from https://nodejs.org')
if (arg === '--check') { check(); process.exit(missing ? 1 : 0) }

if (arg === '--selftest') {
  if (!fs.existsSync(PY)) stop('Run setup first.')
  const dir = at('videos', '_selftest'); fs.rmSync(dir, { recursive: true, force: true })
  for (const [say, ...a] of [['Preparing', 'new_video.py', dir], ['Voice', 'voice.py', dir], ['Sound', 'audio.py', dir], ['Checking the drawings', 'render.py', dir, '--check'], ['Rendering, this takes some minutes', 'render.py', dir, 'video'], ['Adding a cover', 'render.py', dir, 'video', '--add-cover', '1']]) {
    console.log('\n' + say)
    if (!loud(PY, [at('engine', 'scripts', a[0]), ...a.slice(1)], { stdio: ['ignore', 'ignore', 'inherit'] })) stop(say + ' did not work. Read the lines above.')
  }
  console.log(`\nIt works. Watch the test video: ${path.join(dir, 'video.mp4')}`)
  process.exit(0)
}
if (arg) stop('Unknown option: ' + arg)

console.log('\nSetting up the studio. The first time needs a few minutes and about 1 GB of space.\n')
if (!fs.existsSync(PY) || !quiet(PY, ['-c', 'print(1)']).ok) {
  const p = findPython()
  if (!p) stop('Python 3.10 to 3.13 is missing.\n' + (WIN ? 'Install 3.12 from https://www.python.org/downloads/' : MAC ? 'Install it with: brew install python@3.12   or from https://www.python.org/downloads/' : 'On Ubuntu or Debian: sudo apt install python3 python3-venv') + '\nThen run setup again.')
  console.log('Making the Python folder (.venv)')
  if (!loud(p[0], [...p.slice(1), '-m', 'venv', at('.venv')])) stop('The Python folder could not be made.' + (WIN || MAC ? '' : ' On Ubuntu or Debian: sudo apt install python3-venv, then run setup again.'))
}
console.log('Installing the voice, picture and video tools')
loud(PY, ['-m', 'pip', 'install', '-q', '--disable-pip-version-check', '--upgrade', 'pip'])
if (!loud(PY, ['-m', 'pip', 'install', '-q', '--disable-pip-version-check', '-r', at('requirements.txt')])) stop('The installation failed. Read the lines above.' + (MAC && process.arch === 'x64' ? '\nOn an Intel Mac, use Python 3.11 or 3.12: newer versions have no voice package for it.' : ''))
const t = quiet(PY, ['-c', TOOLS])
if (!t.ok) stop('A tool does not start:\n' + t.out + (WIN ? '\nInstalling this usually fixes it: https://aka.ms/vs/17/release/vc_redist.x64.exe' : ''))
if (!quiet(PY, ['-c', BROWSER]).ok) {
  console.log('No Chrome or Edge found. Getting a browser just for the studio')
  if (!loud(PY, ['-m', 'playwright', 'install', 'chromium']) || !quiet(PY, ['-c', BROWSER]).ok) warn('The browser does not start yet. Install Google Chrome' + (WIN || MAC ? '' : `, or run: sudo ${PY} -m playwright install-deps chromium`))
}
console.log('Getting the voice model (once, about 120 MB)')
if (!loud(PY, [at('engine', 'scripts', 'voice.py'), '--download'])) stop('The voice model could not be downloaded. Check the internet connection and run setup again.')
check()
console.log(`\nNext: ${fs.existsSync(at('data', 'roadmap.json')) ? (WIN ? 'double-click START.bat' : './start.sh') : 'open Claude Code in this folder and write:  Read SETUP_WITH_CLAUDE.md and set this up for me'}`)

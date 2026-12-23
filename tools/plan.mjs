// Joins data/plan/*.json (in file name order) into data/roadmap.json, the numbered list of videos.
// Each file: {"phase": "...", "module": "...", "titles": ["...", "..."]}  or a list of those.
// Run: npm run plan
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(ROOT, 'data', ...p)
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { if (e.code === 'ENOENT') return d; console.error(`${f}: ${e.message}`); process.exit(1) } }
const files = fs.existsSync(at('plan')) ? fs.readdirSync(at('plan')).filter((f) => f.endsWith('.json')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : []
if (!files.length) { console.error('No files in data/plan. See SETUP_WITH_CLAUDE.md, step 4.'); process.exit(1) }

const rows = [], seen = new Map(), bad = []
for (const f of files) for (const m of [read(at('plan', f))].flat()) {
  if (!m?.phase || !m.module || !Array.isArray(m.titles)) { bad.push(`${f}: needs "phase", "module" and "titles"`); continue }
  for (const t of m.titles) {
    if (typeof t !== 'string' || !t.trim()) { bad.push(`${f}: an empty title`); continue }
    const k = t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
    if (seen.has(k)) bad.push(`${f}: "${t}" is already video ${seen.get(k)}`)
    else { rows.push([rows.length + 1, t.trim(), m.phase, m.module]); seen.set(k, rows.length) }
  }
}
// Numbers of videos that were already made must stay the same, or the wrong video goes out.
const old = new Map(read(at('roadmap.json'), []).map((r) => [r[0], r[1]]))
for (const [no, it] of Object.entries(read(at('state.json'), { items: {} }).items || {})) {
  if (Number(no) && it.status !== 'waiting' && old.has(Number(no)) && rows[no - 1]?.[1] !== old.get(Number(no))) bad.push(`video ${no} was already made as "${old.get(Number(no))}". Keep it in place and add new titles after it.`)
}
if (bad.length) { console.error('Nothing was written. Fix these first:\n- ' + bad.slice(0, 40).join('\n- ')); process.exit(1) }
fs.writeFileSync(at('roadmap.json'), JSON.stringify(rows))
console.log(`data/roadmap.json: ${rows.length} videos in ${new Set(rows.map((r) => r[3])).size} modules. Restart the studio to use it.`)

// The settings of one channel: defaults, reading data/channel.json, and checking it.
import fs from 'node:fs'
import path from 'node:path'

export const DEFAULT_CHANNEL = {
  name: 'Topic to Video', handle: '', topic: '', audience: '', level: 'beginner', goal: '',
  tone: 'friendly, clear, plain words', language: 'English', series: true, intro: true, targetSeconds: 80, music: 1,
  voice: { name: 'am_michael', lang: 'en-us', speed: 1.06 },
  look: { character: 'robot', shapes: true, colors: {} },
  labels: { video: 'Video', next: 'Next: video' },
  caption: { style: '3 or 4 short lines with 4 or 5 hashtags.', callToAction: 'Follow to see the next one.', hashtags: [] },
  rules: [], avoid: [], publish: 'buffer', posting: {},
}
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o }

// The first letter of a Kokoro voice is its language, the second is f (female) or m (male).
const VOICE_LANG = { a: 'en-us', b: 'en-gb', e: 'es', f: 'fr-fr', h: 'hi', i: 'it', p: 'pt-br' }

export function checkChannel(c) {
  const bad = [], need = (ok, m) => ok || bad.push(m)
  for (const k of ['name', 'topic', 'audience', 'level', 'tone', 'language']) need(typeof c[k] === 'string' && c[k].trim(), `"${k}" must be a text and not empty`)
  need(c.targetSeconds >= 20 && c.targetSeconds <= 110, '"targetSeconds" must be from 20 to 110')
  need(c.music >= 0 && c.music <= 1.5, '"music" must be from 0 (off) to 1.5')
  need(['buffer', 'none'].includes(c.publish), '"publish" must be "buffer" or "none"')
  need(['robot', 'none'].includes(c.look.character), '"look.character" must be "robot" or "none"')
  for (const [k, v] of Object.entries(c.look.colors)) need(['R', 'Y', 'V', 'CY', 'PK', 'G', 'O', 'BL', 'D', 'LV'].includes(k) && /^#[0-9a-f]{6}$/i.test(v), `"look.colors.${k}" must be one of the colour slots with a value like #FF4A1C`)
  need(/^[a-z][fm]_[a-z]+$/.test(c.voice.name), '"voice.name" must be a Kokoro voice, like af_heart')
  const lang = VOICE_LANG[c.voice.name[0]]
  need(lang, `voice "${c.voice.name}" is not supported here (Japanese and Chinese voices need extra tools)`)
  if (lang) need(c.voice.lang === lang, `voice "${c.voice.name}" needs "voice.lang": "${lang}"`)
  need(c.voice.speed >= 0.7 && c.voice.speed <= 1.4, '"voice.speed" must be from 0.7 to 1.4')
  for (const k of ['rules', 'avoid']) need(Array.isArray(c[k]), `"${k}" must be a list`)
  need(Array.isArray(c.caption.hashtags), '"caption.hashtags" must be a list')
  const p = c.posting
  need(p.perDay === undefined || (Number.isInteger(p.perDay) && p.perDay >= 1 && p.perDay <= 100), '"posting.perDay" must be from 1 to 100')
  need(p.windowHours === undefined || (p.windowHours >= 1 && p.windowHours <= 24), '"posting.windowHours" must be from 1 to 24')
  need(p.firstPost === undefined || /^([01]\d|2[0-3]):[0-5]\d$/.test(p.firstPost), '"posting.firstPost" must look like 09:00')
  // Making and posting start only when a person switches them on in the dashboard.
  for (const k of ['make', 'publish']) need(!(k in p), `remove "posting.${k}": it is a switch in the dashboard`)
  return bad
}

export function loadChannel(root) {
  const f = path.join(root, 'data', 'channel.json')
  if (!fs.existsSync(f)) return DEFAULT_CHANNEL
  let own
  try { own = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')) } catch (e) { console.error('data/channel.json is not valid JSON: ' + e.message); process.exit(1) }
  const c = merge(DEFAULT_CHANNEL, own), bad = checkChannel(c)
  if (bad.length) { console.error('Problems in data/channel.json:\n- ' + bad.join('\n- ')); process.exit(1) }
  return c
}
// People hear about 2.6 words a second at this voice speed.
export const wordsFor = (c) => [2.4, 2.8].map((k) => Math.round((c.targetSeconds * k * c.voice.speed) / 1.06 / 5) * 5)

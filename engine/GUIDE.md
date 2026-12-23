# Guide for making one video

Vertical videos, 1080 x 1920, 30 frames a second, under 2 minutes. Every video of a channel uses the same engine, voice and music, so they look like one series. BRIEF.md says what this video is about, who watches, the tone, the language and the length. When this guide and BRIEF.md differ, BRIEF.md wins.

## Files

- `lines.json`: `[["part","sentence",pause],...]`, one sentence per row. The pause is in seconds.
- `video.js`: the scenes and the thumbnails.
- `sfx.txt`: sound effects.
- `caption.txt`: the caption with its hashtags.

The voice reads exactly what is written. Write numbers, units and short forms the way they are spoken ("two hundred grams", not "200 g") when they could be misread.

## The pattern

| Part | Share of the video | Background slot | Content |
|---|---|---|---|
| question | 8% | Y | The title as a question or a surprising claim. Makes sense without sound |
| idea | 27% | V | The main idea, with one everyday comparison |
| example | 30% | CY | One small example, step by step |
| apply | 23% | PK | How the viewer uses it: the code, the recipe step, the exercise, the sentence to say |
| remember | 8% | G | One sentence to remember |
| next | 4% | R | The next video, or the call to action from BRIEF.md |

For a second scene in a part, name it `idea2`, `example2`. `dev` is the same as `apply`, for programming channels. `agent` (O) and `live` (BL) are extra part names.

Fixed rules:
- Shapes at the top corners and side edges come from the engine. **Never put decoration at the bottom.**
- Same voice, music and subtitle place in every video.
- Exactly four thumbnails.
- Use `codeBox` only when the topic is really about code.

## Drawing

Canvas is 1080 wide. Keep drawings between y 250 and y 1340; subtitles use 1380 to 1620; leave the rest empty. Each scene is `part(t,a){...}`: `t` is the time, `a` the start of the part. `cue('idea',1).a` is the start of its second line, `wd('idea',1,'input')` the moment a word is spoken. Make each thing appear when it is said.

- Colours are slots. A channel can change what they look like, so use the letters, never hex codes: `K` black, `W` white, `R` red-orange, `Y` yellow, `V` violet, `CY` light blue, `PK` pink, `G` green, `O` orange, `BL` blue, `D` dark violet, `LV` lavender. `isDark(c)` tells if white text fits.
- Motion: `P(t,start,length)` 0 to 1, `S()` springy, `E()` ease out, `IO()` ease in and out, `L(a,b,k)` mix.
- Shapes: `T(text,x,y,size,colour,align,weight,'A'|'M')`, `rr(x,y,w,h,r,fill,stroke)`, `at(x,y,scale,rotation,fn,alpha)`, `line`, `poly`, `dot`.
- Blocks: `headline`, `codeBox`, `listRows`, `compare`, `nextCard`, `cube` (the 3D black box). Pictures: `IM.key0`, `IM['earth0']`.
- Robot (only if BRIEF.md says yes): `bot('idle'|'wave'|'work',x,yFeet,height,t)`.
- `example_intro_video.js` is a finished video with richer scenes: bars that grow, a map of points, a network, stacked layers, documents that merge, a loop, a checklist, a turning Earth. Learn from how they are drawn and timed. Its topic is AI, so draw your own topic, not its content.
- No picture of the topic exists? Build it from shapes: a pan is an ellipse, a line and a handle. Two or three clear shapes with a label beat a wall of text.

## Thumbnails

Four in `thumbs:[...]`, each a different angle: a question, a surprising claim, the main idea, a result. 2 to 5 words, `big()` at 170 to 330, one word in a box (`bg`) or with a `stroke`. Rays behind, `hero('idle'|'wave'|'wow'|'think',x,yFeet,height)` in front, or a big drawing of the topic if the channel has no robot. Different background colour each. The robot must not cover any letter: its top is `yFeet - 0.95 * height`. Keep everything between y 260 and y 1690, since the profile grid crops the top and bottom. Never promise what the video does not teach.

## Sound

One line per sound in `sfx.txt`: `TIME KIND [NUMBER] [xCOUNT/STEP]`. TIME is `part.line` (from 0), `part.line:word` or seconds, with an optional `+0.3`. KIND is one of `key pop ding thud whoosh sparkle tada`. Whooshes between parts are added by the engine.

## Changing the robot or shapes

`scripts/robot_model.html` is the 3D model (three.js). To add a pose, serve a folder that holds it, `node_modules/three` and `earth-blue-marble.jpg` (npm package `three-globe`), call `robot()`, `hero()` or `prop()` in headless Chrome started with `--use-angle=swiftshader`, and add the pictures to `assets/sprites.zip`.

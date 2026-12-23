"""python3 new_video.py WORKDIR [--example intro]  Creates a working folder with the engine, sprites, fonts and starter files."""
import sys,json,shutil,zipfile,pathlib as p
r=p.Path(__file__).resolve().parent.parent;w=p.Path(sys.argv[1]);(w/'sp').mkdir(parents=True,exist_ok=True)
zipfile.ZipFile(r/'assets/sprites.zip').extractall(w/'sp')
for f in('index.html','a.woff2','m.woff2'):shutil.copy(r/'assets'/f,w)
ch=r.parent/'data'/'channel.json';cfg=json.loads(ch.read_text(encoding='utf-8')) if ch.exists() else {}
(w/'channel.json').write_text(json.dumps(cfg,ensure_ascii=False),encoding='utf-8')
(w/'engine.js').write_text('const CFG='+json.dumps({k:cfg[k] for k in('look','labels') if k in cfg})+';\n'+(r/'assets/engine.js').read_text(encoding='utf-8'),encoding='utf-8')
e=r/'examples'/(sys.argv[3] if '--example' in sys.argv else 'starter')
for f in e.iterdir():
    if (w/f.name).exists():print('kept existing',f.name)
    else:shutil.copy(f,w)
print('ready:',w)

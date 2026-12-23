"""python3 voice.py WORKDIR  lines.json -> voice.wav, cues.json, cues.js. lines.json: [["scene","sentence",pause_after_seconds],...]
python3 voice.py --download  only fetches the voice model (about 120 MB, once)
The voice comes from channel.json in WORKDIR: {"voice":{"name":"am_michael","lang":"en-us","speed":1.06}}"""
import sys,os,json,urllib.request,pathlib as p
sys.stdout.reconfigure(encoding='utf-8')
w=p.Path(sys.argv[1]);m=p.Path.home()/'.cache/kokoro';m.mkdir(parents=True,exist_ok=True)
U='https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for f in('kokoro-v1.0.int8.onnx','voices-v1.0.bin'):
    if not (m/f).exists():print('downloading voice model',f,flush=True);urllib.request.urlretrieve(U+f,str(m/f)+'.part');os.rename(str(m/f)+'.part',m/f)
if sys.argv[1]=='--download':print('voice model ready');raise SystemExit
VO=(json.loads((w/'channel.json').read_text(encoding='utf-8')) if (w/'channel.json').exists() else {}).get('voice',{})
import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro(str(m/'kokoro-v1.0.int8.onnx'),str(m/'voices-v1.0.bin'));sr=24000;t=.35;out=[np.zeros(int(sr*t))];C=[]
L=json.load(open(w/'lines.json',encoding='utf-8'))
for i,(s,x,g) in enumerate(L):
    if i==len(L)-1:g=max(g,1.9)
    a,_=k.create(x,voice=VO.get('name','am_michael'),speed=float(VO.get('speed',1.06)),lang=VO.get('lang','en-us'));e=np.where(np.abs(a)>.012)[0];a=a[max(0,e[0]-400):e[-1]+1200]
    d=len(a)/sr;q=x.split();v=[len(z)+1.5+(3 if z[-1] in',.?' else 0) for z in q];v[-1]-=3 if q[-1][-1] in',.?' else 0
    c=np.concatenate([[0],np.cumsum(v)])/sum(v)*d
    C.append(dict(s=s,text=x,a=round(t,3),b=round(t+d,3),w=[[z,round(t+c[j],3)] for j,z in enumerate(q)]));out+=[a,np.zeros(int(sr*g))];t+=d+g
v=np.concatenate(out);sf.write(w/'voice.wav',v,sr);D=dict(T=len(v)/sr,C=C);json.dump(D,open(w/'cues.json','w',encoding='utf-8'));open(w/'cues.js','w',encoding='utf-8').write('const CU='+json.dumps(D))
print('length %.1f s%s'%(D['T'],'  TOO LONG: must stay under 120 s' if D['T']>=120 else ''))
n={}
for c in C:i=n.get(c['s'],0);n[c['s']]=i+1;print(f"{c['s']}.{i}  {c['a']:.2f}-{c['b']:.2f}  {c['text']}")

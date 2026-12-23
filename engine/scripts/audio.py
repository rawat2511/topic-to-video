"""python3 audio.py WORKDIR  voice.wav + cues.json + sfx.txt -> mix.wav (music, sound effects, voice)
sfx.txt lines:  TIME KIND [NUMBER] [xCOUNT/STEP]     TIME: 4.2 | scene.line | scene.line:word | scene.line$ (end), each with optional +0.3 or -0.1
KIND: key pop ding thud whoosh sparkle tada"""
import sys,os,re,json,numpy as np,soundfile as sf,subprocess
os.chdir(sys.argv[1]);sys.stdout.reconfigure(encoding='utf-8')
import shutil
def _ff():
    if shutil.which('ffmpeg'):return 'ffmpeg'
    import imageio_ffmpeg;return imageio_ffmpeg.get_ffmpeg_exe()
FF=_ff()
from numpy import pi
MU=float((json.load(open('channel.json',encoding='utf-8')) if os.path.exists('channel.json') else {}).get('music',1))
D=json.load(open('cues.json',encoding='utf-8'));C=D['C'];T=D['T'];sr=44100;N=int(T*sr);rng=np.random.default_rng(4)
subprocess.run([FF,'-y','-v','error','-i','voice.wav','-ar','44100','v44.wav'],check=True)
v,_=sf.read('v44.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N];v=v/np.abs(v).max()*.86
cue=lambda s,i=0:[c for c in C if c['s']==s][i]
def wd(s,i,w):return next(q[1] for q in cue(s,i)['w'] if q[0].lower().startswith(w))
M=np.zeros((N,2));F=np.zeros((N,2))
def add(B,t,x,g=1,p=0):
    i=int(t*sr);x=x[:max(0,N-i)]
    if i<0:return
    B[i:i+len(x),0]+=x*g*(1-max(0,p));B[i:i+len(x),1]+=x*g*(1+min(0,p))
tt=lambda d:np.arange(int(d*sr))/sr
def pl(f,d=.5,k=7):t=tt(d);return (np.sin(2*pi*f*t)+.35*np.sin(4*pi*f*t)*np.exp(-9*t)+.12*np.sin(6*pi*f*t)*np.exp(-16*t))*np.exp(-k*t)*np.minimum(1,t/.004)
def nz(d,k,lo=1):
    x=rng.standard_normal(int(d*sr));
    if lo>1:x=np.convolve(x,np.ones(lo)/lo,'same')*lo**.5
    else:x=np.diff(x,prepend=0)
    return x*np.exp(-k*tt(d)[:len(x)])
kick=np.sin(2*pi*(48*tt(.28)+9*(1-np.exp(-28*tt(.28)))))*np.exp(-13*tt(.28))
bt=60/104;ch=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]];hz=lambda n:440*2**((n-69)/12)
ordr=list(dict.fromkeys(c['s'] for c in C));drop=cue(ordr[1])['a']
n=0
while n*bt<T-1.6:
    t=n*bt;c=ch[(n//4)%4];full=t>=drop
    if full:
        add(M,t,kick,.5)
        if n%2:add(M,t,nz(.14,32,3),.09)
        add(M,t+bt/2,nz(.05,90),.05,.3)
    add(M,t,pl(hz(c[0]-12),.5,5),.2 if full else .11)
    if full:add(M,t+bt*.75,pl(hz(c[0]-12),.3,8),.13)
    for j in range(2):add(M,t+j*bt/2,pl(hz(c[(n*2+j)%4]+12),.45,9),.085,(-.4,.4)[j])
    n+=1
for m in(57,60,64,69):add(M,T-1.7,pl(hz(m),1.6,2.4),.14)
M*=np.minimum(1,(T-np.arange(N)/sr)/.6).clip(0)[:,None]
# effects
def key(t,g=.12):add(F,t,nz(.03,160)+.0,g);add(F,t,pl(230+rng.random()*80,.04,90),g)
def whoosh(t,d=.5,g=.13):
    x=rng.standard_normal(int(d*sr));u=np.linspace(0,1,len(x));o=np.zeros_like(x);y=0
    a=.02+.25*np.sin(pi*u)**2
    for i in range(len(x)):y+=a[i]*(x[i]-y);o[i]=y
    add(F,t,o*np.sin(pi*u)**2,g*3)
pop=lambda t,f=520,g=.16:add(F,t,np.sin(2*pi*(f*tt(.09)+f*3*tt(.09)**2))*np.exp(-38*tt(.09)),g)
ding=lambda t,f=1175,g=.09:add(F,t,pl(f,.7,6),g)
def thud(t,g=.45):add(F,t,kick,g);add(F,t,nz(.08,50,8),.1)

def when(x):
    m=re.fullmatch(r'(\d+(?:\.\d+)?|[A-Za-z]+\d*\.\d+(?::[^+\-$]+|\$)?)([+-]\d*\.?\d+)?',x)
    if not m:raise SystemExit('bad time in sfx.txt: '+x)
    a,o=m.group(1),float(m.group(2) or 0)
    if a[0].isdigit():return float(a)+o
    s,r=a.split('.',1);n=int(re.match(r'\d+',r).group());c=cue(s,n)
    return (c['b'] if r.endswith('$') else wd(s,n,r.split(':')[1].lower()) if ':' in r else c['a'])+o
for s in ordr[1:]:whoosh(cue(s)['a']-.3)
for l in open('sfx.txt',encoding='utf-8') if os.path.exists('sfx.txt') else []:
    q=l.split('#')[0].split()
    if not q:continue
    t=when(q[0]);n,st=1,0;f=None
    for z in q[2:]:
        if z[0]=='x':n,st=int(z[1:].split('/')[0]),float(z.split('/')[1])
        else:f=float(z)
    for i in range(n):
        u=t+i*st;g=q[1]
        if g=='key':key(u,.12)
        elif g=='pop':pop(u,(f or 440)+i*45,.16)
        elif g=='ding':ding(u,f or 1175)
        elif g=='thud':thud(u,.35)
        elif g=='whoosh':whoosh(u,.35,.15)
        elif g=='sparkle':[ding(u+j*.09,h,.05) for j,h in enumerate((1319,1568,1976,2349))]
        elif g=='tada':[ding(u+j*.07,h,.08) for j,h in enumerate((784,988,1175,1568))]
        else:raise SystemExit('unknown sound: '+g)
env=np.convolve(np.abs(v),np.ones(4410)/4410,'same');duck=1-.55*np.clip(env/.08,0,1);duck=np.convolve(duck,np.ones(6000)/6000,'same')
mix=v[:,None]*np.ones(2)+M*.62*MU*duck[:,None]+F*.75
sf.write('raw.wav',np.tanh(mix*.95),sr)
subprocess.run([FF,'-y','-v','error','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','mix.wav'],check=True);print('mix.wav ready')

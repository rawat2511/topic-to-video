"""python3 render.py WORKDIR NAME               full video NAME.mp4 plus NAME-thumb-1.jpg ...
python3 render.py WORKDIR --stills [1.0 5.5 ...] contact sheet stills.jpg (no times: two moments per part). Look at it BEFORE a full render
python3 render.py WORKDIR --check              draws the whole video quickly and reports drawing errors with their time
python3 render.py WORKDIR NAME --thumbs        thumbnails only
python3 render.py WORKDIR NAME --add-cover K   writes NAME-post.mp4: the finished video with thumbnail K as its last 3 frames, for apps that pick a cover frame"""
import sys,os,io,json,base64,subprocess,threading,http.server,functools,shutil
from multiprocessing import Process
CS='-c:v libx264 -crf 17 -preset veryfast -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv'.split()
VF='scale=out_range=tv:out_color_matrix=bt709,format=yuv420p'
def ff():
    if shutil.which('ffmpeg'):return 'ffmpeg'
    import imageio_ffmpeg;return imageio_ffmpeg.get_ffmpeg_exe()
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'}
    def log_message(s,*a):pass
class SV(http.server.ThreadingHTTPServer):request_queue_size=512 # the default of 5 refuses pictures when several pages load at once
def serve():
    sv=SV(('127.0.0.1',0),functools.partial(H,directory=os.getcwd()));threading.Thread(target=sv.serve_forever,daemon=True).start();return sv.server_port
def page(p,port):
    e=shutil.which('google-chrome') or shutil.which('chromium');b=None;err=None
    for o in ([{'executable_path':e}] if e else [{'channel':'chrome'},{'channel':'msedge'},{}]):
        try:b=p.chromium.launch(**o);break
        except Exception as x:err=x
    if not b:raise SystemExit('No browser found. Install Google Chrome. '+str(err)[:200])
    g=b.new_page();er=[];g.on('pageerror',lambda x:er.append(str(x)))
    for k in range(4):
        er.clear();g.goto(f'http://127.0.0.1:{port}/index.html')
        if g.evaluate("typeof LOAD")=='undefined':er.append('engine.js did not load')
        if not er:break
        g.wait_for_timeout(500*(k+1))
    if er:raise SystemExit('video.js error: '+er[0])
    g.evaluate('LOAD.then(()=>1)');g.evaluate("Promise.all(['800 60px A','600 60px M'].map(f=>document.fonts.load(f))).then(()=>1)");return g
raw=lambda d:base64.b64decode(d.split(',')[1])
def part(d,port,a,b,o):
    from playwright.sync_api import sync_playwright as P
    os.chdir(d);f=subprocess.Popen([ff(),'-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf',VF,*CS,'tmp_'+o],stdin=subprocess.PIPE)
    with P() as p:
        g=page(p,port)
        for i in range(a,b,10):
            for x in g.evaluate(f"[...Array({min(10,b-i)}).keys()].map(k=>(draw(({i}+k)/30),c.toDataURL('image/jpeg',.94)))"):f.stdin.write(raw(x))
            sys.stdout.write(f'drawn {min(10,b-i)}\n');sys.stdout.flush()
    f.stdin.close();assert f.wait()==0;os.replace('tmp_'+o,o)
def sheet(im,n,w,o):
    from PIL import Image
    h=w*16//9;S=Image.new('RGB',(n*(w+8),-(-len(im)//n)*(h+8)))
    for i,x in enumerate(im):S.paste(Image.open(io.BytesIO(x)).resize((w,h)),(i%n*(w+8),i//n*(h+8)))
    S.save(o,quality=88)
def main():
    from playwright.sync_api import sync_playwright as P
    sys.stdout.reconfigure(encoding='utf-8');os.chdir(sys.argv[1]);A=sys.argv[2:];d=os.getcwd()
    if '--add-cover' in A:
        n,j=A[0],A[A.index('--add-cover')+1]
        subprocess.run([ff(),'-y','-v','error','-i',n+'.mp4','-an','-c','copy','pv.mp4'],check=True)
        subprocess.run([ff(),'-y','-v','error','-loop','1','-framerate','30','-t','0.1','-i',f'{n}-thumb-{j}.jpg','-vf',VF,*CS,'pc.mp4'],check=True)
        open('l.txt','w').write('file pv.mp4\nfile pc.mp4\n')
        subprocess.run([ff(),'-y','-v','error','-f','concat','-i','l.txt','-i',n+'.mp4','-map','0:v','-map','1:a','-c:v','copy','-af','apad','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',n+'-post.mp4'],check=True)
        N=int(json.load(open('cues.json',encoding='utf-8'))['T']*30);print('cover_ms',round((N+1)*1000/30));return
    port=serve()
    if A[0]=='--check':
        with P() as p:
            g=page(p,port);bad=g.evaluate("(()=>{const o=[];const s=new Set;for(let t=0;t<CU.T;t+=.2){try{draw(t)}catch(e){X.setTransform(1,0,0,1,0,0);const m=ORD[ST.findLastIndex(q=>t>=q)]+': '+e.message;if(!s.has(m)){s.add(m);o.push(t.toFixed(1)+' s, part '+m)}}}THUMBS.forEach((f,i)=>{try{thumb(i)}catch(e){o.push('thumbnail '+(i+1)+': '+e.message)}});return o})()")
            n=g.evaluate('THUMBS.length')
        if n!=4:bad.append(f'there must be 4 thumbnails, found {n}')
        if bad:raise SystemExit('\n'.join(bad))
        print('no drawing errors');return
    if A[0]=='--stills':
        with P() as p:
            g=page(p,port);ts=[float(t) for t in A[1:]] or g.evaluate("ST.flatMap((s,i)=>{const e=ST[i+1]??CU.T;return[s+(e-s)*.5,s+(e-s)*.92]})")
            sheet([raw(g.evaluate(f"(draw({t}),c.toDataURL('image/jpeg',.9))")) for t in ts],6,432,'stills.jpg')
        print('stills.jpg');return
    n=A[0]
    with P() as p:
        g=page(p,port);im=[raw(g.evaluate(f"(thumb({i}),c.toDataURL('image/jpeg',.94))")) for i in range(g.evaluate('THUMBS.length'))]
    for i,x in enumerate(im):open(f'{n}-thumb-{i+1}.jpg','wb').write(x)
    if im:sheet(im,4,432,'thumbs.jpg');print(len(im),'thumbnails, preview: thumbs.jpg')
    if '--thumbs' in A:return
    N=int(json.load(open('cues.json',encoding='utf-8'))['T']*30);k=max(1,min((os.cpu_count() or 2),4));e=[N*i//k for i in range(k+1)];print('frames',N,flush=True)
    ps=[Process(target=part,args=(d,port,e[i],e[i+1],f'p{i}.mp4')) for i in range(k)];[q.start() for q in ps];[q.join() for q in ps]
    if any(q.exitcode for q in ps):raise SystemExit('render failed')
    open('l.txt','w').write(''.join(f'file p{i}.mp4\n' for i in range(k)))
    subprocess.run([ff(),'-y','-v','error','-f','concat','-i','l.txt','-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy','-af','apad','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',n+'.mp4'],check=True)
    for i in range(k):os.remove(f'p{i}.mp4')
    print(n+'.mp4',round(N/30,1),'s')
if __name__=='__main__':main()

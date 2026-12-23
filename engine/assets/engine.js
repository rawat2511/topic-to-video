// Shared look of every video: palette, robot, 3D props, subtitles, progress bar, transitions. Do not restyle per video.
// CFG is the channel's settings. new_video.py writes it as the first line of the copy in each video's folder.
const X=c.getContext('2d',{alpha:false}),K='#141414',W='#ffffff',CO=CFG.look?.colors||{},R=CO.R||'#FF4A1C',B='#BFD7FF',Y=CO.Y||'#FFC928',V=CO.V||'#6B3DF5',CY=CO.CY||'#35CDEF',PK=CO.PK||'#FF6FB1',G=CO.G||'#16B978',O=CO.O||'#FF9A2E',BL=CO.BL||'#2D6BFF',D=CO.D||'#2A1466',LV=CO.LV||'#CDB4FF',TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),E=x=>1-(1-x)**3,IO=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,
S=x=>x<=0?0:x>=1?1:1-Math.exp(-6*x)*Math.cos(9*x),L=(a,b,k)=>a+(b-a)*k;
const cue=(s,i=0)=>{const q=CU.C.filter(q=>q.s==s)[i];if(!q)throw Error(`lines.json has no line ${i} (counted from 0) in part "${s}"`);return q},wd=(s,i,w)=>{const q=cue(s,i).w.find(q=>q[0].toLowerCase().startsWith(w));if(!q)throw Error(`wd('${s}',${i},'${w}'): that word is not in the line "${cue(s,i).text}"`);return q[1]};
function rr(x,y,w,h,r,f,s,lw=6){X.beginPath();X.roundRect(x,y,w,h,r);if(f){X.fillStyle=f;X.fill()}if(s){X.strokeStyle=s;X.lineWidth=lw;X.stroke()}}
function T(s,x,y,z,f=K,al='center',w=800,fam='A'){X.font=`${w} ${z}px ${fam}`;X.textAlign=al;X.textBaseline='middle';X.fillStyle=f;X.fillText(s,x,y)}
function at(x,y,s,r,fn,al=1){if(s<=.001||al<=0)return;X.save();X.translate(x,y);X.rotate(r);X.scale(s,s);X.globalAlpha*=al;fn();X.restore()}
function line(p,s,w){X.beginPath();p.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.strokeStyle=s;X.lineWidth=w;X.lineCap=X.lineJoin='round';X.stroke()}
function poly(p,f){X.beginPath();p.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.closePath();X.fillStyle=f;X.fill()}
function dot(x,y,r,f){X.beginPath();X.arc(x,y,Math.max(0,r),0,TAU);X.fillStyle=f;X.fill()}
const iso=(x,y,z)=>[(x-z)*.866,(x+z)*.5-y];
function cube(cx,cy,s,t,o){const p=(x,y,z)=>{const q=iso(x*s,y*s,z*s);return[cx+q[0],cy+q[1]]},z=6.369*s,im=n=>X.drawImage(IM[n],cx-z/2,cy-z/2,z,z);
 if(o<=0)im('closed');else{im('open');const g=E(o);poly([p(-.85,.8,.85),p(.85,.8,-.85),[cx+620*g,cy-1500*g],[cx-620*g,cy-1500*g]],'rgba(255,220,90,'+.5*g+')');
  bot('wave',cx,cy-s*(1.05*S(o))+s*.55,620*cl(o*3),t);X.save();X.beginPath();[p(-1,1,1),p(1,1,1),p(1,1,-1),p(1,-1.3,-1),p(1,-1.3,1),p(-1,-1.3,1)].forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.clip();im('open');X.restore();
  at(cx+520*E(o),cy-s*.9-700*E(o)+500*o*o,1,o*4,()=>X.drawImage(IM.lid,-z/2,-z/2,z,z),1-P(o,.75,.25))}
 X.save();X.transform(.866,.5,0,1,...p(0,0,1));T('?',0,10,s*1.35,o>0?'#3a3a3a':W,'center',900);X.restore()}
const IM={},ld=(n)=>new Promise(k=>{const i=new Image;i.onload=()=>{IM[n]=i;k()};i.onerror=()=>{throw Error(n)};i.src='sp/'+n+'.webp'});
const PN=['torus','ico','star','spring','gear','heart','bolt','knot','pill','cone','gem','ball'];
const LOAD=Promise.all([...['idle','wave','work'].flatMap(c=>[...Array(48).keys()].map(i=>c+i)),...PN.flatMap(c=>[...Array(30).keys()].map(i=>c+i)),...['idle','wave','wow','think'].map(p=>'hero_'+p),'closed','open','lid',...[0,1,2,3,4].map(i=>'key'+i),...[...Array(40).keys()].map(i=>'earth'+i)].map(ld));
function bot(c,x,y,h,t,al=1){if(h<2)return;const w=h*.8;X.save();X.globalAlpha*=al;X.globalAlpha*=.22;X.fillStyle='#000';X.beginPath();X.ellipse(x,y,h*.2,h*.028,0,0,TAU);X.fill();X.globalAlpha/=.22;X.drawImage(IM[c+Math.floor(t*30)%48],x-w/2,y-h*.945,w,h);X.restore()}
// ---- ready-made blocks ----
const fit=(s,z,mx,w=850,f='A')=>{X.font=`${w} ${z}px ${f}`;const m=X.measureText(s).width;return m>mx?z*mx/m:z};
// headline(['line','line'],y,size,colour,{chip:'last word in a box'})
function headline(l,y,z=118,f=K,o={}){l.forEach((q,i)=>{T(q,540,y+i*z*1.02,fit(q,z,900),f,'center',850)});if(o.chip){const cy=y+l.length*z*1.02+22,s=fit(o.chip,z,780);X.font=`850 ${s}px A`;const w=X.measureText(o.chip).width+100;rr(540-w/2,cy-z*.63,w,z*1.22,30,o.bg||R);T(o.chip,540,cy+3,s,o.fg||W,'center',850)}}
// code panel, typed from time t0. Colour a line with ['text',PK]
function codeBox(lines,cy,t,t0,o={}){const z=o.size||Math.min(58,760/(Math.max(...lines.map(q=>(q[0].pop?q[0]:Array.isArray(q)?q[0]:q).length))*.6)),h=lines.length*z*1.5+150,s=S(P(t,t0-.25,.55));at(540,cy,s,0,()=>{rr(-440,-h/2,880,h,36,K);[R,Y,CY].forEach((q,i)=>dot(-385+i*46,-h/2+50,14,q));let n=Math.floor((t-t0)*(o.cps||30));lines.forEach((q,i)=>{const s=Array.isArray(q)?q[0]:q,k=cl(n,0,s.length);n-=s.length;T(s.slice(0,k),-385,-h/2+125+i*z*1.5,z,Array.isArray(q)?q[1]:W,'left',600,'M')})})}
// rows that arrive one by one: listRows([['text',time,colour],...],y)
function listRows(r,y,t,o={}){const g=o.gap||170,h=o.h||140;r.forEach(([s,a,c],i)=>{const e=S(P(t,a-.1,.5));at(540,y+i*g+60*(1-cl(e)),e,0,()=>{rr(-430,-h/2,860,h,36,c||W);const d=isDark(c||W);dot(-355,0,38,d?W:K);T(i+1,-355,3,46,d?K:W,'center',850);T(s,-290,3,fit(s,62,690,800),d?W:K,'left',800)},cl(e*2))})}
// two cards side by side: compare(['Title','line'],['Title','line'],cy,t,tA,tB)
function compare(A,B_,cy,t,ta,tb,o={}){[[A,ta,305,o.a||W],[B_,tb,775,o.b||Y]].forEach(([q,a,x,c])=>{const s=S(P(t,a-.1,.55)),d=isDark(c);at(x,cy,s,0,()=>{rr(-220,-190,440,380,40,c);T(q[0],0,-95,fit(q[0],62,390),d?W:K,'center',850);q.slice(1).forEach((m,i)=>T(m,0,5+i*66,fit(m,48,390,700),d?W:K,'center',700))})})}
function nextCard(n,title,cy,t,t0){const e=S(P(t,t0-.05,.6));at(540,cy+200*(1-cl(e)),1,0,()=>{rr(-430,-150,860,300,44,W);rr(-400,-120,240,240,30,V);poly([[-315,-62],[-220,0],[-315,62]],Y);T((CFG.labels?.next||'Next: video')+' '+n,-125,-62,46,'#666','left',700);const w=title.split(' '),l=[''];X.font='850 56px A';for(const q of w){if(X.measureText(l.at(-1)+q).width>520)l.push('');l[l.length-1]+=q+' '}const z=l.length>2?44:56;l.forEach((q,i)=>T(q.trim(),-125,(l.length>2?-8:4)+i*z*1.08,z,K,'left',850))},cl(e*2))}
function rays(cx,cy,c,al=.22,n=14){X.save();X.globalAlpha=al;for(let i=0;i<n;i++){const a=i/n*TAU;poly([[cx,cy],[cx+2400*Math.cos(a),cy+2400*Math.sin(a)],[cx+2400*Math.cos(a+Math.PI/n),cy+2400*Math.sin(a+Math.PI/n)]],c)}X.restore()}
// big robot for thumbnails with a white sticker outline. pose: idle wave wow think
let mask;function hero(p,x,yFeet,h,o={}){const w=h*.8,im=IM['hero_'+p];mask??=document.createElement('canvas');mask.width=640;mask.height=800;const m=mask.getContext('2d');m.clearRect(0,0,640,800);m.drawImage(im,0,0,640,800);m.globalCompositeOperation='source-in';m.fillStyle=o.outline||W;m.fillRect(0,0,640,800);m.globalCompositeOperation='source-over';const r=o.w??14;if(r)for(let i=0;i<24;i++){const a=i/24*TAU;X.drawImage(mask,x-w/2+Math.cos(a)*r,yFeet-h*.945+Math.sin(a)*r,w,h)}X.drawImage(im,x-w/2,yFeet-h*.945,w,h)}
function big(s,y,z,f=W,o={}){z=fit(s,z,o.max||960,900);X.font=`900 ${z}px A`;const w=X.measureText(s).width;at(540,y,1,o.r||0,()=>{if(o.bg)rr(-w/2-46,-z*.6,w+92,z*1.18,34,o.bg);if(o.stroke){X.lineJoin='round';X.strokeStyle=o.stroke;X.lineWidth=o.sw||26;X.textAlign='center';X.textBaseline='middle';X.strokeText(s,0,4)}T(s,0,4,z,f,'center',900)})}
const lum=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const isDark=c=>Object.keys(CO).length&&/^#[0-9a-f]{6}$/i.test(c)?lum(c)<.35:[V,D,BL,R,G,K].includes(c);
// ---- timing and drawing ----
let S_,bg,ord,st,TAG,CUT;
const PART={question:Y,idea:V,example:CY,apply:PK,dev:PK,agent:O,live:BL,remember:G,next:R};
const PS=[[45,75,190],[1015,70,170],[-25,1010,210],[1105,960,210]];
const SETS=['torus ico spring heart','star torus ico heart','knot star gear spring','ico star cone bolt','gear cone ball spring','star knot pill torus','gem star heart cone','cone pill star knot'];
const dsFor=(s)=>SETS[ord.indexOf(s)%SETS.length].split(' ');
// props only in the top corners and at the side edges. Never at the bottom.
function deco(s,t){if(CFG.look?.shapes===false)return;dsFor(s).forEach((n,i)=>{const[x,y,z]=PS[i],w=z*(1+.05*Math.sin(t*1.6+i));X.drawImage(IM[n+Math.floor(t*11+i*7)%30],x+Math.sin(t*.7+i*2)*14-w/2,y+Math.cos(t*.9+i)*18-w/2,w,w)})}
function capt(t){const q=[...CU.C].reverse().find(q=>t>=q.a-.06);if(!q||t>q.b+.5)return;const i=ord.indexOf(q.s),dk=isDark(bg[q.s]);let w=q.w;
 if(w.length>7){const h=Math.ceil(w.length/2),cut=w.findIndex((z,j)=>j>=h-2&&j<w.length-1&&(/,$/.test(z[0])||w[j+1][0]=='what'))+1||h;w=t<w[cut][1]?w.slice(0,cut):w.slice(cut)}
 X.font='800 66px A';const l=[[]];let x=0;for(const z of w){const d=X.measureText(z[0]+' ').width;if(x+d>800){l.push([]);x=0}l.at(-1).push([z,d]);x+=d}
 l.forEach((r,j)=>{let x=540-r.reduce((s,z)=>s+z[1],0)/2+9;const y=1420+j*84;for(const[z,d]of r){X.globalAlpha=t>=z[1]-.04?1:.42;T(z[0],x,y,66,dk?W:K,'left',800);x+=d}X.globalAlpha=1})}
function furn(t,i){const dk=isDark(bg[ord[i]]),f=dk?W:K;rr(100,158,170,64,32,f);T(TAG,185,192,TAG.length>6?32:40,dk?K:W,'center',800);const m=ord.map((s,k)=>k).filter(k=>!CUT.includes(ord[k])),n=m.length,w=(690-(n-1)*8)/n;m.forEach((a,j)=>{const b=j+1<n?st[m[j+1]]:CU.T,x=290+j*(w+8);X.globalAlpha=.25;rr(x,181,w,18,9,f);X.globalAlpha=1;const p=P(t,st[a],b-st[a]);if(p>0)rr(x,181,Math.max(18,w*p),18,9,f)})}
const Q={};
function draw(t){let i=st.findLastIndex(s=>t>=s);const s=ord[i];X.globalAlpha=1;const tr=CUT.includes(s)||!i?1:P(t,st[i],.42);
 X.fillStyle=bg[s];X.fillRect(0,0,1080,1920);
 if(tr<1){const p=ord[i-1];X.fillStyle=bg[p];X.fillRect(0,0,1080,1920);if(p!='open'||s!='token')Q[p](t,st[i-1]);const z=IO(tr)*2700;at(540,900,1,(1-tr)*1.2,()=>{rr(-z/2-70,-z/2-70,z+140,z+140,z*.2*(1-tr),[W,Y,PK,CY][i%4]);rr(-z/2,-z/2,z,z,z*.2*(1-tr),bg[s])});if(tr>.55)Q[s](t,st[i])}else Q[s](t,st[i]);furn(t,i);capt(t)}

// start({tag:'Video 1', scenes:{question(t,a){},...}, bg:{optional overrides}, cut:[scenes that follow with no wipe], thumbs:[fn,...]})
function start(v){S_=v.scenes;ord=Object.keys(S_);TAG=v.tag;CUT=v.cut||[];bg={};ord.forEach(s=>bg[s]=v.bg?.[s]||PART[s.replace(/\d+$/,'')]||V);st=ord.map((s,i)=>i?cue(s).a-(CUT.includes(s)?.05:.28):0);for(const k in S_){const f=S_[k];Q[k]=(t,a)=>{deco(k,t);f(t,a)}}window.THUMBS=v.thumbs||[];window.ST=st;window.ORD=ord}
function thumb(i){X.globalAlpha=1;X.setTransform(1,0,0,1,0,0);THUMBS[i]()}

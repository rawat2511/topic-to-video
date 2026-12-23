// Example: the finished channel intro. Every helper used here lives in engine.js.
start({tag:'Intro',cut:['open'],bg:{hook:Y,box:V,open:V,token:D,inside:CY,rag:PK,agent:O,ship:BL,rules:G,ready:LV,end:R},scenes:{
hook(t){ // white
 const k=wd('hook',1,'enter'),pr=P(t,k,.09)*(1-P(t,k+.12,.15)),up=E(P(t,k+.12,.4));
 T('What happens',540,330,118,K,'center',850);T('after you press',540,450,118,K,'center',850);
 rr(250,525,580,140,30,R);T('Enter?',540,600,118,W,'center',850);
 at(540,820-up*40,1,0,()=>{rr(-430,-75,860,150,75,W,K,8);const m='explain closures',n=Math.floor(cl((t-.3)/2.4)*m.length+.001)||(t<.3?0:0);X.font='600 50px M';T(m.slice(0,n),-370,0,50,K,'left',600,'M');const w=X.measureText(m.slice(0,n)).width;if(t%.8<.5||t<2.9)rr(-364+w,-32,8,64,2,R);dot(350,0,46,V);line([[350,18],[350,-18]],W,9);line([[334,-3],[350,-19],[366,-3]],W,9)},1-P(t,k+.35,.2));
 X.drawImage(IM['key'+Math.round(pr*4)],540-460,1120-307,920,613);
 if(t>k)for(let i=0;i<12;i++){const a=i/12*TAU,r=E(P(t,k,.45));line([[540+Math.cos(a)*(330+r*60),1115+Math.sin(a)*(150+r*60)],[540+Math.cos(a)*(330+r*110),1115+Math.sin(a)*(150+r*95)]],R,12*(1-r))}
},
box(t,a){const s=S(P(t,a+.1,.8)),gi=wd('box',1,'in'),go=wd('box',1,'magic');
 const wob=Math.sin(t*22)*8*P(t,gi+.3,.2)*(1-P(t,go+.5,.4));
 T('Text in',230,350,64,W,'center',850);if(t>go)at(850,350,S(P(t,go,.5)),0,()=>T('Magic out',0,0,64,W,'center',850));
 const f=(m,q,x0,y0,x1,y1,b,c2)=>{if(q>0&&q<1){const x=L(x0,x1,q),y=L(y0,y1,q)-Math.sin(q*Math.PI)*160;at(x,y,1-.55*(b?q:1-q),q*.5*(b?1:-1),()=>{X.font='700 50px M';const w=X.measureText(m).width+50;rr(-w/2,-45,w,90,18,c2,null);T(m,0,0,50,K,'center',700,'M')})}};
 ['explain','closures','please'].forEach((m,i)=>f(m,IO(P(t,gi-.35+i*.22,.75)),160,540,540,700,1,[Y,CY,PK][i]));
 for(let i=0;i<16;i++){const q=P(t,go+.1+i*.07,1.1);if(q>0&&q<1){const x=L(540,860+(i*97%200)-100,E(q)),y=L(720,470-(i*53%160),E(q))+q*q*260;at(x,y,(1-q)*1.3,q*5+i,()=>{X.fillStyle=[Y,W,CY,PK][i%4];X.beginPath();for(let j=0;j<8;j++){const r=j%2?12:40,b=j/8*TAU;X.lineTo(Math.cos(b)*r,Math.sin(b)*r)}X.fill()})}}
 cube(540+wob,970,190*s,t,0)},
open(t,a){const o=P(t,wd('open',0,'opens'),1);const z=IO(P(t,cue('open').b+.05,.5));at(540,970,1+z*7,0,()=>{X.translate(-540,-970);cube(540+(o>0?0:Math.sin(t*50)*7*P(t,a+.4,.5)),970,190,t,o)})},
token(t,a){const w=['The','sun','rises','in','the'],id=[791,7160,38268,304,279],sp=IO(P(t,wd('token',1,'token'),.45)),n=cue('token',2).a,mv=IO(P(t,n-.1,.5));
 X.font='800 92px A';const ws=w.map(q=>X.measureText(q).width),g=L(26,64,sp),z=L(1,.8,sp),tot=ws.reduce((x,y)=>x+y)+g*4;let x=540-tot*z/2;const y=L(700,420,mv);
 w.forEach((m,i)=>{const e=S(P(t,a+.25+i*.12,.6)),cx=x+ws[i]*z/2;at(cx,y,z*e,0,()=>{if(sp>0){X.globalAlpha=sp;rr(-ws[i]/2-26,-75,ws[i]+52,150,24,[R,BL,G,PK,O][i]);X.globalAlpha=1}T(m,0,0,92,sp>.5&&i>2?K:W)});
  if(sp>.5)at(cx,y+125-30*(1-sp),1,0,()=>T(id[i],0,0,40,B,'center',600,'M'),(sp-.5)*2);x+=(ws[i]+g)*z});
 if(sp>.5&&mv<1)at(540,y+240,1,0,()=>T('sample token IDs',0,0,40,'#C9BDF2','center',500),(sp-.5)*2*(1-mv));
 if(mv>0){const o=[['east',.9],['morning',.06],['west',.02]],pk=wd('token',2,'pick'),h=P(t,pk+.1,.5);
  at(540,660,mv,0,()=>{rr(-160,-70,320,140,24,h>=1?Y:null,h>=1?Y:'#8F7BD0',8);if(h>=1)T('east',0,0,84,K);else T('?',0,0,84,'#B9A8F0')});
  o.forEach((q,i)=>{const e=E(P(t,n+.25+i*.12,.6)),yy=880+i*130;at(0,0,1,0,()=>{T(q[0],340,yy,60,W,'right',750);rr(380,yy-38,Math.max(20,450*q[1]*e),76,16,[Y,CY,PK][i]);T(Math.round(q[1]*100*e)+'%',400+Math.max(20,450*q[1]*e),yy,48,W,'left',700)},e)});
  if(h>0&&h<1)at(L(340,540,IO(h)),L(880,660,IO(h))-Math.sin(h*Math.PI)*90,1+.25*Math.sin(h*Math.PI),Math.sin(h*Math.PI)*.25,()=>{rr(-120,-60,240,120,24,Y);T('east',0,0,80,K)});
  at(540,1260,1,0,()=>T('example numbers',0,0,36,'#B9A8F0','center',500),mv)}},
inside(t,a){const e0=wd('inside',1,'emb')-.05,n0=wd('inside',1,'neural')-.1,f0=wd('inside',1,'transformer')-.15,H=(m,s,en)=>at(540,350-60*(1-E(P(t,s,.4))),1,0,()=>T(m,0,0,104,K,'center',850),P(t,s,.25)*(1-P(t,en-.12,.12)));
 if(t<e0){const s=S(P(t,a+.2,.6));bot('idle',540,1270,800*s,t);at(540,340,s,0,()=>T('Look inside',0,0,118,K,'center',850))}
 H('Embeddings',e0,n0);H('Neural networks',n0,f0);H('Transformer',f0,99);
 const A=P(t,e0,.3)*(1-P(t,n0-.15,.15));if(A>0){X.save();X.globalAlpha=A;line([[150,520],[150,1230],[930,1230]],K,8);[['cat',300,650,R],['dog',420,720,R],['cow',310,800,R],['car',700,1010,V],['bus',850,1080,V],['bike',650,1150,V],].forEach((q,i)=>{const s=S(P(t,e0+.1+i*.07,.6));const x=L(540,q[1],s),y=L(850,q[2],s);dot(x,y,20*s,q[3]);T(q[0],x+36,y,54,K,'left',750)});const r=E(P(t,e0+.75,.4));X.setLineDash([18,16]);X.lineWidth=7;X.strokeStyle=R;X.beginPath();X.ellipse(395,725,205*r,170*r,0,0,TAU);X.stroke();X.strokeStyle=V;X.beginPath();X.ellipse(780,1075,185*r,140*r,0,0,TAU);X.stroke();X.restore()}
 const N=P(t,n0,.2)*(1-P(t,f0-.12,.12));if(N>0){X.save();X.globalAlpha=N;const l=[3,5,5,2],xy=(i,j)=>[190+i*233,860+(j-(l[i]-1)/2)*150],q=(t-n0)*2.6;for(let i=0;i<3;i++)for(let j=0;j<l[i];j++)for(let k=0;k<l[i+1];k++){const u=xy(i,j),v=xy(i+1,k),e=cl(q*1.6-i*.6);line([u,[L(u[0],v[0],e),L(u[1],v[1],e)]],'rgba(20,20,20,.28)',4);const h=(q*1.2-i*.7-.2);if(h>0&&h<1&&(j+k)%2==0)dot(L(u[0],v[0],h),L(u[1],v[1],h),10,R)}l.forEach((m,i)=>{for(let j=0;j<m;j++){const s=S(P(t,n0+i*.08+j*.02,.4));dot(...xy(i,j),42*s,K);dot(...xy(i,j),30*s,(q*1.2-i*.7)>.1?[R,Y,PK,V][i]:W)}});X.restore()}
 const F=P(t,f0,.25);if(F>0){X.save();X.globalAlpha=F;for(let i=0;i<4;i++){const s=S(P(t,f0+.05+i*.1,.55)),y=1180-i*105;at(540,y+200*(1-s),1,0,()=>{rr(-330,-42,660,84,22,[V,BL,PK,R][i]);T(['layer 1','layer 2','layer 3','layer N'][i],0,0,44,W,'center',700)},s)}
  const x=[260,447,633,820],w=['the','dog','wagged','its'];w.forEach((m,i)=>at(x[i],720,S(P(t,f0+.2+i*.06,.5)),0,()=>{X.font='800 46px A';const v=X.measureText(m).width+36;rr(-v/2,-40,v,80,16,i==1||i==3?R:W);T(m,0,0,46,i==1||i==3?W:K)}));
  const g=E(P(t,f0+.6,.6));if(g>0){X.beginPath();X.lineWidth=12;X.strokeStyle=R;X.lineCap='round';for(let i=0;i<=40*g;i++){const k=i/40,xx=L(820,447,k),yy=665-Math.sin(k*Math.PI)*170;i?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke()}X.restore()}},
rag(t,a){const d=cue('rag',2).a,m=IO(P(t,d-.1,.45));
 at(540,L(720,480,m),L(1,.86,m)*S(P(t,a+.15,.6)),0,()=>{rr(-440,-250,880,500,36,K);[R,Y,B].forEach((q,i)=>dot(-385+i*46,-200,14,q));const l=[['const',' reply ='],['  await',' llm('],['','    question'],['','  );']];let n=Math.floor((t-a-.5)*26);l.forEach((q,i)=>{const s=q[0]+q[1],k=cl(n,0,s.length);n-=s.length;X.font='600 58px M';T(s.slice(0,Math.min(k,q[0].length)),-385,-105+i*86,58,PK,'left',600,'M');if(k>q[0].length){X.font='600 58px M';const w=X.measureText(q[0]).width;T(s.slice(q[0].length,k),-385+w,-105+i*86,58,W,'left',600,'M')}})});
 if(m>0){const yb=980;[['PDF',200],['Docs',540],['Notes',880]].forEach((q,i)=>{const s=S(P(t,d+i*.14,.55)),go=IO(P(t,d+.95+i*.08,.45));if(go<1)at(L(q[1],540,go),L(yb,1000,go)+260*(1-s),s*(1-go*.8),(i-1)*.08,()=>{rr(-110,-140,220,280,22,W);poly([[50,-140],[110,-80],[50,-80]],[Y,CY,G][i]);T(q[0],0,-30,58,[R,BL,V][i],'center',850);for(let j=0;j<3;j++)rr(-75,25+j*32,j==2?90:150,12,6,'#bbb')})});
  const r=S(P(t,d+1.3,.5));at(540,1010,r,0,()=>{rr(-400,-150,800,300,44,V);T('Answer from',0,-62,68,W,'center',850);T('your documents',0,14,68,W,'center',850);rr(-105,64,210,58,29,Y);T('source 1',0,94,38,K,'center',750)})}},
agent(t,a){const c2=cue('agent',2).a,sh=IO(P(t,c2-.1,.5)),cx=540,cy=L(800,625,sh),r=L(335,245,sh),z=L(1,.74,sh),g=E(P(t,a+.2,.8)),m0=wd('agent',1,'model'),t0=wd('agent',1,'tools'),l0=wd('agent',1,'loop');
 X.beginPath();X.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+TAU*g);X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=20;X.lineCap='round';X.stroke();
 const an=-Math.PI/2+.5+Math.max(0,t-a-.4)*(1.5+2*P(t,l0,.5))+(P(t,l0,.5));
 for(let q=9;q>=0;q--){const b=an-q*.075;X.globalAlpha=(1-q/10)*P(t,a+.3,.3);dot(cx+Math.cos(b)*r,cy+Math.sin(b)*r,(26-q*1.8)*z,q?Y:W)}X.globalAlpha=1;bot('work',cx,cy+r*.72,r*1.5*S(P(t,a+.1,.6)),t);
 [['Model',-Math.PI/2,m0,V,W],['Tools',Math.PI/6,t0,W,K],['Result',Math.PI*5/6,t0+.35,CY,K]].forEach(q=>at(cx+Math.cos(q[1])*r,cy+Math.sin(q[1])*r,z*S(P(t,q[2]-.05,.5)),0,()=>{rr(-135,-68,270,136,34,q[3]);T(q[0],0,2,66,q[4],'center',850)}));
 at(cx,cy+r,S(P(t,l0,.5))*z,0,()=>{rr(-125,-46,250,92,46,K);T('repeat',0,2,60,Y,'center',850)});
 if(sh>0)at(540,1130,.75+.25*sh,0,()=>{rr(-420,-150,840,300,32,K);['while (!done) {','  think(); act();','}'].forEach((q,i)=>{const n=Math.floor((t-c2-.25-i*.45)*34);T(q.slice(0,Math.max(0,n)),-370,-84+i*86,58,i==1?Y:W,'left',600,'M')})},sh)},
ship(t,a){const it=[['Tested','test'],['Secured','secure'],['Live','put']],q=wd('ship',1,'live');const s0=S(P(t,a+.15,.6)),up=IO(P(t,q-.25,.5));
 if(up>0){const R0=335*E(P(t,q-.1,.7)),cy=1385,z=R0/.4575;X.save();X.beginPath();X.rect(0,700,1080,645);X.clip();X.drawImage(IM['earth'+Math.min(39,Math.floor(cl((t-a)/5.2)*40))],540-z/2,cy-z/2,z,z);X.restore();const pr=P(t,q+.1,.6);bot('wave',540,cy-R0+10-Math.sin(pr*Math.PI)*60,265*S(pr),t)}
 it.forEach((v,i)=>{const w=wd('ship',1,v[1])+(i==2?.35:0),o=S(P(t,w,.45));at(540,(500+i*205)-up*185,s0*L(1,.86,up),0,()=>{rr(-380,-82,760,164,40,'#143C9E');T(v[0],-310,2,82,o>.3?W:'#8FB0FF','left',850);rr(160,-48,170,96,48,o>.3?[Y,PK,G][i]:'#4C76D9');dot(L(208,282,cl(o)),0,36,W)})});},
rules(t,a){const r1=cue('rules',1).a-.05,r2=cue('rules',2).a-.05,r3=cue('rules',3).a-.05,sl=(s,e)=>[E(P(t,s,.35)),IO(P(t,e-.15,.25))];
 if(t<r1+.1){const o=IO(P(t,r1-.15,.25));bot('wave',540,1310,480*S(P(t,a+.3,.6))*(1-o),t);at(540,560,S(P(t,a+.2,.6))*(1-o),0,()=>{T('3 simple',0,-90,170,W,'center',850);T('rules',0,90,170,Y,'center',850)})}
 if(t>=r1&&t<r2+.1){const[e,o]=sl(r1,r2);at(540-1100*o+1100*(1-e),760,1,0,()=>{dot(0,0,346,W);X.beginPath();X.arc(0,0,320,0,TAU);X.lineWidth=52;X.strokeStyle='#d9f3e7';X.stroke();X.beginPath();X.arc(0,0,320,-Math.PI/2,-Math.PI/2+TAU*.92*E(P(t,r1+.2,1.1)));X.strokeStyle=R;X.lineCap='round';X.stroke();T('under',0,-105,72,K,'center',800);T('2:00',0,10,190,K,'center',850);T('minutes',0,120,72,K,'center',800)})}
 if(t>=r2&&t<r3+.1){const[e,o]=sl(r2,r3);at(540-1100*o+1100*(1-e),760,1,0,()=>{for(let i=2;i>=0;i--)at(i*46,-i*46,1,0,()=>rr(-270,-330,540,660,48,[V,Y,PK][i],W,10));T('Video',0,-150,96,W,'center',800);T(String(Math.max(1,Math.floor(1+E(P(t,r2+.15,.8))*11))).padStart(2,'0'),0,50,300,W,'center',850)})}
 if(t>=r3){for(let i=0;i<6;i++){const s=P(t,r3+.05+i*.24,.3),y=1230-i*128,b=E(s);if(s>0)at(540+[0,26,-18,20,-12,8][i],L(Math.max(290,y-600),y,s*s),1,(1-b)*.3,()=>{rr(-230,-60,460,120,24,[R,Y,V,PK,CY,O][i]);T('Video '+(i+1),0,3,66,i==0||i==2?W:K,'center',850)},cl(s*4))}
  const n=(t-r3-.05)/.24,k=cl(Math.floor(n),0,6),f=cl(n-k),y=i=>1230-i*128+12;if(n>0)bot(k>=6?'wave':'idle',540,56+L(y(Math.max(0,k)),y(Math.min(6,k+1)),k<6?E(f):0)-(k<6?Math.sin(f*Math.PI)*70:0),235*cl(n),t)}},
ready(t,a){const n=cue('ready',1).a,m=IO(P(t,n-.15,.4)),k=wd('ready',0,'ready');
 if(m<1)bot('work',540,1310,480*S(P(t,a+.25,.6))*(1-m),t);at(540,L(560,520,m),S(P(t,a+.15,.6))*L(1,.86,m),0,()=>{rr(-430,-210,860,420,36,K);T('if (youCanCode) {',-375,-110,64,W,'left',650,'M');const o=S(P(t,k,.4));T('  you.ready',-375,0,64,W,'left',650,'M');T('= true',95,0,64,o>0?Y:K,'left',750,'M');T('}',-375,110,64,W,'left',650,'M')});
 if(m>0){at(540,970,m,0,()=>{['∫','Σ','∂','λ'].forEach((q,i)=>T(q,-315+i*210,Math.sin(t*5+i)*14,210,[V,BL,D,V][i],'center',500));const x=E(P(t,wd('ready',1,'degree'),.4));line([[-430,70],[L(-430,430,x),L(70,-70,x)]],R,x>0?34:0)})}},
end(t,a){const f=wd('end',0,'follow')+.45,pr=P(t,f,.1)*(1-P(t,f+.14,.2)),s=S(P(t,a+.15,.6)),on=t>f+.1,v=cue('end',1).a;
 at(540,390,s,0,()=>{T('From zero',0,-70,150,W,'center',850);T('to a live AI agent',0,60,96,W,'center',850)});
 at(540,655,s*(1-pr*.1),0,()=>{rr(-270,-85,540,170,85,on?Y:W);T(on?'Following':'Follow',0,4,88,K,'center',850)});
 if(on)for(let i=0;i<22;i++){const q=P(t,f+.1,1.1),an=i*2.4,d=E(q)*(280+i*37%200);if(q<1)at(540+Math.cos(an)*d*1.2,655+Math.sin(an)*d+q*q*250,1-q,an+q*6,()=>rr(-16,-16,32,32,7,[Y,W,V,CY][i%4]))}
 const e=S(P(t,v-.05,.6));at(540,1205+200*(1-cl(e)),1,0,()=>{rr(-400,-135,800,270,44,W);rr(-370,-105,210,210,30,V);poly([[-295,-55],[-215,0],[-295,55]],Y);T('Next',-120,-52,50,'#666','left',700);T('Video 1',-120,34,108,K,'left',850)},cl(e*2));
 bot('wave',540,1078,335*S(P(t,v-.05,.6)),t)}},thumbs:[
()=>{X.fillStyle=V;X.fillRect(0,0,1080,1920);rays(540,1050,W,.12);big('AI is',400,190,W);big('NOT magic',610,230,Y,{r:-.04,stroke:K,sw:34});cube(540,1330,205,1.2,.0001);hero('wow',540,1330,600);X.save();X.beginPath();const s=205,p=(x,y,z)=>{const q=iso(x*s,y*s,z*s);return[540+q[0],1330+q[1]]};[p(-1,1,1),p(1,1,1),p(1,1,-1),p(1,-1.3,-1),p(1,-1.3,1),p(-1,-1.3,1)].forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.clip();const z=6.369*s;X.drawImage(IM.open,540-z/2,1330-z/2,z,z);X.restore();X.save();X.transform(.866,.5,0,1,...p(0,0,1));T('AI',0,10,s*1.1,Y,'center',900);X.restore()},
()=>{X.fillStyle=Y;X.fillRect(0,0,1080,1920);rays(540,1100,W,.35);big('You press',365,165,K);big('ENTER',595,270,W,{bg:R,r:-.04,max:860});big('Then what?',820,170,K);X.drawImage(IM.key0,-60,1040,1200,800);hero('think',770,1345,450)},
()=>{X.fillStyle=G;X.fillRect(0,0,1080,1920);rays(540,900,W,.16);big('ZERO',400,250,W,{stroke:K,sw:30});big('to AI AGENT',620,170,Y,{stroke:K,sw:30});[['Ship it',R],['Agents',Y],['RAG',V],['LLMs',CY]].forEach((q,i)=>{const w=430+i*130,y=1235+i*118;rr(540-w/2,y-54,w,108,24,q[1]);T(q[0],540,y+4,66,isDark(q[1])?W:K,'center',850)});hero('wave',540,1186,520)},
()=>{X.fillStyle=PK;X.fillRect(0,0,1080,1920);rays(540,1200,W,.25);big('You use AI',390,175,K);big('EVERY DAY',580,175,K);big('Explain it?',790,190,Y,{bg:K,r:.035,max:840});hero('think',540,1680,790);T('?',930,1080,330,W,'center',900);T('?',160,1200,230,W,'center',900)}
]});

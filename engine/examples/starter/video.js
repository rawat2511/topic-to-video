// Starter: the six fixed parts. Change the words, then replace the drawings with ones that show THIS topic.
// a = start time of the part, cue('idea',1).a = start of its 2nd line, wd('idea',1,'input') = when a word is spoken.
start({tag:'Video 1',scenes:{
question(t,a){at(540,0,1,0,()=>{X.translate(-540,0);headline(['What happens','inside'],350,122,K,{chip:'your AI?'})});bot(t<cue('question',1).a?'idle':'wave',540,1320,560*(a?S(P(t,a,.5)):1),t)},
idea(t,a){at(540,340,S(P(t,a+.15,.5)),0,()=>T('Text in, text out',0,0,96,W,'center',850));compare(['Your function','input','→ output'],['An LLM','text','→ text'],650,t,cue('idea',0).a,cue('idea',2).a);bot('work',540,1330,430*S(P(t,a+.2,.6)),t)},
example(t,a){at(540,340,S(P(t,a+.15,.5)),0,()=>T('Step by step',0,0,110,K,'center',850));listRows([['You type a question',cue('example',0).a,W],['The model reads it all',cue('example',1).a,Y],['It writes piece by piece',cue('example',2).a,V]],540,t);bot('idle',540,1335,380*S(P(t,a+.2,.6)),t)},
apply(t,a){codeBox([['const answer =',PK],'  await llm(question);'],560,t,cue('apply',0).a);bot('work',540,1320,520*S(P(t,a+.2,.6)),t)},
remember(t,a){at(540,1130,S(P(t,a+.1,.6)),0,()=>{rr(-430,-170,860,340,44,W);T('A learned function.',0,-55,82,K,'center',850);T('Text in, text out.',0,55,82,V,'center',850)});bot('wave',540,972,600*S(P(t,a+.25,.6)),t)},
next(t,a){at(540,380,S(P(t,a+.1,.5)),0,()=>{T('Follow',0,-60,150,W,'center',850);T('and watch in order',0,65,90,W,'center',850)});nextCard(2,'What this channel will teach you',1185,t,a+.3);bot('wave',540,1044,480*S(P(t,a+.4,.6)),t)}
},thumbs:[
()=>{X.fillStyle=V;X.fillRect(0,0,1080,1920);rays(540,1100,W,.12);big('What is',400,180,W);big('AI?',640,330,Y,{stroke:K,sw:34});hero('think',540,1690,950)},
()=>{X.fillStyle=Y;X.fillRect(0,0,1080,1920);rays(540,1100,W,.35);big('Not a',400,180,K);big('PERSON',610,240,W,{bg:R,r:-.04,max:860});hero('wow',540,1690,980)},
()=>{X.fillStyle=CY;X.fillRect(0,0,1080,1920);rays(540,1100,W,.25);big('Text in',400,210,K);big('Text out',620,210,W,{bg:V,r:.035,max:860});hero('wave',540,1690,960)},
()=>{X.fillStyle=R;X.fillRect(0,0,1080,1920);rays(540,1100,Y,.25);big('Open the',400,190,W);big('BLACK BOX',620,220,Y,{stroke:K,sw:32});hero('wow',540,1690,960)}
]});

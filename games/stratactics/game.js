'use strict'
const $=id=>document.getElementById(id),cv=$('screen'),W=420,H=700,N='#162450',A='#4befff',B='#ffb93e',R='#ff5366',F='#f1ffff',col=l=>l===2?R:l?B:A
let c=cv.getContext('2d')
const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},txt=(s,x,y,k=14,t=F,a='center')=>{c.textAlign=a;c.font='bold '+k+'px monospace';c.fillStyle=t;c.fillText(s,x,y)},poly=(t,...v)=>{c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fillStyle=t;c.fill()},clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pad=x=>String(x).padStart(6,'0')
let seed=42;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let tile=document.createElement('canvas');tile.width=W;tile.height=840
let g=tile.getContext('2d')
function block(x,y,w,h,t){g.fillStyle=t;g.fillRect(x|0,y|0,w|0,h|0)}
block(0,0,420,840,'#17bcd1')
for(let i=0;i<840;i+=6){
 let v=Math.sin(i/45)*16+Math.cos(i/17)*10
 for(let side=0;side<2;side++){
 g.save();if(side){g.translate(420,0);g.scale(-1,1);v=-v}
 block(0,i,112+v,6,'#29ced6');block(0,i,73+v*.7,6,'#51e1d6');block(0,i,38+v*.5,6,'#b4f6de');block(0,i,33+v*.5,6,'#fff5bd');block(0,i,26+v*.5,6,'#ffcf78');g.restore()
 }}
for(let i=0;i<480;i++)block(rand()*420,rand()*840,rand()*14+3,2,i%2?'#ffffff47':'#038cb433')
function disc(x,y,r,t){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=t;g.fill()}
for(let side of [0,1])for(let j=0;j<7;j++){
 let x=side?411:9,y=54+j*120+side*26
 disc(x,y+5,23,'#17896b');disc(x,y,23,'#45ce73')
 for(let k=0;k<7;k++){let a=k*2*Math.PI/7+j;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=k%2?'#abeb4e':'#67dc4b';g.beginPath();g.ellipse(15,0,19,6,0,0,7);g.fill();g.restore()}
 disc(x,y,7,'#884138');disc(x-3,y-3,4,'#ff9c4a')
 disc(x,y+55,11,'#fff');disc(x,y+55,8,'#ff7153');disc(x,y+55,4,'#fff')
}
let state='title',p,things,shots,fx,clock,path,score,best=0,boss,events,held={},drag,now=0,flash=0
try{best=+localStorage.strataBest||0}catch{}
$('best').textContent=pad(best)
const {fx:se,syncSong}=soundDeck
$('sound').onclick=soundDeck.toggleSound

const maps=[
 {name:'潮風の水路',hint:'飛行機は上空、船は低空で撃破',boss:'二層要塞',hp:[24,18]},
 {name:'夕映えの峡谷',hint:'赤い岩塔を避け、左右の水路を選べ',boss:'双胴巡洋船',hp:[24,22]},
 {name:'星祭りの港',hint:'橋と船が交互に来る。低空ゲージに注意',boss:'星冠の旗艦',hp:[28,24]},
 {name:'流氷の回廊',hint:'塔の間を左右に抜け、橋をくぐれ',boss:'氷晶の双翼',hp:[30,26]},
 {name:'暁の火山島',hint:'分岐の先も見て高度を選ぼう',boss:'太陽の王冠',hp:[34,28]},
 {name:'翠緑の急流',hint:'左右に蛇行する水路を抜けろ',boss:'翡翠の大翼',hp:[34,30]},
 {name:'雷鳴の造船所',hint:'左右で高度が逆。進路を選べ',boss:'雷撃ドック',hp:[36,32]},
 {name:'紫電の海峡',hint:'橋の後はすぐ上空へ戻ろう',boss:'紫電の三叉槍',hp:[38,32]},
 {name:'紅蓮の防衛線',hint:'連続する狭い門の先を読め',boss:'紅蓮の戦列艦',hp:[38,36]},
 {name:'天頂の環状都市',hint:'分岐と狭門を越えて最終決戦へ',boss:'天頂機関ゼニス',hp:[44,40]}
]
let stage=0,entry={score:0,coins:0,lives:3},elapsed=0
const scenery=[tile]
for(let level=1;level<=2;level++){
 const layer=document.createElement('canvas');layer.width=W;layer.height=840
 scenery.push(layer);g=layer.getContext('2d')
 const night=level===2
 block(0,0,W,840,night?'#26397c':'#b96284')
 for(let y=0;y<840;y+=4){
  const ripple=Math.sin(y*Math.PI/105)*14
  for(let side of [0,1]){
   g.save();if(side){g.translate(W,0);g.scale(-1,1)}
   block(0,y,90+ripple,4,night?'#354f9f':'#ca7285')
   block(0,y,50+ripple*.6,4,night?'#3168b5':'#fb9883')
   block(0,y,30+ripple*.4,4,night?'#152557':'#6e3a66')
   g.restore()
  }
  if(!night)block(150+ripple+rand()*70,y,rand()*80,3,'#ffcc8844')
 }
 for(let j=0;j<520;j++)block(rand()*420,rand()*840,rand()*18+2,2,night?'#8bbcff40':'#ffe5b349')
 for(let side of [0,1])for(let i=0;i<10;i++){
  const x=side?408:12,y=i*84+42
  if(night){
   block(x-14,y-42,28,84,'#1b1a4b');block(x-10,y-38,20,72,'#533879')
   for(let k=-28;k<=28;k+=14)block(x-7,y+k,14,5,'#f375cf')
   disc(x,y,19,'#ff89dd44');disc(x,y,13,N);disc(x,y,10,'#ff557c');block(x-4,y-9,8,18,'#ffe69a')
   block(x-1,y+12,3,9,B)
  }else{
   for(let j=0;j<3;j++){
    let u=x+rand()*13-6,v=y-21+j*21
    disc(u,v,20,'#6e3457');disc(u,v-4,17,'#db563f');disc(u,v-8,13,'#ffab60')
   }
   disc(x,y-10,10,'#25626c');disc(x,y-14,8,'#85b965')
  }
 }
}
for(let level=3;level<=4;level++){
 const layer=document.createElement('canvas');layer.width=W;layer.height=840
 scenery.push(layer);g=layer.getContext('2d')
 const ice=level===3
 block(0,0,W,840,ice?'#2e8bbb':'#5e386c')
 for(let i=0;i<520;i++)block(rand()*W,rand()*840,rand()*20+2,2,ice?'#baffff59':'#ff8e7844')
 for(let side of [0,1]){
  g.save();if(side){g.translate(W,0);g.scale(-1,1)}
  for(let i=0;i<12;i++){
   let y=i*70,m=26+rand()*17
   block(0,y,15,70,ice?'#c7faff':'#48224a')
   for(let k=0;k<3;k++){
    g.fillStyle=(ice?['#58d3ea','#d5faff','#ffffff']:['#ff583b','#ffab32','#521f39'])[k]
    g.beginPath();g.moveTo(0,y);g.lineTo(m-k*6,y+18);g.lineTo(m-4-k*6,y+46);g.lineTo(0,y+70);g.fill()
   }
   if(ice){disc(m+8,y+53,5,'#92e3ff');disc(m+7,y+51,3,F)}
   else{disc(9,y+29,6,'#a83b34');disc(10,y+28,3,B)}
  }
  g.restore()
 }
}
const pace=[1.12,1.16,1.20,1.24,1.29,1.36,1.43,1.5,1.57,1.65]
const routes=[
 ['#00616c','#179987','#12354a','#a4ff74'],
 ['#313b61','#515c78','#141e32','#ffb73e'],
 ['#422679','#764bbc','#1f164b','#ee82ff'],
 ['#832545','#bf4350','#3f1837','#ffcb59'],
 ['#0d285c','#1563a1','#121a44','#5efaff']]
for(const [i,[sea,foam,rim,lit]] of routes.entries()){
 const layer=document.createElement('canvas');layer.width=W;layer.height=840
 scenery.push(layer);g=layer.getContext('2d');block(0,0,W,840,sea)
 for(let j=0;j<530;j++)block(rand()*420,rand()*840,1+rand()*3,4+rand()*27,'#ffffff16')
 for(const side of [0,1]){
  g.save();if(side){g.translate(W,0);g.scale(-1,1)}
  for(let y=0;y<840;y+=3){
   const edge=28+(i===0?17:7)*Math.sin(y*Math.PI/105+side*3)
   block(0,y,edge+12,3,foam);block(0,y,edge,3,rim)
  }
  for(let y=42;y<840;y+=84){
   if(i===0){for(let k=0;k<3;k++){disc(9+k*8,y+k*13,16-k*3,'#194955');disc(7+k*8,y+k*13-3,12-k*3,'#57c760')}}
   if(i===1){block(0,y-39,34,78,rim);for(let k=0;k<6;k++)block(k*5,y-34+k*4,5,11,lit);block(7,y+13,20,18,foam)}
   if(i===2){g.fillStyle=lit;g.beginPath();g.moveTo(0,y-38);g.lineTo(40,y+4);g.lineTo(18,y);g.lineTo(30,y+36);g.lineTo(0,y);g.fill()}
   if(i===3){disc(4,y,32,rim);disc(4,y,24,'#df4628');disc(4,y,17,lit);disc(4,y,13,rim)}
   if(i===4){for(let k=0;k<3;k++){block(9+k*8,y-33+k*7,5,45,lit);block(9+k*8,y-30+k*7,5,34,foam)}}
  }
  g.restore()
 }
}
g=tile.getContext('2d')
const number=()=>String(stage+1).padStart(2,'0')
function heading(){return number()+'　/　'+maps[stage].name}
function describe(){
 $('area').textContent='STAGE '+number()+' / 10'
 $('name').textContent=maps[stage].name
 $('hint').textContent=maps[stage].hint+'。'
}

let chain=0,peak=0,record=0,pulse=0,finale=null
try{record=Number(localStorage.getItem('strata.combo'))||0}catch{}
let run,bomb=null,board=false
const badges=Array(10).fill(0)
try{const saved=JSON.parse(localStorage.getItem('strata.medals.v1'));if(Array.isArray(saved))badges.forEach((_,i)=>badges[i]=saved[i]&7)}catch{}
const tally=()=>badges.reduce((a,n)=>a+(n&1)+((n>>1)&1)+(n>>2),0)
function medals(){
 if(state!=='title')return
 board=true
 let rows='<span class="grid"><span>STAGE</span><span>無傷</span><span>回収</span><span>全滅</span></span>'
 maps.forEach((m,i)=>{
  rows+='<span class="grid"><span>'+String(i+1).padStart(2,'0')+'　'+m.name+'</span>'+[1,2,4].map(bit=>badges[i]&bit?'<span class="medal won">★</span>':'<span class="medal">☆</span>').join('')+'</span>'
 })
 panel('MEDALS',tally()+' / 30',rows+'<br>ノーミス・コイン全回収・敵全滅<br>各面クリア時に獲得。別々の挑戦でもOK','戻る')
 $('menu').className='solid board'
}
$('awards').onclick=medals
function bombUI(){
 const el=$('bomb')
 el.disabled=state!=='play'||!!finale||!!p.crash||!p.ammo||!!bomb
 el.className=bomb?'live':''
 el.textContent=bomb?'無敵':('BOMB '+p.ammo)
}
function launchBomb(){
 if(state!=='play'||p.crash||!p.ammo||bomb||finale)return
 p.ammo=0;bomb={x:p.x,y:p.y,to:clamp(p.y-210,155,460),t:0}
 se('dive',.52,.69);bombUI()
}
$('bomb').onpointerdown=e=>{e.preventDefault();launchBomb()}
$('bomb').onclick=e=>{if(!e.detail)launchBomb()}
function down(o){
 o.dead=true;run.kills++;score+=120;kill();burst(o.x,o.y,col(o.l))
}
function tickBomb(dt){
 if(!bomb)return
 const b=bomb,old=b.t;b.t+=dt
 if(old<1&&b.t>=1){
  for(const o of things)if(o.kind==='foe'&&!o.dead&&o.y>=28&&o.y<690)down(o)
  things=things.filter(o=>!o.dead)
  shots=shots.filter(s=>s.mine)
  se('blast',.63,1.16);burst(b.x,b.to,B,42);bombUI()
 }
 if(b.t>=2-1e-9){bomb=null;bombUI()}
}
function drawBomb(){
 if(!bomb)return
 const {x,y,to,t}=bomb
 c.save()
 if(t<1){
  const h=y+(to-y)*t-105*Math.sin(t*Math.PI),r=9+4*Math.sin(t*Math.PI)
  c.lineWidth=3;c.strokeStyle=B;c.beginPath();c.ellipse(x,to,39-24*t,18-11*t,0,0,Math.PI*2);c.stroke()
  for(const d of [-1,1])rect(x+d*23-7,to-1,14,3,F)
  oval(x,h,r,r,N,3);oval(x,h,r-3,r-3,R);star(x,h,6,F)
  for(let i=0;i<4;i++)rect(x-2,h+r+6*i,4,4,i%2?B:F)
 }else{
  let a=t-1;c.globalAlpha=Math.max(0,1-a*1.55)
  for(let j=0;j<3;j++){
   c.beginPath();c.arc(x,to,Math.max(1,1100*a-53*j),0,Math.PI*2)
   c.lineWidth=20-j*5;c.strokeStyle=[F,B,R][j];c.stroke()
  }
  star(x,to,32+a*190,B);star(x,to,19+a*135,F)
 }
 c.globalAlpha=1;c.lineWidth=4;c.strokeStyle=A;c.beginPath();c.arc(p.x,p.y,34,-Math.PI/2,Math.PI*(1.5-t));c.stroke()
 rect(p.x-6,p.y-6,12,12,N);rect(p.x-3,p.y-3,6,6,F)
 c.restore()
}
function kill(){
 chain++;if(chain%10===0)se("combo");peak=Math.max(peak,chain);pulse=.38
 if(chain>record){
  record=chain
  try{localStorage.setItem('strata.combo',String(record))}catch{}
 }
}
const blasts=[[0,-47,4,27],[.12,47,-9,33],[.25,-73,-15,22],[.36,62,17,28],[.46,-20,18,33],[.58,0,0,83]]
function finishBoss(){
 score+=3000;run.kills++;bomb=null;kill();drag=null;held={};shots=[];things=[];fx=[]
 finale={time:0,next:0};bombUI();p.bank=0;p.bonus=0
}
function advanceBlast(dt){
 const f=finale
 f.time+=dt
 while(f.next<blasts.length&&f.time>=blasts[f.next][0]){
  const main=f.next===blasts.length-1
  se(main?'blast':'burst',main?.64:.39,main?1:.9+f.next*.08)

  f.next++
 }
 if(f.time>=1.72){finale=null;boss=null;end(true)}
}
function fireworks(){
 const t=finale.time
 c.save();c.translate(boss.x,boss.y)
 if(t<.58){
  c.save();c.translate(3*Math.sin(t*95)-boss.x,2*Math.cos(t*73)-boss.y);fort();c.restore()
 }
 for(const [delay,x,y,r] of blasts){
  const big=r>50,u=(t-delay)/(big?1.08:.48)
  if(u<0||u>1)continue
  c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-u)*2)
  const size=r*Math.sqrt(u)
  c.strokeStyle=big?'#fff1a2':'#ffc142';c.lineWidth=5*(1-u)+1
  c.beginPath();c.arc(0,0,size*1.85,0,Math.PI*2);c.stroke()
  if(u<.78){
   const fire=r*Math.sin(u/.78*Math.PI)**.55
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4+u*.5
    oval(fire*.65*Math.cos(a),fire*.65*Math.sin(a),fire*.55,fire*.55,'#fd4933')
   }
   star(0,0,fire*1.45,'#ff9420');oval(0,0,fire*.79,fire*.79,'#ffe747')
   star(0,0,fire,F)
  }
  for(let j=0;j<(big?32:9);j++){
   const a=j*2.4,d=r*(1.4+j%5*.34)*Math.sqrt(u)
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d+u*u*r);c.rotate(j+u*9)
   if(j%3)star(0,0,big?7:4,j%2?B:F)
   else rect(-5,-3,10,6,j%2?R:N)
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
function reset(){
 run={total:1,kills:0,coins:0,miss:0};bomb=null
 chain=entry.chain||0;pulse=0;finale=null
 p={ammo:entry.ammo??1,x:210,y:525,bank:0,prevX:210,l:0,lives:3,crash:0,bonus:0,energy:4,inv:0,fire:0,coins:0};clock=path=score=flash=0;things=[];shots=[];fx=[];events=[];boss=null;drag=null;held={}
 describe();score=entry.score;p.coins=entry.coins;p.lives=entry.lives
 const add=(t,f)=>events.push([t,f])
 function wall(t,l,x=210,w=420){add(t,()=>things.push({kind:'wall',l,x,w,y:-40,h:l===2?106:52,v:122}))}
 function squad(t,l,x,n=3){run.total+=n;for(let i=0;i<n;i++)add(t+i*.48,()=>things.push({kind:'foe',x,home:x,y:-28,l,w:36,h:32,hp:1,v:112,age:0,next:1.5+i*.13}))}
 function coins(t,x,l=1,step=0){
  run.coins+=3;for(let i=0;i<3;i++)add(t+i*(stage>=5?.23:.38),()=>things.push({kind:'chip',l,x:x+i*step,y:-14,w:22,h:22,v:122,phase:i*.48}))
 }
 if(stage===0){
 squad(0,0,210);wall(2,0);coins(2.65,210);wall(5.6,1,210,360);squad(6.8,0,118);squad(6.8,0,302);wall(9,2,210,84)
 squad(10,1,108);coins(7.3,210,0,-20);squad(12,0,305);wall(14,0);coins(14.65,285);wall(17.3,1,260,284);wall(18.6,2,90,96)
 squad(20,0,210,4);squad(21,1,315);wall(23,0,100,200);wall(23,1,310,220);coins(23.6,118)
 wall(26,2,290,128);squad(27,1,210);wall(29,0);coins(26.6,145,0,18);wall(32,1,210,380)
 squad(33,0,138);squad(33,0,282);wall(35.4,2,210,112);wall(37,0,90,180);wall(37,1,330,180)
 coins(41.4,210,0,22);wall(40,0);wall(43,1,210,400);squad(44,0,210)
 }else if(stage===1){
  // Split channels: the red divider leaves one upper and one lower passage.
  function fork(t,left){
   wall(t,2,210,68);wall(t,left,87,174);wall(t,1-left,333,174)
   coins(t+.68,t===7||t===17?304:116,t===7||t===17?left:1-left)
  }
  squad(0,0,124);squad(.8,1,304);fork(3,0);fork(7,1)
  wall(10,2,120,200);squad(10,0,304);wall(13,2,305,200);coins(12.8,106,0,20)
  squad(15,1,118);fork(17,0);wall(19.8,1)
  squad(21,0,304,4);wall(23,2,210,100);squad(24,1,106)
  fork(26,1);wall(29,2,270,235);coins(29.4,115,0)
  wall(32,2,135,235);squad(33,0,304);fork(35,0)
  squad(37,1,304);fork(39,1);wall(42,2,210,98);wall(44,0);coins(44.65,295)
 }else if(stage===2){
  function rhythm(t,x){
   wall(t,0);if(t===16)coins(t+2.38,x,0,18);else coins(t+.6,x);wall(t+1.95,1);wall(t+3.95,0);wall(t+5.9,1)
  }
  squad(0,0,210,4);rhythm(2,210)
  wall(10,2,138,222);squad(10.4,1,304);coins(10.8,300,0,-14)
  wall(13,2,298,190);squad(13.5,0,125);rhythm(16,125)
  wall(24,2,210,100);squad(24,1,314);squad(24.6,0,102)
  wall(26,0,105,210);wall(26,1,315,210);coins(26.65,310,0,-15)
  wall(29,1,105,210);wall(29,0,315,210);coins(29.65,310)
  wall(32,2,115,220);wall(34.5,2,303,220);squad(35,0,115)
  rhythm(38,110);coins(42.15,210)
 }else if(stage===3){
  function gap(t,x,l){
   const a=x-72,b=x+72
   wall(t,2,a/2,a);wall(t,2,(420+b)/2,420-b)
   if(l!==null)wall(t,l,x,144)
   if(l===0&&t!==11&&t!==39.6&&t!==44.8)coins(t+.63,x);if(t===8||t===21||t===37)coins(t+.63,x,0)
  }
  squad(0,0,210);gap(2,210,null);gap(5,120,0);gap(8,300,1)
  squad(9,1,286);gap(11,210,0);squad(13,0,115)
  gap(14,120,null);wall(16,1);gap(18,300,0);gap(21,210,1)
  squad(22,0,115);squad(22,1,305);gap(25,120,0);gap(28,300,1)
  gap(31,210,null);squad(32,1,120);wall(34,0);coins(34.64,190)
  gap(37,300,1);gap(39.6,210,0);gap(42.2,120,1);gap(44.8,210,0)
 }else if(stage===4){
  function split(t,l){
   wall(t,2,210,70);wall(t,l,87,174);wall(t,1-l,333,174);coins(t+.68,t===18||t===20.6?305:115,t===18||t===20.6?l:1-l)
  }
  squad(0,0,120);squad(.5,1,300);split(2,1);wall(4,1);split(6,0)
  wall(8.4,2,112,224);squad(9,0,300);wall(11,0);coins(13.55,280,0,-20);wall(13,1)
  wall(15,2,310,220);squad(15.2,1,120);split(18,0);split(20.6,1)
  wall(23,1);squad(23,0,210);wall(25,0);coins(25.64,210)
  wall(27,2,108,216);wall(29.2,2,312,216);split(31.5,0)
  squad(33,0,120);squad(33,1,300);wall(35,1);wall(37,0);coins(35.55,120,0,20)
  wall(39,1);split(41,1);wall(43,1);wall(45,0)
 }else{
  // Route chart: L/C/R are slalom gates, lowercase gates require a dive,
  // 1/2 are mirrored forks, A/B are full-width altitude checks.
  const charts=[
   'CLCR CRCL cACR BrCL CBlC RcBC',
   '1C2B 2L1A R2C1 2lB1 A2rB 1C2A',
   'ABcB ArBl BCAB lBrB ALBR cBAC',
   'LRcB RClB CrBl BRLC lBrB 2C1A',
   '1rBL 2lBR AcB2 LCR1 rBlB 2cBA']
  const chart=charts[stage-5].replaceAll(' ','')
  const span=[142,134,126,116,108][stage-5]
  squad(0,0,210)
  for(let i=0;i<chart.length;i++){
   const t=1.6+i*1.88,ch=chart[i],x=({L:116,R:304,C:210})[ch.toUpperCase()]||210
   const dive=ch===ch.toLowerCase()&&isNaN(ch)
   let lane=x
   if(ch==='A'||ch==='B'){wall(t,ch==='A'?0:1);lane=[130,210,290][i%3]}
   else if(ch==='1'||ch==='2'){
    const left=ch==='1'?0:1
    wall(t,2,210,60);wall(t,left,90,180);wall(t,1-left,330,180)
    lane=i%3?110:310
   }else{
    const a=x-span/2,b=x+span/2
    wall(t,2,a/2,a);wall(t,2,(420+b)/2,420-b)
    if(dive)wall(t,0,x,span)
   }
   // Keep the escorted formation inside its own opening at the gate's speed.
   if(i%4===1||i%4===3&&stage===9||i%4===2&&stage>=6){
    const height=dive||ch==='A'?1:ch==='B'?0:ch==='1'||ch==='2'?Number((ch==='1')===(lane<210)):(i>>2)%2
    const count=i%4===1&&stage!==9?3:2
    run.total+=count
    for(let j=0;j<count;j++)add(t+.5+j*.47,()=>things.push({kind:'foe',escort:true,x:lane,home:lane,y:-28,l:height,w:36,h:32,hp:1,v:122,age:0,next:1.55+j*.12}))
   }
   if(i%4===0)coins(t+.57,lane,(i/4+stage)%2)
  }
 }
 add(51,()=>{boss={x:210,y:-95,age:0,hp:[...maps[stage].hp],next:2,round:0};p.energy=4;se('alert')})
 for(const event of events)event[0]/=pace[stage]
 events.sort((a,b)=>a[0]-b[0]);sync()
}
function sync(){$('alt').className=p.l?'low':'';$('alt').textContent=p.l?'▲\n上空へ':'▼\n低空へ'}
function toggle(){if(state!=='play'||finale||p.crash)return;if(!p.l&&p.energy<.7){se('empty');return}p.l=1-p.l;sync();se(p.l?'dive':'rise')}
function panel(title,sub,text,button){
 $('awards').hidden=state!=='title'||board
 $('awards').textContent='★　勲章　'+tally()+' / 30'
 bombUI()
 $('menu').hidden=false;$('menu').className=state==='title'?'':'solid';$('title').innerHTML=title+'<small>'+sub+'</small>';$('info').innerHTML=text;$('start').textContent=button
}
function pause(){if(state!=='play')return;state='pause';se('pause',.17);held={};drag=null;panel('PAUSE',heading(),'飛行機は上空、ボートは低空で撃破<br><span class="sky">水色の橋・弾 → 低空で回避</span><br><span class="sea">貨物船・橙の弾 → 上空で回避</span><br><span class="red">赤い塔 → 横に回避</span><br>低空は最長4秒。上空で回復。<br>水色コインは上空、金色は低空で回収<br>合わせて6枚で1UP<br>自機の判定は白点を囲む黒い四角<br>撃墜でコンボ終了。全滅＋無傷でフルコンボ<br>ボムは１機１発。１秒後に両層の敵と弾を消去<br>２秒無敵・壁抜け可。宙返り中も操作可能','▶　再開')}
function start(){
 if(board){home();return}
 if(state==='play')return
 if(state==='clear'){
  elapsed+=clock;stage++;entry={ammo:p.ammo,chain,score,coins:p.coins,lives:p.lives};reset()
 }else if(state==='lost'){
  entry.ammo=1;entry.lives=3;entry.chain=0;reset()
 }else if(state==='win'){home();return}
 else if(state!=='pause')reset()
 $('home').hidden=true;state='play';bombUI();$('menu').hidden=true;se('launch',.19)
}
function end(win){
 state=win?(stage===maps.length-1?'win':'clear'):'lost'
 best=Math.max(score,best);try{localStorage.strataBest=best}catch{}$('best').textContent=pad(best)
 const all=run.kills===run.total,coins=p.coins-entry.coins
 const bits=win?((run.miss===0?1:0)|(coins===run.coins?2:0)|(all?4:0)):0
 const fresh=bits&~badges[stage]
 if(bits){badges[stage]|=bits;try{localStorage.setItem('strata.medals.v1',JSON.stringify(badges))}catch{}}
 const awards='<span class="result">'+(win&&all&&!run.miss?'<span class="sea">★ FULL COMBO ★</span><br>':'')+
 [1,2,4].map((v,i)=>'<span class="'+(bits&v?'sea':'')+'">'+(bits&v?'★':'☆')+['無傷','回収 '+coins+'/'+run.coins,'全滅 '+run.kills+'/'+run.total][i]+'</span>').join('　')+
 (fresh?'<br>新しい勲章を獲得！　計 '+tally()+' / 30':'')+'</span>'
 const summary='<span class="sea">MAX COMBO '+peak+'　/　BEST '+record+'</span><br>得点 '+pad(score)+'　残機 '+p.lives+'<br>コイン '+p.coins+' 枚　飛行 '+Math.floor(clock+elapsed)+' 秒'
 panel(win?(stage===maps.length-1?'ALL CLEAR!':'STAGE CLEAR'):'GAME OVER',heading(),summary+awards+
 (state==='clear'?'次は '+maps[stage+1].name+'<br>'+maps[stage+1].hint:win?'10の水路を制覇！':p.reason+'<br>この面の開始時点から３機で再挑戦'),
 state==='clear'?'▶　次の面へ':win?'タイトルへ':'↻　この面を再挑戦')
 $('home').hidden=win;
}
$('home').onclick=home
$('start').onclick=start;$('alt').onpointerdown=e=>{e.preventDefault();toggle()};$('pause').onclick=()=>state==='pause'?start():pause()
$('help').onclick=()=>{if(state==='play')pause();else if(state==='title'){if(board){home();return}reset();pauseGuide()}}
function pauseGuide(){state='play';pause();state='title';$('home').hidden=false;$('start').textContent='▶　出撃'}
onkeydown=e=>{if(touchPanel.open)return;if(['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyP','Escape'].includes(e.code))e.preventDefault();held[e.code]=true;if(e.repeat)return;if(e.code==='KeyB')launchBomb();if(e.code==='Space')state==='play'?toggle():start();if(e.code==='Enter')start();if(['KeyP','Escape'].includes(e.code))state==='pause'?start():pause()}
onkeyup=e=>held[e.code]=false
// In-app browsers can blur while a touch gesture is still active.
onblur=()=>{held={}}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
const touchPanel=$('touchPanel'), touchKeys=['senseX','senseY','speedCap']
const touchPref={senseX:100,senseY:100,speedCap:100}
try{
 const saved=JSON.parse(localStorage.getItem('strata.touch.v1'))
 for(const k of touchKeys)if(Number.isFinite(saved?.[k]))touchPref[k]=clamp(Math.round(saved[k]/5)*5,+$(k).min,+$(k).max)
}catch{}
for(const k of touchKeys)$(k).oninput=()=>{$(k+'Value').textContent=$(k).value+'%'}
function showTouch(values){
 for(const k of touchKeys){$(k).value=values[k]??100;$(k).oninput()}
}
$('tune').onclick=()=>{
 if(state==='play')pause()
 showTouch(touchPref)
 touchPanel.showModal()
}
$('restoreTouch').onclick=()=>showTouch({})
$('cancelTouch').onclick=()=>touchPanel.close()
$('applyTouch').onclick=()=>{
 for(const k of touchKeys)touchPref[k]=Number($(k).value)
 try{localStorage.setItem('strata.touch.v1',JSON.stringify(touchPref))}catch{}
 touchPanel.close()
}
const padArea=$('pad'), choices=[...document.querySelectorAll('[data-side]')]
function place(side){
 if(!choices.some(b=>b.dataset.side===side))side='left'
 padArea.parentElement.dataset.side=side
 choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)))
}
let preferred='left'
try{preferred=localStorage.getItem('strata.altSide')||preferred}catch{}
place(preferred)
for(const b of choices)b.onclick=()=>{place(b.dataset.side);try{localStorage.setItem('strata.altSide',b.dataset.side)}catch{}}
{
 const surface=document.body
 surface.onpointerdown=e=>{
  if(drag||finale||state!=='play'||p.crash||e.target.closest('button,header,#menu'))return
  e.preventDefault();surface.setPointerCapture(e.pointerId)
  drag={dx:0,dy:0,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType==='touch'||e.pointerType==='pen',mouse:e.target===cv&&e.pointerType==='mouse'}
 }
 surface.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const m=drag.mouse?W/cv.clientWidth*1.28:W/padArea.clientWidth*.9
  const dx=(e.clientX-drag.x)*m*(drag.touch?touchPref.senseX/100:1)
  const dy=(e.clientY-drag.y)*m*(drag.mouse?1:1.45)*(drag.touch?touchPref.senseY/100:1)
  if(drag.mouse){p.x+=dx;p.y+=dy;limit()}
  else{
   drag.dx=clamp((dx*drag.dx<0?0:drag.dx)+dx,-16,16)
   drag.dy=clamp((dy*drag.dy<0?0:drag.dy)+dy,-16,16)
  }
  drag.x=e.clientX;drag.y=e.clientY;limit()
 }
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
}
function limit(){p.x=clamp(p.x,58,362);p.y=clamp(p.y,100,647)}
function burst(x,y,t,n=12){for(let i=0;i<n;i++)fx.push({x,y,t:i%3?t:F,vx:rand()*240-120,vy:rand()*240-120,life:.12+rand()*.31})}
function damage(why){
 if(bomb||p.inv>0||state!=='play'||p.crash)return
 run.miss++;chain=0;pulse=0;p.lives--;p.crash=.001;p.reason=why;drag=null;flash=.12;p.bonus=0
 bombUI();se('crash',.5)
}
const shotSize=12, playerHalf=shotSize/2
// Cache the sprite silhouette once, excluding status badges, gauges and wake.
const silhouettes=new Map()
function maskFor(o){
 const large=o===boss,key=large?'boss'+stage:'unit'+o.l
 if(silhouettes.has(key))return silhouettes.get(key)
 const w=large?248:64,h=large?180:64
 const surface=document.createElement('canvas')
 surface.width=w;surface.height=h
 const previous=c
 try{
  c=surface.getContext('2d')
  if(large)fort({x:w/2,y:h/2,hp:[0,0]},true)
  else ship(w/2,h/2,o.l,true,o.l?1:.73,0,true)
 }finally{c=previous}
 const data=surface.getContext('2d').getImageData(0,0,w,h).data
 const mask={w,h,pixels:Uint8Array.from({length:w*h},(_,i)=>data[4*i+3]>=128?1:0)}
 silhouettes.set(key,mask)
 return mask
}
function overlapsSprite(o,x,y,hw,hh,side=-1){
 const {w,h,pixels}=maskFor(o)
 const dx=x-Math.round(o.x)+w/2,dy=y-Math.round(o.y)+h/2
 const left=Math.max(side===1?w/2:0,Math.floor(dx-hw)),right=Math.min(side===0?w/2:w,Math.ceil(dx+hw))
 const top=Math.max(0,Math.floor(dy-hh)),bottom=Math.min(h,Math.ceil(dy+hh))
 if(left>=right||top>=bottom)return false
 for(let j=top;j<bottom;j++)for(let i=left;i<right;i++)if(pixels[j*w+i])return true
 return false
}
function contact(o){if(o.kind==='foe'||o===boss)return overlapsSprite(o,p.x,p.y,playerHalf,playerHalf);return Math.abs(p.x-o.x)<o.w/2+playerHalf&&Math.abs(p.y-o.y)<o.h/2+playerHalf}
function bullet(x,y,l,vx=0,vy=177,w=shotSize){const speed=1.04+.025*stage;shots.push({x,y,l,vx:vx*speed,vy:vy*speed,w,h:shotSize})}
function update(dt){
 pulse=Math.max(0,pulse-dt)
 if(finale){advanceBlast(dt);return}
 if(p.crash){
  tickBomb(dt);p.crash+=dt;flash-=dt
  if(p.crash>=1.15){
   if(!p.lives){end(false);return}
   bomb=null;Object.assign(p,{ammo:1,x:210,y:525,bank:0,prevX:210,l:0,crash:0,inv:2.5,energy:4,fire:.08})
   shots=[];sync();bombUI();se('revive')
  }
  return
 }
 p.bonus-=dt;clock+=dt;path+=dt*122*pace[stage];flash-=dt;p.inv-=dt;p.fire-=dt
 while(events.length&&events[0][0]<=clock)events.shift()[1]()
 tickBomb(dt)
 if(drag&&!drag.mouse){
  const maxSpeed=drag.touch?300*touchPref.speedCap/100:300
  const ratio=Math.min(1,maxSpeed*dt/(Math.hypot(drag.dx,drag.dy)||1))
  p.x+=drag.dx*ratio;p.y+=drag.dy*ratio
  drag.dx*=1-ratio;drag.dy*=1-ratio
 }
 p.x+=((held.ArrowRight||held.KeyD?1:0)-(held.ArrowLeft||held.KeyA?1:0))*dt*270
 p.y+=((held.ArrowDown||held.KeyS?1:0)-(held.ArrowUp||held.KeyW?1:0))*dt*270;limit()
 const lean=clamp((p.x-p.prevX)/(dt*230),-1,1)
 p.bank+=(lean-p.bank)*(1-Math.exp(-dt*15));p.prevX=p.x
 p.energy=clamp(p.energy+dt*(p.l?-1:.85),0,4);if(p.energy===0&&p.l)toggle()
 if(p.fire<=0){p.fire=.14;shots.push({mine:true,x:p.x,y:p.y-22,vy:-565,vx:0,l:p.l,w:10,h:18});se(p.l?'shot_sea':'shot_air',.068)}
 for(let o of things){
 o.y+=dt*o.v*pace[stage]
 if(o.kind==='foe'){o.age+=dt*pace[stage];o.x=o.home+Math.sin(o.age*3)*(o.escort?16:39);if(o.age>=o.next&&o.y<p.y-40){o.next+=2.3;if(o.escort)bullet(o.x,o.y+17,o.l,o.x<o.home?-46:46,196);else bullet(o.x,o.y+17,o.l,clamp((p.x-o.x)*.34,-64,64),196)}}
 if((p.l===o.l||o.l===2)&&contact(o)){
 if(o.kind==='chip'){if(p.crash)continue;o.dead=true;p.coins++;score+=250;if(p.coins%6===0){p.lives++;p.bonus=1.3;se('extend')};burst(o.x,o.y,col(o.l));se(o.l?'coin_sea':'coin_air',.21)}
 else damage(o.kind==='foe'?'敵と衝突。同じ高さの敵に注意！':o.l===2?'赤い塔は左右に避けよう':o.l?'貨物船は上空で越えよう':'水色の橋は低空でくぐろう')
 }}
 if(p.crash)return
 if(boss){
 let b=boss;b.age+=dt;b.y=Math.min(138,b.y+dt*117);b.x=210+Math.sin(b.age*[1.22,.94,1.48,1.14,1.55,1.65,1.25,1.74,1.56,1.82][stage])*[68,85,66,88,78,85,76,84,87,80][stage]
 if(b.age>b.next){let l=b.round%2;if(stage>=5){
  const rage=stage===9&&(!b.hp[0]||!b.hp[1])
  const pattern=['gfgw','dfwdgf','wwfgdf','gdwfdg','wgdfgwdf'][stage-5]
  const mode=pattern[b.round%pattern.length],y=b.y+43
  if(mode==='w'){bullet(210,y,l,0,194,420);se('wave')}
  if(mode==='g'){
   const door=[128,210,292,210][Math.floor(b.round/2)%4]
   for(let x=42;x<=378;x+=24)if(Math.abs(x-door)>49)bullet(x,y,l,0,184,18)
   for(let k=-1;k<=1;k++)bullet(b.x,y,1-l,k*50,163)
  }
  if(mode==='d')for(let d of [-1,1])for(let k=-2;k<=2;k++)bullet(b.x+d*48,y,d>0?1:0,k*43-d*23,176)
  if(mode==='f'){
   const aim=clamp((p.x-b.x)*.44,-75,75)
   for(let k=-3;k<=3;k++)bullet(b.x,y,l,aim+k*44,198)
   if(stage>=7)bullet(b.x,y,1-l,aim,175)
  }
  if(rage)b.next-=.18
 }else if(stage===1){
  if(b.round%4===3)bullet(210,b.y+42,l,0,165,420)
  else for(let d of [-1,1])for(let k=-1;k<=1;k++)bullet(b.x+d*47,b.y+40,d===1?1:0,k*39,162)
 }else if(stage===2){
  if(b.round%4<2)bullet(210,b.y+42,l,0,182,420)
  else for(let k=-3;k<=3;k++)bullet(b.x,b.y+40,l,46*k,184)
 }else if(stage===3){
  const gap=[110,210,310,210][b.round%4]
  for(let x=55;x<380;x+=28)if(Math.abs(x-gap)>50)bullet(x,b.y+42,l,0,175,20)
  if(b.round%2)for(let k=-1;k<=1;k++)bullet(b.x,b.y+42,1-l,k*50,141)
 }else if(stage===4){
  if(b.round%6<2)bullet(210,b.y+42,l,0,190,420)
  else if(b.round%6===2||b.round%6===5){
   for(let d of [-1,1])for(let k=-1;k<=1;k++)bullet(b.x+d*47,b.y+40,d===1?1:0,k*43,177)
  }else for(let k=-3;k<=3;k++)bullet(b.x,b.y+40,l,k*48,193)
 }else if(b.round%3===0){bullet(210,b.y+42,l,0,155,420);se('wave')}else{for(let i=-2;i<=2;i++)bullet(b.x,b.y+40,l,i*52,160)}b.next+=[2.2,2,1.8,1.75,1.65,1.56,1.49,1.42,1.35,1.28][stage];b.round++}
 if(contact(b))damage('要塞の本体から離れよう')
 }
 if(p.crash)return
 for(let s of shots){
 s.x+=s.vx*dt;s.y+=s.vy*dt
 if(!s.mine){if(s.l===p.l&&contact(s))damage(s.l?'橙の攻撃は上空で回避':'水色の攻撃は低空で回避');if(p.crash)return;continue}
 for(let o of things){
 if(o.dead||o.kind==='chip')continue
 if(o.kind==='wall'){
  // Only red towers block player fire, at either altitude.
  if(o.l!==2||o.y<36||Math.abs(o.x-s.x)>o.w/2+4||Math.abs(s.y-o.y)>o.h/2+7)continue
 }else if(s.l!==o.l||s.y+10<=53||!overlapsSprite(o,s.x,s.y-.5,4,10.5))continue
 s.dead=true
 if(o.kind==='foe'&&--o.hp===0){down(o);se(o.l?'boat':'plane',.33)}break}
 if(!s.dead&&boss&&s.y+10>53&&boss.hp[s.l]>0&&overlapsSprite(boss,s.x,s.y-.5,4,10.5,s.l)){
 s.dead=true;score+=30;burst(s.x,s.y,col(s.l),4);boss.hp[s.l]--;if(boss.hp[s.l])se("impact",.115);else if(boss.hp[1-s.l])se("core",.42);if(!boss.hp[0]&&!boss.hp[1]){finishBoss();return}}
 }
 shots=shots.filter(s=>!s.dead&&s.y>-35&&s.y<745);things=things.filter(o=>!o.dead&&o.y<780)
 for(let f of fx){f.life-=dt;f.x+=dt*f.vx;f.y+=dt*f.vy}fx=fx.filter(f=>f.life>0)
}
function badge(x,y,l){
 rect(x-13,y-10,26,20,N);rect(x-11,y-8,22,16,col(l));txt(['▲','▼','×'][l],x,y+5,15,N)
}
function oval(x,y,w,h,color,edge=0,rot=0){
 c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2);c.fillStyle=color;c.fill()
 if(edge){c.lineWidth=edge;c.strokeStyle=N;c.stroke()}
}
function star(x,y,r,t){
 c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,k=r*(i%2?.48:1);c.lineTo(x+k*Math.cos(a),y+k*Math.sin(a))}
 c.closePath();c.fillStyle=t;c.fill()
}
function piece(i,paint){
 if(i===0||i===1){
  c.save();c.scale(i?1:-1,1)
  oval(16,0,20,9,paint,3,.22);oval(27,2,4,8,'#ffcc42',0,.22)
  oval(16,-4,7,1.7,F,0,.22);c.restore()
 }else if(i===2){oval(0,19,17,5,paint,3);oval(0,16,4,9,F,2)}
 else if(i===3){oval(0,-3,11,22,F,3);oval(0,-17,10,9,paint,2);oval(-3,-20,4,2,F);oval(0,0,9,10,N);oval(-2,-3,5,4,'#65eeff')}
 else {oval(0,-25,14,2.4,N,0,.08);oval(0,-25,4,4,'#ffdb46',2)}
}
function ship(x,y,l,enemy=false,size=1,bank=0,mask=false){
 c.save();c.translate(x,y);c.scale(size,size)
 if(enemy&&l){
  if(!mask)for(let d of [-1,1])for(let j=0;j<6;j++)oval(d*(14+j*2),9-j*6+Math.sin(now*12+j)*2,4-j*.38,5,'#ffffffb8')
  oval(0,2,17,24,N);oval(0,0,14,22,'#ff762a');oval(0,-3,12,17,B)
  rect(-14,-13,28,13,N);rect(-11,-11,22,9,F);rect(-8,-9,16,5,'#18759b')
  oval(0,-17,6,5,N);oval(0,-18,4,3,'#ff6243')
  for(let d of [-1,1])oval(d*5,6,2.3,4,N)
  oval(-5,14,4,1.6,F)
 }else{
  if(enemy)c.rotate(Math.PI)
  if(l)c.scale(.8,.8)
  c.rotate(bank*.24)
  if(!enemy&&size>=1){
   for(let d of [-1,1]){
    oval(d*19,18,2,9+Math.sin(now*25)*2,l?'#c1faffaa':'#ffffff77',0,bank*.18)
    oval(d*19,29,1,4,'#ffffff88')
   }
  }
  for(let i of [2,0,1,3,4]){
   c.save()
   if(!enemy&&i<2){
    const dip=bank*(i?1:-1)
    c.scale(1-Math.abs(bank)*.13-dip*.18,1)
    c.translate(0,dip*2.5)
   }
   if(!enemy&&i===4)c.scale(.45+.65*Math.abs(Math.cos(now*33)),1)
   piece(i,enemy?'#27caff':'#ff4261')
   c.restore()
  }
  if(enemy){for(let d of [-1,1])oval(d*4,0,1.8,3,F)}
  else{star(0,10,5,B);for(let d of [-1,1])oval(d*12,0,2,3,N)}
 }
 c.restore()
}
// Pitch around the wing axis. Gameplay stays anchored to the white control point.
function loopShip(t){
 const a=2*Math.PI*t,co=Math.cos(a),si=Math.sin(a)
 const lift=(1-co)*.5,zoom=(p.l?.8:1)*(1+.4*lift)
 const arc=Math.min(39,p.y-65,672-p.y)
 c.save()
 for(const d of [-1,1]){
  c.beginPath()
  for(let k=0;k<=14;k++){
   const u=Math.max(0,a-k*.066),z=(1-Math.cos(u))*.5
   c.lineTo(p.x+d*29*(1+z*.4)*(p.l?.8:1),p.y-arc*Math.sin(u))
  }
  c.lineWidth=2;c.strokeStyle='#b8ffffaf';c.stroke()
 }
 c.translate(p.x,p.y-arc*si);c.rotate(p.bank*.24);c.scale(zoom,zoom)
 const layers=[]
 function part(x,y,z,w,h,depth,color,edge=0,tilt=0){
  layers.push({order:-y*si+z*co,paint:()=>oval(x,y*co+z*si,w,Math.hypot(h*co,depth*si),color,edge,tilt*co)})
 }
 const paint=co>=0?'#ff4261':'#ce3055'
 part(0,19,0,17,5,2.5,paint,3)
 part(0,16,4,4,9,6,F,2)
 for(const d of [-1,1]){
  part(d*16,0,0,20,9,3,paint,3,d*.22)
  part(d*27,2,co>=0?2:-2,4,8,3,'#ffcc42',0,d*.22)
  if(co>0)part(d*16,-4,3,7,1.7,1,F,0,d*.22)
 }
 part(0,-3,0,11,22,10,co>0?F:'#afc9ea',3)
 part(0,-17,0,10,9,9,'#ff4261',2)
 if(co>0){
  part(-3,-20,6,4,2,2,F)
  part(0,0,7,9,10,6,N)
  part(-2,-3,10,5,4,3,'#65eeff')
  layers.push({order:-10*si+5*co,paint:()=>star(0,10*co+5*si,5,B)})
 }else part(0,4,-7,4,11,2,'#657fbd')
 layers.push({order:25*si+1,paint:()=>{
  const spin=now*33
  oval(0,-25*co,14*Math.hypot(Math.cos(spin),si*Math.sin(spin)),2.4,N,0,Math.atan2(si*Math.sin(spin),Math.cos(spin)))
  oval(0,-25*co,4,4,'#ffdb46',2)
 }})
 layers.sort((a,b)=>a.order-b.order).forEach(s=>s.paint())
 c.restore()
}
function crashDraw(){
 let t=p.crash;c.save();c.translate(p.x,p.y)
 if(t<.44){c.globalAlpha=1-t/.44;star(0,0,48+t*140,'#ffe347');star(0,0,32+t*110,F)}
 c.globalAlpha=clamp((1-t)*3,0,1)
 for(let i=0;i<5;i++){
  c.save();c.translate([-122,122,56,-42,91][i]*t,[-70,-92,92,-175,-160][i]*t+145*t*t)
  c.rotate(t*(i%2?8:-10));piece(i,'#ff4261');c.restore()
 }
 for(let i=0;i<13;i++)star(Math.cos(i*2.4)*118*t,Math.sin(i*2.4)*118*t,6,[B,F,R][i%3])
 c.restore()
}
function wall(o){
 let {x,y,w,h,l}=o,a=x-w/2,b=y-h/2,t=col(l)
 rect(a+7,b+12,w,h,'#06253899');rect(a,b,w,h,N)
 if(l===0){
 rect(a,b+4,w,h-8,'#3579e0');rect(a,b+8,w,h-16,'#20354b')
 for(let i=a;i<a+w-4;i+=40){let j=Math.min(a+w,i+40);poly('#fff',i,b+9,j-5,b+39,j,b+39,i+5,b+9);poly('#8cbfff',i,b+39,j-5,b+9,j,b+9,i+5,b+39);rect(i,b+7,4,36,'#b7d5df')}
 rect(a,b+3,w,4,t);rect(a,b+45,w,4,t)
 }else if(l===1){
 poly('#abeae6',a+4,b+6,a-16,y,a+4,b+h-6)
 poly(N,a+5,b,a-10,y,a+5,b+h)
 rect(a+4,b+4,w-8,h-8,'#935345')
 rect(a+w-12,b+6,10,40,F)
 for(let i=0;i<3;i++){rect(a+w-10,b+10+i*11,6,6,N);rect(a+w,y-17+i*14,17,4,'#86e4ea')}
 for(let i=a+9;i<a+w-35;i+=38){rect(i,b+8,34,35,'#432637');rect(i,b+8,32,32,'#df7635');for(let k=2;k<32;k+=6)rect(i+k,b+10,3,28,'#a2472d');rect(i,b+8,32,3,'#ffdc83')}
 rect(a,b+h-5,w,4,B);rect(a,b+1,w,3,B)
 }else{
 rect(a+4,b+4,w-8,h-8,'#ed415d');rect(a+10,b+8,w-20,h-16,'#29344b')
 for(let i=0;i<6;i++){rect(a+2,b+5+i*17,6,9,R);rect(a+w-8,b+5+i*17,6,9,R)}
 for(let i=0;i<2;i++){rect(x-21,b+11+i*49,42,36,'#ffacb2');rect(x-16,b+15+i*49,32,28,N);for(let k=0;k<5;k++)rect(x-14,b+17+i*49+k*5,28,2,'#637484')}
 }
 badge(x,y,l);if(w>250){badge(x-w*.32,y,l);badge(x+w*.32,y,l)}
}
function object(o){
 if(o.kind==='wall')wall(o)
 else if(o.kind==='foe'){ship(Math.round(o.x),Math.round(o.y),o.l,true,o.l?1:.73);badge(o.x,o.y-34,o.l)}
 else{
  const t=now*5+(o.phase||0),w=.14+.86*Math.abs(Math.cos(t))
  c.save();c.translate(o.x,o.y)
  oval(0,12,8,2,'#09205255')
  oval(0,0,10*w+2,12,N,2)
  oval(0,0,10*w+1,11,o.l?'#f58416':'#1595d2')
  c.save();c.scale(w,1)
  oval(-1,-1,9,10,o.l?'#ffce36':'#72f6ff')
  oval(-1,-1,7,8,o.l?'#f59814':'#0b9fe4')
  star(-1,-1,7,'#fffac7');oval(-5,-8,3,1,F,0,-.6)
  c.restore()
  const d=o.l?1:-1
  poly(N,-7,12*d,7,12*d,0,19*d);poly(col(o.l),-4,13*d,4,13*d,0,17*d)
  if(w>.91)star(7,-8,4,F)
  c.restore()
 }
}
function fort(unit=boss,mask=false){
 let {x,y,hp}=unit;x=Math.round(x);y=Math.round(y)
 if(stage===1){
  for(let d of [-1,1]){oval(x+d*55,y,36,72,'#e1425f',4);oval(x+d*55,y,29,65,B);oval(x+d*55,y+53,8,8,F)}
 }else if(stage===2){
  for(let d of [-1,1]){poly('#fe63bc',x+d*40,y,x+d*116,y-51,x+d*98,y+24);star(x+d*98,y-24,15,B)}
  star(x,y,64,B)
 }
 if(stage===3){
  for(let d of [-1,1])for(let k=0;k<3;k++){
   let u=x+d*(40+k*26);poly('#55ccff',u-19,y,u,y-75+k*12,u+19,y,u,y+55);poly(F,u-16,y,u,y-65+k*12,u,y+38)
  }
 }else if(stage===4){
  star(x,y,83,'#ff6434');star(x,y,71,'#ffe35a')
  for(let d of [-1,1]){oval(x+d*86,y,25,54,B,4);star(x+d*89,y,22,R)}
 }
 if(stage>=5){
  const hue=routes[stage-5][3]
  if(stage===9){oval(x,y,84,84,N,3);oval(x,y,78,78,hue);oval(x,y,71,71,'#493784');star(x,y,66,B)}
  for(const d of [-1,1]){
   if(stage===5)for(let j=0;j<3;j++)poly(j===1?F:hue,x+d*40,y,x+d*(119-j*8),y-72+j*31,x+d*88,y+39)
   if(stage===6||stage===9){oval(x+d*92,y,23,65,N);oval(x+d*92,y,17,58,hue);for(let n=-1;n<=1;n++)oval(x+d*92,y+32*n,10,10,N)}
   if(stage===7)for(let j=0;j<2;j++){let a=x+d*(63+j*37);poly(hue,a-19,y,a,y-71+j*12,a+19,y,a,y+80-j*22);star(a,y-40,13,F)}
   if(stage===8){oval(x+d*66,y,43,78,N);oval(x+d*66,y,37,70,R);for(let n of [-1,1])star(x+d*66,y+49*n,19,hue)}
  }
 }
 rect(x-94,y-41,188,82,N);rect(x-87,y-36,174,70,['#697993','#f17742','#9746cb','#49d5e8','#ff5724','#5ad35f','#edac22','#bc76f9','#fc3549','#69ecfe'][stage])
 for(let l=0;l<2;l++){let a=x+(l?47:-47),t=hp[l]?col(l):'#46576b';rect(a-36,y-31,72,72,N);rect(a-31,y-25,62,60,t);rect(a-26,y-22,52,50,'#26324a');if(hp[l])badge(a,y,l);if(mask)continue;rect(a-34,y-56,68,8,N);rect(a-34,y-56,68*hp[l]/maps[stage].hp[l],5,t)}
 rect(x-12,y-44,24,78,N);rect(x-7,y-28,14,52,R);if(stage>=2)star(x,y,22,stage===3?F:B)
}
function draw(){
 let y=Math.floor(path%840);c.drawImage(scenery[stage],0,y);c.drawImage(scenery[stage],0,y-840)
 for(let j=0;j<28;j++){
  const x=3+(j*31)%48
  rect(j%2?W-x:x,(j*127+path*(2+j%3*.36))%760-46,2,14+stage*2+j%13,'#ffffff69')
 }
 for(let i=0;i<20;i++)star(42+i*93%337,(i*177+path)%840,2+Math.sin(i+now*3)*2,'#ffffffa5')
 if(state==='title'){wall({x:108,y:306,w:216,h:52,l:0});wall({x:327,y:367,w:74,h:106,l:2});for(let i=0;i<3;i++)object({kind:'chip',l:i===1?0:1,phase:i*.6,x:139,y:348+i*33});for(let i=0;i<3;i++)object({kind:'foe',x:228+i*49+Math.sin(now*2)*13,y:223+Math.sin(i*2)*22,l:i%2});ship(210,441+Math.sin(now*3)*5,0,false,1.42,Math.sin(now*2)*.75);return}
 if(finale)fireworks();else if(boss)fort()
 if(!p.crash)rect(p.x+(p.l?2:12)-18,p.y+(p.l?8:25),36,10,'#03183277')
 for(let l of [1,0,2]){
 for(let o of things)if(l===o.l)object(o)
 for(let s of shots)if(l===s.l){
 let t=col(l)
 if(s.mine){rect(s.x-4,s.y-11,8,21,t);rect(s.x-2,s.y-10,4,15,F)}
 else{rect(s.x-s.w/2-3,s.y-9,s.w+6,18,N);rect(s.x-s.w/2,s.y-s.h/2,s.w,s.h,t);if(s.w>40)for(let i=60;i<420;i+=75)badge(i,s.y,l);else txt(l?'▼':'▲',s.x,s.y+4,10,N)}
 }
 if(!p.crash&&l===p.l){if(!bomb&&(p.inv<=0||Math.sin(now*35)>-.4))ship(p.x,p.y,l,false,1,p.bank);rect(p.x-playerHalf,p.y-playerHalf,shotSize,shotSize,N);rect(p.x-3,p.y-3,6,6,F)}
 }
 if(!p.crash&&p.l&&things.some(o=>o.kind==='wall'&&o.l===0&&Math.abs(o.y-p.y)<30&&Math.abs(o.x-p.x)<o.w/2+5)){
  c.strokeStyle=B;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,14,0,Math.PI*2);c.stroke();rect(p.x-playerHalf,p.y-playerHalf,shotSize,shotSize,N);rect(p.x-3,p.y-3,6,6,F)
 }
 for(let f of fx)rect(f.x,f.y,5,5,f.t)
 if(bomb&&!p.crash){if(bomb.t<1)loopShip(bomb.t);else ship(p.x,p.y,p.l,false,1,p.bank)}
 drawBomb()
 if(flash>0)rect(0,0,W,H,'#ff354033')
 rect(0,0,420,53,'#162450f5');txt(pad(score),14,33,24,F,'left');txt('● '+p.coins,148,32,17,B)
 ship(217,26,0,false,.48);txt('×'+p.lives,257,34,21,F)
 txt(p.l?'▼ LOW':'▲ HIGH',355,33,19,col(p.l));rect(0,50,W,3,'#354752');rect(0,50,W*Math.min(1,clock*pace[stage]/51),3,A)
 rect(0,663,W,37,'#162450f5');txt('LOW',12,687,15,B,'left');rect(56,677,154,10,'#3a4556');rect(56,677,154*p.energy/4,10,p.energy<.7?R:B);txt(p.energy.toFixed(1)+'s',244,687,16)
 rect(278,665,142,33,N)
 const bump=Math.sin(Math.PI*pulse/.38)
 txt(chain,309,689,21+5*bump,chain?B:'#aabbd5')
 txt('COMBO',371,687,16,chain>=10?B:F)
 let msg='',t=F
 let warning=things.filter(o=>o.kind==='wall'&&o.y<p.y+o.h/2&&o.y>p.y-350&&Math.abs(o.x-p.x)<o.w/2+6).sort((a,b)=>b.y-a.y)[0]
 let wave=shots.find(s=>s.w===420&&s.y<p.y+8&&s.y>p.y-340)
 if(wave||warning){let l=(wave||warning).l;t=col(l);msg=l===2?'✕　左右へ避ける':(l===0?'▲ '+(wave?'上空波':'高架橋')+'　▼ 低空で通過':'▼ '+(wave?'低空波':'貨物船')+'　▲ 上空で通過')}
 else if(clock<3)msg=clock<1.45?heading():maps[stage].hint
 else if(clock>51/pace[stage]-2.4&&clock<51/pace[stage]+1)msg='WARNING  //  '+maps[stage].boss
 else if(finale){msg='★  BOSS DOWN   +3000  ★';t=B}
 else if(boss)msg=!boss.hp[0]?'▼ 低空で右半分を狙え':!boss.hp[1]?'▲ 上空で左半分を狙え':'▲ 左半分　 /　 ▼ 右半分'
 if(p.crash){crashDraw();msg=p.lives?'残り '+p.lives+' 機　・　再出撃':'MISS !';t=B}
 else if(p.bonus>0){msg='★  1 UP !  ★';t=B}
 if(bomb&&!p.crash){msg='無敵・壁通過 '+(Math.ceil((2-bomb.t)*10)/10).toFixed(1)+' 秒';t=A}
 if(msg){rect(79,61,262,29,'#061326ec');txt(msg,210,81,15,t)}
}
function home(){board=false;peak=0;stage=elapsed=0;state='title';entry={score:0,coins:0,lives:3};$('home').hidden=true;reset();panel('STRATA<em>CTICS</em>','DUAL LAYER SHOOTING<br>全10面　 /　BEST COMBO '+record+'','下のパッドで移動 ・ 丸ボタンで高度切替<br><span class="sky">水色の橋はくぐる</span>　<span class="sea">貨物船は越える</span><br>コイン６枚で１UP。ボムは１機１発','▶　出撃')}
home()
let prev=0
function frame(ms){let d=Math.min(.07,(ms-prev)/1000);prev=ms;now=ms/1000;if(state==='title')path+=d*29
 while(d>0&&state==='play'){let step=Math.min(d,1/100);update(step);d-=step}
 syncSong();draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

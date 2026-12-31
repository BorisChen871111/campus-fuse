let c
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
const ink='#24203d',white='#fff8ef'
function circle(x,y,r,col){
 for(let a=-r;a<=r;a++){let b=Math.round(Math.sqrt(r*r-a*a));rect(x-b,y+a,b*2+1,1,col)}
}
function star(x,y,col){rect(x-4,y-1,9,3,col);rect(x-1,y-4,3,9,col)}
function bomb(x,y,r){
 rect(x+1,y-r-4,5,9,ink);star(x+5,y-r-5,'#ffcf35');circle(x,y,r,ink);circle(x,y-2,r-3,'#454465');circle(x+2,y+2,r-5,'#292644');rect(x-6,y-7,5,4,white);rect(x-4,y,2,5,'#ff6b79');rect(x+3,y,2,5,'#ff6b79')
}
const sprites=['face0','face1','face2','face3','garden'].map(file=>{
 const img=new Image();img.src=file+'.png';return img
})
const cuts=[
 'M4 24L16 27L23 5L27 22L43 1L42 15L65 13L54 19L84 21L74 31L87 29L79 42L88 37L81 53L89 51L75 75L85 80L79 96L69 99L81 123L57 123L52 117L40 121L33 128L24 124L16 108L28 103L32 89L20 82L12 72L6 53L2 47L9 43Z',
 'M4 33L12 16L22 10L38 6L48 0L68 4L83 19L90 48L85 60L91 71L79 68L72 76L81 98L97 119L75 119L61 110L49 127L37 122L45 106L36 95L20 92L16 81L22 70L9 62Z',
 'M0 10L21 14L17 5L38 12L31 0L68 1L72 10L79 6L90 28L87 56L77 70L94 72L103 87L89 91L74 86L72 101L76 126L44 126L41 111L31 99L35 76L17 67L12 46L20 35Z',
 'M15 47L29 27L53 9L80 3L103 7L124 21L135 50L126 83L143 69L139 91L156 90L135 114L111 102L104 120L92 132L108 150L109 187L96 192L85 181L81 164L61 156L47 176L32 175L31 151L44 130L23 125L25 110L39 101L21 83L19 63L12 66Z'
].map(path=>new Path2D(path))
function hero(x,y,id,t,size=46){
 const img=sprites[id]
 if(!img?.naturalWidth)return pixelHero(x,y,id,t)
 c.save()
 c.translate(x,y+Math.sin(t+id)*1.3)
 const scale=size/[128,127,126,194][id]
 c.scale(scale,scale);c.translate(-img.width/2,-size/scale/2)
 c.clip(cuts[id]);c.imageSmoothingQuality='high';c.drawImage(img,0,0);c.restore()
}
function pixelHero(x,y,id,t){
 c.save();c.translate(x,y)
 let a=colors[id],b=dark[id],skin='#ffdcbb'
 rect(-12,12,24,5,ink);rect(-3,14,6,3,'#64608a');rect(-11,3,22,11,ink);rect(-8,6,16,6,b);rect(-7,6,14,4,a);rect(-2,6,4,6,white)
 c.translate(0,Math.round(Math.sin(t+id)))
 if(id===1||id===3)for(let k of [-15,15]){circle(k,-6,6,ink);circle(k,-7,4,b);rect(k-3,-4,6,10,a)}
 rect(-15,-13,30,17,ink);rect(-12,-17,24,23,ink);rect(-9,4,18,4,ink)
 rect(-11,-8,22,12,skin);rect(-8,3,16,3,skin)
 for(let k of [-7,4]){rect(k,-3,4,6,ink);rect(k,-3,2,2,white);rect(k-2+(k>0?3:0),2,4,2,'#ff9585')}
 rect(-13,-12,26,6,b);rect(-10,-15,20,6,a);rect(-13,-12,23,5,a)
 for(let k of [-12,-5,3,10])rect(k,-8,4,k===-5?6:4,b)
 rect(-9,-13,8,2,'#ffffff99')
 if(id===0){rect(-8,-19,6,5,ink);rect(-6,-17,5,5,a);rect(2,-19,9,6,ink);rect(3,-17,6,5,a);rect(9,-10,6,3,white)}
 if(id===2){rect(-15,-10,30,5,ink);rect(-9,-9,7,3,'#6cfafa');rect(2,-9,7,3,'#6cfafa')}
 if(id===3)star(10,-10,'#ffe67f')
 c.restore()
}
function tile(i,x,y,g,t){
 let a=s.a,u=x/40,v=y/40,z=(i*113)%23
 let pal=[['#89d986','#80d080','#57b475'],['#ffc575','#f7b369','#e68e58'],['#6ad3df','#5ecbdc','#38afcd']][a]
 rect(x,y,40,40,pal[(u+v)%2])
 if(z<9){rect(x+z*3+4,y+13,3,4,pal[2]);rect(x+z*3+8,y+11,2,4,pal[2])}
 if(u===8||v===6)rect(x+(u===8?18:0),y+(v===6?18:0),u===8?4:40,v===6?4:40,'#ffffff55')
 if(s.boss&&a===1&&g===9){
 rect(x,y,40,40,'#451c09')
 rect(x+1,y+1,38,38,'#8f4316')
 rect(x+3,y+3,34,34,'#b9621a')
 rect(x+4,y+4,32,4,'#ed9d42')
 circle(x+20,y+20,5,'#623110');circle(x+19,y+19,3,'#ffca69')
 return
 }
 if(g===9){
 rect(x,y,40,40,'#376274');rect(x,y+3,40,30,'#6686a1');rect(x+3,y+5,34,20,'#9fc1ce')
 if((u+v)%3!==1){
 let p=[['#ad547e','#f282a0','#ffbfc1'],['#b74947','#ff7849','#ffae53'],['#50488f','#9863cd','#e795eb']][a]
 circle(x+19,y+20,19,p[0]);circle(x+11,y+17,11,p[1]);circle(x+27,y+16,12,p[1]);circle(x+18,y+11,11,p[2]);rect(x+7,y+12,7,5,p[2]);star(x+24,y+22,white)
 }else for(let k=4;k<39;k+=9)rect(x+k,y+6,4,18,'#537290')
 }
 if(g===2||g===1){
 let box=g===1
 rect(x+2,y+6,36,34,'#292c5144');rect(x+1,y+1,38,36,box?'#8a462c':'#334868')
 rect(x+3,y+3,34,32,box?'#b66232':'#55719b');rect(x+3,y+3,34,26,box?'#ffbf59':'#89accc')
 rect(x+5,y+3,30,3,box?'#ffe097':'#c7e6ed')
 if(box){
 rect(x+7,y+7,26,19,'#b7602c')
 for(let k=0;k<3;k++)rect(x+8+k*8,y+8,7,16,'#df8541')
 for(let k=0;k<11;k++){rect(x+6+k*2,y+22-k*1.5,7,5,'#954926');rect(x+6+k*2,y+20-k*1.5,7,5,'#ffca6c')}
 }else{rect(x+7,y+9,26,16,'#7496bd');rect(x+9,y+11,24,14,'#9cbada');rect(x+15,y+16,10,4,'#7496bd')}
 }
 if(a===0&&sprites[4].naturalWidth&&g!==3){
 const source=g===1?[85,98]:g===2?[65,59]:g===9?[31,24]:[14,1]
 c.drawImage(sprites[4],...source,16,15,x,y,40,40)
 if(g===0&&z%2)rect(x,y,40,40,'#324e1720')
 if(g===1||g===2)rect(x,y+37,40,3,'#23390044')
 }
 if(s.boss&&a===1&&g===2&&[18,32,188,202].includes(i)){
 rect(x,y,40,40,'#cb935c')
 circle(x+20,y+21,20,'#552e15');circle(x+20,y+17,19,'#f7ae4c');circle(x+20,y+15,17,'#383542');circle(x+17,y+12,11,'#5a5962')
 return
 }
 if(s.boss&&a===1&&g===2){rect(x+3,y+2,34,30,'#744628');rect(x+5,y+3,30,26,'#e4b784');rect(x+7,y+5,26,22,'#bb8048')}
 if(a&&g===0){
 rect(x,y,40,40,a===1?'#935a39':'#8e8986')
 rect(x+1,y+1,39,39,a===1?'#cc9461':'#bab7b1')
 rect(x+1,y+1,39,2,'#ffffff36')
 if(s.boss&&a===1){
 rect(x,y,40,40,'#ce9660')
 for(let k=0;k<2;k++){
  rect(x+k*20,y,2,40,'#a76e42');rect(x+k*20+2,y,1,40,'#e5b279')
  rect(x+k*20,y+(u*13+v*5+20*k)%40,20,2,'#b07949')
 }
 }else if(a===1)for(let k=1;k<4;k++){rect(x+10*k,y,1,40,'#87513988');rect(x+10*k+1,y,1,40,'#ffe0af80')}
 }
 if(g===3){let j=i===103?0:1;rect(x+2,y,36,36,ink);rect(x+6,y+4,28,28,colors[1-j]);star(x+20,y+18,white);rect(x+5,y+33,10*s.hp[j],4,'#ffdb57')}
 if(i in s.items){
 let k=s.items[i],h=y+19+Math.round(2*Math.sin(t+i))
 circle(x+20,h,13,ink);circle(x+20,h,11,[...colors][k]);star(x+20,h,white)
 }
}
const cards=Array.from({length:4},()=>{
 const card=document.createElement('div')
 $('roster').append(card)
 return card
})
function draw(t){
 let me=s.p[+guest]
 c=$('portrait').getContext('2d');c.clearRect(0,0,160,160);hero(80,80,me.id,t,150)
 c=field.getContext('2d')
 s.grid.forEach((g,i)=>tile(i,i%17*40,Math.floor(i/17)*40,g,t))
 if(!running){
  $('mini').getContext('2d').drawImage(field,0,0,340,260)
  lobby(me)
 }
 for(let b of s.b)bomb(b.i%17*40+20,Math.floor(b.i/17)*40+23,12+Math.round(Math.sin(t*5)))
 for(let f of s.fire){
 let x=f.i%17*40+20,y=Math.floor(f.i/17)*40+20
 if(s.boss){iceSpike(x,y);continue}
 circle(x,y,19,'#ff6143');circle(x,y,15,'#ffba29');circle(x,y,10,white)
 }
 cards[3].hidden=!!s.boss
 $('med').hidden=!running||!s.boss
 if(s.boss){
  raidDraw(t)
  const msg='✚ 急救 Q ×'+me.med
  if($('med').textContent!==msg)$('med').textContent=msg
 }
 for(let p of s.p){
 let card=cards[p.j]
 let teamMode=s.m===3||s.m===5
 card.style.borderColor=colors[teamMode?1-team(p):p.id]
 let status=p.dead>100?'出局':p.trap?'求救 '+Math.ceil(p.trap)+' 秒':p.dead?'復活 '+Math.ceil(p.dead)+' 秒':s.m===4||s.boss?'♥'.repeat(p.lives):s.m===1||s.m===2?p.points+' 分':teamMode?(team(p)?'紅隊':'藍隊'):'火 '+p.r+' · 彈 '+p.n
 let html=(p===me?'你':p.j===1&&conn?'2P':'CPU')+' '+names[p.id]
 if(card.dataset.state!==html+status){
  card.dataset.state=html+status
  card.style.backgroundImage='url(face'+p.id+'.png),linear-gradient(#fff1a0,#f69d31)'
  card.textContent=html
  const detail=document.createElement('span')
  detail.textContent=status
  card.append(detail)
 }
 if(p.dead)continue
 let x=p.i%17*40+20,y=Math.floor(p.i/17)*40+19
 if(p.step&&p.wait>0&&Math.abs(p.i-p.from)<=17){
  let f=Math.max(0,1-(p.step-p.wait)/Math.min(.105,p.step))
  x+=Math.round((p.from%17-p.i%17)*40*f)
  y+=Math.round((Math.floor(p.from/17)-Math.floor(p.i/17))*40*f)
 }
 if(p.trap){
  circle(x,y,21,'#faffff');circle(x,y,19,'#5bdfff')
  rect(x-19,y+20,Math.ceil(38*p.trap/6),4,'#fff375')
  star(x,y-27,'#ff4558')
 }
 rect(x-15,y+13,30,7,'#30224d55')
 if(p.ice||p.buff||p.inv)circle(x,y,20,p.ice?'#abedff':'#fff393aa')
 hero(x,y-4,p.id,t)
 if(p===me){for(let i=0;i<5;i++)rect(x-9+i*2,y-33+i*2,18-i*4,2,'#ffea44')}
 if(teamMode)rect(x-13,y+17,26,4,colors[1-team(p)])
 }
 const belt='火力　'+me.r+'　｜　彈量　'+me.n+'　｜　速度　'+(1+me.v)+'　｜　'+skills[me.id].split(' ')[0]+'　'+(me.cd?Math.ceil(me.cd)+'s':'就緒')
 if($('belt').textContent!==belt)$('belt').textContent=belt
 $('timer').textContent=[Math.floor(Math.ceil(s.t)/60),Math.ceil(s.t)%60].map(n=>String(n).padStart(2,0)).join(':')
 $('mapname').textContent='◆ '+arena.options[s.a].text+(running?'  '+(me.trap?'求救 '+Math.ceil(me.trap):me.dead?(me.dead<100?'復活 '+Math.ceil(me.dead):'觀戰中'):me.cd?'技能 '+Math.ceil(me.cd)+'s':'技能就緒'):'')
 $('stats').textContent=running?(s.boss?'魔王 '+s.boss.map(b=>b.hp).join(' / '):s.m===4?'三命死鬥':s.m===3||s.m===5?'藍 '+s.hp[0]+' ｜ 紅 '+s.hp[1]:s.m?'得分 '+s.p.map(p=>p.points).join(' / '):'存活 '+s.p.filter(p=>!p.dead).length+' 人'):conn?'2P ＋ 2 電腦':'1P ＋ 3 電腦'
}
c=$('logo').getContext('2d');bomb(18,23,16)
const seats=names.map((name,id)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<b></b><canvas width="160" height="160"></canvas><strong>'+name+'</strong>'
 btn.onclick=()=>{if(!guest&&!running){chosen=id;preview();beep(660)}}
 $('seats').append(btn)
 return btn
})
function lobby(me){
 const fieldContext=c
 seats.forEach((btn,id)=>{
  const j=s.p.findIndex(p=>p.id===id)
  btn.classList.toggle('active',id===me.id)
  btn.disabled=guest
  const label=j<0?'可選':id===me.id?'★ '+(guest?'2P':'1P'):j===0?'房主':j===1&&conn?'2P':'電腦'
  if(btn.firstChild.textContent!==label)btn.firstChild.textContent=label
  c=btn.querySelector('canvas').getContext('2d')
  c.clearRect(0,0,160,160);hero(80,80,id,0,145)
 })
 c=fieldContext
 for(const [id,value] of [['mapLabel',arena.options[s.a].text],['rule',mode.options[s.m].text+'　·　3 分鐘'],['notice',$('shade').textContent|| (guest?'已進入房間，等待房主開始。':'歡迎進入遊戲房間！點選角色卡即可更換角色。')]]){
  if($(id).textContent!==value)$(id).textContent=value
 }
}
let last=0,sync=0
function frame(now){
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(running&&!guest&&!paused){tick(dt);if(running&&now>sync){send({state:s});sync=now+45}}
 draw(now*.005);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

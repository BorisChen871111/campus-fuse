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
function hero(x,y,id,t,size=58){
 paintSprite(cast,id,x,y+Math.sin(t+id)*1.3,size)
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
 pickup(k,x+20,h)
 }
}
const cards=Array.from({length:8},()=>{
 const card=document.createElement('div')
 $('roster').append(card)
 return card
})
// Keep the path through corners even when two network updates arrive together.
const tracks=new Map()
let sampleAge=0,frameTime=0
function resetMotion(){tracks.clear();paths.clear();sampleAge=0}
function receiveMotion(state){
 sampleAge=0
 for(const p of state.p){
  if(p.x!=null){rememberPlayer(p);continue}
  const track=tracks.get(p.j)
  if(!track||p.dead||p.trap||track.dead){
   tracks.set(p.j,{cell:p.dead?p.i:p.wait&&p.step?p.from:p.i,path:[],dead:p.dead})
  }
  const tr=tracks.get(p.j)
  const last=tr.path.at(-1)?.to??tr.cell
  if(last===p.i)continue
  if(!p.step||p.from!==last||tr.path.length>=3){
   tr.cell=p.i;tr.path=[];continue
  }
  // One packet of headroom smooths changes in delivery time.
  if(!tr.path.length)tr.delay=.032
  tr.path.push({to:p.i,time:p.step,left:p.step})
 }
}
function playback(p){
 if(p.x!=null)return samplePlayer(p)
 const tr=tracks.get(p.j)
 if(!tr)return p
 if(!tr.path.length)return {...p,wait:0}
 let dt=frameTime
 if(tr.delay>0){
  const held=Math.min(dt,tr.delay)
  dt-=held
  tr.delay-=held
 }
 while(tr.path.length){
  const step=tr.path[0]
  step.left-=dt
  if(step.left>0)return {...p,i:step.to,from:tr.cell,step:step.time,wait:step.left}
  dt=-step.left
  tr.cell=step.to
  tr.path.shift()
 }
 return {...p,wait:0}
}
function motionPoint(p){
 if(p.x!=null)return {x:p.x*40+20,y:p.y*40+19,f:p.walk?p.stride/Math.PI:0}
 const remaining=p.step?Math.max(0,p.wait)/p.step:0
 const f=p.from?Math.min(1,remaining):0
 const x=p.i%17+(f?(p.from%17-p.i%17)*f:0)
 const y=(p.i/17|0)+(f?((p.from/17|0)-(p.i/17|0))*f:0)
 return {x:x*40+20,y:y*40+19,f}
}
function draw(t){
 let me=s.p[+guest]
 c=$('portrait').getContext('2d');c.clearRect(0,0,160,160);hero(80,80,me.id,t,150)
 c=field.getContext('2d')
 const width=s.lab?1200:1360
 if(field.width!==width)field.width=width
 document.body.classList.toggle('lab',!!s.lab)
 if(s.lab){c.setTransform(2,0,0,2,-80,-80);labBoard(t)}
 else{c.setTransform(2,0,0,2,0,0);battlefield(t)}
 if(!running){
  $('mini').getContext('2d').drawImage(field,0,0,340,260)
  lobby(me)
 }
 for(let b of s.b)pulseBomb(b,t)
 for(let f of s.fire)blast(f,t)
 cards.forEach((card,i)=>card.hidden=i>=s.p.length)
 $('med').hidden=!running||!s.boss
 if(s.boss){
  raidDraw(t)
  const msg='✚ 急救 Q ×'+me.med
  if($('med').textContent!==msg)$('med').textContent=msg
 }
 for(let p of [...s.p.filter(q=>q!==me),me]){
 let card=cards[p.j]
 let teamMode=s.m===3||s.m===5
 card.style.borderColor=colors[teamMode?1-team(p):p.id]
 let status=p.dead>100?'出局':p.trap?'求救 '+Math.ceil(p.trap)+' 秒':p.dead?'復活 '+Math.ceil(p.dead)+' 秒':s.m===4||s.boss?'♥'.repeat(p.lives):s.m===1||s.m===2?p.points+' 分':teamMode?(team(p)?'紅隊':'藍隊'):'火 '+p.r+' · 彈 '+p.n
 let html=(p===me?'你':p.j===1&&conn?'2P':'CPU')+' '+(p.j>=4?'隊員 '+(p.j+1):names[p.id])
 if(card.dataset.state!==html+status&&atlas.complete&&atlas.naturalWidth){
  card.dataset.state=html+status
  card.textContent=html
  const avatar=document.createElement('canvas')
  avatar.width=avatar.height=104
  const ctx=c;c=avatar.getContext('2d')
  stamp(...heads[p.id],36,38,0,0,104,104);c=ctx
  card.prepend(avatar)
  const detail=document.createElement('span')
  detail.textContent=status
  card.append(detail)
 }
 if(p.dead)continue
 const moving=guest?playback(p):p
 const {x,y,f}=motionPoint(moving)
 if(p.trap){
  circle(x,y,21,'#faffff');circle(x,y,19,'#5bdfff')
  rect(x-19,y+20,Math.ceil(38*p.trap/6),4,'#fff375')
  star(x,y-27,'#ff4558')
 }
 if(p===me&&!p.dead){
  const cellX=p.i%17*40+20,cellY=(p.i/17|0)*40+20
  c.save();c.lineWidth=1.5;c.strokeStyle='#ffe572b0'
  c.beginPath();c.roundRect(cellX-18,cellY-18,36,36,6);c.stroke();c.restore()
 }
 shadow(x,y+17,24)
 if(p.ice||p.buff||p.inv){
  c.save();c.strokeStyle=p.ice?'#61eaff':'#ffec5b';c.lineWidth=2;c.shadowBlur=9;c.shadowColor=c.strokeStyle
  c.beginPath();c.ellipse(x,y+12,20,8,0,0,Math.PI*2);c.stroke();c.restore()
 }
 c.save()
 c.translate(x,s.lab?Math.max(69,y-9):y-9)
 if(moving.x!=null?moving.face===1:moving.from&&moving.i-moving.from===1)c.scale(-1,1)
 streetPlayer(moving,f)
 c.restore()
 c.save();c.textAlign='center';c.font='900 12px Microsoft JhengHei';c.lineWidth=2.6;c.strokeStyle='#34150e'
 c.fillStyle=p===me?'#ffec59':'#fff5d9'
 const tag=(p===me?'▼ ':'')+(s.lab&&p.j>=4?'隊員 '+(p.j+1):names[p.id])
 const ty=s.lab?Math.max(51,y-39):y-39;c.strokeText(tag,x,ty);c.fillText(tag,x,ty);c.restore()
 if(teamMode)rect(x-13,y+17,26,4,colors[1-team(p)])
 }
 $('timer').textContent=[Math.floor(Math.ceil(s.t)/60),Math.ceil(s.t)%60].map(n=>String(n).padStart(2,0)).join(':')
 $('mapname').textContent='◆ '+arena.options[s.a].text+(running?'  '+(me.trap?'求救 '+Math.ceil(me.trap):me.dead?(me.dead<100?'復活 '+Math.ceil(me.dead):'觀戰中'):me.cd?'技能 '+Math.ceil(me.cd)+'s':'技能就緒'):'')
 if(running){hud(me);if(s.lab)loadout(me)}
 $('stats').textContent=running?(s.boss?'魔王 '+s.boss.map(b=>b.hp).join(' / '):s.m===4?'三命死鬥':s.m===3||s.m===5?'藍 '+s.hp[0]+' ｜ 紅 '+s.hp[1]:s.m?'得分 '+s.p.map(p=>p.points).join(' / '):'存活 '+s.p.filter(p=>!p.dead).length+' 人'):conn?'2P ＋ '+(s.p.length-2)+' 電腦':'1P ＋ '+(s.p.length-1)+' 電腦'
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
 let dt=Math.min(.05,(now-last)/1000);last=now
 frameTime=dt
 if(guest&&running)sampleAge=Math.min(.1,sampleAge+dt)
 if(running&&!guest&&!paused){tick(dt);if(running&&now>sync){send({state:s});sync=now+32}}
 draw(now*.005);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


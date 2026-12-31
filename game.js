'use strict'
const $=id=>document.getElementById(id), field=$('field'), mode=$('mode'),arena=$('arena'), start=$('start')
const names=['汪大東','丁小雨','王亞瑟','海賊'],skills=['護盾 · 抵擋一次傷害','冰封 · 敵方定身 1.5 秒','疾走 · 加速 4 秒','超載 · 火力強化 5 秒']
const colors=['#ff5865','#3dc7ff','#ffbe33','#b582ff'],dark=['#af284f','#2666be','#c66025','#7038be']
let chosen=0,s,keys={},remote={},running=false,paused=false,muted=false,ac,peer,conn,guest=false,friend=1,serial=0,record=[0,0]
try{record=JSON.parse(localStorage.fuseRecord||'[0,0]')}catch{}
function score(){ $('record').textContent='本機戰績　'+record[0]+' 勝 / '+record[1]+' 場' }
score()
function beep(freq,d=.09){
 if(muted||!ac)return
 let o=ac.createOscillator(),g=ac.createGain()
 o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.45,ac.currentTime+d)
 g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d)
 o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)
}
document.addEventListener('pointerdown',()=>{ac??=new AudioContext();ac.resume()})
$('sound').onclick=()=>{muted=!muted;$('sound').textContent='音效 '+(muted?'關':'開');beep(770)}
$('help').onclick=()=>{if(running&&!conn&&!paused)pause();$('info').showModal()}
const pos=(x,y)=>y*17+x, dirs=[-17,17,-1,1],rnd=n=>Math.floor(Math.random()*n)
function reset(){
 let m=mode.selectedIndex,a=arena.selectedIndex
 if(a===3&&m!==3)arena.selectedIndex=a=0
 let ids=[chosen,conn?friend:(chosen+1)%4]
 ids.push(...[0,1,2,3].filter(x=>!ids.includes(x)))
 s={m,a,t:180,b:[],fire:[],items:{},grid:[],hp:m===5?[2,2]:[3,3],p:(m===5?[18,188,32,202]:[18,202,188,32]).map((i,j)=>({i,j,id:ids[j],n:2,r:2,v:0,cd:0,buff:0,ice:0,dead:0,inv:0,wait:0,points:0,lives:3,trap:0,home:i}))}
 for(let i=0;i<221;i++){
 let x=i%17,y=i/17|0,u=Math.min(x,16-x),v=Math.min(y,12-y)
 s.grid[i]=!u||!v?9:!(x%2||y%2)?2:u+v<=4||x===8||y===6?0:((x*37+y*19+x*y*7+a*11)%13<6?1:0)
 }
 if(m===6)setupRaid()
 if(m===3){s.bases=[103,117];s.grid[103]=s.grid[117]=3;if(a===3)labSetup()}
 if(m===2)for(let i of [59,110,161])s.items[i]=3
 $('desc').textContent=['躲開爆炸，活到最後！','可復活，先擊倒 5 人獲勝。','搶先收集 5 顆紫晶。','兩人一隊，炸毀對方的塔。','每人三條命，最後倖存者勝。','藍隊合作！六秒內碰觸受困隊友即可救援。','三人合作擊倒雙魔王！閃避紅色區域，Q 急救。'][m]
 if(s.lab)$('desc').textContent='四對四，藍守右上、紅守左下。擊中敵方據點三次獲勝。'
 $('heroName').textContent=names[chosen];$('skill').textContent=skills[chosen]
}
function preview(){if(!running&&!guest){$("shade").textContent="";friend=(chosen+1)%4;reset();if(conn?.open)send({preview:s})}}
$('prev').onclick=()=>{chosen=(chosen+3)%4;preview()}
$('next').onclick=()=>{chosen=(chosen+1)%4;preview()}
arena.onchange=()=>{if(arena.selectedIndex===3)mode.selectedIndex=3;preview()}
mode.onchange=()=>{if(mode.selectedIndex===6)arena.selectedIndex=1;if(mode.selectedIndex===3)arena.selectedIndex=3;preview()}
reset()
function rays(i,r){
 let cells=[i]
 for(let d of dirs)for(let k=1;k<=r;k++){
 let z=i+k*d,g=s.grid[z]
 if(g===9||g===2)break
 cells.push(z);if(g)break
 }
 return cells
}
function can(i){return s.grid[i]===0&&!s.b.some(b=>b.i===i)}
// Seconds per grid cell. Keep the dash readable even with both speed upgrades.
function stepTime(p,human){
 return Math.max(.120,(human ? .180:.230)-p.v*.014-(p.id===2&&p.buff ? .035:0))
}
const moves={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-17,KeyW:-17,ArrowDown:17,KeyS:17}
function direction(k,p){
 const held=Object.keys(moves).filter(code=>k[code]).sort((a,b)=>k[b+'Stamp']-k[a+'Stamp'])
 // Prefer a newly pressed turn but keep travelling until the corner opens.
 for(const code of held)if(can(p.i+moves[code]))return moves[code]
 return 0
}
function occupied(p){
 return p.step&&p.wait>p.step/2?p.from:p.i
}
function drop(p){
 const i=occupied(p)
 if(!can(i)||s.b.filter(b=>b.j===p.j).length>=p.n)return
 s.b.push({i,j:p.j,r:p.r+(p.id===3&&p.buff>0?3:0),t:2});beep(430)
}
function power(p){
 if(p.cd>0)return
 p.cd=9;p.buff=[9,0,4,5][p.id];beep(1100,.23)
 if(p.id===1&&s.boss)for(let b of s.boss)b.ice=1.5
 if(p.id===1)for(let q of s.p)if(enemy(p,q)&&!q.dead)q.ice=1.5
}
function team(p){return s.m===5?Math.floor(p.j/2):p.j%2}
function enemy(p,q){return s.boss?false: s.m===5?team(p)!==team(q):s.m===3?p.j%2!==q.j%2:p!==q}
function explode(b){
 s.b.splice(s.b.indexOf(b),1);beep(145,.25)
 for(let i of rays(b.i,b.r)){
 let g=s.grid[i]
 if(g===3){let team=s.bases.indexOf(i);if(team!==b.j%2)s.hp[team]--;continue}
 if(g===1){s.grid[i]=0;if(Math.random()<.52)s.items[i]=rnd(s.m===2?4:3)}
 s.fire.push({i,j:b.j,t:.36,core:i===b.i})
 for(let z of s.b)if(z.i===i)z.t=0
 }
}
function escapeRoute(p,bad){
 const blast=new Set(rays(p.i,p.r+(p.id===3&&p.buff?3:0)))
 const visited=new Set([p.i]), queue=[[p.i,0,0]]
 for(const [i,first,n] of queue){
  if(!blast.has(i))return first
  if(n>=5)continue
  for(const d of dirs){
   const next=i+d
   if(!visited.has(next)&&!bad.has(next)&&can(next)){
    visited.add(next)
    queue.push([next,first||d,n+1])
   }
  }
 }
 return 0
}
function bot(p){
 let bad=new Set(s.fire.map(f=>f.i))
 for(let b of s.b)for(let i of rays(b.i,b.r))bad.add(i)
 let routes=dirs.slice().sort(()=>Math.random()-.5),seen=new Set([p.i]),queue=[[p.i,0,0]]
 let rescue=s.m===5?s.p.find(q=>!enemy(p,q)&&q.trap):null
 if(s.boss)for(let b of s.boss)for(let i of b.zone)bad.add(i)
 let targets=s.boss?s.boss.filter(b=>b.hp).map(b=>b.i):s.p.filter(q=>enemy(p,q)&&!q.dead&&!q.trap).map(q=>q.i)
 if(s.m===3)targets.unshift(s.bases[1-p.j%2])
 let best=-Infinity,move=0
 for(let [i,d,n] of queue){
 if(!bad.has(i)){
 if(bad.has(p.i))return d
 let val=(i in s.items?s.items[i]===3?50:10:0)-n+Math.random()
 if(dirs.some(k=>s.grid[i+k]===1))val+=3
 const reach=rays(i,p.r)
 if(targets.some(z=>reach.includes(z)))val+=7
 if(s.lab&&reach.includes(targets[0]))val+=30
 if(rescue&&rescue.i===i)val+=150
 if(val>best){best=val;move=d}
 }
 for(let k of routes)if(can(i+k)&&!seen.has(i+k)&&(bad.has(p.i)||!bad.has(i+k))){seen.add(i+k);queue.push([i+k,d||k,n+1])}
 }
 if(!bad.has(p.i)&&best>=2.9&&!move){
  if(Math.random()<.18)power(p)
  const route=escapeRoute(p,bad)
  if(route){drop(p);return route}
 }
 return move||routes.find(k=>can(p.i+k)&&!bad.has(p.i+k))||0
}
function tick(dt){
 s.t=Math.max(0,s.t-dt)
 s.fire=s.fire.filter(f=>(f.t-=dt)>0)
 for(let b of s.b)b.t-=dt
 let b;while(b=s.b.find(z=>z.t<=0))explode(b)
 if(s.boss)raidStep(dt)
 for(let p of s.p){
 const carry=p.wait>0?Math.max(0,dt-p.wait):0
 for(let k of ['wait','cd','buff','ice','inv'])p[k]=Math.max(0,p[k]-dt)
 if(p.trap){
  p.trap=Math.max(0,p.trap-dt)
  if(!p.trap)p.dead=999
  continue
 }
 if(p.dead){p.dead=Math.max(0,p.dead-dt);if(!p.dead){p.i=p.from=p.home;p.step=p.wait=0;p.inv=2}continue}
 let k=!p.j?keys:p.j===1&&conn?remote:null
 if(!p.ice){
 if(k?.Space)drop(p)
 if(k?.KeyE)power(p)
 if(s.boss&&p.med&&p.lives<3&&(k?k.KeyQ&&!p.used:p.lives===1)){p.lives++;p.med--;beep(990)}
 p.used=!!k?.KeyQ
 if(!p.wait){
 const d=k?direction(k,p):bot(p)
 if(d&&can(p.i+d)){
  p.from=p.i
  p.i+=d
  p.step=stepTime(p,!!k)
  p.wait=p.step-carry
 }
 else if(!k){p.step=0;p.wait=.12}
 }}
 const cell=occupied(p)
 let f=s.fire.find(z=>z.i===cell&&(!s.lab||p.j===z.j||p.j%2!==z.j%2))
 if(f&&!p.inv){
 if(p.id===0&&p.buff){p.buff=0;p.inv=1;continue}
 p.i=cell;p.from=cell;p.step=0;p.buff=0;p.wait=0
 if(s.m===5)p.trap=6
 else if(s.m===4||s.boss)p.dead=--p.lives?2:999
 else p.dead=s.m?2:999
 if(s.m===1&&enemy(p,s.p[f.j]))s.p[f.j].points++
 continue
 }
 if(!f&&cell in s.items){
 let item=s.items[cell];delete s.items[cell];beep(880)
 if(item===3)p.points++
 else{let prop=['r','n','v'][item];p[prop]=Math.min([6,5,2][item],p[prop]+1)}
 }
 }
 if(s.m===2&&Object.values(s.items).filter(x=>x===3).length<3){
 let i=rnd(221);if(can(i)&&!(i in s.items))s.items[i]=3
 }
 if(s.m===5){
  for(let p of s.p)if(p.trap&&s.p.some(q=>!q.dead&&!q.trap&&occupied(q)===p.i&&team(q)===team(p))){
   p.trap=0;p.inv=2;p.ice=0;beep(1250,.25)
  }
  s.hp=[0,1].map(j=>s.p.filter(p=>!p.dead&&!p.trap&&team(p)===j).length)
 }
 if(s.boss){
  const won=s.boss.every(b=>!b.hp)
  if(won||!s.t||s.p.every(p=>!p.lives)){s.winner=won?0:1;finish()}
  return
 }
 let alive=s.p.filter(p=>!p.dead)
 let lastLife=s.m===4&&s.p.filter(p=>p.lives).length<=1
 if(lastLife||!s.t||(!s.m&&alive.length<=1)||s.p.some(p=>p.points>=5)||Math.min(...s.hp)<=0){
 let vals=s.m===4?s.p.map(p=>p.lives):s.m===3||s.m===5?s.hp:s.p.map(p=>s.m?p.points:+!p.dead)
 let top=Math.max(...vals)
 s.winner=vals.filter(x=>x===top).length>1?-1:vals.indexOf(top)
 finish()
 }
}
function controls(){
 document.body.classList.toggle('play',running)
 for(let id of ['prev','next','mode','arena'])$(id).disabled=running||guest
 $('net').disabled=running;$('net').textContent=conn?'離開連線':'雙人連線'
 start.disabled=guest;start.textContent=guest?'等待房主':running?'結束本局':'▶ 開始對戰'
}
function begin(){
 resetMotion();running=true;paused=false;keys={};remote={};$('shade').textContent='';controls();beep(770)
}
function finish(){
 running=false;keys={};controls()
 let w=s.winner,win=w===(s.m===5||s.boss?0:Number(guest))
 $('shade').textContent=w==null?'本局已結束':s.boss?(win?'★ 挑戰成功！':'挑戰失敗，再試一次！'):w<0?'平手！':win?'★ 你獲勝了！':s.m===3||s.m===5?'對方隊伍獲勝':names[s.p[w].id]+' 獲勝！'
 if(w!=null){record[1]++;if(win)record[0]++;score();try{localStorage.fuseRecord=JSON.stringify(record)}catch{}}
 if(!guest)send({end:s})
}
start.onclick=()=>{if(running){finish();return}reset();begin();send({begin:s})}
function pause(){if(!running||conn)return;keys={};paused=!paused;$('shade').textContent=paused?'暫停中 · 點此繼續':''}
$('shade').onclick=()=>{if(paused)pause();else if(!running){$('shade').textContent='';preview()}}
function press(code,v){
  if(!running||paused)return
 if(v&&['Space','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyS','KeyW'].includes(code)){
  keys[code]=true
  const captured=keys
  const token=++serial
  captured[code+'Stamp']=token
  setTimeout(()=>{if(keys===captured&&keys[code+'Stamp']===token&&keys[code+'Released']){keys[code]=false;if(guest)send({keys})}},95)
  keys[code+'Released']=false
  keys[code+'Time']=performance.now()
 }else if(!v){
  keys[code+'Released']=true
  if(performance.now()-keys[code+'Time']>=95)keys[code]=false
 }
 if(guest)send({keys})
}
onkeydown=e=>{
 if(e.repeat||!running||document.querySelector('dialog[open]'))return
 if(e.code==='KeyP'&&!e.repeat)pause()
 if(/^(Arrow|Space|Key[WASDEQ])/.test(e.code)){e.preventDefault();press(e.code,true)}
}
onkeyup=e=>{if(running&&keys[e.code])press(e.code,false)}
onblur=()=>{keys={};if(guest)send({keys});if(!paused)pause()}
for(let el of document.querySelectorAll('[data-k]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(el.dataset.k,true)}
 el.onlostpointercapture=()=>press(el.dataset.k,false)
}




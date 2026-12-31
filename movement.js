'use strict'
// Positions are in tiles. The footprint is smaller than the drawing so hair and
// equipment can overlap a wall without blocking a turn.
const radius=.255
const controlsByCode={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-17,KeyW:-17,ArrowDown:17,KeyS:17}
function centerPlayer(p){
 p.x=p.i%17;p.y=Math.floor(p.i/17);p.walk=0;p.stride=0;p.face=-1
 p.step=p.wait=0
}
function fits(x,y,p){
 for(let row=Math.round(y-radius);row<=Math.round(y+radius);row++){
  for(let col=Math.round(x-radius);col<=Math.round(x+radius);col++){
   const i=pos(col,row)
   if(s.grid[i]!==0)return false
   // A newly laid bomb remains passable only until the feet have cleared it.
   if(s.b.some(b=>b.i===i)&&
    (Math.abs(p.x-col)>=.5+radius||Math.abs(p.y-row)>=.5+radius))return false
  }
 }
 return true
}
function advance(p,d,dist){
 const vertical=Math.abs(d)===17,sign=Math.sign(d)
 const axis=vertical?'y':'x',cross=vertical?'x':'y'
 const a=p[axis],b=p[cross],next=a+sign*dist
 const clear=(u,v)=>vertical?fits(v,u,p):fits(u,v,p)
 // When the side of the footprint grazes a corner, slide towards the
 // open lane. Probe the next tile to avoid sliding along a solid wall.
 const lane=Math.round(b),offset=lane-b
 const side=b+Math.sign(offset)*Math.min(dist,Math.abs(offset))
 if(clear(next,b)){
  p[axis]=next
  if(Math.abs(offset)>.001&&!clear(next,b+Math.sign(b-lane)*.14)&&clear(next,side)){
   p[cross]=b+(side-b)*.45
  }
 }else if(Math.abs(offset)>.001&&clear(a+sign*.38,lane)&&clear(a,side)){
  p[cross]=side
 }else return false
 if(!vertical)p.face=sign
 p.dir=d
 return true
}
function steer(p,k,dt){
 if(p.x==null)centerPlayer(p)
 // Retain one short tap if keydown and keyup both preceded this frame.
 const held=[]
 let latest=p.seenPress||0,tap
 for(const code of Object.keys(controlsByCode)){
  if(k[code])held.push(code)
  const stamp=k[code+'Stamp']
  if(stamp>latest){latest=stamp;tap=code}
 }
 p.seenPress=latest
 if(tap&&!held.length){held.push(tap);dt=Math.min(dt,.016)}
 held.sort((a,b)=>k[b+'Stamp']-k[a+'Stamp'])
 const distance=dt/stepTime(p,true),count=Math.max(1,Math.ceil(distance/.035))
 const startX=p.x,startY=p.y
 for(let n=0;n<count&&held.length;n++){
  if(!held.some(code=>advance(p,controlsByCode[code],distance/count)))break
 }
 const travel=Math.hypot(p.x-startX,p.y-startY)
 p.walk=travel>.0001
 if(p.walk)p.stride=(p.stride+travel*5.4)%(Math.PI*2)
 else p.stride=0
 p.i=pos(Math.round(p.x),Math.round(p.y))
}
// Interpolate sub-tile coordinates between host updates. Never interpolate
// through a respawn or carry a previous round's position into the next.
const paths=new Map()
function samplePlayer(p){
 const path=paths.get(p.j)
 if(!path||p.dead||p.trap)return p
 const now=performance.now()-45
 while(path.length>1&&path[1].at<=now)path.shift()
 const a=path[0],b=path[1]
 if(!b)return {...p,x:a.x,y:a.y}
 const t=Math.max(0,Math.min(1,(now-a.at)/Math.max(1,b.at-a.at)))
 return {...p,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
}
function rememberPlayer(p){
 let path=paths.get(p.j)||[],last=path.at(-1)
 if(!last||p.dead||last.dead||p.trap||Math.hypot(last.x-p.x,last.y-p.y)>1.6)path=[]
 path.push({x:p.x,y:p.y,dead:p.dead,at:performance.now()})
 paths.set(p.j,path.slice(-5))
}
const stick=document.getElementById('stick')
let stickId=null,stickKey=''
function aimStick(e){
 if(e.pointerId!==stickId)return
 const r=stick.getBoundingClientRect()
 const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 const length=Math.hypot(dx,dy),limit=r.width*.26
 const scale=limit/Math.max(length,limit)
 stick.style.setProperty('--dx',dx*scale+'px')
 stick.style.setProperty('--dy',dy*scale+'px')
 const bias=stickKey==='ArrowLeft'||stickKey==='ArrowRight'?1.13:.88
 const next=length<r.width*.10?'':Math.abs(dx)*bias>Math.abs(dy)?
  (dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp')
 if(next===stickKey)return
 if(stickKey)press(stickKey,false)
 stickKey=next
 if(next)press(next,true)
}
function releaseStick(e){
 if(stickId===null||e.pointerId!==stickId)return
 if(stickKey)press(stickKey,false)
 stickKey='';stickId=null
 stick.style.removeProperty('--dx');stick.style.removeProperty('--dy')
}
stick.onpointerdown=e=>{
 if(stickId!==null)return
 stickId=e.pointerId;stick.setPointerCapture(stickId);aimStick(e)
}
stick.onpointermove=aimStick
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=releaseStick
stick.oncontextmenu=e=>e.preventDefault()

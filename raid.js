function setupRaid(){
 s.p.pop()
 s.p.forEach((p,j)=>Object.assign(p,{i:[24,194,104][j],home:[24,194,104][j],r:4,n:3,inv:2,med:2}))
 s.grid=s.grid.map((g,i)=>g===9?9:[73,79,141,147,110,18,32,188,202].includes(i)?2:0)
 s.items={54:2,64:0,156:1,166:2}
 s.boss=[{i:108},{i:112}].map((b,j)=>({...b,hp:8,delay:1+j*.4,attack:2+j*1.3,hit:0,ice:0,zone:[],wind:0}))
 s.supply=9
}
function raidStep(dt){
 s.supply-=dt
 if(s.supply<0){
  s.supply=10
  const i=rnd(221)
  if(can(i)&&Object.keys(s.items).length<7)s.items[i]=rnd(3)
 }
 for(const b of s.boss){
  if(!b.hp)continue
  b.hit=Math.max(0,b.hit-dt)
  if(!b.hit&&s.fire.some(f=>f.i===b.i&&!f.enemy)){
   b.hp--;b.hit=.65;beep(220,.12)
   if(!b.hp){b.zone=[];continue}
  }
  b.ice=Math.max(0,b.ice-dt)
  if(b.ice)continue
  if(b.wind>0){
   b.wind-=dt
   if(b.wind<=0){
    for(const i of b.zone)s.fire.push({i,j:-1,t:.33,enemy:true})
    b.zone=[];b.delay=.45;b.attack=2.35;beep(100,.3)
   }
   continue
  }
  b.attack-=dt;b.delay-=dt
  if(b.attack<=0){
   b.zone=rays(b.i,4);b.wind=.92;continue
  }
  if(b.delay>0)continue
  const dist=i=>Math.min(...s.p.filter(p=>!p.dead).map(p=>Math.abs(p.i%17-i%17)+Math.abs((p.i/17|0)-(i/17|0))))
  const steps=dirs.map(d=>b.i+d).filter(i=>!s.grid[i]&&!s.boss.some(o=>o.hp&&o.i===i))
  steps.sort((a,z)=>dist(a)-dist(z))
  b.from=b.i;b.i=(Math.random()<.22?steps[rnd(steps.length)]:steps[0])??b.i
  b.delay=.38
 }
}
function raidDraw(t){
 for(const [j,b] of s.boss.entries()){
  if(!b.hp)continue
  for(const i of b.zone){
   const x=i%17*40,y=(i/17|0)*40
   rect(x,y,40,40,'#e00b1b66');rect(x+2,y+2,36,3,'#ffd076')
   if(b.wind<.45)star(x+20,y+20,'#fff9c7')
  }
  const f=b.from?Math.max(0,(b.delay-.21)/.17):0
  const x=b.i%17*40+20+(f?(b.from%17-b.i%17)*40*f:0)
  const y=(b.i/17|0)*40+17+(f?((b.from/17|0)-(b.i/17|0))*40*f:0)
  c.save();c.translate(x,y)
  c.scale(1.15,1.15)
  const color=b.ice?'#7ceaff':b.hit?'#fff':j?'#a34525':'#34426d'
  circle(0,9,16,ink);circle(0,8,13,color)
  for(const d of [-1,1]){
   rect(10*d-5,16,11,7,ink);rect(18*d-4,0,9,14,'#e99830')
   c.save();c.translate(19*d,6);c.rotate(d*(b.wind?1.25:.4+.21*Math.sin(t)))
   rect(-2,-22,5,26,'#56301a');rect(-10,-26,21,12,ink);rect(-8,-24,17,7,'#9caec3');rect(-5,-24,4,7,white);c.restore()
  }
  circle(0,-7,17,ink);circle(0,-8,15,color);rect(-17,-10,35,6,'#ffba37')
  rect(-12,-4,25,9,ink);rect(-9,-2,6,4,'#ff5421');rect(4,-2,6,4,'#ff5421');star(0,-16,'#fffbc9')
  rect(-22,-31,44,6,ink);rect(-20,-30,5*b.hp,4,'#9af54e')
  c.restore()
 }
}
function iceSpike(x,y){
 for(let i=-2;i<=2;i++){
  let h=14+Math.round(16*Math.cos(i*.8))
  c.beginPath();c.moveTo(x+i*7-6,y+13);c.lineTo(x+i*8,y-h);c.lineTo(x+i*7+6,y+13)
  c.fillStyle=i%2?'#55b8ff':'#b0faff';c.fill();c.strokeStyle='#f2ffff';c.stroke()
 }
}

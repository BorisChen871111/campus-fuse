const atlas=new Image()
atlas.src='tiles.png'
const labLayout=[
 '..c..cc....cc.B',
 '.#c..##..#.cc..',
 '.#c..#..cc####.',
 '.#c..#..cc#c..c',
 '.#####.####...c',
 '..c#c....c...#c',
 '##.###...###.##',
 '.....c...c..c..',
 'c...########...',
 'c..c#......#c#.',
 'c..c#..cc..#c#.',
 '..##.......#c#.',
 'R.cc....c......'
]
function labSetup(){
 s.lab=true
 s.grid=Array(255).fill(9);s.bases=[32,222]
 labLayout.forEach((row,y)=>[...row].forEach((ch,x)=>{
  const i=pos(x+1,y+1)
  s.grid[i]=ch==='#'?2:ch==='c'?1:ch==='B'||ch==='R'?3:0
 }))
 const starts=[[4,2],[5,12],[4,0],[10,9],[10,0],[9,12],[7,1],[6,11]]
 for(const [j,[x,y]] of starts.entries()){
  const i=pos(x+1,y+1)
  if(j>=4)s.p.push({...s.p[(j-3)%4],j})
  Object.assign(s.p[j],{i,home:i,inv:1.2})
  s.grid[i]=0
 }
}
function stamp(sx,sy,w,h,x,y,dw=w,dh=h){
 if(atlas.complete&&atlas.naturalWidth)c.drawImage(atlas,sx,sy,w,h,x,y,dw,dh)
}
const cardArt=[[79,76],[79,44],[79,108],[79,173],[110,362],[110,298],[367,107],[271,106]]
function labBoard(t){
 rect(40,40,600,520,'#142628')
 for(let i=18;i<237;i++){
  const g=s.grid[i],x=i%17*40,y=(i/17|0)*40
  if(g===9)continue
  stamp(232,79,31,31,x,y,40,40)
  if(g===1){
   const [sx,sy]=cardArt[(i*13+(i/17|0))%8]
   stamp(sx,sy,27,30,x+3,y,34,38)
  }
  if(g===2){
   if(s.grid[i-1]===2||s.grid[i+1]===2)stamp(218,141,31,34,x,y,40,42)
   else stamp(50,76,23,32,x+6,y,28,40)
   if(s.grid[i+17]!==2){stamp(54,156,24,22,x,y+17,40,26)}
  }
  if(i in s.items)pickup(s.items[i],x+20,y+19+Math.sin(t))
 }
 for(const [j,i] of s.bases.entries()){
  const x=i%17*40,y=(i/17|0)*40
  if(!j)stamp(434,0,59,76,x-39,y,78,70)
  else stamp(14,363,58,75,x,y-31,76,71)
  c.save();c.globalAlpha=.24+.12*Math.sin(t*3);c.globalCompositeOperation='lighter'
  circle(x+20,y+17,17,j?'#fb152f':'#327bff');c.restore()
  rect(x+3,y+35,34,5,'#00151c');rect(x+4,y+36,Math.max(0,s.hp[j])*10,3,'#93ff39')
 }
}
const heads=[[521,205],[521,287],[521,372],[521,247]]
function streetPlayer(p,f){
 c.save()
 const stride=Math.sin(f*Math.PI)
 c.translate(0,-Math.abs(stride)*1.2)
 const suit=s.lab&&p.j>=4
 if(suit){
  const wings=p.j%2===1
  const a=wings?[155,365,65,67]:[292,365,55,65]
  c.beginPath()
  const path=wings?'M-13 -17L-29 -28L-27 -5L-15 3L-22 12L-9 9L-9 26L13 26L20 17L16 4L29 -11L30 -31L10 -19Z':'M-18 -12L-22 -29L-15 -29L-8 -20L8 -20L16 -29L23 -29L17 -12L23 3L13 6L19 19L10 27L-12 27L-10 10L-21 3Z'
  c.clip(new Path2D(path));stamp(...a,wings?-30:-24,-30,wings?60:48,58)
 }else{
  // Alternate the feet with distance travelled rather than an idle timer.
  for(const side of [-1,1]){
   c.save()
   c.translate(side*5+stride*side*2,18+Math.min(0,side*stride*4))
   c.rotate(side*stride*.35)
   rect(-4,-2,8,9,'#42212a');rect(-3,0,6,4,'#955739')
   rect(-4,5,9,2,'#301b20');rect(-3,4,6,1,'#ffda8d')
   c.restore()
  }
  c.save()
  c.clip(new Path2D('M-11 7L11 7L13 16L8 19L-8 19L-13 16Z'))
  stamp(144,90,26,22,-13,6,26,22);c.restore()
  c.save()
  c.clip(new Path2D('M-18 3Q-23 -22 -4 -25L0 -28L5 -25Q23 -23 18 3L12 4Q0 18 -12 4Z'))
  stamp(...heads[p.id],36,38,-19,-27,38,40)
  c.restore()
 }
 c.restore()
}
function pulseBomb(b,t){
 const x=b.i%17*40+20,y=(b.i/17|0)*40+20
 const r=16+Math.sin(t*(b.t<.55?10:4))*1.5
 shadow(x,y+11,18)
 c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
 if(b.t<.35)c.filter='brightness(1.55)'
 if(b.j%2)stamp(14,384,30,30,x-r,y-r,2*r,2*r)
 else stamp(462,0,30,30,x-r,y-r,2*r,2*r)
 c.restore()
}
function blast(f,t){
 const x=f.i%17*40+20,y=(f.i/17|0)*40+20
 c.save()
 c.translate(x,y)
 const life=Math.min(1,f.t/.34)
 c.globalAlpha=Math.min(1,life*4)
 if(f.core){
  c.shadowColor='#a2faff';c.shadowBlur=18
  paintSprite(fx,3,0,-8,50+25*Math.sin(life*3.14))
 }else{
  const spikes=c.createLinearGradient(0,-24,0,16)
  spikes.addColorStop(0,'#fff');spikes.addColorStop(.35,'#a5e4ff');spikes.addColorStop(.68,'#29466a');spikes.addColorStop(1,'#071224')
  c.fillStyle=spikes;c.strokeStyle='#bce9ff';c.lineWidth=.48
  for(let n=-3;n<=3;n++){
   let h=(18+Math.sin(n*12+f.i)*8)*Math.sin(life*2.6)
   c.beginPath();c.moveTo(n*5-3,15);c.lineTo(n*5+Math.sin(t*4+n)*2,-h);c.lineTo(n*5+3,15);c.fill();c.stroke()
  }
 }
 c.restore()
}
function loadout(me){
 const belt=$('belt')
 if(!belt.firstElementChild?.matches('canvas')){
  const bar=document.createElement('canvas')
  bar.width=968;bar.height=70;bar.style.width='100%'
  belt.replaceChildren(bar)
 }
 const old=c
 c=belt.firstElementChild.getContext('2d')
 c.setTransform(2,0,0,2,0,0)
 stamp(8,444,484,35,0,0,484,35)
 const placed=s.b.filter(b=>b.j===me.j)
 placed.forEach((b,i)=>stamp(b.j%2?14:462,b.j%2?384:0,30,30,i*52+2,3,27,27))
 c.fillStyle='#ffdb6a';c.font='900 15px Georgia';c.strokeStyle='#ffe385';c.lineWidth=3
 for(const [i,v] of [me.n,me.v+1,me.r].entries()){
  const x=344+i*44
  rect(x-3,18,30,17,'#ffdb69')
  c.fillStyle='#221103';c.fillText('×'+v,x-2,33)
 }
 c=old
}


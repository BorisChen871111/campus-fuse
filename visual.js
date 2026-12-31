const cast=new Image(),fx=new Image()
cast.src='players.png';fx.src='effects.png'
function paintSprite(img,id,x,y,size){
 if(!img.naturalWidth)return
 c.save()
 c.imageSmoothingQuality='high'
 c.drawImage(img,id%2*627,Math.floor(id/2)*627,627,627,x-size/2,y-size/2,size,size)
 c.restore()
}
function shadow(x,y,w){
 c.save();c.translate(x,y);c.scale(w,w*.32)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#2a0b04b0');g.addColorStop(1,'#42190400')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function orb(x,y,r){
 shadow(x,y+12,20)
 c.save()
 c.shadowColor='#ffda50';c.shadowBlur=8
 paintSprite(fx,2,x,y-6,r*3)
 c.restore()
}
function pickup(k,x,y){
 shadow(x,y+13,16)
 c.save();c.translate(x,y)
 c.fillStyle='#ffffffbd';c.strokeStyle='#544229';c.lineWidth=1.5
 c.beginPath();c.roundRect(-13,-13,26,26,4);c.fill();c.stroke()
 if(k===1){c.fillStyle='#0867a3';c.fillRect(-11,-11,22,22);c.font='bold 14px Arial';c.fillStyle='#fff';c.fillText('+1',-8,5)}
 else{c.textAlign='center';c.font='18px "Segoe UI Emoji"';c.fillText(['🔥','','👟','💎'][k],0,7)}
 c.restore()
}
let timber
function floorboards(){
 if(!timber){
  timber=document.createElement('canvas');timber.width=1360;timber.height=1040
  const old=c;c=timber.getContext('2d');c.scale(2,2)
  let seed=737
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  rect(0,0,680,520,'#7e3714')
  for(let i=0;i<34;i++){
   let x=i*20
   for(let y=-Math.floor(rand()*60);y<520;y+=61){
    let g=c.createLinearGradient(x,0,x+20,0)
    g.addColorStop(0,'#ad693a');g.addColorStop(.17,'#dea46d');g.addColorStop(.78,'#d89c61');g.addColorStop(1,'#b67641')
    rect(x,y,20,60,g);rect(x+1,y,19,60,'rgba(113,53,15,'+rand()*.16+')')
    rect(x+2,y,16,1,'#ffe7a961')
    for(let k=0;k<14;k++){
     let a=x+2+rand()*16,b=y+rand()*48
     c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+rand()*3-1.5,b+5,a,b+11)
     c.strokeStyle=k%2?'#78350e21':'#fff3c124';c.lineWidth=.6;c.stroke()
    }
   }
  }
  let g=c.createRadialGradient(340,260,80,340,260,370)
  g.addColorStop(0,'#ffde9b27');g.addColorStop(1,'#682c0b66')
  rect(0,0,680,520,g)
  for(let i=0;i<4;i++){
   const pad=36+i
   c.strokeStyle=['#713711','#ffed87','#df7a15','#783512'][i];c.strokeRect(pad,pad,680-pad*2,520-pad*2)
  }
  for(const [x,y,w,h] of [[0,0,680,36],[0,484,680,36],[0,36,36,448],[644,36,36,448]]){
   rect(x,y,w,h,'#40190591')
  }
  c=old
 }
 c.drawImage(timber,0,0,680,520)
}
function pillar(i,x,y){
 shadow(x+20,y+34,28)
 if([18,32,188,202].includes(i)){
  for(let k=0;k<19;k++){
   c.beginPath();c.ellipse(x+20,y+29-k,19,11,0,0,7)
   c.fillStyle=k===1||k===3||k===15?'#f8b845':'#39231e'
   if(k===18){
    let g=c.createRadialGradient(x+16,y+6,1,x+20,y+12,18)
    g.addColorStop(0,'#979996');g.addColorStop(1,'#141621');c.fillStyle=g
   }
   c.fill()
  }
 }else{
  let g=c.createLinearGradient(x,y,x+40,y)
  ;['#281607','#9c5c26','#f0c574','#603912','#291608'].forEach((v,i)=>g.addColorStop(i/4,v))
  rect(x+1,y+20,38,18,g);rect(x+2,y+33,36,3,'#312020')
  c.fillStyle='#94613788';c.strokeStyle=g;c.lineWidth=3;c.beginPath();c.roundRect(x+2,y-4,36,33,6);c.fill();c.stroke()
  rect(x+6,y-3,28,1,'#f9eeae')
  if(i===110){c.font='bold 24px serif';c.fillStyle='#ffda76';c.fillText('武',x+8,y+21)}
 }
}
function battlefield(t){
 if(s.boss&&s.a===1){
  floorboards()
  s.grid.forEach((g,i)=>{if(g===2)pillar(i,i%17*40,Math.floor(i/17)*40)})
  for(const [i,k] of Object.entries(s.items))pickup(k,i%17*40+20,Math.floor(i/17)*40+18+Math.sin(t))
 }else s.grid.forEach((g,i)=>tile(i,i%17*40,Math.floor(i/17)*40,g,t))
}
function hud(me){
 const modeText=mode.options[s.m].text
 const timer=$('timer').textContent
 const state=[s.lab,timer,modeText,me.id,me.med,me.n,me.r,me.v,Math.ceil(me.cd),s.boss?.map(b=>b.hp)].join('/')
 if($('sideClock').dataset.state===state)return
 $('sideClock').dataset.state=state
 $('sideClock').textContent=timer
 $('sideMode').textContent=modeText
 $('bossMeters').replaceChildren()
 for(const [j,b] of (s.boss||[]).entries()){
  const row=document.createElement('div')
  row.innerHTML='<i class="bossIcon b'+j+'"></i><b>'+['黃衣魔王 Ⅰ','黃衣魔王 Ⅱ'][j]+'</b><meter min="0" max="8" value="'+Number(b.hp)+'"></meter>'
  $('bossMeters').append(row)
 }
 $('belt').innerHTML='<span>🔥 ×'+Number(me.r)+'</span><span><i class="orbIcon"></i> ×'+Number(me.n)+'</span><span>👟 ×'+(1+Number(me.v))+'</span><span> E '+skills[me.id].split(' ')[0]+' '+(me.cd?Math.ceil(me.cd)+'s':'就緒')+'</span>'
}


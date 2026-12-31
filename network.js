function send(data){if(conn?.open)conn.send(data)}
const room=$('room'),msg=$('msg')
function disconnect(reason=''){
 let old=peer;peer=null;conn=null;guest=false;running=false;paused=false
 document.getElementById('player').textContent='PLAYER 01';old?.destroy();controls();reset();$('shade').textContent=reason;msg.textContent=''
 $('host').disabled=$('join').disabled=false
}
function link(ch,client){
 let current=peer
 if(conn){ch.close();return}
 conn=ch
 ch.on('open',()=>{
 if(peer!==current)return
 guest=client;if(guest)document.getElementById('player').textContent='PLAYER 02';room.close();controls();$('shade').textContent=''
 if(!client)preview()
 })
 ch.on('data',d=>{
 if(conn!==ch||!d)return
 if(!client){
 if(d.keys&&typeof d.keys==='object')remote=d.keys
 return
 }
 if(d.preview||d.begin){
 s=d.preview||d.begin;mode.selectedIndex=s.m;arena.selectedIndex=s.a
 $('heroName').textContent=names[s.p[1].id];$('skill').textContent=skills[s.p[1].id]
 $('desc').textContent='你是 2P，由房主選擇模式。';$('shade').textContent=''
 if(d.begin)begin()
 }
 if(d.state){if(d.state.fire.length>s.fire.length)beep(145,.25);receiveMotion(d.state);s=d.state}
 if(d.end){s=d.end;finish()}
 })
 ch.on('close',()=>{if(current===peer)disconnect('連線已中斷')})
 ch.on('error',()=>{if(current===peer)disconnect('無法連線')})
}
function connect(client){
 let id=client?$('code').value.trim().toUpperCase():crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0')
 if(!/^[0-9A-Z]{7}$/.test(id)){msg.textContent='請輸入 7 碼房號';return}
 $('host').disabled=$('join').disabled=true;msg.textContent='連線中…'
 let name='campus-fuse-v8-'+id
 let current=peer=new Peer(client?undefined:name,{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}})
 function fail(){if(current===peer){disconnect();msg.textContent='無法連線，請確認房號與網路後重試。'}}
 current.on('error',fail)
 current.on('open',()=>{
 if(current!==peer)return
 if(client)link(peer.connect(name,{reliable:true,serialization:'json'}),true)
 else{friend=(chosen+1)%4;msg.textContent='房號　'+id+'　等待朋友加入…'}
 })
 current.on('connection',ch=>{if(!client&&peer===current)link(ch,false);else ch.close()})
 setTimeout(()=>{if(!current.open||client&&!conn?.open)fail()},18000)
}
$('host').onclick=()=>connect(false)
$('join').onclick=()=>connect(true)
$('closeRoom').onclick=()=>{disconnect();room.close()}
room.oncancel=()=>disconnect()
$('net').onclick=()=>{if(conn)disconnect();else room.showModal()}


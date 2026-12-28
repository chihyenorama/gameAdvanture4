'use strict'
// Each record owns its own belongings, messages, and last location.
// Never charge a visiting sister, advance her clock or write to her profile.
const Family=(()=>{
const sister=()=> (testMode?testProfiles:profiles)[1-who]
const own=()=> player.house??={pieces:[],cards:[],read:[],gifts:[]}
const roof='<svg class="ico" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 12L13 4L22 12V23H4Z" fill="#ffefa1" stroke="#995122" stroke-width="1.8"/><path d="M2 13L13 3L24 13" fill="none" stroke="#c55436" stroke-width="4" stroke-linecap="round"/><path fill="#805433" d="M10 23V15Q13 10 16 15V23Z"/></svg>'
const rooms=[['客廳','Lounge'],['Kathy（凱曦）','Bedroom'],['Karen（凱恩）','Bedroom'],['廚房','Kitchen'],['花園','Garden'],['寵物區','Pets']]
const roomName=r=>pair(...rooms[r]),other=()=>kids[1-who]
const status=()=>sister().where||{zone:'pier'}
const active=()=>player&&remaining()>0
let room=0,tab='',selected=null,keep=false,guideID,signature='',page=0
function record(zone,extra={}){
 if(!player||!remaining())return
 player.where={zone,...extra};save()
}
function stash(){keep=true}
function leave(){
 if(!keep&&player&&remaining()&&modal.querySelector('.storeFront,.homeView')){
   // Closing the counter leaves the visitor at the shop until her next walk.
   if(screen==='land'&&modal.querySelector('.storeFront'))return
   if(screen==='land')record('isle',{island,x:feet[0],y:feet[1]})
   else if(screen==='trip'&&trip)record(trip.air?'air':'sea',{island:trip.i})
   else record('pier')
 }
 keep=false
}
function clock(){
 const secs=player&&player.round.started?Math.ceil(remaining()/1000):0
 let el=$('lastFive')
 if(secs<1||secs>300){
  el?.remove();document.body.classList.remove('fiveLeft');signature='';return
 }
 if(!el){
  el=document.createElement('aside');el.id='lastFive'
  el.innerHTML=icon('clock')+'<span></span><b role="timer"></b><i><em></em></i>'
  document.body.prepend(el);document.body.classList.add('fiveLeft')
 }
 const final=secs<=60,key=who+'/'+final
 if(key!==signature){
  signature=key
  el.classList.toggle('lastMinute',final)
  el.querySelector('span').innerHTML=final?pair('最後一分鐘','Last minute'):pair('快要休息囉','Time left')
  if(!lesson&&!speakingNow&&!handsBusy())speak(...(final?['剩下最後一分鐘囉。','One minute left.']:['還有不到五分鐘，記得完成手上的事。','Five minutes or less. Let’s finish up.']))
 }
 el.querySelector('b').textContent=fmt(secs)
 el.querySelector('em').style.width=secs/3+'%'
}
function entry(){
 const unread=(sister()?.house?.cards||[]).some(c=>!player.house?.read?.includes(c.id))
 return btn('fam-home',roof+pair('回家','Home')+(unread?'<i></i>':''),'pill gold goHome')
}
function visitor(cls=''){
 const s=sister()
 return `<button class="helloKid ${cls}" data-act="fam-hello" aria-label="${other()} · 打招呼">${sprite(1-who)}${companions[s.pet]?petPic(s.pet):''}<b>${other()}</b></button>`
}
function map(){
 const p=status()
 if(p.zone==='pier')board.insertAdjacentHTML('beforeend',visitor('onPier'))
 if(p.zone==='shop'||p.zone==='isle')board.querySelector('[data-act="go'+p.island+'"]')?.insertAdjacentHTML('beforeend','<span class="mapFriend face kid'+(1-who)+'" aria-label="'+other()+'"></span>')
 if(p.zone==='sea'||p.zone==='air')board.insertAdjacentHTML('beforeend',`<button class="sisterTrip" data-act="fam-hello">${p.zone==='air'?iconArt('ship'):sprite(2)}<b>${other()}</b></button>`)
 if(testMode)ui.insertAdjacentHTML('beforeend',btn('fam-count',icon('clock')+pair('5 分鐘測試','Test 5 min'),'pill testTime'))
}
function shop(){
 record('shop',{island})
 const p=status(),hdr=modal.querySelector('.storeFront header')
 if(p.zone==='shop'&&p.island===island)hdr.lastElementChild.insertAdjacentHTML('beforebegin',visitor('inStore'))
}
function arrive(){
 const p=status()
 record('isle',{island,x:feet[0],y:feet[1]})
 if(p.zone==='isle'&&p.island===island){
  board.insertAdjacentHTML('beforeend',visitor('onFootpath'))
  place(board.querySelector('.onFootpath'),[Math.abs(p.x-50)<10&&Math.abs(p.y-50)<12?60:p.x,p.y])
 }
 if(p.zone==='shop'&&p.island===island)$('marketBtn').insertAdjacentHTML('beforeend','<span class="face kid'+(1-who)+'"></span>')
 $('petGuide')?.remove()
 $('outfit').insertAdjacentHTML('beforeend',btn('fam-numbers',pair('站號','Stops'),'pill'))
 const tools=$('fieldDock')
 tools.insertAdjacentHTML('afterbegin',btn('fam-tools',icon('book')+pair('探險包','Pack'),'pill'))
 tools.insertAdjacentHTML('beforeend',btn('fam-care',pair('救助小鳥','Help a bird'),'pill'))
 tools.insertAdjacentHTML('beforeend',btn('fam-stories',pair('今日任務','Missions'),'pill gold'))
 board.querySelectorAll('.landmark').forEach((b,i)=>{
  const [x,y]=tracks[island][i]
  b.style.cssText=pos(x,y)+';width:17%;height:20%'
  b.setAttribute('aria-label',stopNumber(i)+' · '+siteName(i)+' '+english[siteName(i)])
 })
 if(island===0){
  const dog=board.querySelector('.wild-puppy')
  if(dog)place(dog,[21.3,42.5])
  const rabbit=board.querySelector('.wild-rabbit')
  if(rabbit)place(rabbit,[35,25])
 }
 guide()
 Quests.land()
}
function sign(i){
 const cue=document.createElement('div');cue.className='roadName';cue.innerHTML=pair(stopNumber(i)+' · '+siteName(i),english[siteName(i)])
 $('roadName')?.remove();cue.id='roadName';ui.append(cue);setTimeout(()=>cue.remove(),2200)
}
function guide(){
 if(screen!=='land')return
 clearTimeout(guideID)
 board.querySelectorAll('.pawTrail,.goHere').forEach(b=>{if(b.classList.contains('pawTrail'))b.remove();else b.classList.remove('goHere')})
 const findPet=island===0&&!petSet(),i=findPet?6:nextStop()
 if(i==null)return
 const spot=board.querySelector(findPet?'.petHouse':'[data-act="q'+i+'"]')
 spot?.classList.add('goHere')
 const dest=tracks[island][i],dx=dest[0]-feet[0],dy=dest[1]-feet[1]
 const n=Math.floor(Math.hypot(dx,dy)/3.8)
 for(let j=2;j<n-1;j++){
  const mark=document.createElement('span')
  mark.className='pawTrail';mark.style.cssText=pos(feet[0]+dx*j/n,feet[1]+dy*j/n)+';--dir:'+Math.atan2(dy,dx)+'rad;--lag:'+j*.1+'s'
  mark.innerHTML='<svg viewBox="0 0 25 24"><path d="M4 10C-5 17 4 24 11 19C20 14 12 5 4 10Z"/><circle cx="8" cy="5" r="3"/><circle cx="16" cy="6" r="3"/><circle cx="20" cy="13" r="3"/><circle cx="18" cy="20" r="3"/></svg>'
  board.append(mark)
 }
 guideID=setTimeout(()=>board.querySelectorAll('.pawTrail').forEach(el=>el.remove()),6200)
}
const art=(s,box='0 0 120 100')=>'<svg aria-hidden="true" viewBox="'+box+'" stroke-linejoin="round" stroke-linecap="round">'+s+'</svg>'
const rect=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
const circ=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const leg=(x,y,h)=>rect(x,y,8,h,3,'#9b5232')+rect(x+1,y,3,h-2,1,'#df9555')
const sofa=(c,d)=>rect(12,21,96,55,18,d)+rect(14,16,92,48,17,c)+rect(59,19,2,40,1,d)+leg(19,72,17)+leg(92,72,17)+rect(10,56,100,25,10,d)+rect(14,50,92,19,8,'#fff1d2')+rect(3,41,21,36,9,c)+rect(96,41,21,36,9,c)+rect(28,34,26,21,6,'#ffcf5c')+rect(68,35,21,19,5,'#fff6d7')+circ(42,44,4,'#ec8153')+circ(78,45,4,'#f29682')
const plant=()=>'<path d="M60 66V20 M60 46L31 29M61 53L88 34" stroke="#347960" stroke-width="4"/>'+[[-1,17],[-22,25],[20,34],[-13,43],[12,12]].map(([x,y],i)=>`<ellipse cx="${60+x}" cy="${y+6}" rx="10" ry="17" fill="${['#4eac75','#338263','#3a9462','#6cbc65','#82c554'][i]}" transform="rotate(${x*2} ${60+x} ${y+6})"/>`).join('')+'<path fill="#e3754b" d="M38 60H82L76 88Q60 94 44 88Z"/>'+rect(34,56,52,11,5,'#ffad69')+rect(45,73,30,5,2,'#ffda8d')
const bed=c=>leg(11,58,32)+leg(101,56,34)+rect(5,9,109,56,12,'#ab563a')+rect(9,13,101,38,9,'#f6c48b')+rect(6,40,108,39,11,'#995034')+rect(7,32,106,35,12,'#fff4d6')+rect(14,23,51,22,8,'#ffffff')+rect(10,46,100,26,7,c)+rect(9,44,102,8,4,'#fff4cf')+[25,46,67,88].map(x=>circ(x,61,3,'#fff1d7')).join('')
const stool=leg(20,48,40)+leg(91,48,40)+rect(13,46,95,16,5,'#95512c')+rect(7,35,107,17,7,'#ef9d50')+rect(7,32,107,13,6,'#ffcf79')
const shelf=rect(16,6,88,84,6,'#ad6138')+rect(21,11,78,72,5,'#673b2f')+[15,53].map(y=>[0,1,2,3,4].map((i)=>rect(26+i*13,y+i%3*3,12,27-i%3*3,2,['#ff7465','#ffcd51','#7bd3ab','#a386c9','#68b5df'][i])+rect(28+i*13,y+16,8,3,0,'#fff0cc')).join('')+rect(13,y+26,94,8,2,'#f7ad62')).join('')
const lamp=rect(56,32,8,51,3,'#a45e37')+rect(40,79,40,9,4,'#c87242')+'<path d="M27 49L40 9H80L93 49Z" fill="#ffb52d"/><path d="M48 10L42 48H67L63 10Z" fill="#ffdf7d"/>'+rect(26,45,68,7,3,'#f0863d')+circ(60,7,5,'#ffd261')
const rug='<ellipse cx="60" cy="66" rx="58" ry="27" fill="#ae5342"/><ellipse cx="60" cy="63" rx="58" ry="27" fill="#ef9673"/><ellipse cx="60" cy="63" rx="48" ry="20" fill="#ffcf8c" stroke="#fffae6" stroke-width="3" stroke-dasharray="5 4"/><path d="M60 50L80 62L60 76L40 62Z" fill="#fffcdf"/>'
const houseIcon='<path fill="#ffd99d" d="M10 48L60 8L110 48V92H10Z"/><path d="M5 47L60 5L115 47" fill="none" stroke="#c8523e" stroke-width="13"/>'+rect(24,49,30,43,11,'#b25934')+circ(47,72,3,'#ffda63')+rect(66,50,30,24,5,'#72c5cf')+rect(79,50,4,24,0,'#fff7d8')
const bloom=[0,1,2,3,4,5].map(i=>circ(60+21*Math.cos(i*1.047),47+21*Math.sin(i*1.047),15,'#ff8d9e')).join('')+circ(60,47,15,'#ffd564')
const catBed=rect(8,45,104,43,20,'#b46748')+rect(11,39,98,39,20,'#f1ae59')+rect(17,49,86,22,12,'#fff6cc')+rect(14,62,92,20,9,'#71b8b0')+circ(60,71,7,'#fff7de')
const goods=[
 ['花盆','Plant',1,13,plant()],['小木桌','Table',2,20,stool],['閱讀燈','Lamp',2,13,lamp],['貝殼沙發','Sofa',4,26,sofa('#f28471','#b65549')],
 ['海洋床','Sea bed',5,28,bed('#62c6cf')],['莓果床','Berry bed',5,28,bed('#ee819d')],['彩虹書櫃','Books',4,18,shelf],['太陽地毯','Rug',3,28,rug],
 ['寵物窩','Pet bed',2,17,catBed],['森林沙發','Sofa',4,25,sofa('#50ba9f','#167f77')],['玩具屋','Dollhouse',3,15,houseIcon],['小花地墊','Flower mat',2,16,bloom]]
function furnishings(){return [player,sister()].flatMap((s,n)=>(s.house?.pieces||[]).map((v,i)=>({v,i,id:n?1-who:who})))}
function canEdit(){return ![1,2].includes(room)||room===who+1}
function scene(){
 const windowArt=rect(0,0,210,144,26,'#af6844')+rect(6,6,198,132,23,'#fff0cf')+rect(14,13,182,116,17,'#86d8f6')+circ(152,48,19,'#fff4a5')+'<path fill="#62bf8f" d="M14 107Q70 54 135 105L195 67V123H14Z"/><path fill="#a9d36c" d="M14 90Q64 122 111 94T196 103V127H14Z"/>'+rect(101,8,8,124,1,'#fff6df')+rect(12,68,183,7,1,'#fff6df')+rect(-8,136,226,12,6,'#f7b774')
 const theme=['#efc68c','#e8a9ad','#a4c3ea','#bad4a2','#91d9ea','#adceb8'][room]
 const cloth=['#319f9f','#d8667d','#7863b8','#659b57','#75ae82','#d97945'][room]
 let out=rect(0,0,1000,540,0,theme)+rect(0,0,1000,293,0,'#fff8db61')
 for(let j=0;j<40;j++)out+=rect(j*26,0,1.8,288,1,'#fff7d741')
 for(let j=0;j<7;j++){
  let y=282+j*39
  out+=rect(0,y,1000,40,0,j%2?'#efb576':'#f7c183')+rect(0,y,1000,2,0,'#bc7148')
  for(let i=0;i<6;i++)out+=rect(i*200-j%2*105,y,2,40,1,'#c38650')
 }
 out+=rect(0,264,1000,23,0,'#b16740')+rect(0,263,1000,14,0,'#fff1c7')
 if(room===4){
  out=rect(0,0,1000,540,0,'#a1dfed')+circ(730,73,44,'#fff7bf')+'<path fill="#8ac88b" d="M0 218Q230 27 588 216Q866 46 1000 176V540H0Z"/>'+rect(0,274,1000,266,0,'#aacf71')
  out+=rect(0,208,1000,14,0,'#fff3d3')+rect(0,259,1000,14,0,'#fff3d3')
  for(let j=0;j<24;j++)out+=rect(44*j,188,25,104,11,'#fff4d7')
  for(let j=0;j<10;j++)out+='<g transform="translate('+(j*106-16)+' '+(214+j%3*9)+') scale(.67)">'+(j%2?plant():bloom)+'</g>'
 }else{
  for(const x of [106,680]){
   out+='<g transform="translate('+x+' 61)">'+windowArt+'<path d="M-14 -8H60Q45 60 9 82L26 154H-18Z M224 -8H150Q169 65 201 82L183 154H228Z" fill="'+cloth+'"/>'+rect(-25,-14,257,8,4,'#945331')+rect(-15,74,30,10,5,'#ffeab2')+rect(196,74,28,10,5,'#ffeab2')+'</g>'
  }
  out+=rect(406,66,188,133,12,'#a9663d')+rect(414,74,172,117,7,'#fff7da')+'<g transform="translate(439 82)">'+[houseIcon,bloom,houseIcon,stool,plant(),catBed][room]+'</g>'
  out+='<path d="M0 9Q490 95 1000 9" fill="none" stroke="#a5623e" stroke-width="3"/>'
  for(let j=0;j<22;j++)out+=circ(j*47,14+43*Math.sin(j/21*Math.PI),8,j%2?'#ffe48f':'#fff9d9')
  const feature=[sofa('#459e94','#226a6b'),bed('#ef8e9b'),bed('#9e87de'),stool,plant(),catBed][room]
  if(room!==1&&room!==2)out+='<g transform="translate(74 177) scale(1.98)">'+feature+'</g>'
  out+='<g transform="translate(741 176) scale(1.6)">'+(room===3?shelf:plant())+'</g>'
 }
 return '<div class="mural">'+art(out,'0 0 1000 540').replace('<svg ','<svg preserveAspectRatio="none" ')+'</div>'
}
function home(r=room){
 if(!start())return
 if(!modal.querySelector('.homeView')){keep=true;panel('');modal.firstChild.className='panel homeView'}
 room=r;record('house',{room});selected=null
 const box=modal.firstChild;box.className='panel homeView'
 const guest=status().zone==='house'&&status().room===room
 const p=own(),unread=(sister().house?.cards||[]).filter(c=>!p.read.includes(c.id))
 const teamwork=player.done.length>0&&sister().done.length>0
 const animal=petSet()?friend('myPet'):''
 const features=room===3?btn('fam-picnic',goodsArt(3)+pair('分享餅乾','Picnic'),'pill'):room===4?btn('fam-grow',itemArt('water')+pair('種花','Grow'),'pill'):room===5?btn('fam-pet',pair('陪寵物玩','Pet time'),'pill'):btn('fam-album',icon('book')+pair('回憶簿','Memories'),'pill')
 const local=p.gifts||[]
 box.innerHTML=`<header><strong>${roof}${pair('我們的家','Our home')}</strong>${storeMark()}
 ${btn('fam-mail',pair('信箱 '+(unread.length||''),'Post'),'pill'+(unread.length?' gold':''))}
 ${btn('switch',pair('換人','Switch'),'pill')}${closeBtn()}</header>
 <div class="rooms">${rooms.map((_,i)=>btn('fam-room'+i,roomName(i),'door'+(room===i?' current':''))).join('')}</div>
 <div id="roomArt" class="room${room}">${scene()}<div class="resident">${sprite(who)}${animal}</div>${guest?visitor('inHouse'):''}
 ${room===0&&teamwork?'<div class="teamLamp">'+art(lamp)+'</div>':''}
 ${room===4?Array.from({length:Math.min(6,(p.garden||0)+(sister().house?.garden||0))},(_,i)=>'<div class="gardenGift" style="left:'+(12+i*14)+'%">'+art(bloom)+'</div>').join(''):''}
 ${room===0?local.map((k,i)=>'<div class="badgeGift" style="left:'+(34+i*5.6)+'%">'+icon('star')+'</div>').join(''):''}</div>
 <div id="housing"></div>
 <footer>${features}${canEdit()?btn('fam-buy',pair('家具店','Furniture'),'pill green')+btn('fam-box',pair('收納箱','Storage'),'pill'):'<b>'+pair('來作客','Visiting')+'</b>'}
 ${btn('fam-done',pair('去探險','Explore'),'pill gold')}</footer>`
 drawFurniture();drawTray()
}
function drawFurniture(){
 const floor=$('roomArt')
 floor.querySelectorAll('.movable').forEach(e=>e.remove())
 if(room===1||room===2){
  const owner=room-1,source=owner===who?own():sister().house
  const v=source?.bed||{x:20,y:72,type:owner===0?5:4}
  if(owner===who)source.bed=v
  const b=document.createElement('button');b.className='movable starter';b.innerHTML=art(goods[v.type][4]);b.setAttribute('aria-label',kids[owner]+' · 床')
  b.style.cssText='width:25%;left:'+v.x+'%;top:'+v.y+'%;z-index:'+Math.round(v.y)
  floor.append(b);if(owner===who)dragPiece(b,v,-1);else b.disabled=true
 }
 for(const {v,i,id} of furnishings().filter(a=>a.v.room===room)){
  const g=goods[v.type];if(!g)continue
  const b=document.createElement('button')
  b.className='movable';b.innerHTML=art(g[4]);b.setAttribute('aria-label',kids[id]+' '+g[0]);b.dataset.owner=id;b.dataset.slot=i
  const w=g[3];b.style.cssText='width:'+w+'%;left:'+v.x+'%;top:'+v.y+'%;z-index:'+([7,11].includes(v.type)?2:Math.round(v.y))
  floor.append(b)
  if(id!==who||!canEdit()){b.disabled=true;continue}
  dragPiece(b,v,i)
 }
}
function dragPiece(b,v,i){
 let grip=null
 const apply=(e,done)=>{
  if(!grip||e.pointerId!==grip.id)return
  const r=$('roomArt').getBoundingClientRect(),dx=e.clientX-grip.x,dy=e.clientY-grip.y
  if(Math.hypot(dx,dy)>5||grip.moved){
   grip.moved=true
   const px=50*b.offsetWidth/r.width,py=100*b.offsetHeight/r.height
   v.x=clamp(grip.a+dx*100/r.width,px,100-px)
   v.y=clamp(grip.b+dy*100/r.height,Math.max(py,52),99)
   b.style.left=v.x+'%';b.style.top=v.y+'%'
  }
  if(done){
   if(!grip.moved&&i>=0){selected=i;tab='edit';drawTray()}
   b.classList.remove('inHand')
   if(![7,11].includes(v.type))b.style.zIndex=Math.round(v.y)
   const girl=modal.querySelector('.resident')
   if(girl&&grip.moved){if(Math.abs(v.x-51)<16)girl.style.left='62%';else if(Math.abs(v.x-70)<16)girl.style.left='43%'}
   save();grip=null
  }
 }
 b.onpointerdown=e=>{if(!e.isPrimary||!active())return;grip={x:e.clientX,y:e.clientY,a:v.x,b:v.y,id:e.pointerId};b.setPointerCapture(e.pointerId);b.classList.add('inHand')}
 b.onpointermove=e=>apply(e,false)
 b.onpointerup=e=>apply(e,true)
 b.onpointercancel=()=>{grip=null;b.classList.remove('inHand');save()}
 b.onclick=e=>{if(!e.detail&&i>=0){selected=i;tab='edit';drawTray()}}
}
function drawTray(){
 const t=$('housing'),p=own(),pieces=p.pieces
 const switching=modal.querySelector('.homeView header [data-act="switch"]')
 switching.hidden=tab==='buy'||tab==='check'
 const buttons=(a)=>a.map(([key,z,en])=>btn('fam-'+key,pair(z,en),'pill')).join('')
 const display=(type,label,act)=>{const [zh,en,price,,pic]=goods[type];return btn('fam-'+act,art(pic)+'<span>'+pair(zh,en)+'<b>'+label+'</b></span>','wares')}
 t.className=tab?'drawer':''
 if(!tab)t.innerHTML='<span>'+kids[who]+' · '+(canEdit()?pair('拖曳布置，點一下收納','Drag to move, tap to store'):pair('參觀房間','Visiting'))+'</span>'
 if(tab==='buy'){
  t.innerHTML=btn('fam-prev','‹','circle')+goods.slice(page*4,page*4+4).map((g,j)=>display(j+page*4,goodsArt(6)+g[2],'pick'+(j+page*4))).join('')+btn('fam-next','›','circle')
 }else if(tab==='check'){
  const g=goods[selected],ok=pack().gold>=g[2]
  t.innerHTML=art(g[4])+pair(g[0]+' · '+g[2]+' 金幣',g[1]+' · '+g[2]+' coins')+(ok?btn('fam-pay',pair('買下來','Buy'),'pill green'):pair('再闖幾關賺金幣','Play to earn more'))+buttons([['buy','返回','Back']])
 }else if(tab==='box'){
  const packed=pieces.map((v,i)=>v.room===-1?display(v.type,'＋ 放置','put'+i):'').join('')
  const here=pieces.map((v,i)=>v.room===room?display(v.type,'收起','store'+i):'').join('')
  t.innerHTML='<div class="stored">'+((packed+here)||pair('收納箱是空的','Nothing stored yet'))+'</div>'
 }else if(tab==='edit'){
  t.innerHTML=art(goods[pieces[selected].type][4])+buttons([['away','放進收納箱','Store'],['hide','留在這裡','Keep']])
 }else if(tab==='album'){
  t.innerHTML=pair('完成每站五題，收集故事','Finish a stop to collect its story')+'<div class="stored">'+(p.stories||[]).map(id=>'<span>'+icon('star')+sites[Math.floor(id/6)][id%6]+'</span>').join('')+'</div>'
 }else if(tab==='mail'){
  const cards=sister().house?.cards||[]
  t.innerHTML=(cards.length?'<div class="stored">'+cards.slice().reverse().map(m=>'<span>'+art(goods[m.type][4])+other()+'</span>').join('')+'</div>':pair('還沒收到信','No mail yet'))+btn('fam-send',pair('寄明信片','Send a card'),'pill green')
  p.read=cards.map(c=>c.id);save();refreshHud()
 }else if(tab==='send')t.innerHTML=pair('送給 '+other(),'Choose a card')+[11,10,0].map(v=>display(v,'','card'+v)).join('')
 if(tab&&tab!=='edit')t.insertAdjacentHTML('beforeend',btn('fam-hide','×','circle'))
}
function placePiece(v){
 const existing=furnishings().map(it=>it.v).filter(it=>it.room===room)
 const flat=t=>t===7||t===11
 const spots=flat(v.type)?[[68,93],[26,93],[46,97],[84,80],[14,75]]:[[67,81],[33,94],[84,95],[12,92],[52,97],[83,68],[37,68],[17,71]]
 const slot=spots.find(([x,y])=>existing.every(it=>flat(v.type)!==flat(it.type)||Math.abs(x-it.x)>(goods[v.type][3]+goods[it.type][3])*.39||Math.abs(y-it.y)>26))
 if(slot)Object.assign(v,{room,x:slot[0],y:slot[1]})
 else{v.room=-1;toast(pair('房間滿了，先放進收納箱。','Room full. Saved in storage.'))}
}
function postcard(type){
 const p=own();p.cards.push({type,id:Date.now()+'-'+p.cards.length});p.cards=p.cards.slice(-24)
 save();ping(true);toast(pair('已寄給 '+other(),'Card sent!'))
}
function hello(){
 const parent=modal.firstChild
 const content=`<div class="pairFriends">${expressionPic(2)}<span class="face kid${1-who}" data-mood="2"></span></div><h2>${other()}</h2><p id="hiText">${pair(nick()+'，一起玩嗎？',englishName()+', shall we play?')}</p>
 <div class="miniNav">${btn('fam-wave',pair('揮揮手','Wave'),'pill green')}${btn('fam-sendHi',pair('送花朵卡','Send a card'),'pill')}${btn('fam-picnic',pair('分點心','Share'),'pill gold')}${btn('fam-finish',pair('再見','Bye'),'pill')}</div>`
 if(parent){parent.insertAdjacentHTML('beforeend','<div class="talking">'+content+'</div>')}
 else{panel(content);modal.firstChild.classList.add('talking')}
 speak(nick()+'，一起玩嗎？',englishName()+', shall we play?')
}
function bye(){const talk=modal.querySelector('.talking');if(talk===modal.firstChild)close();else talk?.remove()}
function action(a){
 if(a==='home'){tab='';page=0;home(0);return}
 if(a==='count'&&testMode){player.round.used=limit()-300000;player.round.started=true;refreshClock();return}
 if(a==='hello'){hello();return}
 if(a==='sendHi'||a==='wave'){
  if(a==='sendHi')postcard(11)
  const line=a==='wave'?['嗨！見到你真開心。','Hi! Good to see you.']:['謝謝你的花！','Thank you for the flower!']
  $('hiText').innerHTML=pair(...line);speak(...line);modal.querySelector('.pairFriends').classList.add('helloWave');return
 }
 if(a==='finish'){bye();return}
 if(a==='picnic'){Quests.picnic();return}
 if(a==='numbers'){board.classList.toggle('allPins');ui.querySelector('[data-act="fam-numbers"]').classList.toggle('green');return}
 if(a==='tools'){$('fieldDock').classList.toggle('opened');return}
 if(a==='care'){Quests.rescue();return}
 if(a==='stories'){Quests.missionList();return}
 if(!modal.querySelector('.homeView'))return
 if(a==='done'){close();if(screen==='land')resetView();return}
 if(a.startsWith('room')){tab='';home(+a.slice(-1));return}
 const p=own()
 if(a==='grow'){
  if((p.garden||0)<3){p.garden=(p.garden||0)+1;save();ping(true);home()}
  else toast(pair('花朵都盛開了！','All in bloom!'))
  return
 }
 if(a==='pet'){if(!petSet()){toast(pair('到萌芽小島領寵物','Visit the Pet Cottage'));return}
  if(!shortMotion)modal.querySelector('.myPet')?.animate([{translate:'0 0'},{translate:'0 -24px'},{translate:'0 0'}],{duration:420});ping(true);return}
 if(['mail','send','album','hide'].includes(a))tab=a==='hide'?'':a
 else if(a.startsWith('card')){postcard(+a.slice(4));tab=''}
 else if(canEdit()){
  if(a==='buy'||a==='box')tab=tab===a?'':a
  if(a==='prev'||a==='next'){page=(page+(a==='next'?1:2))%3;tab='buy'}
  if(a.startsWith('pick')){selected=+a.slice(4);tab='check'}
  if(a==='pay'&&tab==='check'&&goods[selected]&&pack().gold>=goods[selected][2]){
   const v={type:selected};pack().gold-=goods[selected][2];placePiece(v);p.pieces.push(v)
   save();ping(true);updateWallet();drawFurniture();tab='';selected=null
  }
  if(a==='away'&&tab==='edit'){p.pieces[selected].room=-1;save();tab='';drawFurniture()}
  if(a.startsWith('store')&&tab==='box'){const v=p.pieces[+a.slice(5)];if(v?.room===room){v.room=-1;save();drawFurniture()}}
  if(a.startsWith('put')&&tab==='box'){const v=p.pieces[+a.slice(3)];if(v?.room===-1){placePiece(v);save();drawFurniture();tab=''}}
 }
 drawTray()
}
return {shop,map,entry,leave,stash,arrive,clock,guide,sign,record,action,own,sister,home,bye,visitor}
})()


'use strict'
// The same six journal sections can now be played at the objects on the island.
const nick=()=>['曦曦','恩恩'][who]
const englishName=()=>['Kathy','Karen'][who]
const goodsArt=i=>`<span class="provision item${i}" style="--col:${i%4*100/3}%;--row:${Math.floor(i/4)*50}%" aria-hidden="true"></span>`
const expressionPic=(m=0)=>`<span class="face kid${who}" data-mood="${m}" role="img" aria-label="${kids[who]}"></span>`
function expression(m){modal.querySelectorAll('.face').forEach(f=>f.dataset.mood=m)}
const badge=(m=0)=>`<div class="kidBadge">${expressionPic(m)}<b>${nick()} · ${englishName()}</b></div>`
const isCabin=i=>i===1||i===3
const shops=[['青草野餐舖','Meadow Picnic'],['松果小舖','Pinecone Pantry'],['海風小舖','Seaside Café'],['雲朵甜品屋','Cloud Café'],['皇家點心坊','Castle Kitchen'],['田園小舖','Farm Shop']]
const storeMark=()=>`<b class="coins">${goodsArt(6)}<span class="wallet">${pack().gold}</span></b>`
function pack(){
 const p=player.expedition??={gold:5,bag:[0,0,0,0,0,0],opened:[],pages:[],care:{},day:0,animals:{}}
 p.animals??={}
 p.care??={}
 return p
}
function earn(n){pack().gold+=n;updateWallet()}
function updateWallet(){
 document.querySelectorAll('.wallet').forEach(e=>e.textContent=pack().gold)
}
function resetNeeds(){const p=pack();p.day=0;p.care={};p.animals={};p.remind=0;p.treats={}}
const livePet=()=>petSet()?('pet'+player.pet):null
function needs(id){
 const p=pack(),now=p.day
 return p.care[id]??={meal:now+(id==='me'?12:10)*60000,water:now+(id==='me'?7:8)*60000}
}
function wanting(id){return ['water','meal'].filter(k=>needs(id)[k]<=pack().day)}
let careLock=0,restFinger=0
const touching=new Set()
window.addEventListener('pointerdown',e=>touching.add(e.pointerId),true)
for(const t of ['pointerup','pointercancel'])window.addEventListener(t,e=>{touching.delete(e.pointerId);restFinger=performance.now()+550},true)
window.addEventListener('blur',()=>touching.clear())
const handsBusy=()=>touching.size||performance.now()<restFinger
// Mobile browsers can suppress the first click after a drag. Accept a short,
// stationary tap once, only while the same action is still visible.
let pendingTap
document.addEventListener('pointerdown',e=>{
 pendingTap=null
 if(e.pointerType!=='touch'||!e.isPrimary)return
 const b=e.target.closest('button[data-act],button[data-glyph],#wipe,#copyDemo,#nextGlyph,#laterGlyph,#cardDone,.helm3 button,.bay3 button,#stamps3 button,#farmTools button,.meadow34 button')
 if(!b||b.disabled||b.closest('[inert]'))return
 pendingTap={b,x:e.clientX,y:e.clientY,id:e.pointerId,when:performance.now()}
},true)
document.addEventListener('click',e=>{
 if(pendingTap?.b.contains(e.target))pendingTap=null
},true)
document.addEventListener('pointercancel',()=>pendingTap=null,true)
document.addEventListener('pointerup',e=>{
 const tap=pendingTap
 if(!tap||tap.id!==e.pointerId||performance.now()-tap.when>600||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)return
 setTimeout(()=>{
  if(tap===pendingTap&&tap.b.isConnected&&!tap.b.disabled&&tap.b.contains(document.elementFromPoint(e.clientX,e.clientY))){
   pendingTap=null;tap.b.click()
  }
 },165)
},true)
function lifeTick(r,delta){
 if(!['trip','land','farm3'].includes(screen)||!remaining())return
 const p=pack(),pet=livePet()
 needs('me');if(pet)needs(pet)
 p.day+=delta
 if(screen==='farm3'){farmView?.tick?.(delta);return}
 if(screen==='trip'){tickPassage(delta);return}
 if(moving||modal.firstChild||speakingNow||handsBusy()||$('nudge')||$('careNote'))return
 const now=p.day
 if(now<careLock)return
 careLock=now+800
 const todo=updateNeeds()
 if(!todo.length||now<(p.remind||0))return
 showNeed(todo,false)
}
function updateNeeds(){return Market.needsNow()}
function showNeed(todo,preview){Market.remind(todo,preview)}
function lifeTests(){
 return testMode?`<div class="lifeTests">${btn('life-needs',pair('飢渴測試','Hunger & thirst'),'pill') }${btn('life-stroll',pair('試走','Walk'),'pill')}</div>`:''
}
function previewLife(mode){
 if(!testMode||!start())return
 if(screen!=='land')enterLand(0)
 else {close();resetView()}
 stopVoice()
 $('petGuide')?.remove()
 resetReminder()
 if(mode==='stroll'){
  walkTo([feet[0]<=50?76:24,50],null,true)
  return
 }
 const p=pack()
 for(const id of ['me',livePet()].filter(Boolean))Object.assign(needs(id),{meal:p.day,water:p.day})
 p.turn=0;careLock=0
 showNeed(updateNeeds(),true)
}
// The upper sprite supplies the child's face, shirt, arms and backpack.
// Draw two jointed legs underneath it, in units of 1/100 of the figure.
const hems=[
 '100% 61%,68% 61%,44% 59%,39% 63%,0 63%',
 '100% 63%,58% 62%,54% 62%,54% 65%,50% 68%,44% 67%,43% 64%,0 64%',
 '100% 61%,58% 61%,57% 65%,53% 68%,47% 67%,46% 64%,0 64%',
 '100% 63%,58% 62%,43% 61%,0 64%',
 '100% 63%,63% 62%,59% 65%,35% 64%,32% 62%,26% 67%,0 67%'
]
function stepArt(el,s,i,t,u,finished){
 const side=s.angle==='side'||s.angle==='away',back=s.angle==='back',sign=side&&s.dx<0?-1:1
 const swing=i%2,arc=Math.sin(t*Math.PI),rise=arc*arc
 const load=finished?0:(swing?1:-1)*arc
 const stride=t*t*(3-2*t)
 const start=Math.max(0,i-1),end=Math.min(s.count,i+1)
 // The support shoe stays at one island coordinate until the other lands.
 const feetAt=[0,1].map(j=>{
  const air=j===swing,at=air?start+(end-start)*stride:i
  const lane=j?1:-1,lift=air?arc*(side?6.4:5.5):0
  const x=50+lane*(side?1.4:6.8)+(at-u)*s.dx*sign
  const floor=94+(side?lane*1.15:0)+(at-u)*s.dy
  return {x,floor,lift,y:floor-lift-9,tilt:air?arc*(side?28-44*t:lane*5):0,lane,air}
 })
 const reach=feetAt[1].x-50
 const pose=side?(reach>7?1:reach< -5?3:2):back?4:0
 const key='walk'+pose+'/'+sign
 if(el.dataset.pose!==key){
  el.dataset.pose=key
  el.style.setProperty('--frame',pose*25+'%')
  el.style.setProperty('--facing',sign)
  el.style.setProperty('--offset',[-8.6,-11,-4.6,-2.2,4.2][pose]+'%')
  el.style.setProperty('--hem','polygon(0 0,100% 0,'+hems[pose]+')')
 }
 let canvas=el.querySelector('.legs')
 if(!canvas){
  canvas=document.createElement('canvas')
  canvas.width=400;canvas.height=448;canvas.className='legs';canvas.setAttribute('aria-hidden','true')
  el.prepend(canvas)
 }
 el.classList.add('onFoot')
 const bounce=finished?0:.5-1.6*rise,shift=side?0:-.9*load
 el.style.setProperty('--lift',bounce+'%');el.style.setProperty('--lean',shift+'%')
 const c=canvas.getContext('2d')
 c.setTransform(4*sign,0,0,4,sign===1?0:400,0);c.clearRect(0,0,100,112)
 const cloth=who?['#824d7c','#b174a7','#e9b7df','#ca8fc7','#9e6196']:['#213268','#354987','#6f88c8','#4d68ae','#314681']
 const shoe=who?['#a76557','#ec9f97','#ffdbd0','#ffeae2']:['#936a51','#d9ad89','#ffe1c3','#fff3dd']
 const shade=(x,y,X,Y,colors)=>{
  const grad=c.createLinearGradient(x,y,X,Y)
  colors.forEach((v,n)=>grad.addColorStop(n/(colors.length-1),v))
  return grad
 }
 const oval=(x,y,w,h,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 function paint(d,fill,edge,width=.45){
  const path=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(path)}
 }
 // The far leg is partially in shade. The rounded taper and cuff turn
 // with each joint rather than stretching a single image of a straight leg.
 function segment(x,y,X,Y,a,b,shin){
  const l=Math.hypot(X-x,Y-y)
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-Y,x-X)+Math.PI/2)
  const material=shade(-a,0,a,0,cloth)
  c.beginPath();c.moveTo(-a,0)
  c.quadraticCurveTo(-a-1,l*.48,-b,l)
  c.bezierCurveTo(-b,l+b*.97,b,l+b*.97,b,l)
  c.quadraticCurveTo(a+1,l*.56,a,0)
  c.bezierCurveTo(a,-a, -a,-a,-a,0)
  c.fillStyle=material;c.fill()
  if(shin){
   c.translate(0,l)
   paint('M-6 -6 Q-3 -4 2 -6 M-4 -9 Q0 -10 5 -8',null,'#ffffff38',.75)
   paint('M-4 -4 Q0 -6 6 -4 M-6 -2 L-3 -3',null,'#2b113338',.7)
   paint('M-6 -2 Q0 -3 6 -2 L5 1 Q0 2 -5 1 Z',material,cloth[0],.42)
   paint('M-4 -1.8 l.3 3 M-2 -2 l.2 3 M0 -2 v3 M2 -2 v3 M4 -2 l-.3 3',null,'#2117384a',.55)
  }
  c.restore()
 }
 function sneaker(f){
  c.save();c.translate(f.x,f.y);c.rotate(f.tilt*Math.PI/180)
  const leather=shade(0,-2,0,8,[shoe[0],shoe[3],shoe[2],shoe[1]])
  if(side){
   paint('M-6 6 Q-6 -1 -4 -1 L4 -1 Q6 2 10 2 Q14 2 14 6 L13 8 Q10 9 -5 8 Z',leather,shoe[0])
   paint('M-6 5 Q7 7 14 5 L14 7 Q13 9 7 9 L-5 9 Q-7 8 -6 5Z',shoe[3],shoe[0],.62)
   paint('M-4 0 L-3 4 L1 5 M3 0 L2 3 M6 1 L5 4',null,shoe[1],1.6)
   paint('M3 0 L2 3 M6 1 L5 4 M9 3 h2',null,'#fffcf1',.92)
  }else{
   paint('M-6 6 L-5 0 Q-1 -3 5 0 L6 6 Q6 9 0 9 Q-6 9 -6 6Z',leather,shoe[0])
   paint('M-6 5 Q0 7 6 5 L6 7 Q0 11 -6 7Z',shoe[3],shoe[0])
   if(back&&f.lift>1){
    c.save();c.translate(0,6);c.scale(1,f.lift/9)
    oval(0,0,5.4,6,shoe[0]);oval(0,0,4.7,5.4,'#c69978')
    paint('M-3 -2 l3 -1 3 1 M-4 1 l4 -1 4 1 M-3 3 h6',null,'#86593e',.75)
    c.restore()
   }else paint(back?'M0 0 v5':'M-4 1 H4 M-4 3 H4',null,'#fff9ee',1.35)
  }
  c.restore()
 }
 for(const f of feetAt)oval(f.x+(side?3:0),f.floor,side?10:7,1.55,'rgba(64,40,14,'+(.48-f.lift*.035)+')')
 oval(50+shift,62.8+bounce,side?10.8:12,6.8,shade(38,0,62,0,cloth))
 const order=side?feetAt:[...feetAt].sort((a,b)=>a.floor-b.floor)
 for(const f of order){
  const hx=50+shift+f.lane*(side?2:5.5),hy=62.2+bounce
  const kx=(hx+f.x)/2+(side?2.8+f.lift*.73:f.lane*(1.3+f.lift*.14))
  const ky=(hy+f.y)/2-(side?f.lift*.24:0)
  sneaker(f)
  segment(hx,hy,kx,ky,7.35,7.45,false)
  segment(kx,ky,f.x,f.y,7.5,5.55,true)
  if(side&&f.lane<0){
   c.save();c.globalCompositeOperation='source-atop';c.strokeStyle='#2c143739';c.lineCap='round';c.lineWidth=13
   c.beginPath();c.moveTo(hx,hy+1);c.lineTo(kx,ky);c.lineTo(f.x,f.y);c.stroke();c.restore()
  }
 }
}
function mountIsland(){
 careLock=0
 const tray=document.createElement('div');tray.id='outfit'
 tray.innerHTML=`<button id="marketBtn" class="pill" data-act="life-store">${goodsArt(7)}${pair('補給商店','Shop')}${storeMark()}<span class="needFlag"></span></button>`
 ui.append(tray)
 updateNeeds()
 const stall=document.createElement('button')
 stall.className='islandShop'
 stall.style.cssText=pos(...[[35,72],[65,73],[35,73],[35,73],[65,73],[35,72]][island])
 stall.dataset.act='life-counter'
 stall.setAttribute('aria-label',shops[island].join(' / '))
 stall.innerHTML=goodsArt(7)+'<b>'+pair('補給商店','Shop')+'</b>'
 board.append(stall)
 const focusIcons=[['apple','book','duck','block','rabbit','puppy'],['squirrel','owl','butterfly','fox','rabbit','apple'],['turtle','shell','gull','fish','duck','dolphin'],['balloon','owl','ship','butterfly','goose','block'],['car','book','plane','block','puppy','balloon'],['chick','cow','sheep','plant','egg','duck']]
 board.querySelectorAll('.landmark').forEach(b=>{
  const i=+b.dataset.act.slice(-1)
  if(isCabin(i)){b.classList.add('indoor');b.style.top=(i===1?30:81)+'%';b.style.width='130px';b.style.height='auto';return}
  const [x,y]=tracks[island][i]
  b.classList.add('openStop')
  b.style.top=(y<40?34:67)+'%'
  b.style.left=(x<30?23:x>70?78:x)+'%'
  b.style.width='auto';b.style.height='auto'
  b.insertAdjacentHTML('afterbegin',`<span class="stopArt">${iconArt(focusIcons[island][i])}</span>`)
 })
 const b=document.createElement('button')
 b.dataset.act='life-rock';b.className='pebble';b.style.cssText=pos(...[[57,56],[42,48],[48,58],[43,44],[57,57],[59,57]][island])
 b.setAttribute('aria-label','移開石頭尋寶 / Look under the stone')
 b.innerHTML=goodsArt(8)+'<i>✦</i>';board.append(b)
 if(pack().opened.includes(island))b.remove()
}


const products=[['白飯','Rice',2,'meal',15],['湯麵','Noodles',3,'meal',15],['清水','Water',0,'water',12],['餅乾','Cookies',1,'meal',10],['果汁','Juice',2,'water',12],['寵物餐','Pet food',1,'meal',13]]
const touchDeliver=(source,targets,deliver,tap)=>{
 let drag
 source.onpointerdown=e=>{
  if(drag||source.disabled)return
  source.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  source.classList.add('carried')
 }
 source.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  source.style.translate=(e.clientX-drag.x)+'px '+(e.clientY-drag.y)+'px'
 }
 const end=()=>{source.classList.remove('carried');source.style.translate='';drag=null}
 source.onpointercancel=end
 source.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const d=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
  const target=targets.find(el=>{const r=el.getBoundingClientRect();return e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10})
  end()
  if(d<10)tap();else if(target)deliver(target)
 }
 source.onclick=e=>{if(!e.detail)tap()}
}
function shop(){Market.open()}
function carePrize(k){
 const p=pack()
 if((p.treats??={})[k]>p.day)return
 p.treats[k]=p.day+180000;earn(1);save()
 toast(pair('照顧動物 ＋1 金幣','Animal care · +1 coin'))
}


let pearlSource=null,playTicket=0,traceRun=0
function stopPearl(){
 playTicket++
 if(pearlSource){const src=pearlSource;pearlSource=null;src.onended=null;try{src.stop()}catch{}}
 syncBeds()
}
async function playPearl(){
 if(pearlSource){stopPearl();setSongButton(false);return}
 if(!volumeOf('music')||!enableAudio()){toast(pair('請開啟音樂音量','Turn on music first'));return}
 stopVoice()
 const ticket=++playTicket,buf=await clip('pearl')
 if(!buf||ticket!==playTicket||!visible)return
 const src=audio.createBufferSource(),gain=audio.createGain()
 pearlSource=src;src.buffer=buf;gain.gain.value=volumeOf('music')*1.6
 src.connect(gain);gain.connect(audio.destination);syncBeds()
 src.onended=()=>{if(src===pearlSource){pearlSource=null;setSongButton(false);syncBeds()}}
 src.start();setSongButton(true)
}
function setSongButton(playing){
 modal.querySelectorAll('[data-act="life-song"]').forEach(b=>b.innerHTML=playing?pair('暫停播放','Stop music'):pair('珍珠音樂盒','Pearl music box'))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPearl();setSongButton(false)}})
const songButton=()=>btn('life-song',pair('珍珠音樂盒','Pearl music box'),'pill gold')
function collectionShelf(){
 const p=pack()
 return `<div class="collection">${storeMark()}${p.opened.length?songButton():goodsArt(9)+pair('尋找音樂寶箱','Find a music chest')}<span>${goodsArt(10)}${p.pages.join(' · ')||'—'}</span></div>`
}
function leaveOverlay(){
 if(modal.querySelector('.discovery'))Discovery.stop()
 Family.leave()
 if(pearlSource||playTicket)stopPearl()
 traceRun++
 modal.classList.remove('onIsland','inField','petTalk','passView')
 document.body.classList.remove('exploringClose')
 $('nudge')?.remove();$('careNote')?.remove()
}
function outdoorQuiz(q){
 const field=!isCabin(q.i)
 if(field){
  modal.classList.add('inField')
  document.body.classList.add('exploringClose')
  if(!shortMotion)board.style.transition='transform .45s ease-out'
  const [x,y]=tracks[island][q.i].slice(2)
  zoom=Math.max(1.45,zoom);px=(50-x)*board.clientWidth*.01*zoom;py=(50-y)*board.clientHeight*.01*zoom;camera()
 }
 const zone=modal.firstChild
 zone.insertAdjacentHTML('beforeend',`<div class="myTurn">${badge()}</div>`)
 const hint=zone.querySelector('#hint,#lifeHint')
 if(hint)zone.lastElementChild.append(hint)
}
function openCabin(i){
 Family.record('isle',{island,x:tracks[island][i][2],y:tracks[island][i][3],station:i})
 const p=pack(),id=6+island
 naturePanel(pair(siteName(i),english[siteName(i)]),`<div class="cabin scene${island}">${sprite(who)}${p.opened.includes(id)?'':btn('life-chest',goodsArt(9),'inCabin','打開寶箱 / Chest')}</div>
 <div class="miniNav">${btn('life-go'+i,pair('小屋闖關','Challenge'))}${btn('life-letter',goodsArt(10)+pair('翻開書','Trace b'),'pill')}${p.opened.includes(id)?songButton():''}</div>`,'houseVisit')
 modal.classList.add('onIsland')
}
function findRock(){
 naturePanel(pair('花朵下面有什麼？','What is under the flowers?'),`<div class="stoneArea">${btn('life-find',goodsArt(9),'hiddenBox','寶箱 / Treasure')}<button id="liftRock" aria-label="移開石頭 / Move the stone">${goodsArt(8)}</button></div><div class="stoneHint">${badge(3)}${pair('拖開石頭，找找看。','Slide the stone aside.')}</div>`,'rockVisit')
 modal.classList.add('onIsland','inField');document.body.classList.add('exploringClose')
 const stone=$('liftRock'),box=modal.querySelector('.hiddenBox')
 box.disabled=true
 let start
 function reveal(){
  stone.style.translate='-110% 3%';stone.disabled=true
  setTimeout(()=>{if(box.isConnected)box.disabled=false},155)
  expression(2);modal.querySelector('.stoneHint>.pair').outerHTML=pair('打開寶箱！','Open the chest!')
  playClip('tap')
 }
 stone.onpointerdown=e=>{start=[e.clientX,e.clientY];stone.setPointerCapture(e.pointerId)}
 stone.onpointermove=e=>{if(start)stone.style.translate=clamp(e.clientX-start[0],-260,260)+'px '+clamp(e.clientY-start[1],-80,80)+'px'}
 stone.onpointerup=e=>{if(!start)return;const drag=Math.hypot(e.clientX-start[0],e.clientY-start[1])>8;start=null;if(drag)reveal()}
 stone.onpointercancel=()=>{stone.style.translate='';start=null}
 stone.onclick=()=>{if(!stone.disabled)reveal()}
 greet('移開石頭看看。','Move the stone.')
}
function treasure(cabin){
 const p=pack(),id=island+(cabin?6:0)
 if(p.opened.includes(id))return
 p.opened.push(id)
 if(!cabin)board.querySelector('.pebble')?.remove()
 player.round.finds++;player.trips++
 const added=award();save();refreshHud();stopVoice()
 naturePanel(pair('找到音樂寶箱了！','A musical treasure!'),`<div class="chestShow">${expressionPic(2)}${goodsArt(9)}</div>${bonusBadge(added)}
 <p>${pair('已收藏到冒險手記。','Saved in your journal.')}</p><div class="miniNav">${songButton()}${btn('back','繼續探索')}</div>`,'treasureView')
 modal.classList.add('onIsland');playPearl()
}
function meet(k,button){
 const rect=board.getBoundingClientRect(),spot=button.getBoundingClientRect()
 const x=(spot.left+spot.width*.5-rect.left)*100/rect.width
 const y=(spot.top+spot.height*.5-rect.top)*100/rect.height
 walkTo([clamp(x+(x>50?-6:6),18,82),clamp(y+4,44,65)],()=>animalEncounter(k))
}
const taskForAnimal={chick:[0,1],hen:[0,2],sheep:[2,1],cow:[1,2],puppy:[0,0],rabbit:[4,1],duck:[5,3]}
function animalEncounter(k){
 discover(k);stopVoice()
 const food=diet[k]==='waterDish'?'bucket':diet[k],call=({hen:'chick',rabbit:'tap'})[k]||k
 const slot=taskForAnimal[k]||[0,0]
 const spot=island===5&&k==='duck'?[0,0]:island===0||island===5?slot:[0,2]
 naturePanel(namePair(k),`<div class="helloScene"><button id="animalMain" aria-label="${fieldGuide[k][0]}">${iconArt(k)}</button><div id="helloResult">${pair('牠在看你呢！','Say hello!')}</div></div>
 <div class="answerBar"><button id="stroke" class="pill">${handDrawing()}${pair('摸摸','Pet')}</button><button id="offer" class="pill">${itemArt(food)}${food==='bucket'?pair('喝水','Water'):pair('餵食','Feed')}</button>
 ${btn('life-see'+k,gearArt(12)+pair('觀察','Look'),'pill')}${btn('life-task'+spot.join(''),pair('一起玩','Play'),'pill green')}</div>`,'meetPanel')
 modal.classList.add('petTalk','onIsland');document.body.classList.add('exploringClose')
 const main=$('animalMain')
 dialogue($('helloResult'),['你好！','Hello!'],who,2)
 function react(fed){
  const say=fed?(food==='bucket'?['咕嚕，喝好水了！','A lovely drink!']:['嚼嚼，好好吃！','Munch, munch!']):['牠靠近你了！','A little closer!']
  dialogue($('helloResult'),say,who,2)
  if(!shortMotion)main.animate([{translate:'0 0'},{translate:fed?'0 10px':'0 -15px',rotate:'-6deg'},{translate:'0 0'}],{duration:620})
  if(fed){natureBook().fed=(natureBook().fed||0)+1;carePrize(k);save()}
 }
 $('stroke').onclick=main.onclick=()=>react(false)
 main.onpointerdown=e=>{main.setPointerCapture(e.pointerId)}
 main.onpointermove=e=>{if(main.hasPointerCapture(e.pointerId)&&Math.abs(e.movementX)+Math.abs(e.movementY)>2){main.releasePointerCapture(e.pointerId);react(false)}}
 touchDeliver($('offer'),[main],()=>react(true),()=>react(true))
}
function handDrawing(){return '<svg viewBox="0 0 44 44" width="34" height="34"><path d="M11 33 3 22q-2-7 4-5l6 6-3-16q2-6 5-1l4 13V4q3-6 6 0l-1 15 5-13q5-3 5 2l-5 13 6-7q6-2 5 3l-9 19q-9 10-20-3Z" fill="#ffcf91" stroke="#a8562a" stroke-width="2"/></svg>'}


const tracings=[
 ['1','一','one',['M104 32 L104 173']],
 ['2','二','two',['M55 70 C57 9 161 16 145 76 Q141 101 53 169 L152 169']],
 ['3','三','three',['M58 48 C104 5 199 78 93 96 C196 95 129 213 52 155']],
 ['4','四','four',['M106 32 L47 124 H160','M128 38 V175']],
 ['5','五','five',['M146 34 H66 L58 96 C166 39 183 199 60 166']],
 ['b','書','book',['M65 26 V169','M65 122 C69 61 151 61 151 124 C151 185 69 186 65 128']],
 ['o','書','book',['M134 91 C104 58 52 87 58 133 C66 199 165 169 141 106 Q139 97 134 91']],
 ['k','書','book',['M62 25 V170','M145 79 L63 128','M94 110 L148 171']],
 ['a','蘋果','apple',['M142 95 C105 56 54 86 60 134 C66 186 144 176 142 117 L142 82','M142 82 V170']]
]
function trace(i,story=false){
 const [glyph,word,en,paths]=tracings[i],num=i<5
 const title=story?pair('野餐小卡','Picnic card'):num?pair('沙灘寫數字','Sand writing'):pair('我的圖畫書','My picture book')
 const caption=story||i===8?Orchard.caption(i):num?`<div class="countShells">${Array(i+1).fill(iconArt('shell')).join('')}</div>`:`<div class="bookWord">${goodsArt(10)}<b>${[...'book'].map(c=>c===glyph?'<em>'+c+'</em>':c).join('')}</b></div>`
 naturePanel(title,`<div class="glyphSet" ${story?'hidden':''}>${tracings.map(([l],j)=>`<button data-glyph="${j}" class="${j===i?'now':''} ${pack().pages.includes(l)?'traced':''}">${l}</button>`).join('')}</div>
 <div class="desk ${story?'orchard':num?'sand':'paper'}"><aside>${caption}${story||i===8?'':pair(word,en)}<button class="circle" id="readGlyph" aria-label="再聽一次 / Listen">${icon('sound')}</button></aside>
 <svg id="copybook" viewBox="0 0 205 205" aria-label="描寫 ${glyph} / Trace ${glyph}">${paths.map(d=>`<path class="stencil" d="${d}"/><path class="dashes" d="${d}"/>`).join('')}<g id="ink"></g><path id="showLine"/><circle id="lead" r="9"/><circle id="pencil" r="8"/></svg>
 <aside>${badge()}<div id="writeHint">${pair('從綠點出發','Start at green')}</div></aside></div>
 <div class="miniNav"><button class="pill" id="copyDemo">${pair('示範','Show me')}</button><button class="pill" id="wipe">${pair('擦掉','Erase')}</button><button id="nextGlyph" class="pill green">${pair('下一個','Next')}</button>${btn('back',pair('先跳過','Skip'),'pill')}</div>`,'traceView'+(story?' appleTrace':''))
 modal.classList.add('onIsland')
 const svg=$('copybook'),strokes=[...svg.querySelectorAll('.stencil')],dot=$('lead'),pencil=$('pencil'),reveal=$('showLine'),ink=$('ink')
 let current=0,progress=0,pointer=null,pen=null,prevPoint,complete=false
 const say=()=>story||i===8?Orchard.say(i):speak(num?'數字'+word+'。從綠點開始描。':'書，先看示範，從綠點開始。',num?'Trace '+en+'.':('Book. Trace the letter '+glyph+'.'))
 const at=(a,t)=>a.getPointAtLength(t*a.getTotalLength())
 function move(node,point){node.setAttribute('cx',point.x);node.setAttribute('cy',point.y)}
 function hint(z,e,m){$('writeHint').innerHTML=pair(z,e);expression(m)}
 function halt(){traceRun++;reveal.style.display=pencil.style.display='none'}
 function resetInk(){halt();pointer=null;current=progress=0;ink.replaceChildren();complete=false;move(dot,at(strokes[0],0));dot.style.display='';hint('從綠點開始','Start at green',0)}
 function demo(){
  halt();const run=traceRun;let step=0,then=performance.now()
  function drawLine(now){
   if(traceRun!==run||!svg.isConnected)return
   const path=strokes[step],len=path.getTotalLength(),frac=clamp((now-then)/(shortMotion?550:1400),0,1)
   reveal.style.display=pencil.style.display='';reveal.setAttribute('d',paths[step])
   reveal.style.strokeDasharray=len;reveal.style.strokeDashoffset=len*(1-frac);move(pencil,at(path,frac))
   if(frac===1){if(++step===paths.length){setTimeout(()=>{if(run===traceRun)halt()},360);return}then=now}
   requestAnimationFrame(drawLine)
  }
  requestAnimationFrame(drawLine)
 }
 const point=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 function tracePoint(p){
  const guide=strokes[current]
  if(!guide||pointer==null)return
  let best=progress,dist=Infinity
  for(let j=0;j<=24;j++){
   const t=Math.min(1,progress+j/120),g=at(guide,t),d=Math.hypot(g.x-p.x,g.y-p.y)
   if(d<dist){dist=d;best=t}
  }
  if(dist>21){hint('找綠點，接著描','Follow the green dot',1);return}
  pen.setAttribute('d',pen.getAttribute('d')+' L'+p.x+' '+p.y);progress=best;move(dot,at(guide,best))
  if(best>=.952){
   pointer=null;current++;progress=0
   if(current<paths.length){move(dot,at(strokes[current],0));hint('再描下一筆','Next stroke',0);return}
   complete=true;dot.style.display='none'
   const fresh=!pack().pages.includes(glyph)
   if(fresh){pack().pages.push(glyph);earn(1)}
   save();resetReminder();ping(true)
   hint(fresh?'描好了！＋1 金幣':'描好了！',fresh?'You did it! +1 coin':'You did it!',2)
   if(story)Orchard.traced(i)
   if(i===8)speak('描好了！蘋果。','You traced a in apple!')
   else speak('完成了！'+word+'。',num?'You traced '+en+'!':'You traced '+glyph+' in book!')
  }
 }
 svg.onpointerdown=e=>{
  if(pointer!==null||complete)return
  halt();const p=point(e),g=at(strokes[current],progress)
  if(Math.hypot(p.x-g.x,p.y-g.y)>27){hint('先找綠點','Find the green dot',1);return}
  pointer=e.pointerId;svg.setPointerCapture(pointer)
  pen=document.createElementNS(svg.namespaceURI,'path');pen.setAttribute('d','M'+p.x+' '+p.y);ink.append(pen)
  prevPoint=p;tracePoint(p);if(!complete)hint('慢慢描','Take your time',0)
 }
 function follow(e){
  if(e.pointerId!==pointer)return
  const p=point(e),a=prevPoint,n=Math.max(1,Math.ceil(Math.hypot(a.x-p.x,a.y-p.y)/5))
  for(let j=1;j<=n&&pointer!==null;j++)tracePoint({x:a.x+(p.x-a.x)*j/n,y:a.y+(p.y-a.y)*j/n})
  prevPoint=p
 }
 svg.onpointermove=follow;svg.onpointerup=e=>{if(e.pointerId===pointer){follow(e);pointer=null}}
 svg.onpointercancel=()=>pointer=null
 $('readGlyph').onclick=say;$('copyDemo').onclick=demo;$('wipe').onclick=resetInk
 if(story)Orchard.bind(i);else $('nextGlyph').onclick=()=>trace((i+1)%tracings.length)
 modal.querySelectorAll('[data-glyph]').forEach(b=>b.onclick=()=>trace(+b.dataset.glyph))
 resetInk();demo();say()
}
function lifeAction(act){
 if(act==='needs'||act==='stroll'){previewLife(act);return}
 if(act==='store')Market.visit()
 if(act==='counter')walkTo([parseFloat(board.querySelector('.islandShop').style.left),65],()=>{shop();modal.classList.add('onIsland')})
 if(act==='write')trace(Math.max(0,tracings.findIndex(([l])=>!pack().pages.includes(l))))
 if(act==='letter')trace(5)
 if(act==='rock')findRock()
 if(act==='find'||act==='chest')treasure(act==='chest')
 if(act==='song')playPearl()
 if(act.startsWith('go'))ask(+act.slice(-1))
 if(act.startsWith('task'))ask(+act[4],+act[5])
 if(act.startsWith('see')){look(act.slice(3));modal.classList.add('onIsland')}
 if(act==='view')changeView()
 if(act==='pause')pausePassage()
 if(act==='above')locateLand()
}


// Voyage time advances only while the unpaused view is visible.
let crossing=null
function stopPassage(){
 if(crossing)cancelAnimationFrame(crossing.frame)
 crossing?.dispose?.()
 crossing=null
}
function changeView(){crossing?.switchView?.()}
function pausePassage(){
 if(!crossing)return
 crossing.paused=!crossing.paused
 $('pauseWay').innerHTML=crossing.paused?pair('繼續','Resume'):pair('停一停','Pause')
 board.querySelector('.vista').classList.toggle('still',crossing.paused)
}
function locateLand(){
 const i=trip.i,subject=sites[i][0]
 naturePanel(pair('從上面找找看','Find it from above'),`<div class="overhead"><div id="birdView" class="scene${i}">${tracks[i].slice(0,6).map(([x,y],j)=>`<button style="${pos(x,y)}" data-point="${j}" aria-label="${sites[i][j]}">${j+1}</button>`).join('')}</div></div>
 <div class="miniNav">${expressionPic(0)}<div id="where">${pair('找找'+subject+'！','Find the '+english[subject]+'!')}</div>${fieldBtn('rotate',pair('轉一轉','Turn'))}<button id="showPin" class="pill gold">${pair('提示','Hint')}</button></div>`,'spotMap')
 const focus=modal.querySelector('[data-point="0"]')
 $('showPin').onclick=()=>focus.classList.add('pulsePin')
 modal.querySelectorAll('[data-point]').forEach(b=>b.onclick=()=>{
  const yes=b===focus
  const words=yes?['找到了！','You found it!']:['那是'+sites[i][+b.dataset.point]+'，再找找'+subject+'。','Look for the '+english[subject]+'.']
  $('where').innerHTML=pair(...words);speak(...words);expression(yes?2:1)
  if(yes){focus.classList.add('pulsePin');if(!trip.pinFound){earn(1);save();trip.pinFound=true;toast(pair('地標 ＋1 金幣','Landmark · +1 coin'))}}
 })
 greet('找找'+subject+'！','Find the '+english[subject]+'!')
}
function startPassage(){
 return Voyage.mount()
}
function nextLeg(){
 if(!trip||!crossing)return
 stopPassage();close();stopVoice()
 if(trip.bay||++trip.at>=trip.list.length)enterLand(trip.i)
 else stageSight()
}
function tickPassage(delta){
 if(!crossing||crossing.paused||modal.firstChild||handsBusy()||speakingNow||board.querySelector('.exam3'))return
 trip.pace+=delta
 if(trip.pace<60000)return
 trip.pace=0
 const b=$('autoPilot')||ui.querySelector('[data-act="x-next"]')
 b?.classList.add('beaconGo');setTimeout(()=>b?.classList.remove('beaconGo'),6400)
 greet('準備好了就一起往前吧！','Let’s go on when you are ready!')
}


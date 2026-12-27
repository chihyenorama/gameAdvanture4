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
 const b=e.target.closest('button[data-act],button[data-glyph],#wipe,#copyDemo,#nextGlyph')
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
 if(!['trip','land'].includes(screen)||!remaining())return
 const p=pack(),pet=livePet()
 needs('me');if(pet)needs(pet)
 p.day+=delta
 if(screen==='trip'){tickPassage(delta);return}
 if(moving||modal.firstChild||speakingNow||handsBusy()||$('nudge')||$('careNote'))return
 const now=p.day
 if(now<careLock)return
 careLock=now+800
 const todo=['me',pet].filter(Boolean).flatMap(id=>wanting(id).map(k=>[id,k]))
 const bell=$('marketBtn');if(bell)bell.classList.toggle('hungry',!!todo.length)
 if(!todo.length||now<(p.remind||0))return
 const [id,k]=todo[(p.turn||0)%todo.length],me=id==='me',water=k==='water'
 p.turn=(p.turn||0)+1;p.remind=now+105000
 const animal=companions[player.pet],zh=me?(water?'口渴了，喝點水吧！':'肚子餓了，去吃點東西吧！'):animal[0]+(water?'想喝水了！':'想吃飯了！')
 const en=me?(water?'Time for water!':'Time to eat!'):'Your '+animal[1].toLowerCase()+(water?' is thirsty!':' is hungry!')
 const el=document.createElement('button')
 el.id='careNote';el.className='pill';el.innerHTML=(me?expressionPic(3):friend('callPet'))+pair(nick()+'，'+zh,englishName()+', '+en)+goodsArt(water?2:me?0:5)
 el.onclick=()=>{el.remove();if(!modal.firstChild&&!moving&&screen==='land')shop()}
 ui.append(el);greet(zh,en);setTimeout(()=>el.remove(),7300)
}
function stepArt(el,angle,beat,left,finished){
 if(finished&&angle==='front'){el.classList.remove('onFoot');return}
 const side=angle==='side'||angle==='away'
 const phase=finished?1:beat
 el.classList.add('onFoot')
 el.style.setProperty('--frame',(side?[1,2,3,2][phase]:angle==='back'?4:0)*25+'%')
 el.style.setProperty('--facing',(side?left:!finished&&phase>=2)?-1:1)
 el.style.setProperty('--offset',(side?[-8,-4,-4,-2][phase]:angle==='back'?0:-7)+'%')
}
function mountIsland(){
 careLock=0
 const tray=document.createElement('div');tray.id='outfit'
 tray.innerHTML=`<button id="marketBtn" class="pill" data-act="life-store">${goodsArt(7)}${pair('商店','Shop')}${storeMark()}</button><button data-act="life-write" class="pill">${goodsArt(10)}${pair('描一描','Trace')}</button>`
 ui.append(tray)
 const stall=document.createElement('button')
 stall.className='islandShop'
 stall.style.cssText=pos(...[[50,78],[65,75],[50,78],[35,76],[65,75],[50,78]][island])
 stall.dataset.act='life-counter'
 stall.setAttribute('aria-label',shops[island].join(' / '))
 stall.innerHTML=([0,5].includes(island)?'':goodsArt(7))+storeMark()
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
 if(!pack().pages.length&&island===0)tray.classList.add('newWrite')
}


const products=[['白飯','Rice',2,'meal',15],['湯麵','Noodles',3,'meal',15],['清水','Water',0,'water',12],['餅乾','Cookies',1,'meal',10],['果汁','Juice',2,'water',12],['寵物餐','Pet food',1,'meal',13]]
let selectedGood=0,paid=0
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
function shop(startAt){
 $('careNote')?.remove();stopVoice()
 const p=pack()
 selectedGood=startAt??p.bag.findIndex(n=>n>0)
 if(selectedGood<0)selectedGood=wanting('me').includes('water')?2:0
 paid=0
 naturePanel(`<span class="storeTitle">${goodsArt(7)}${pair(...shops[island])}${storeMark()}</span>`,`<div class="shelf">${products.map(([zh,en,price],i)=>`<button class="product" data-good="${i}">${goodsArt(i)}${pair(zh,en)}<b>${price?goodsArt(6)+price:pair('免費','Free')}</b><i></i></button>`).join('')}</div>
 <div class="counter"></div><div id="dining"></div>
 <div id="shopTalk" role="status"></div>${testMode?'<button id="tryNeeds" class="pill">'+pair('試試飢渴提醒','Test needs')+'</button>':''}`,'storeFront biome'+island)
 modal.querySelectorAll('[data-good]').forEach(el=>{
  const pick=()=>{paid=0;selectedGood=+el.dataset.good;counter();speak(...products[selectedGood].slice(0,2))}
  el.onpointerup=e=>{if(e.isPrimary)pick()}
  el.onclick=e=>{if(!e.detail)pick()}
 })
 if($('tryNeeds'))$('tryNeeds').onclick=()=>{
  for(const id of ['me',livePet()].filter(Boolean))Object.assign(needs(id),{meal:p.day,water:p.day})
  p.remind=0;careLock=0;close();resetView()
 }
 counter()
}
function shopTalk(z,e,read=true){$('shopTalk').innerHTML=pair(z,e);if(read)speak(z,e)}
function counter(){
 const p=pack(),i=selectedGood,[z,e,price,kind,mins]=products[i],bag=p.bag
 updateWallet()
 modal.querySelectorAll('[data-good]').forEach((el,k)=>{
  el.classList.toggle('pickGood',i===k)
  el.querySelector('i').textContent=bag[k]?'×'+bag[k]:''
 })
 const coins=Array.from({length:price},(_,n)=>`<button class="spend ${n<paid?'paid':''}" aria-label="付一枚金幣 / Pay one coin" ${n<paid?'disabled':''}>${goodsArt(6)}</button>`).join('')
 const onHand=bag[i]>0
 modal.querySelector('.counter').innerHTML=`<div>${pair('付款','Pay')} ${price?coins:'<button id="freeWater" class="pill green">'+pair('取水','Get water')+'</button>'}</div><div class="supply">${pair('背包','Bag')}<button id="carry" aria-label="${z} / ${e}" ${onHand?'':'disabled'}>${goodsArt(i)}</button>× ${bag[i]}</div>`
 function purchase(){
  if(p.gold<price){shopTalk('金幣不夠，先拿免費的水，或去闖關！','Try free water or earn more coins.');return}
  if(price&&++paid<price){counter();shopTalk('再付 '+(price-paid)+' 枚。','Pay '+(price-paid)+' more.');return}
  p.gold-=price;paid=0;bag[i]++;save();counter();ping(true)
  shopTalk('拿到'+z+'了，還有 '+p.gold+' 枚金幣。',e+'! You have '+p.gold+' coins left.')
 }
 modal.querySelectorAll('.spend:not(:disabled),#freeWater').forEach(b=>b.onclick=purchase)
 const pet=livePet()
 $('dining').innerHTML=['me',pet].filter(Boolean).map(id=>{
  const me=id==='me',w=wanting(id)
  return `<button class="diner" data-eat="${id}">${me?expressionPic(w.length?3:0):friend('dinePet')}<span>${me?kids[who]:pair(...companions[player.pet])}<small>${w.length?w.map(v=>v==='meal'?'餓了 · Hungry':'口渴 · Thirsty').join(' / '):'吃飽喝足 · All set'}</small></span></button>`
 }).join('')
 function give(b){
  if(!bag[i]){shopTalk('先拿到'+z+'，再送給旅伴。','Get the item first.');return}
  const id=b.dataset.eat,me=id==='me'
  if(i===5&&me||!me&&i!==2&&i!==5){shopTalk('寵物喝清水，吃寵物餐。','Pets have water and pet food.');return}
  bag[i]--;needs(id)[kind]=p.day+mins*60000
  save();counter();expression(2);ping(true)
  const name=me?nick():companions[player.pet][0],whoEn=me?englishName():companions[player.pet][1]
  shopTalk(name+(kind==='water'?'喝好水囉！':'吃飽了！'),whoEn+(kind==='water'?' had a drink!':' is full!'))
  if(!wanting('me').length&&(!pet||!wanting(pet).length))$('marketBtn')?.classList.remove('hungry')
 }
 const diners=[...$('dining').querySelectorAll('.diner')]
 diners.forEach(b=>b.onclick=()=>give(b))
 touchDeliver($('carry'),diners,give,()=>shopTalk('點一下要分享給誰。','Tap a friend to share.'))
 shopTalk(...(onHand?['把背包裡的食物拖給主角或寵物。','Drag from the bag or tap a friend.']:price?['點金幣付款，還要 '+(price-paid)+' 枚。','Tap the coins to pay '+(price-paid)+'.']:['取水後，拖給自己或寵物。','Get water and share it.']),false)
}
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
 <div class="answerBar">${badge(3)}<button id="stroke" class="pill">${handDrawing()}${pair('摸摸','Pet')}</button><button id="offer" class="pill">${itemArt(food)}${food==='bucket'?pair('喝水','Water'):pair('餵食','Feed')}</button>
 ${btn('life-see'+k,gearArt(12)+pair('觀察','Look'),'pill')}${btn('life-task'+spot.join(''),pair('一起玩','Play'),'pill green')}</div>`,'meetPanel')
 modal.classList.add('petTalk','onIsland');document.body.classList.add('exploringClose')
 const main=$('animalMain')
 playClip(call)
 function react(fed){
  const say=fed?(food==='bucket'?['咕嚕，喝好水了！','A lovely drink!']:['嚼嚼，好好吃！','Munch, munch!']):['牠靠近你了！','A little closer!']
  $('helloResult').innerHTML=pair(...say);expression(2);stopVoice();playClip(call,.8)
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
 ['k','書','book',['M62 25 V170','M145 79 L63 128','M94 110 L148 171']]
]
function trace(i){
 const [glyph,word,en,paths]=tracings[i],num=i<5
 const title=num?pair('沙灘寫數字','Sand writing'):pair('我的圖畫書','My picture book')
 const caption=num?`<div class="countShells">${Array(i+1).fill(iconArt('shell')).join('')}</div>`:`<div class="bookWord">${goodsArt(10)}<b>${[...'book'].map(c=>c===glyph?'<em>'+c+'</em>':c).join('')}</b></div>`
 naturePanel(title,`<div class="glyphSet">${tracings.map(([l],j)=>`<button data-glyph="${j}" class="${j===i?'now':''} ${pack().pages.includes(l)?'traced':''}">${l}</button>`).join('')}</div>
 <div class="desk ${num?'sand':'paper'}"><aside>${caption}${pair(word,en)}<button class="circle" id="readGlyph" aria-label="再聽一次 / Listen">${icon('sound')}</button></aside>
 <svg id="copybook" viewBox="0 0 205 205" aria-label="描寫 ${glyph} / Trace ${glyph}">${paths.map(d=>`<path class="stencil" d="${d}"/><path class="dashes" d="${d}"/>`).join('')}<g id="ink"></g><path id="showLine"/><circle id="lead" r="9"/><circle id="pencil" r="8"/></svg>
 <aside>${badge()}<div id="writeHint">${pair('從綠點出發','Start at green')}</div></aside></div>
 <div class="miniNav"><button class="pill" id="copyDemo">${pair('示範','Show me')}</button><button class="pill" id="wipe">${pair('擦掉','Erase')}</button><button id="nextGlyph" class="pill green">${pair('下一個','Next')}</button>${btn('back',pair('先跳過','Skip'),'pill')}</div>`,'traceView')
 modal.classList.add('onIsland')
 const svg=$('copybook'),strokes=[...svg.querySelectorAll('.stencil')],dot=$('lead'),pencil=$('pencil'),reveal=$('showLine'),ink=$('ink')
 let current=0,progress=0,pointer=null,pen=null,prevPoint,complete=false
 const say=()=>speak(num?'數字'+word+'。從綠點開始描。':'書，先看示範，從綠點開始。',num?'Trace '+en+'.':('Book. Trace the letter '+glyph+'.'))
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
   speak('完成了！'+word+'。',num?'You traced '+en+'!':'You traced '+glyph+' in book!')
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
 $('nextGlyph').onclick=()=>trace((i+1)%tracings.length)
 modal.querySelectorAll('[data-glyph]').forEach(b=>b.onclick=()=>trace(+b.dataset.glyph))
 resetInk();demo();say()
}
function lifeAction(act){
 if(act==='store')shop()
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
 crossing=null
}
const front=()=>pair('看前方','Look ahead')
const travelControl=()=>trip.air?(trip.down?front():pair('往下看','Look down')):trip.down?pair('看全船','See boat'):pair('到船頭','Bow view')
function changeView(){
 trip.down=!trip.down
 const v=board.querySelector('.vista')
 v.classList.toggle('lookDown',!!trip.down)
 $('viewToggle').innerHTML=travelControl()
 if(crossing?.atEnd)crossing.paint(performance.now())
 if(trip.air&&trip.down){$('findLand').hidden=false;greet('看看下面，找到島了嗎？','Can you see our island below?')}
 else if(trip.air)$('findLand').hidden=true
}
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
 const {i,air,at,list}=trip,n=list.length
 trip.pace??=0
 const v=board.querySelector('.vista')
 v.classList.add('voyage')
 v.classList.toggle('lookDown',!!trip.down)
 v.insertAdjacentHTML('afterbegin',`<div class="nearPier"></div><div class="wake"></div><div class="approach" style="--x:${i%4*100/3}%;--y:${i>3?100:0}%"></div>
 <div class="flyingClouds">${[0,1,2,3,4].map(j=>`<i style="--h:${[23,3,37,62,51][j]}%;--w:${[16,26,13,25,15][j]}vw">${goodsArt(11)}</i>`).join('')}</div>
 <div class="seaLines">${Array.from({length:17},(_,i)=>`<i style="left:${i*39%100}%;top:${i*73%94}%;width:${2+i%5}%"></i>`).join('')}</div>
 <div class="shipBow"><div></div></div>`)
 const craft=v.querySelector('.rideCraft')
 craft.insertAdjacentHTML('beforeend',`<span class="voyager">${expressionPic(0)}</span>`)
 const dock=ui.querySelector('.travelDock')
 dock.querySelector('[data-act="x-aerial"]')?.remove()
 dock.insertAdjacentHTML('afterbegin',`<button id="viewToggle" data-act="life-view" class="pill">${travelControl()}</button>${air?`<button id="findLand" class="pill gold" data-act="life-above" ${trip.down?'':'hidden'}>${pair('找地標','Find it')}</button>`:''}<button id="pauseWay" class="pill" data-act="life-pause">${pair('停一停','Pause')}</button>`)
 ui.querySelector('.itinerary').insertAdjacentHTML('beforeend','<span class="routeLine"><i></i></span>')
 const line=ui.querySelector('.routeLine i'),port=v.querySelector('.nearPier'),land=v.querySelector('.approach'),clouds=[...v.querySelectorAll('.flyingClouds i')],sight=v.querySelector('.sighting')
 const cx=crossing={paused:false,elapsed:trip.preview||shortMotion?1:0,frame:0,at,last:performance.now()}
 function advance(now){
  if(cx!==crossing||screen!=='trip'||!v.isConnected)return
  const dt=clamp(now-cx.last,0,100);cx.last=now
  const wait=!!modal.firstChild||cx.paused||!visible
  v.classList.toggle('still',wait)
  if(!wait)cx.elapsed=Math.min(1,cx.elapsed+dt*n/19000)
  const t=(at+cx.elapsed)/n,phase=cx.elapsed
  line.style.width=(100*t)+'%'
  v.style.setProperty('--progress',t.toFixed(4))
  v.style.setProperty('--drift',(-t*20)+'vw')
  port.style.transform='translateX('+(-t*320)+'vw)'
  const airDown=air&&trip.down
  land.style.left=airDown?74-28*t+'%':(trip.down?50:95-41*t)+'%'
  land.style.top=airDown?(69-18*t)+'%':(air?60:44-9*t)+'%'
  land.style.scale=airDown?.52+.56*t:.16+.86*t**2
  land.style.opacity=airDown?1:Math.min(1,t*5)
  craft.style.left=airDown?6+9*t+'%':(-3+Math.min(1,t*5)*14+20*t)+'%'
  craft.style.top=(air?(airDown?37:57-22*Math.sin(t*Math.PI)):65-9*t)+'%'
  sight.style.opacity=shortMotion?1:Math.min(1,.38+phase*4)
  sight.style.translate=shortMotion?'0 0':(9-15*phase)+'vw 0'
  for(const [j,el] of clouds.entries())el.style.transform='translateX('+(((1.1+j*.31-t*(.65+j*.25)+4.5)%1.5-.3)*100)+'vw)'
  if(phase>=1){
   cx.atEnd=true
   $('pauseWay').hidden=true
   const go=dock.querySelector('[data-act="x-next"]')
   if(at===n-1)go.innerHTML=pair('到了！登島','Go ashore')
   go.classList.add('goNow')
   return
  }
  cx.frame=requestAnimationFrame(advance)
 }
 cx.paint=advance
 advance(performance.now())
}
function nextLeg(){
 if(!trip||!crossing)return
 stopPassage();close();stopVoice()
 if(++trip.at>=trip.list.length)enterLand(trip.i)
 else stageSight()
}
function tickPassage(delta){
 if(!crossing||modal.firstChild||handsBusy()||speakingNow)return
 trip.pace+=delta
 if(trip.pace<60000)return
 trip.pace=0
 const b=ui.querySelector('[data-act="x-next"]')
 b?.classList.add('beaconGo');setTimeout(()=>b?.classList.remove('beaconGo'),6400)
 greet('準備好了就一起往前吧！','Let’s go on when you are ready!')
}


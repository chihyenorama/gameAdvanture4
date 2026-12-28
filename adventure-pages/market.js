'use strict'
const Market=(()=>{
 const catalog=[...products,['小熊','Teddy',3,'bear'],['皮球','Ball',2,'ball'],['積木','Blocks',3,'block'],['小車','Car',4,'car']]
 const art=i=>i<6?goodsArt(i):itemArt(catalog[i][3])
 const toysOwned=()=>player.toys??=[]
 const toy=i=>toysOwned().find(t=>t.i===i)
 const stock=i=>i<6?pack().bag[i]:+(toy(i)?.place==='bag')
 const available=([id,k])=>products.findIndex((p,i)=>stock(i)&&p[3]===k&&(id==='me'?i!==5:i===2||i===5))
 const bowl=k=>k==='meal'?goodsArt(0):'<svg viewBox="0 0 40 40"><path d="M20 2Q8 18 8 25a12 12 0 1 0 24 0Q32 18 20 2Z" stroke="#1681ab" fill="#4dd4ff" stroke-width="2"/><path d="M13 25q0 5 5 6" fill="none" stroke="white" stroke-width="4"/></svg>'
 let request=null
 function needsNow(){
  const list=['me',livePet()].filter(Boolean).flatMap(id=>wanting(id).map(k=>[id,k]))
  const todo=list.find(t=>available(t)!==-1)||list[0],inBag=todo&&available(todo)!==-1
  request=todo
  const bell=$('marketBtn')
  if(bell){
   bell.classList.toggle('hungry',!!todo&&!inBag)
   bell.querySelector('.needFlag').innerHTML=todo&&!inBag?goodsArt(todo[1]==='water'?2:todo[0]==='me'?0:5):''
   board.querySelector('.islandShop')?.classList.toggle('want32',!!todo&&!inBag)
   ui.querySelector('[data-act=fam-tools]')?.classList.toggle('want32',!!inBag)
   $('bag32')?.classList.toggle('want32',!!inBag)
  }
  return list
 }
 function visit(){
  if(!needsNow().length||available(request)!==-1)return open()
  $('careNote')?.remove();Family.guide(true);lifeAction('counter')
 }
 function remind(list,preview){
  const p=pack(),[id,k]=request||list[0],me=id==='me',water=k==='water',ready=available([id,k])!==-1
  const line=me?(water?['我渴了。','I’m thirsty.']:['我餓了。','I’m hungry.']):[companions[player.pet][0]+(water?'渴了。':'餓了。'),'Your pet is '+(water?'thirsty.':'hungry.')]
  const next=ready?['打開背包','Open bag']:['去補給商店','Visit shop']
  p.remind=p.day+105000
  if(!ready)Family.guide(true)
  $('careNote')?.remove()
  const note=document.createElement('div')
  note.id='careNote';note.innerHTML='<div></div><button class="pill gold">'+(ready?itemArt('basket'):goodsArt(7))+pair(...next)+'</button>'
  ui.append(note)
  dialogue(note.firstChild,[line[0]+next[0]+'吧！',line[1]+' '+next[1]+'.'],me?who:'pet',3)
  note.lastElementChild.onclick=()=>{if(!moving&&screen==='land'&&!modal.firstChild)ready?open(true):visit()}
  setTimeout(()=>note.remove(),preview?20000:12000)
 }
 function meters(id){
  return ['meal','water'].map(k=>{
   const left=(needs(id)[k]-pack().day)/(needs(id)[k+'Span']||60000*(k==='meal'?(id==='me'?12:10):id==='me'?7:8))
   const n=clamp(Math.ceil(left*3),0,3)
   return `<span class="meter32 ${k}" aria-label="${k} ${n}/3">${bowl(k)}${[1,2,3].map(j=>'<i class="'+(j<=n?'full':'')+'"></i>').join('')}</span>`
  }).join('')
 }
 function open(quick=false){
  stopVoice();$('fieldDock')?.classList.remove('opened')
  const p=pack(),pet=livePet()
  let tab=0,selected=-1,paid=0,holding=-1,highlight=-1
  naturePanel(quick?pair('我的背包','My bag'):pair(...shops[island]),'<div id="market32"></div>',(quick?'bagView':'storeFront')+' market32')
  if(!quick)Family.shop()
  const box=$('market32')
  const first=()=>tab?['點一個想買的玩具。','Tap a toy you want.']:['先點想買的食物。','Tap the food you want.']
  const share=['點頭像，或把食物拖過去。','Tap a face or drag the food over.']
  const label=i=>pair(...catalog[i].slice(0,2))
  function render(line,smile=null){
   const start=selected===-1&&holding===-1
   const thing=selected<0?null:catalog[selected],price=thing?.[2]||0,insufficient=price>p.gold
   const paidTray=insufficient?`<strong>${goodsArt(6)} −${price-p.gold}</strong><button class="pill gold" data-act="fam-stories">${icon('star')}${pair('去闖關','Earn coins')}</button>`
    :price?Array.from({length:price},(_,i)=>`<button aria-label="金幣 ${i+1}" class="coin32 ${i<paid?'spent':i===paid?'point32':''}" ${i===paid?'':'disabled'}>${goodsArt(6)}</button>`).join('')
    :`<button id="free32" class="pill point32">${goodsArt(2)}${pair('取水','Get water')}</button>`
   const inventory=catalog.map(([z,e],i)=>`<button data-stock="${i}" aria-label="${z} ${e} ${stock(i)}" class="${i===holding||i===highlight?'picked32':''}" ${stock(i)?'':'disabled'}>${art(i)}<b>${stock(i)|| (toy(i)?'⌂':'0')}</b></button>`).join('')
   const shelf=catalog.map(([z,e,n],i)=>{
    if(tab?i<6:i>=6)return ''
    const have=toy(i)
    return `<button data-good="${i}" class="${selected===i?'picked32':''}">${art(i)}${label(i)}<b>${have?'✓':n?goodsArt(6)+n:pair('免費','Free')}</b></button>`
   }).join('')
   const diner=id=>`<button data-diner="${id}" class="${holding>=0&&(id==='me'?holding!==5:holding===2||holding===5)?'serve32':''}">${id==='me'?expressionPic(smile===id?2:wanting(id).length?3:0):friend('callPet')}<span>${meters(id)}</span></button>`
   box.innerHTML=`<aside class="bag32">${storeMark()}<strong>${itemArt('basket')}${pair('背包','Bag')}</strong><div>${inventory}</div></aside>
    <main>${quick?'':`<nav><button id="foodTab" aria-pressed="${!tab}">${goodsArt(0)}${pair('食物','Food')}</button><button id="toyTab" aria-pressed="${!!tab}">${art(6)}${pair('玩具','Toys')}</button></nav>
     <div class="shelf32 ${tab?'toys':''} ${start&&highlight<0?'show32':''}">${shelf}</div>`}
     <div id="cash32">${thing?paidTray+'<button class="pill" id="cancel32">'+pair('取消','Cancel')+'</button>':holding>=0?art(holding)+'<b>➜</b>':highlight>=0?'<b>✓</b>'+art(highlight):itemArt('basket')}</div>
     <div id="diners32">${diner('me')}${pet?diner(pet):''}</div>
    </main><div id="say32"></div>`
   const tell=(words,speaker=who)=>dialogue($('say32'),words,speaker,smile?2:0)
   tell(line,smile&&smile!=='me'?'pet':who)
   function clear(){holding=selected=highlight=-1;paid=0}
   function reset(n){clear();tab=n;render(first())}
   if(!quick){
    $('foodTab').onclick=()=>reset(0);$('toyTab').onclick=()=>reset(1)
    if($('cancel32'))$('cancel32').onclick=()=>reset(tab)
   }
   for(const b of box.querySelectorAll('[data-good]'))b.onclick=()=>{
    clear();const i=+b.dataset.good,[z,e,n]=catalog[i]
    if(toy(i)){highlight=i;render(['已經有了，回房間玩吧！','You have this toy. Play in your room!']);return}
    selected=i
    render(n>p.gold?['還差'+(n-p.gold)+'枚。去闖關賺金幣吧！','You need '+(n-p.gold)+' more. Try a challenge!']:
     !n?['清水免費，點這裡取水。','Water is free. Tap to get water.']:
     [z+'要'+['','一','兩','三','四'][n]+'枚金幣。點金幣付錢吧！',e+' costs '+n+(n===1?' coin.':' coins.')+' Tap '+(n===1?'the coin':'the coins')+' to pay.'])
   }
   const pay=box.querySelector('.coin32:not(:disabled),#free32')
   if(pay)pay.onclick=()=>{
    if(!pay.isConnected||pay.disabled||selected<0||insufficient||price>p.gold||toy(selected))return
    pay.disabled=true
    if(price&&++paid<price){const n=price-paid;render(n===1?['還差一枚。','One more coin.']:['還差'+n+'枚。',n+' more coins.']);return}
    const i=selected,[z,e]=thing,from=box.querySelector('[data-good="'+i+'"]').getBoundingClientRect()
    p.gold-=price
    if(i<6)p.bag[i]++;else toysOwned().push({i,place:'bag'})
    clear();highlight=i;save();updateWallet();needsNow();ping(true)
    render([(price?'買好了！':'取好了！')+z+'在背包裡。','Your '+e.toLowerCase()+' '+([1,3,8].includes(i)?'are':'is')+' in the bag!'])
    const el=box.querySelector('[data-stock="'+i+'"]'),to=el.getBoundingClientRect()
    if(!shortMotion)el.firstElementChild.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px',scale:1.7},{translate:'0 0',scale:1}],{duration:580,easing:'ease-out'})
   }
   const diners=[...box.querySelectorAll('[data-diner]')]
   const give=(i,b)=>{
    if(i<0||i>=6||!b.isConnected||!stock(i))return
    const id=b.dataset.diner,me=id==='me'
    if(me?i===5:![2,5].includes(i)){tell(['寵物喝清水，吃寵物餐。','Pets have water and pet food.']);return}
    const [,,,kind,mins]=products[i],water=kind==='water'
    p.bag[i]--;needs(id)[kind]=p.day+mins*60000;needs(id)[kind+'Span']=mins*60000
    clear();p.remind=p.day+12000;save();needsNow();ping(true)
    render(me?(water?['我不渴了！','I’m not thirsty now!']:['我吃飽了！','I’m full!']):water?['喝好水了！','A lovely drink!']:['吃飽了！','All full!'],id)
   }
   for(const d of diners)d.onclick=()=>holding>=0?give(holding,d):tell(wanting(d.dataset.diner).length?['肚子餓或口渴時，看看背包吧！','Check your bag for food and water.']:['吃飽了，也不渴了！','Full and not thirsty!'])
   for(const b of box.querySelectorAll('[data-stock]:not(:disabled)')){
    const i=+b.dataset.stock
    const pick=()=>{clear();if(i>=6){highlight=i;render(['回自己的房間，打開玩具箱！','Open the toy box in your room!']);return}
     holding=i;render(i===5&&!pet?['到萌芽小島找寵物吧。','Find a pet on Sprout Island.']:share)}
    touchDeliver(b,diners,d=>i<6?give(i,d):pick(),pick)
   }
  }
  needsNow()
  if(quick&&request)holding=available(request)
  render(quick?holding>=0?share:['點背包裡的食物。','Tap food in your bag.']:first())
 }
 function decorate(){
  for(const t of toysOwned())if(t.place==='floor'){
   const b=document.createElement('button')
   b.className='floorToy32';b.innerHTML=art(t.i);b.style.left=(28+(t.i-6)*14)+'%';b.onclick=()=>toys(t.i)
   $('roomArt').append(b)
  }
 }
 function toys(current=toysOwned()[0]?.i){
  const t=toy(current)
  const shelf=toysOwned().map(({i,place})=>`<button class="pill ${i===current?'gold':''}" data-toy="${i}">${art(i)}${place==='bag'?itemArt('basket'):place==='box'?goodsArt(9):'✓'}</button>`).join('')
  naturePanel(pair('我的玩具箱','My toy box'),`<div id="toyShelf32">${shelf||art(6)}</div><div id="play32">${expressionPic(2)}${t?'<button id="roll32">'+art(current)+'</button>':''}<button id="catch32"><span class="face kid${1-who}" data-mood="2"></span></button></div><div id="toyLine"></div>
  <div class="miniNav">${t?'<button class="pill green" id="out32">'+itemArt('ball')+pair('拿出來玩','Play')+'</button><button class="pill" id="put32">'+goodsArt(9)+pair('收起來','Put away')+'</button>':''}<button class="pill gold" id="room32">${icon('home')}${pair('回房間','Room')}</button></div>`,'toyRoom32')
  $('room32').onclick=()=>Family.home(who+1)
  for(const b of modal.querySelectorAll('[data-toy]'))b.onclick=()=>toys(+b.dataset.toy)
  const talk=words=>dialogue($('toyLine'),words)
  if(!t){talk(['去補給商店看看玩具吧！','Look for toys at the shop.']);return}
  const roll=$('roll32'),catcher=$('catch32')
  roll.hidden=t.place!=='floor'
  function play(){
   if(roll.hidden)return
   const ball=current===7,car=current===9
   if(!shortMotion)roll.animate(ball||car?[{translate:'0',rotate:'0deg'},{translate:'22vw',rotate:ball?'360deg':'0deg'},{translate:'0',rotate:'0deg'}]:[{scale:1},{scale:1.2,rotate:'14deg'},{scale:1}],{duration:1300})
   dialogue($('toyLine'),[['抱抱小熊！','A teddy hug!'],['接到了！滾回去囉！','Got it! Back to you!'],['疊高高！','Stack them high!'],['小車出發囉！','Off we go!']][current-6],1-who,2)
  }
  touchDeliver(roll,[catcher],play,play);catcher.onclick=play
  $('out32').onclick=()=>{t.place='floor';save();roll.hidden=false;play()}
  $('put32').onclick=()=>{t.place='box';save();toys(t.i)}
  talk(roll.hidden?['從玩具箱拿出來吧！','Take a toy out to play!']:current===7?['把球滾給我吧！','Roll the ball to me!']:['點點玩具吧！','Tap your toy!'])
 }
 return {open,needsNow,remind,visit,toys,decorate}
})()

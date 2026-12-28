'use strict'
const Quests=(()=>{
// Order in this table is the stored station index, not the map's reading order.
const stories=[
[['摘蘋果去野餐','Pick a picnic','蘋果裝進籃子了！','The picnic basket is ready!','apple'],['打包野餐袋','Pack a picnic','野餐袋準備好了！','Your picnic bag is ready!','basket'],['燈塔下的野餐','Lay a picnic','燈塔亮了，開動吧！','The light is on. Picnic time!','cup'],['修好小風車','Mend the mill','風車又轉起來了！','The windmill turns again!','block'],['買水果送朋友','Shop for friends','水果送到了！','Fruit delivered!','pear'],['送小兔回家','Help bunny home','小兔和小鴨到家了！','Bunny and duck are home!','rabbit']],
[['追蹤松鼠','Find a squirrel','發現小松鼠！','A squirrel!','squirrel'],['找森林線索','Follow the clues','找到下一條小徑！','A path through the trees!','fox'],['修理水車','Fix the water wheel','池塘有水了！','Water reaches the pond!','water'],['搭原木屋','Build a log cabin','松鼠可以回家了！','A home for the squirrel!','squirrel'],['準備營地','Set up camp','圍坐聽故事囉！','Ready for a story!','book'],['護林員帶路','Help the ranger','林間小橋通了！','The forest bridge is open!','owl']],
[['出海前的準備','Get ready to sail','船長檢查好了！','The captain has checked!','ship'],['海灘尋物','Pack for the beach','海灘袋裝好了！','Beach bag packed!','shell'],['讓燈塔發光','Light the beacon','船看見港口了！','The harbour is in sight!','gull'],['重建沙堡','Rebuild a sandcastle','沙堡蓋好了！','The sandcastle is ready!','bucket'],['幫小舖備貨','Stock the café','補給送到了！','Supplies delivered!','cup'],['帶小船回港','Sail home','小船回港了！','Back in harbour!','dolphin']],
[['整理飛船郵袋','Sort the air mail','郵袋裝好了！','Mail bag packed!','balloon'],['送信到花宮','Find a postbox','花宮收到信了！','Mail delivered!','kite'],['接好彩虹橋','Mend the sky bridge','彩虹橋重新亮起！','The rainbow shines again!','butterfly'],['找收信人的家','Find an address','有回信了！','A reply!','shell'],['運送包裹','Carry parcels','貨艙準備好了！','Cargo loaded!','block'],['穿雲送信','Fly through clouds','送信成功！','Mail delivered!','ship']],
[['安排遊行','Plan a parade','隊伍出發了！','The parade is off!','car'],['打開城門','Open the gates','城門打開了！','The gates open!','block'],['修補立體書','Mend a pop-up book','故事書修好了！','Book restored!','book'],['布置帳篷','Set up camp','慶典開始了！','Let the festival begin!','bear'],['收集星石','Gather gems','噴泉冒出水花了！','The fountain sparkles!','water'],['送花去慶典','Deliver flowers','花兒開了！','The flowers bloom!','plant']],
[['收蛋送市集','Gather eggs','雞蛋裝進籃子了！','Eggs collected!','egg'],['帶牛群喝水','Tend the cows','牛群回到水槽旁了！','The cows are back!','cow'],['數腳印找小羊','Track the lamb','小羊回家了！','The lamb is home!','sheep'],['種菜送市集','Grow vegetables','紅蘿蔔收成了！','Carrots harvested!','carrot'],['完成農場訂單','Fill an order','客人收到貨了！','Order delivered!','basket'],['讓送貨車過橋','Open the farm road','送貨的路通了！','The road is open!','chick']]]
function art(key){
 if(key==='wash')return '<svg viewBox="0 0 100 100"><rect x="12" y="12" width="58" height="16" rx="8" fill="#447e95"/><rect x="58" y="12" width="17" height="32" rx="6" fill="#71a3bc"/><path fill="#36bcec" d="M67 46Q48 73 67 74Q86 73 67 46"/><path d="M11 57Q45 83 85 74Q72 103 44 90L11 81Z" fill="#eeb887"/><g fill="#dcf8ff" stroke="#68bad2" stroke-width="2"><circle cx="25" cy="45" r="8"/><circle cx="43" cy="55" r="11"/><circle cx="25" cy="65" r="5"/></g></svg>'
 if(key==='coin')return goodsArt(6)
 if(key==='cookie')return goodsArt(3)
 if(key==='boat')return sprite(2)
 if(key==='vest')return Voyage.vest(false)
 if(key==='captain')return '<svg viewBox="0 0 100 100"><circle cx="50" cy="46" r="30" fill="#ffcd94"/><path d="M10 98Q18 60 49 77Q85 60 90 98" fill="#136697"/><path fill="white" stroke="#154773" stroke-width="4" d="M20 40Q-3 6 50 5T80 40Z"/><path d="M20 35H80V45H20Z" fill="#133b63"/><circle cx="50" cy="20" r="8" fill="#f7b739"/><path d="M35 51v3M65 51v3M43 62q7 8 14 0" stroke="#754027" stroke-width="5" stroke-linecap="round" fill="none"/></svg>'
 if(key==='letter')return '<svg viewBox="0 0 100 100"><rect x="3" y="19" width="94" height="65" rx="10" fill="#ffdb83" stroke="#ad5833" stroke-width="4"/><path d="M6 24L50 60L94 24" stroke="#be632f" fill="#fff1cf" stroke-width="4"/><circle cx="50" cy="58" r="10" fill="#ed6f59"/></svg>'
 if(key==='star')return icon('star')
 return lifeNames[key]?itemArt(key):iconArt(key)
}
const scene=(zh,en,mode,opts)=>({kind:'mission',zh,en,answers:[],mode,...opts})
const orderTask=(zh,en,arr)=>scene(zh,en,'steps',{arr})
const loadTask=(zh,en,key,n,total,base=0)=>scene(zh,en,'load',{key,n,total,base})
const sortTask=(zh,en,name,left,right)=>scene(zh,en,'compare',{key:name,left,right})
const showGoal=(k,i)=>stories[k][i]
function missionList(){
 $('fieldDock')?.classList.remove('opened')
 const goal=[['準備燈塔野餐','A lighthouse picnic'],['找回小松鼠','Find the squirrel'],['帶小船回港','Sail home'],['飛船送信','Deliver the mail'],['小城慶典','Plan the festival'],['農場交貨','Farm deliveries']][island]
 const cards=order.map(i=>{
  const [z,e,,,key]=showGoal(island,i),n=countAt(i)
  return `<button class="tripCard" data-stop="${i}">${art(key)}${pair(stopNumber(i)+' · '+z,e)}<b>${n===5?'✓':n+' / 5'}</b></button>`
 }).join('')
 naturePanel(pair(...goal),'<div class="tripCards">'+cards+'</div><p>'+pair('選一件想做的事，就能出發。','Choose a mission and walk there.')+'</p>','daily')
 for(const b of modal.querySelectorAll('[data-stop]'))b.onclick=()=>{close();visit(+b.dataset.stop)}
 greet(...goal)
}
const rescueSteps=[['遠遠看','Look from here','gull'],['叫回寵物','Call your pet','puppy'],['請大人幫忙','Get an adult','captain']]
const prepareBoat=[['穿救生衣','Lifejacket','vest'],['請船長檢查','Ask the captain','captain'],['上船','Board','boat']]
const packet=[['裝信','Pack the letter','letter'],['起飛','Fly','ship'],['投遞','Deliver','captain']]
const plantSteps=[['播種','Plant','seed'],['澆水','Water','water'],['收成','Harvest','carrot']]
const bridgeSteps=[['找木板','Find a plank','plank'],['先修好橋','Fix the bridge','block'],['牽小兔過橋','Cross','rabbit']]
function rewrite(){
 const s=bank[0],f=bank[5]
 s[2][4]=scene('野餐啦！每人一塊餅乾。','Picnic time! One biscuit each.','picnic')
 s[4]=[s[4][0],packTask('照清單裝好三種食物。','Pack the three foods on the list.',['pear','apple','carrot','cup'],['apple','pear','carrot']),
 loadTask('每顆梨一元。買兩顆，付幾枚？','One coin per pear. Pay for two.','coin',2,5),
 scene('買兩顆梨以後，還有幾枚錢？','Buy two pears. How many coins are left?','change'),feedTask('兩位客人各一顆梨。','Give each guest one pear.',['plate','plate'],['pear','pear'])]
 s[3][3]=scene('轉動葉片，讓風車對準輪廓。','Turn the sails to match the windmill.','rotate')
 s[3][4]=orderTask('照順序組好風車。','Build the windmill in order.',[['搭底座','Base','block'],['裝支架','Support','plank'],['放葉片','Sails','kite']])
 f[2][0]=sortAnimals(['chick','duck','sheep'],['duck','sheep','chick'])
 f[2][1]=activity('kinds','每種動物選一隻。有幾種？','Choose one of each kind. How many kinds?',{items:['sheep','duck','chick','duck','sheep']})
 f[2][2]=scene('點小雞和羊，找出牠們的腳印。','Tap the chick and the sheep to see their footprints.','feet',{animals:['chick','sheep']})
 f[2][3]=scene('雞、鴨、羊，一共有幾隻腳？','A chicken, a duck and a sheep. How many feet?','feet',{animals:['chick','duck','sheep']})
 f[2][4]=scene('把小羊的照片拼回來。','Rebuild the picture of the lamb.','sheep')
 f[4][2]=loadTask('客人要四顆蛋，已有三顆。再放幾顆？','The order is four eggs. We have three. How many more?','egg',4,3,3)
 const materials=[[],['leaf','seed','apple'],['shell','cup','pear'],['letter','block','balloon'],['star','block','book']]
 const orderNames=[[],['修橋後再出發。','Mend the bridge before crossing.'],['準備好再上船。','Get ready before boarding.'],['安排送信的次序。','Plan the delivery.'],['讓花園長出蔬菜。','Grow vegetables in the garden.']]
 for(let k=1;k<5;k++){
  const a=bank[k],[m,u,v]=materials[k],key=['','leaf','shell','letter','star'][k]
  const cargo=['','樹葉','貝殼','信件','星石'][k],cargoEn=['','leaves','shells','letters','stars'][k]
  const story=[null,bridgeSteps,prepareBoat,packet,plantSteps][k]
  a[5][2]=orderTask(...orderNames[k],story)
  a[5][0].zh=['','帶護林員沿路找松鼠。','沿航道帶船回港。','穿過雲層送信。','把花送到星星那裡。'][k]
  a[5][0].en=['','Follow the forest trail.','Sail along the channel.','Fly through the clouds.','Deliver flowers to the star.'][k]
  a[5][4].zh='換一條路，沿相連的格子到星星。';a[5][4].en='Try another route to the star.'
  a[5][3]=routesTask('請避開水坑。','Guide a friend home around the puddles.',['','rabbit','duck','chick','sheep'][k],[2,6,7,8])
  a[5][3].zh=['','帶兔子沿林間小路回家。','引導小鴨繞過礁石。','幫小雞找回家的路。','帶小羊繞開花圃。'][k]
  a[4][0]=loadTask('已有兩份，再加一份'+cargo+'。','Two '+cargoEn+' already. Add one more.',m,3,3,2)
  a[4][1]=scene('每種物品各拿一件。','Pack one of each kind.','unique',{items:[u,m,u,v,m]})
  a[4][2]=scene('把最大的'+cargo+'放進大箱子。','Pack the largest one.','size',{key:m})
  a[4][3]=sortTask('把較少的那一邊補到一樣多。','Add to the smaller side until they match.',m,k%2?2:4,k%2?4:2)
  a[4][4]=scene('讓兩側一樣重。每次點較輕的那邊加一個。','Balance the scale. Tap to add to the lighter side.','balance',{key:m,left:k%2?1:3,right:k%2?3:1})
  a[2][1]=scene('轉動指針，對準上面的方向。','Turn the pointer to match the direction above.','rotate')
  a[3][2].zh='搭建好以後，數一數有幾塊積木。';a[3][2].en='Count all the blocks in the model.'
  a[1][1]=activity('position',['','樹葉放在松鼠左邊。','把毛巾放在貝殼右邊。','把書放在蝴蝶左邊。','積木放在小汽車右邊。'][k],['','Put the leaf to the left of the squirrel.','Place the towel to the right of the shell.','Place the book to the left of the butterfly.','Place the block to the right of the car.'][k],{item:['','leaf','towel','book','block'][k],anchor:['','squirrel','shell','butterfly','car'][k],side:k%2?'left':'right'})
 }
 bank[2][0][3]=orderTask('遇到受傷的海鳥，怎麼找人幫忙？','How can we get help for a hurt seabird?',rescueSteps)
 bank[2][0][4]=orderTask('上船前先做什麼？','What comes before boarding?',prepareBoat)
 bank[3][5][3]=orderTask('決定飛船旅程的先後。','Plan the airship journey.',[['找地圖','Find the map','book'],['搭飛船','Airship','ship'],['送出信','Deliver','letter']])
}
rewrite()
function prepare(q){
 const [z,e]=showGoal(island,q.i)
 q.zh=z+'。'+q.zh;q.en=e+'. '+q.en
}
function land(){
 const p=Family.own()
 for(const id of p.stories||[]){
  if(Math.floor(id/6)!==island)continue
  const i=id%6
  board.querySelector('[data-act="q'+i+'"]')?.insertAdjacentHTML('beforeend','<span class="storyMark">'+icon('star')+'</span>')
 }
 if(island===0&&(p.stories||[]).includes(2))board.insertAdjacentHTML('beforeend','<span class="lightBeam"></span>')
 if(island===5&&p.stories?.includes(3))board.insertAdjacentHTML('beforeend','<span class="harvestCart">'+itemArt('carrot')+itemArt('basket')+'</span>')
 if(!p.helped&&[1,2,5].includes(island))board.insertAdjacentHTML('beforeend','<button class="lostBird" data-act="fam-care" aria-label="需要幫忙的小鳥 / Help the bird">'+iconArt('gull')+'<b>♡</b></button>')
 if(island===0)picnicBasket()
}
function picnicBasket(){
 board.querySelector('.packedPicnic')?.remove()
 const food=player.done.includes(taskId(0,0,2)),dishes=player.done.includes(taskId(0,1,4))
 if(!food&&!dishes)return
 const ready=food&&dishes
 board.insertAdjacentHTML('beforeend','<button class="packedPicnic" aria-label="野餐籃 Picnic basket">'+art('basket')+'<i>'+(food?art('apple'):'')+(dishes?art('cup'):'')+'</i></button>')
 const b=board.querySelector('.packedPicnic')
 b.onclick=()=>{
  if(moving||modal.firstChild||discard)return
  const goal=!food?0:!dishes?1:2
  const words=!food?['到風車田裝三顆蘋果。','Pack three apples at the windmill.']:!dishes?['到蘑菇屋準備杯盤。','Get the dishes from the mushroom house.']:['野餐籃滿了！到燈塔分享吧！','Basket packed! Let’s share by the lighthouse.']
  speak(...words);signpost()
  function signpost(){Family.sign(goal);walkTo(tracks[0][goal].slice(2),()=>ask(goal,ready?4:goal?4:2))}
 }
}
function reward(q,isNew){
 const p=Family.own(),id=island*6+q.i
 p.stories??=[]
 if(countAt(q.i)===5&&!p.stories.includes(id)){
  p.stories.push(id)
  const index=order.indexOf(q.i)
  if(!p.gifts.includes(island)&&countOn(island)===30){
   p.gifts.push(island)
   p.pieces.push({type:[3,0,4,7,6,8][island],room:-1,x:50,y:70})
  }
  if(index===0||index===5)p.pieces.push({type:index===0?11:10,room:-1,x:50,y:70})
  board.querySelectorAll('.storyMark,.lightBeam,.harvestCart,.lostBird').forEach(el=>el.remove());land()
  save()
 }
 if(!island)picnicBasket()
 Family.guide()
}
function result(q,isNew){
 const [z,e,reward,en,key]=showGoal(island,q.i),n=countAt(q.i),gift=n===5&&isNew&&[0,5].includes(order.indexOf(q.i))
 return '<span class="storyWin">'+art(key)+pair(n===5?reward:z+' · '+n+' / 5',n===5?en:e)+'</span>'+(gift?'<small>'+pair('家具禮物在收納箱裡！','Furniture added to storage!')+'</small>':'')
}

function special(q,head){
 if(q.kind!=='mission')return false
 panel(head+'<div class="doIt" id="taskMat"></div><div id="supplyRow"></div><p id="hint"></p>')
 const mat=$('taskMat'),row=$('supplyRow'),tip=$('hint')
 const hint=(zh,en)=>{tip.innerHTML=pair(zh,en);speak(zh,en)}
 const pile=(key,n)=>art(key).repeat(n)
 let finishing=false
 const finish=(zh='完成了！',en='All done!')=>{
  if(finishing||question!==q||q.locked)return
  finishing=true;mat.inert=row.inert=true;tip.innerHTML=pair(zh,en);ping(true)
  setTimeout(()=>{if(question===q&&!q.locked&&mat.isConnected&&remaining()>0)win()},shortMotion?140:840)
 }
 function tile(parent,html,action,cls='doTile'){
  const b=document.createElement('button');b.innerHTML=html;b.className=cls;b.onclick=action;parent.append(b);return b
 }
 if(q.mode==='steps')steps(q.arr,mat,row,finish,hint)
 if(q.mode==='picnic')biscuits(mat,row,finish,hint)
 if(q.mode==='feet'){
  let feet=0,visited=0
  const number=document.createElement('b');number.className='sumCount';row.append(number)
  q.animals.forEach(key=>{
   const b=tile(mat,art(key),()=>{
    const n=key==='sheep'?4:2
    b.disabled=true;feet+=n;visited++
    b.insertAdjacentHTML('beforeend','<div class="tracks">'+('<i class="'+key+'"></i>').repeat(n)+'</div>')
    number.textContent=feet
    if(visited===q.animals.length){number.textContent='';[feet-1,feet,feet+1].sort(()=>Math.random()-.5).forEach(a=>tile(row,a,()=>a===feet?finish():hint('再數一次腳印。','Count the prints again.'),'pill gold'))}
   },'stepAnimal')
  })
  tip.innerHTML=pair('把每隻動物點一次，再數一數腳印。','Tap each animal, then count the prints.')
 }
 if(q.mode==='load'){
  let have=q.base
  const bin=tile(mat,'',null,'parcel')
  const paint=()=>{bin.innerHTML='<div>'+pile(q.key,have)+'</div><b>'+have+' / '+q.n+'</b>'}
  paint()
  for(let j=0;j<q.total;j++){
   const b=tile(row,art(q.key),null)
   bindDelivery(b,bin,()=>{if(b.disabled||have>=q.n)return;b.disabled=true;b.style.opacity=.15;have++;paint();if(have===q.n)finish()})
  }
  tip.innerHTML=pair('點一下或拖進上面的框。','Tap or drag into the box.')
 }
 if(q.mode==='change'){
  let paid=0
  mat.innerHTML='<div class="coinsToCount"></div><div class="bought"></div>'
  const coins=mat.firstChild
  for(let j=0;j<5;j++){
   const b=tile(coins,art('coin'),()=>{
    if(paid===2)return
    b.disabled=true;b.style.visibility='hidden';mat.lastChild.insertAdjacentHTML('beforeend',art('pear'));paid++
    if(paid===2){hint('還有幾枚？','How many are left?');[2,3,4].forEach(n=>tile(row,n,()=>n===3?finish('5 − 2 ＝ 3','Five minus two is three.'):hint('只數留下的金幣。','Count the coins you can see.'),'pill gold'))}
   })
  }
  tip.innerHTML=pair('點兩枚金幣，換兩顆梨。','Tap two coins for two pears.')
 }
 if(q.mode==='unique'){
  const chosen=new Set()
  q.items.forEach(k=>{
   const b=tile(mat,art(k),()=>{
    if(chosen.has(k)){hint('這一種已經有了，找另一種。','We have one of those. Try a different one.');return}
    chosen.add(k);row.insertAdjacentHTML('beforeend',art(k));b.classList.add('found');b.disabled=true
    if(chosen.size===new Set(q.items).size)finish()
   })
  })
 }
 if(q.mode==='size'){
  const bin=tile(row,art('basket'),null,'doTile')
  ;[.63,1,.42].sort(()=>Math.random()-.5).forEach(n=>{
   const b=tile(mat,art(q.key),null);b.firstElementChild.style.scale=n
   bindDelivery(b,bin,()=>{if(n===1){bin.innerHTML=b.innerHTML;b.hidden=true;finish()}else hint('還有更大的，看看旁邊。','Can you find a larger one?')})
  })
 }
 if(q.mode==='compare'||q.mode==='balance'){
  const state=[q.left,q.right]
  const paint=()=>{
   mat.innerHTML=''
   state.forEach((n,i)=>{
    const b=tile(mat,'<div>'+pile(q.key,n)+'</div><b>'+n+'</b>',()=>{
     if(state[i]>=state[1-i]){hint('少的那一盤還有空間。','Add to the side with fewer items.');return}
     state[i]++;paint();if(state[0]===state[1])finish('兩邊一樣了！','Both sides match!')
    },'parcel')
    if(q.mode==='balance')b.style.translate='0 '+(n-state[1-i])*13+'px'
   })
   row.textContent=state[0]+(state[0]>state[1]?'  >  ':state[0]===state[1]?'  =  ':'  <  ')+state[1]
  };paint()
 }
 if(q.mode==='rotate'){
  const targetTurn=1+(island%3);let a=0
  const arrow='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff2d0" stroke="#965634" stroke-width="3"/><path d="M50 8L80 64L58 54V85H42V54L20 64Z" fill="#d75734"/><circle cx="50" cy="48" r="7" fill="#ffdf82"/></svg>'
  mat.innerHTML='<div class="rotGoal">'+arrow+'</div><button id="spinIt" aria-label="轉動">'+arrow+'</button>'
  mat.firstChild.style.rotate=targetTurn*90+'deg'
  const rotate=()=>{$('spinIt').style.rotate=++a*90+'deg';if(a===targetTurn)finish()}
  $('spinIt').onclick=rotate;tile(row,pair('轉一轉','Turn'),rotate,'pill green')
 }
 if(q.mode==='sheep'){
  const startPuzzle=(cols,rows)=>{
   const n=cols*rows
   mat.innerHTML='<div class="pieces"></div><div class="pieces trayPieces"></div>';row.innerHTML=''
   const [grid,tray]=mat.children
   grid.style.gridTemplateColumns=tray.style.gridTemplateColumns='repeat('+cols+',1fr)'
   grid.style.gridTemplateRows=tray.style.gridTemplateRows='repeat('+rows+',1fr)'
   const pic=i=>'<span class="tileAnimal" style="background-size:'+cols*300+'% '+rows*200+'%;background-position:'+((cols*2+i%cols)/(cols*3-1)*100)+'% '+(Math.floor(i/cols)/(rows*2-1)*100)+'%"></span>'
   let src=null,count=0
   function match(i){if(!src)return;if(+src.dataset.index!==i){hint('看看輪廓，再試另一格。','Check the outline. Try another space.');return}
    grid.children[i].classList.add('found');src.disabled=true;src.style.visibility='hidden';src=null
    if(++count===n)finish()}
   for(let j=0;j<n;j++)tile(grid,pic(j),()=>match(j),'patch')
   for(const j of Array.from({length:n},(_,j)=>j).sort(()=>Math.random()-.5)){
    const b=tile(tray,pic(j),null,'patch');b.dataset.index=j
    b.onpointerdown=e=>{if(!e.isPrimary)return;src?.classList.remove('chosen');src=b;b.classList.add('chosen');b.setPointerCapture(e.pointerId)
     b.onpointermove=f=>{b.style.translate=(f.clientX-e.clientX)+'px '+(f.clientY-e.clientY)+'px'}
     b.onpointercancel=()=>{b.onpointermove=null;b.style.translate=''}
     b.onpointerup=f=>{b.onpointercancel();const r=grid.getBoundingClientRect()
      if(f.clientX>=r.left&&f.clientX<r.right&&f.clientY>=r.top&&f.clientY<r.bottom)match(Math.floor((f.clientX-r.left)*cols/r.width)+cols*Math.floor((f.clientY-r.top)*rows/r.height))}
    }
   }
   tile(row,cols===2?'10 片 · 10 pieces':'4 片 · 4 pieces',()=>cols===2?startPuzzle(5,2):startPuzzle(2,2),'pill')
   tip.innerHTML=pair('先點拼片再點空格，或拖曳。','Tap a piece and its space, or drag.')
  }
  startPuzzle(voyageAge()>5?5:2,2)
 }
 speak(q.zh,q.en)
 return true
}
function steps(arr,mat,row,finish,hint){
 let idx=0
 const check=b=>{
  if(+b.dataset.i!==idx){hint('先做哪一步呢？看看亮起的圖。','Which comes first? Look at the highlighted picture.');mat.querySelector('[data-i="'+idx+'"]')?.classList.add('hintMe');return}
  b.classList.remove('hintMe');b.disabled=true;b.classList.add('found')
  row.insertAdjacentHTML('beforeend','<span>'+(idx+1)+'</span>'+art(arr[idx][2]));idx++;ping(true)
  if(idx===arr.length){finish();return}
  hint('下一步呢？','What comes next?')
 }
 for(const i of [2,0,1]){
  const [z,e,a]=arr[i],b=document.createElement('button');b.dataset.i=i;b.className='stepCard'
  b.innerHTML=art(a)+pair(z,e);b.onclick=()=>check(b);mat.append(b)
 }
}
function biscuits(mat,row,finish,hint){
 let selected
 const faces=[expressionPic(2),modal.querySelector('.talking,.inHouse')?'<span class="face kid'+(1-who)+'" data-mood="2"></span>':art('captain')]
 mat.innerHTML=faces.map(f=>'<button class="plateFriend">'+f+'<div class="cookiePlate"></div></button>').join('')
 const plates=[...mat.children]
 function drop(i,b){
  if(!b||b.disabled)return
  if(plates[i].lastChild.children.length){hint('另一個盤子還空著。','The other plate is empty.');return}
  b.disabled=true;b.style.opacity=.15;selected=null;plates[i].lastChild.innerHTML=art('cookie')
  if(plates.every(e=>e.lastChild.children.length))finish('一人一塊，謝謝你！','One each. Thank you!')
 }
 for(let i=0;i<2;i++){
  const b=document.createElement('button');b.className='doTile';b.innerHTML=art('cookie');row.append(b)
  b.onpointerdown=e=>{if(!e.isPrimary)return;selected?.classList.remove('chosen');selected=b;b.classList.add('chosen');b.setPointerCapture(e.pointerId)
   b.onpointermove=f=>{b.style.translate=(f.clientX-e.clientX)+'px '+(f.clientY-e.clientY)+'px'}
   b.onpointercancel=()=>{b.style.translate='';b.onpointermove=null}
   b.onpointerup=f=>{b.onpointercancel();plates.forEach((p,j)=>{const r=p.getBoundingClientRect();if(f.clientX>r.left&&f.clientX<r.right&&f.clientY>r.top&&f.clientY<r.bottom)drop(j,b)})}
  }
 }
 plates.forEach((p,i)=>p.onclick=()=>drop(i,selected||row.querySelector('button:not(:disabled)')))
}
function picnic(){
 const dialog=modal.querySelector('.talking')||modal.firstChild
 if(!dialog)return
 const popup=document.createElement('div');popup.className='picnicGame';popup.innerHTML='<h2>'+pair('分點心，一人一塊。','One biscuit each.')+'</h2><div class="doIt"></div><div id="supplyRow"></div><button class="pill">'+pair('返回','Back')+'</button>'
 dialog.append(popup);popup.lastChild.onclick=()=>popup.remove()
 const note=(a,b)=>{popup.firstChild.innerHTML=pair(a,b);speak(a,b)}
 function share(){
  popup.children[1].innerHTML='';popup.children[2].innerHTML=''
  note('分點心，一人一塊。','One biscuit each.')
  biscuits(popup.children[1],popup.children[2],(z,e)=>{
   note(z,e);ping(true)
   const more=document.createElement('button');more.className='pill green';more.innerHTML=pair('收拾餐具','Clear the table')
   popup.children[2].replaceChildren(more)
   more.onclick=()=>{popup.children[1].innerHTML=art('basket');more.remove();note('餐具收好了，謝謝你！','All tidy. Thank you!')}
  },note)
 }
 if(dialog.classList.contains('homeView')){
  note('點心時間！先準備什麼？','What do we do before a snack?')
  steps([['洗手','Wash hands','wash'],['擦乾','Dry hands','towel'],['擺盤子','Set plates','plate']],popup.children[1],popup.children[2],share,note)
 }else share()
}
function rescue(){
 naturePanel(pair('海鳥需要幫忙','A seabird needs help'),'<h2 id="birdNote"></h2><div class="doIt"></div><div id="supplyRow"></div>','rescueBird')
 const words=(a,b)=>{$('birdNote').innerHTML=pair(a,b);speak(a,b)}
 words('遠遠觀察，找大人一起幫忙。','Watch from a distance. Ask a grown-up for help.')
 steps(rescueSteps,modal.querySelector('.doIt'),$('supplyRow'),()=>{
  words('謝謝你通知大人！救援員到了。','Thank you for getting help! The rescuer is here.')
  const p=Family.own();if(!p.helped){p.helped=true;p.pieces.push({type:0,x:50,y:70,room:-1});save();toast(pair('收到花盆，放進收納箱了。','A plant for your home!'))}
  board.querySelector('.lostBird')?.remove()
 },words)
}
return {special,prepare,land,reward,result,picnic,rescue,missionList}
})()


'use strict'
// The conversation is ephemeral. Only explicit hearts go in the journal.
const Feelings=(()=>{
 const D=Discovery
 const picture=i=>`<span class="pose32 girl${who}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></span>`
 const motion=i=>[expressionPic(0),picture(13),picture(6),picture(12)][i]
 const titles=[['今天想和誰玩？','Who would you like to play with?'],['想掛哪一面旗子？','Which flag would you like?'],['想玩什麼？','What would you like to play with?'],['聽聽看，想怎麼動？','Listen. How would you like to move?'],['積木倒了，感覺怎麼樣？','The blocks fell. How do you feel?'],['小雞孵出來了！開心時，想做什麼？','A chick hatched! What do you do when you’re happy?']]
 const colours=['#e7464c','#ffce2d','#328add','#4cbc6c','#ff90bd','#9e66ca','#ff8931','linear-gradient(#ed5454,#ffb42e,#ffee80,#62c06a,#30b5eb,#9f66cb)']
 const flag=i=>`<span class="flag32"><i style="background:${colours[i]}"></i></span>`
 const flagNames=[['紅','Red'],['黃','Yellow'],['藍','Blue'],['綠','Green'],['粉紅','Pink'],['紫','Purple'],['橘','Orange'],['彩虹','Rainbow']]
 const toyNames=[['沙桶','Bucket'],['小船','Boat'],['皮球','Ball'],['風箏','Kite'],['積木','Blocks'],['小熊','Teddy'],['小車','Car'],['拼圖','Puzzle']]
 const toyPicture=i=>[itemArt('bucket'),sprite(2),itemArt('ball'),iconArt('kite'),itemArt('block'),itemArt('bear'),iconArt('car'),'<svg viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="13" fill="#54c4b5"/><path fill="#fcb936" stroke="white" stroke-width="4" d="M6 50H26C6 23 52 23 37 50H50V70C77 49 77 93 50 80V94H17Q6 94 6 80Z"/><path stroke="white" stroke-width="4" fill="#f87c54" d="M50 6V22C23 3 23 49 50 34V50H70C50 74 94 74 81 50H94V16Q94 6 82 6Z"/></svg>'][i]
 const methods=[['聞花，吹風車','Breathe'],['坐一坐','Sit quietly'],['走到樹旁','Step away'],['開心回憶','Happy memories']]
 const feelings=[['生氣','Angry'],['想哭','Sad'],['驚訝','Surprised'],['不確定','Not sure']]
 const urges=[['想摔玩具','Throw it'],['想哭','Cry'],['想坐一坐','Sit quietly'],['想找大人','Find a grown-up']]
 const happy=[['拍手','Clap'],['跳一跳','Jump'],['畫小雞','Draw'],['叫家人來','Tell my family']]
 const facts=[...D.animals.map(a=>a.fact),['兔兔用有力的後腳蹦蹦跳！','Bunnies hop with their strong back legs.'],['小鴨用有蹼的腳划水。','Ducklings paddle with their webbed feet.']]
 const names=[...D.animals.map(a=>a.name),companions[2],companions[3]]
 const pet=i=>i<2||i>=6?`<span class="playPet32 p${i}">${petPic([1,0,,,,,2,3][i])}${i===1?itemArt('ball'):i===0?'<i></i>':''}</span>`:D.animalPic(i)
 const groups=['animals','flags','playthings','calm']
 const pics=[pet,flag,toyPicture,i=>picture([8,6,10,11][i])]
 const labels=[names,flagNames,toyNames,methods]
 const pages=[[1,0,6,7,2,3,4,5],[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6,7]]
 const heart=D.heart
 function list(g){
  const d=player.discovery??={animals:[],music:[],found:[],moods:{}}
  return d[groups[g]]??=[]
 }
 function saved(){
  return groups.map((_,g)=>list(g).map(i=>btn('find-save-'+g+'-'+i,pics[g](i)+pair(...labels[g][i]),'savedPick')).join('')).join('')
 }
 function savedPage(id){
  const [,g,i]=id.split('-').map(Number)
  if(g===3)return method(i)
  topic(g,pages[g].indexOf(i)>3?1:0,i)
 }
 function like(g,i){
  const b=$('like32'),items=list(g)
  const mark=()=>{b.setAttribute('aria-pressed',items.includes(i));b.innerHTML=heart+pair(...(items.includes(i)?['已收藏','Saved']:['喜歡','Like']))}
  mark()
  b.onclick=()=>{
   if(items.includes(i))items.splice(items.indexOf(i),1);else items.push(i)
   mark();save();speak(...(items.includes(i)?['收藏好了！','Saved!']:['移出收藏了。','Removed.']))
  }
 }
 const choices=(ids,art,words)=>ids.map(i=>`<button data-card="${i}"><span class="pic32">${art(i)}</span>${pair(...words[i])}</button>`).join('')
 const hearts='<button class="pill" id="like32"></button>'
 const adult=`<button class="pill" id="adult32">${picture(7)}${pair('找大人','Get help')}</button>`
 const swap=`<button class="pill" id="swap32">↻ ${pair('換一組','More')}</button>`
 const later=`<button class="pill" id="later32">Ⅱ ${pair('等一下','Later')}</button>`
 const unknown=`<button class="pill" id="dunno32">${picture(3)}${pair('還不知道','Not sure')}</button>`
 function layout(line,content,extra='',read=true){
  naturePanel(`<button id="heart32" class="pill">${heart}${pair('認識自己','About me')}</button>`,
   `<div id="question32"></div><div id="cards32">${content}</div><div id="reaction32"></div><div class="miniNav">${extra}${later}</div>`,'feel32')
  dialogue($('question32'),line,who,0,read)
  $('heart32').onclick=menu
  $('later32').onclick=()=>{stopVoice();close();resetView()}
  if($('adult32'))$('adult32').onclick=company
  if($('dunno32'))$('dunno32').onclick=()=>layout(['不知道也沒關係。','It’s okay not to know.'],picture(3))
 }
 const wireCards=(fn,parent=$('cards32'))=>parent.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>fn(+b.dataset.card))
 const row=(art,names)=>choices([0,1,2,3],art,names)
 const topicPic=i=>[pet(1),flag(7),toyPicture(2),D.note,picture(0),picture(12)][i]
 function mark(){
  if(screen!=='land')return
  const r=player.round;r.invited??=[];if(!r.invited.includes(island))r.invited.push(island)
  r.chatAt=r.used;save()
 }
 function menu(){
  mark()
  layout(['今天想聊什麼？','What shall we talk about?'],choices([0,1],i=>i?picture(2):pet(1),[['我喜歡','I like'],['我的心情','My feelings']]))
  wireCards(i=>{
   const set=i?[4,5]:[0,1,2,3]
   layout(i?['想聊哪一件事？','Which story?']:['你喜歡什麼？','What do you like?'],choices(set,topicPic,[['動物','Animals'],['顏色','Colours'],['玩具','Toys'],['音樂','Music'],['積木倒了','Fallen blocks'],['小雞出生','New chick']]),i?'<button class="pill" id="quiet32">'+picture(8)+pair('靜一靜','Calm')+'</button>':'')
   wireCards(topic)
   if(i)$('quiet32').onclick=calm
  })
 }
 function topic(g,page=0,selected){
  if(g===4)return emotions()
  if(g===5)return joy()
  if(g===3)return D.library('music',selected??-1)
  const ids=pages[g].slice(4*page,4*page+4)
  layout(titles[g],choices(ids,pics[g],labels[g]),swap+unknown,selected==null)
  $('swap32').onclick=()=>topic(g,1-page)
  const preview=i=>{
   const name=labels[g][i]
   const word=g===0?facts[i]:g===1?[name[0]+'色的旗子掛好了！',name[1]+' flag up!']:[['裝沙子','乘風出海','滾一滾','飛高高','疊高高','抱一抱','開車囉','拼一拼'][i]+'！',['Fill the bucket!','Set sail!','Roll the ball!','Fly high!','Stack the blocks!','A teddy hug!','Let’s drive!','Fit the pieces!'][i]]
   for(const b of $('cards32').children)b.setAttribute('aria-pressed',+b.dataset.card===i)
   $('reaction32').innerHTML=`<span class="try32 try${g}-${i}">${pics[g](i)}</span>${hearts}${g===0&&i<6?btn('find-animal-'+i,'<span class="lens32"></span>'+pair('找一找','Look'),'pill green'):''}`
   dialogue($('question32'),word,who,2);like(g,i)
  }
  wireCards(preview)
  if(selected!=null)preview(selected)
 }
 function emotions(){
  layout(titles[4],row(picture,feelings),'<span class="blocks32">'+itemArt('block')+itemArt('block')+'</span>')
  wireCards(i=>{
   if(!i)return angry()
   layout([['',''],['難過時可以哭一哭。','It’s okay to cry.'],['突然倒下來，嚇了一跳！','That was a surprise!'],['不知道也沒關係。','It’s okay not to know.']][i],picture(i),'<button class="pill" id="quiet32">'+picture(8)+pair('靜一靜','Calm')+'</button>'+adult)
   $('quiet32').onclick=calm
  })
 }
 function joy(){
  layout(titles[5],row(i=>picture(i+12),happy),'<button class="pill" id="other32">'+itemArt('chick')+pair('其他感覺','Other feelings')+'</button>')
  $('other32').onclick=()=>{layout(['小雞出生了，感覺怎麼樣？','How do you feel about the chick?'],row(picture,feelings));wireCards(i=>i?calm():angry())}
  wireCards(i=>{
   layout([happy[i][0]+'！',happy[i][1]+'!'],'<span class="act32 act'+i+'">'+picture(i+12)+'</span>'+itemArt('chick'),swap)
   $('swap32').onclick=joy
  })
 }
 function angry(){
  layout(['生氣時，你想做什麼？','What do you feel like doing when you’re angry?'],row(i=>picture(i+4),urges))
  wireCards(i=>[putDown,calm,()=>method(1),company][i]())
 }
 function putDown(){
  layout(['你好生氣喔。','You feel really angry.'],picture(4)+'<button id="softBlock">'+itemArt('block')+'</button><button id="softMat" aria-label="軟墊 / Cushion"><i></i></button>',adult)
  const mat=$('softMat'),block=$('softBlock')
  const cue=()=>{if(mat.isConnected&&!mat.done)dialogue($('question32'),['先把玩具輕輕放下。','Let’s put the toy down gently.'])}
  const check=()=>{if(mat.isConnected&&!mat.done)speakingNow?setTimeout(check,240):cue()}
  setTimeout(check,1400)
  function put(){
   if(mat.done)return
   mat.done=true;mat.append(block);block.disabled=true
   setTimeout(()=>{if(mat.isConnected)calm()},660)
  }
  mat.onclick=put;touchDeliver(block,[mat],put,put)
 }
 function calm(){
  layout(['想試試哪一個？','What would you like to try?'],row(pics[3],methods),adult)
  wireCards(method)
 }
 function company(){layout(['找一位你信任的大人陪你吧。','Let’s find a grown-up you trust.'],picture(7),swap);$('swap32').onclick=calm}
 function method(i){
  const wind=`<button id="wind32" aria-label="吹風車 / Blow">${picture(9)}<i></i></button>`
  const prompt=[['聞一聞花香，再慢慢吹風車。','Smell the flower. Blow gently.'],['在軟墊坐一會兒。','Let’s sit quietly.'],['慢慢走到安全的地方。','Walk to a safe spot.'],['想想開心的事。','Think of a happy time.']][i]
  layout(prompt,i?pics[3](i):'<span class="inhale32">'+picture(8)+'</span>'+wind,hearts+'<button class="pill green" id="next32">➜ '+pair('現在呢？','How about now?')+'</button>'+adult)
  like(3,i)
  $('next32').onclick=checkIn
  if(!i){
   const b=$('wind32')
   b.onclick=()=>{
    if(b.disabled)return
    b.disabled=true;b.classList.add('blow32')
    dialogue($('question32'),['慢慢吹……','Blow slowly…'])
    setTimeout(()=>{if(b.isConnected)checkIn()},3000)
   }
  }
 }
 function checkIn(){
  layout(['現在感覺怎麼樣？','How do you feel now?'],choices([0,1,2],i=>[expressionPic(0),picture(0),picture(7)][i],[['好一點','A little better'],['還是很氣','Still angry'],['想找人陪','Stay with me']]),swap)
  $('swap32').onclick=calm
  wireCards(i=>{
   if(i===2)return company()
   layout(i?['還生氣也沒關係。','It’s okay to still feel angry.']:['謝謝你告訴我。','Thank you for telling me.'],i?picture(0):picture(6),swap+adult)
   $('swap32').onclick=calm
  })
 }
 function invite(inside,age){
  const r=player.round,g=island
  if(r.invited?.includes(g)||r.chatAt!=null&&r.used-r.chatAt<300000)return false
  mark();IslandDay.pause()
  const el=document.createElement('aside')
  el.id='invite32';el.expiry=age+15000
  el.innerHTML=`<div></div><button class="pill" id="inviteYes">${topicPic(g)}${pair('聊聊','Let’s see')} ›</button>${later}`
  if(inside)modal.querySelector('header').after(el)
  else{
   ui.append(el)
   const hero=$('hero').getBoundingClientRect()
   if(hero.top<el.getBoundingClientRect().bottom)el.classList.add('low32')
  }
  dialogue(el.firstChild,titles[g])
  $('later32').onclick=()=>{stopVoice();el.remove()}
  $('inviteYes').onclick=()=>{
   const d=player.discovery??={animals:[],music:[],found:[],moods:{}}
   d.nextPage??={}
   const page=d.nextPage[g]||0;d.nextPage[g]=1-page;save()
   el.remove();topic(g,page,g===3?3:undefined)
  }
  return true
 }
 return {invite,menu,saved,savedPage,topic,motion}
})()

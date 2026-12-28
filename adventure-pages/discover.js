'use strict'
// Visits are independent of numbered stations. Only an explicit heart is a favourite.
const Discovery=(()=>{
 const heart='<svg class="wantHeart" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="#be4362" stroke-width="2" d="M16 28C12 25 2 18 2 10A7.7 7.7 0 0 1 16 6a7.7 7.7 0 0 1 14 4c0 8-10 15-14 18Z"/></svg>'
 const note='<svg class="noteMark" viewBox="0 0 36 36" aria-hidden="true"><path fill="currentColor" d="M10 7L32 2V26a6 5-17 1 1-4-5V11l-14 3v16a6 5-17 1 1-4-5z"/></svg>'
 const animals=[
  {name:['小貓','Kitten'],ask:['點點小貓的耳朵。','Tap the kitten’s ears.'],fact:['小貓會轉動耳朵，聽聽聲音從哪裡來。','A kitten turns its ears to find where a sound comes from.'],spots:[[23,34,14,17],[39,22,13,15]]},
  {name:['小狗','Puppy'],ask:['小狗用哪裡聞花香？','What does the puppy use to smell the flower?'],fact:['小狗用鼻子嗅一嗅，跟著氣味找東西。','A puppy sniffs with its nose to follow a scent.'],spots:[[76,60,14,14]]},
  {name:['海豚','Dolphin'],ask:['找找海豚的尾巴。','Find the dolphin’s tail.'],fact:['海豚上下擺動尾巴，向前游。','A dolphin moves its tail up and down to swim.'],spots:[[21,74,20,16]]},
  {name:['海龜','Sea turtle'],ask:['摸摸海龜的殼。','Tap the turtle’s shell.'],fact:['背上的殼保護海龜。牠會游到水面呼吸。','The shell protects the turtle. It swims up for air.'],spots:[[36,37,30,16]]},
  {name:['老虎','Tiger'],ask:['找找老虎身上的黑條紋。','Find the black stripes on the tiger’s body.'],fact:['老虎輕輕走進草叢，條紋讓牠不容易被發現。','A tiger walks quietly. Its stripes help it hide in grass.'],spots:[[38,33,21,24],[65,48,15,12],[77,20,17,13],[13,47,11,11],[27,57,10,11],[61,73,11,13]]},
  {name:['獅子','Lion'],ask:['找找公獅脖子上的鬃毛。','Find the lion’s mane around his neck.'],fact:['這頭公獅有蓬鬆的鬃毛。獅子常和家人一起生活。','This lion has a fluffy mane. Lions often live in family groups.'],spots:[[24,43,15,31],[44,59,20,16],[36,19,23,12],[59,33,10,22]]}
 ]
 const tunes=[['水滴叮咚','Raindrops'],['森林腳步','Forest steps'],['海邊彈奏','Seaside strings'],['雲朵飄飄','Floating clouds'],['城堡號角','Castle horns'],['牧場散步','Farm stroll']]
 const moods=[['搖一搖','Sway'],['跳一跳','Jump'],['休息','Rest']]
 const choices=()=>player.discovery??={animals:[],music:[],found:[],moods:{}}
 const animalPic=i=>`<span class="animalPic" aria-hidden="true" style="--col:${i%3*50}%;--row:${i<3?0:100}%"></span>`
 const fav=(kind,i)=>choices()[kind].includes(i)
 function dock(){
  $('outfit').insertAdjacentHTML('beforeend',
    btn('find-animals',heart+pair('喜歡什麼','Favourites'),'pill interestBtn')+
    btn('find-boat',sprite(2)+pair('搭船','Boat'),'pill leaveBtn')+
    btn('find-air',iconArt('ship')+pair('搭飛船','Airship'),'pill leaveBtn'))
 }
 function routes(air){
  const words=air?['想搭飛船去哪裡？','Where shall we fly?']:['想搭船去哪裡？','Where shall we sail?']
  const list=destinations.map((d,i)=>i===island?'':fieldBtn((air?'air-':'sea-')+i,`<span class="islandView scene${i}"></span>`+pair(d,english[d]),'postcard')).join('')
  naturePanel(pair(...words),`<div class="tripChoices">${list}<button class="changeTrip" data-act="find-${air?'boat':'air'}">${air?sprite(2):iconArt('ship')}${air?pair('改搭船','Switch to boat'):pair('改搭飛船','Switch to airship')}</button></div>`,'routeBook')
  speak(...words)
 }
 function summary(){
  const d=choices()
  const pets=d.animals.map(i=>btn('find-animal-'+i,animalPic(i)+pair(...animals[i].name),'savedPick')).join('')
  const songs=d.music.map(i=>{
   const m=moods[d.moods[i]]
   return btn('find-song-'+i,`<span class="songThumb scene${i}">${note}</span>`+pair(...tunes[i])+(m?pair(...m):''),'savedPick')
  }).join('')
  return `<div class="myFaves">${btn('find-animals',heart+pair('我的最愛','My favourites'),'savedPick')}${pets}${songs}</div>`
 }
 function action(id){
  if(!start())return
  if(id==='air'||id==='boat')routes(id==='air')
  if(id==='animals'||id==='music')library(id)
  const [kind,index]=id.split('-')
  if(kind==='animal')meetAnimal(+index)
  if(kind==='song')library('music',+index)
 }
 const mark=(kind,i)=>fav(kind,i)?heart:''
 const favouriteButton=(kind,i)=>`<button class="pill careHeart" aria-pressed="${fav(kind,i)}">${heart}${pair('喜歡','Like')}</button>`
 function bindHeart(kind,i){
  const b=modal.querySelector('.careHeart')
  b.onclick=()=>{
   const d=choices(),on=!fav(kind,i)
   if(on)d[kind].push(i)
   else d[kind]=d[kind].filter(n=>n!==i)
   save()
   b.setAttribute('aria-pressed',on)
   const badge=modal.querySelector('[data-pick="'+i+'"] .favMark')
   if(badge)badge.innerHTML=mark(kind,i)
   if(!source)speak(...(on?['我喜歡！','I like it!']:['先收起來。','Removed from favourites.']))
  }
 }
 function library(kind,selected=-1){
  const music=kind==='music',d=choices()
  const words=music?['聽一聽，喜歡就點愛心。','Listen. Tap the heart if you like a tune.']:['想先認識哪一隻動物？','Which animal shall we meet?']
  const tabs=btn('find-animals',petPic(1)+pair('動物','Animals'),'pill'+(music?'':' green'))+
    btn('find-music',note+pair('音樂','Music'),'pill'+(music?' green':''))
  const grid=(music?tunes:animals).map((v,i)=>{
   const title=music?v:v.name
   const image=music?`<span class="tuneArt scene${i}"><span class="playDisc">${note}</span></span>`:animalPic(i)
   const checked=!music&&d.found.includes(i)
   return `<button class="pickCard" data-pick="${i}" aria-pressed="false">${image}<span class="favMark">${mark(kind,i)}</span>
    ${checked?'<i>✓</i>':''}${pair(...title)}</button>`
  }).join('')
  naturePanel(`<div class="interestTabs">${tabs}</div>`,`<div class="pickGrid">${grid}</div><div id="listenBar"></div>`,'discovery '+(music?'tunes':'animals'))
  for(const b of modal.querySelectorAll('[data-pick]'))b.onclick=()=>music?hear(+b.dataset.pick):meetAnimal(+b.dataset.pick)
  if(music&&selected>=0){hear(selected);return}
  $('listenBar').innerHTML=`<div class="smallAsk">${expressionPic(0)}${pair(...words)}</div>`
  speak(...words)
 }
 let demoTimer=0,source=null,playId=0
 function stop(){
  clearTimeout(demoTimer)
  playId++
  if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
  modal.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'))
 }
 function meetAnimal(i){
  const a=animals[i],d=choices()
  naturePanel(pair(...a.name),`<div class="animalLesson">
   <button id="findPart" aria-label="${a.ask.join(' ')}">${animalPic(i)}<i style="left:${a.spots[0][0]}%;top:${a.spots[0][1]}%"></i></button>
   <div class="animalWords"><div class="smallAsk">${expressionPic(0)}<div id="listenLine" aria-live="polite">${pair(...a.ask)}</div></div>
   <div class="row"><button id="sayFact" class="circle" aria-label="再聽一次 / Replay">${icon('sound')}</button>${favouriteButton('animals',i)}</div>
   <div class="row">${btn('find-animals',pair('看其他動物','All animals'),'pill')}<button class="pill gold" id="nextFriend">${pair('下一隻','Next')} ›</button></div>
   </div></div>`,'discovery wildlife')
  const target=$('findPart')
  let done=false
  const repeat=()=>speak(...(done?a.fact:a.ask))
  const cue=()=>{if(!done)target.classList.add('hintSpot')}
  $('sayFact').onclick=repeat
  $('nextFriend').onclick=()=>meetAnimal((i+1)%animals.length)
  bindHeart('animals',i)
  target.onclick=e=>{
   if(done){repeat();return}
   const r=target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100
   const hit=a.spots.find(([cx,cy,w,h])=>((cx-x)/w)**2+((cy-y)/h)**2<=1)
   if(!hit&&e.detail){cue();repeat();return}
   clearTimeout(demoTimer);done=true
   target.classList.remove('hintSpot');target.classList.add('partDone')
   if(hit){target.lastElementChild.style.left=hit[0]+'%';target.lastElementChild.style.top=hit[1]+'%'}
   const first=!d.found.includes(i)
   let bonus=''
   if(first&&remaining()){
    d.found.push(i)
    const added=award();save();refreshClock()
    bonus=`<div class="findPrize">${goodsArt(6)} +1 ${added?' · +'+added+' s':''}</div>`
   }
   $('listenLine').innerHTML=pair(...a.fact)+bonus
   repeat()
  }
  demoTimer=setTimeout(cue,6500)
  repeat()
 }
 // Audition the six original island tracks in isolation. Dispose of both
 // in-flight decodes and live audio on navigation, hiding or profile change.
 async function play(key,el){
  stop();stopVoice();stopClips()
  const id=playId,vol=volumeOf('fx')
  if(!prefs().listen||!vol||!enableAudio()){
   $('listenBar').innerHTML=pair('請開啟聲音、音效和聽力遊戲。','Turn on sound, effects and listening games.')+btn('audio',pair('聲音設定','Settings'),'pill gold')
   return
  }
  const hz={low:262,mid:392,high:523}[key]
  const data=hz?null:await clip(key)
  if(id!==playId||!el.isConnected||!visible)return
  if(!hz&&!data){toast(pair('再點一次試試。','Tap to try again.'));return}
  const gain=audio.createGain(),now=audio.currentTime,duration=hz ? .72 : Math.min(7,data.duration)
  if(hz){
   // Single pitches for comparison, with a gentle attack and release.
   source=audio.createOscillator();source.frequency.value=hz
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(vol*.19,now+.018)
   gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
  }else{
   source=audio.createBufferSource();source.buffer=data
   gain.gain.setValueAtTime(vol,now);gain.gain.setValueAtTime(vol,now+duration*.83)
   gain.gain.linearRampToValueAtTime(0,now+duration)
  }
  source.connect(gain);gain.connect(audio.destination)
  el.classList.add('playing')
  source.onended=()=>{
   if(id!==playId)return
   el.classList.remove('playing');source=null
   if(!hz&&visible&&el.isConnected&&!speakingNow){
    const m=moods[choices().moods[+el.dataset.pick]]
    speak(...(m||['聽完這首曲子，想搖一搖、跳一跳，還是休息？','Do you want to sway, jump, or rest?']))
   }
  }
  source.start(now);source.stop(now+duration)
 }
 function hear(i){
  const d=choices(),bar=$('listenBar')
  const tile=modal.querySelector('[data-pick="'+i+'"]')
  for(const b of modal.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',b===tile)
  const keys=['low','mid','high'].map((k,j)=>`<button class="pianoKey" data-note="${k}"><span style="--up:${j*5}px">${note}</span>${pair(...toneLabel[k])}</button>`).join('')
  const moves=moods.map((m,j)=>`<button data-mood-choice="${j}" aria-pressed="${d.moods[i]===j}">${expressionPic([0,2,1][j])}${pair(...m)}</button>`).join('')
  bar.innerHTML=`<div class="tuneRow"><button class="circle" id="reListen" aria-label="再聽一次 / Replay">${icon('sound')}</button>${favouriteButton('music',i)}<span class="tuneQ">${pair('你想怎麼動？','How do you feel?')}</span>${moves}</div>
  <div class="noteRow">${pair('試試高低音','Try the notes')}${keys}</div>`
  bindHeart('music',i)
  const sample=()=>play('isle'+i,tile)
  $('reListen').onclick=sample
  for(const b of bar.querySelectorAll('[data-mood-choice]'))b.onclick=()=>{
   const m=+b.dataset.moodChoice
   for(const el of bar.querySelectorAll('[data-mood-choice]'))el.setAttribute('aria-pressed',el===b)
   d.moods[i]=m;save()
   if(!source)speak(...moods[m])
  }
  for(const b of bar.querySelectorAll('[data-note]'))b.onclick=()=>play(b.dataset.note,b)
  sample()
 }
 return {dock,summary,stop,action}
})()

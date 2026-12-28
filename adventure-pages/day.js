'use strict'
// Keep the actual line on the replay button. The visible name is never a speech prefix.
function dialogue(host,line,kid=who,mood=0,read=true){
 const pic=kid==='pet'?friend('callPet'):`<span class="face kid${kid}" data-mood="${mood}"></span>`
 host.innerHTML=`<div class="speech32"><button type="button" aria-label="重聽 / Replay">${pic}${icon('sound')}</button>${pair(...line)}</div>`
 const listen=()=>speak(...line)
 host.querySelector('button').onclick=listen
 if(read)listen()
}
const IslandDay=(()=>{
 let idle=0,age=0,interval=10000,delay=1200,pins=[],walking=false,walkId,step=0,cottage=0
 const shoe=`<span class="shoes32">${itemArt('shoe')}${itemArt('shoe')}<svg viewBox="0 0 50 45"><path fill="none" stroke="#864928" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 10" d="M31 39Q59 17 21 13L8 4"/></svg></span>`
 const symbol={
  browse:'<path d="M11 11L4 33H22L18 11ZM27 11L23 33H41L34 11Z" fill="#276988"/><g stroke="#163b5a" stroke-width="4" fill="#baf7ff"><circle cx="13" cy="32" r="9"/><circle cx="32" cy="32" r="9"/></g>',
  ears:'<path stroke="#ac5a37" stroke-width="3" fill="#ffd59b" d="M8 19C7-6 45 1 36 23C34 29 29 28 28 35C26 45 11 43 13 32M16 19C17 9 30 12 28 19Q28 26 21 27"/>',
  lab:'<path stroke="#116279" stroke-width="3" fill="#74dacf" d="M16 5H29V18L40 36Q42 41 36 41H8Q1 41 5 34L16 18ZM11 25Q19 20 34 27"/><circle cx="23" cy="33" r="4" fill="white"/>'
 }
 function mount(){
  age=idle=cottage=0;delay=1500;walking=false;clearTimeout(walkId)
  pins=order.map(i=>board.querySelector('[data-act="q'+i+'"]'))
  const b=document.createElement('button')
  b.className='pill';b.id='walk32';b.innerHTML=shoe+pair('隨處走走','Take a walk')
  $('outfit').insertBefore(b,$('outfit').querySelector('.interestBtn'))
  b.onclick=()=>walking?stop():stroll()
  const tools=$('fieldDock')
  for(const [key,d] of Object.entries(symbol))tools.querySelector('[data-act=x-'+key+']')?.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 45 45" width="30">'+d+'</svg>')
  tools.querySelector('[data-act=fam-care]').insertAdjacentHTML('afterbegin',iconArt('gull'))
  tools.querySelector('[data-act=fam-stories]').insertAdjacentHTML('afterbegin',icon('star'))
  tools.insertAdjacentHTML('beforeend',btn('life-write',goodsArt(10)+pair('練習本','Trace'),'pill')+'<button id="bag32" class="pill">'+itemArt('basket')+pair('我的物品','My things')+'</button>')
  $('bag32').onclick=()=>Market.open(true)
  needsSync()
 }
 function needsSync(){if($('marketBtn'))updateNeeds()}
 function stop(){
  if(!walking)return
  walking=false;clearTimeout(walkId)
  if(screen!=='land')return
  if(moving){
   cancelAnimationFrame(frame);moving=false
   board.classList.remove('onRoute')
   $('hero')?.classList.remove('walking','onFoot');$('buddy')?.classList.remove('walking')
   Family.record('isle',{island,x:feet[0],y:feet[1]})
  }
  const b=$('walk32')
  if(b){b.classList.remove('green');b.innerHTML=shoe+pair('隨處走走','Take a walk')}
 }
 function stroll(){
  if(moving||screen!=='land'||modal.firstChild||!remaining())return stop()
  walking=true;pause()
  const b=$('walk32')
  b.classList.add('green');b.innerHTML=shoe+pair('停下來','Stop')
  const paths=[[35,49],[26,56],[42,62],[58,57],[76,51],[64,45],[48,49]]
  let to=paths[step++%paths.length]
  if(distance(feet,to)<9)to=paths[step++%paths.length]
  walkTo(to,()=>{if(walking)walkId=setTimeout(stroll,620)},false,true)
 }
 function pause(){
  idle=0
  for(const b of pins)b?.classList.remove('lit32')
  if(age>3000)delay=interval
  if($('invite32'))$('invite32').remove()
 }
 document.addEventListener('pointerdown',e=>{
  if(screen!=='land'||e.target.closest('#invite32'))return
  if(!e.target.closest('#walk32'))stop()
  pause()
 },true)
 function tick(dt){
  if(screen!=='land'){walking=false;clearTimeout(walkId);return}
  age+=dt
  if($('invite32')){
   if(moving||remaining()<=300000||$('careNote')||$('nudge')||$('invite32').expiry<age)pause()
   return
  }
  const petRoom=!!modal.querySelector('.petGrid')
  if(!petRoom)cottage=0
  if(moving||walking||speakingNow||handsBusy()||fingers.size||$('careNote')||$('nudge')||$('roadName')||$('fieldDock')?.classList.contains('opened')||modal.firstChild&&!petRoom){
   pause();return
  }
  if(petRoom)cottage+=dt
  else idle+=dt
  if(remaining()>300000&&(petRoom?cottage>=1500:age>=8500&&idle>1700)&&Feelings.invite(petRoom,age))return
  if(petRoom)return
  const t=(idle-delay)%interval
  pins.forEach((b,j)=>b?.classList.toggle('lit32',shortMotion||t>=j*250&&t<1500+j*250))
 }
 function hello(){dialogue($('waveHello').parentNode,['你好！','Hello!'],who,2)}
 return {mount,tick,pause,hello,setIntervalForTest:n=>{if(testMode&&[5,10].includes(n)){interval=n*1000;delay=interval;pause()}}}
})()

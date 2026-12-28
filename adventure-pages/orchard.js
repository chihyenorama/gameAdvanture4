'use strict'
const Orchard=(()=>{
 const order=[0,1,8],state=()=>player.appleCard??={counted:false,done:[]}
 const word=()=>`<strong class="word32"><svg viewBox="34 60 131 122">${tracings[8][3].map(d=>'<path fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" d="'+d+'"/>').join('')}</svg>pple</strong>`
 const apples=(n=2,button=false)=>`<div class="basket32">${itemArt('basket')}<span>${Array.from({length:n},(_,i)=>button?'<button data-fruit="'+i+'">'+itemArt('apple')+'</button>':itemArt('apple')).join('')}</span></div>`
 const caption=i=>`<div class="label32 glyph${i}">${apples()}${i===8?word():'<b>1 + 1 = 2</b>'}</div>`
 const cues=[['一顆蘋果，描一個一。','One apple. Trace one.'],['兩顆蘋果，描一個二。','Two apples. Trace two.'],['蘋果。一起描小寫 a。','Apple starts with a. Trace a.']]
 function say(i){speak(...cues[order.indexOf(i)])}
 function begin(q,head){
  q.apple=true
  const s=state()
  if(s.counted&&s.done.length<3)return resume()
  const bar=head.split('<h2')[0].replace(circle('read','sound','念題目'),'')
  function scene(added=false){
   const tree=`<div class="tree32">${itemArt('sprout')}<button id="pickApple">${itemArt('apple')}${handDrawing()}</button></div>`
   const cards=[1,2,3].map(n=>`<button data-amount="${n}">${repeat(itemArt('apple'),n).join('')}</button>`).join('')
   panel(bar+`<div id="orchardAsk"></div><div class="lawn32">${added?'':tree}${apples(added?2:1,added)}</div><div id="answer32">${added?cards:''}</div>`)
   modal.firstChild.classList.add('apple32');modal.classList.add('onIsland')
   const ask=words=>{[q.zh,q.en]=words;dialogue($('orchardAsk'),words)}
   if(!added){
    ask(['已經有一顆了，再放一顆吧！','One apple. Add one more!'])
    const a=$('pickApple'),b=modal.querySelector('.basket32')
    function drop(){
     if(a.disabled)return
     a.disabled=true
     const rect=a.getBoundingClientRect(),dest=b.getBoundingClientRect()
     if(!shortMotion)a.animate([{translate:'0'},{translate:(dest.x+dest.width*.55-rect.x)+'px '+(dest.y-rect.y)+'px'}],{duration:400,fill:'forwards'})
     setTimeout(()=>{if(a.isConnected)scene(true)},shortMotion?10:410)
    }
    touchDeliver(a,[b],drop,drop);return
   }
   ask(['現在有幾顆蘋果？','How many apples are there now?'])
   const fruit=[...modal.querySelectorAll('[data-fruit]')]
   let n=0
   for(const a of fruit)a.onclick=()=>{
    if(n===2){n=0;fruit.forEach(f=>{f.classList.remove('counted');f.removeAttribute('data-count')})}
    if(a.dataset.count)return
    a.dataset.count=++n;a.classList.add('counted');speak(...(n===1?['一','One']:['二','Two']))
   }
   for(const b of modal.querySelectorAll('[data-amount]'))b.onclick=()=>{
    if(+b.dataset.amount!==2){
     ask(['我們再數一次，一，二。','Let’s count again. One, two.'])
     fruit.forEach((a,i)=>a.animate([{filter:'brightness(1)'},{filter:'drop-shadow(0 0 14px gold) brightness(1.3)',scale:shortMotion?1:1.22},{filter:'none'}],{duration:750,delay:i*760}));return
    }
    if(s.counted&&s.done.length===3){q.rehearsal=[]}
    s.counted=true;save()
    const row=$('answer32')
    row.innerHTML='<b>1 + 1 = 2</b><button class="pill green" id="startCard">'+goodsArt(10)+pair('做小卡','Make a card')+' ›</button>'
    ask(['一加一等於二！','One plus one is two!'])
    $('startCard').onclick=resume
    setTimeout(()=>{if(row.isConnected)resume()},2300)
   }
  }
  scene()
 }
 function resume(){
  const i=order.find(i=>!(question.rehearsal||state().done).includes(i))
  if(i==null)return finish(false)
  trace(i,true)
 }
 function bind(i){
  const next=$('nextGlyph'),skip=modal.querySelector('[data-act=back]')
  next.disabled=true
  next.onclick=resume
  skip.removeAttribute('data-act')
  skip.id='laterGlyph'
  skip.innerHTML=goodsArt(10)+pair('稍後再練','Later')
  skip.onclick=()=>finish(true)
  const badge=modal.querySelector('.kidBadge')
  badge.innerHTML='<button id="repeat32">'+expressionPic(1)+'</button>'+pair(...cues[order.indexOf(i)])
  $('repeat32').onclick=()=>say(i)
  $('wipe').insertAdjacentHTML('afterbegin','↻ ')
  $('copyDemo').insertAdjacentHTML('afterbegin',handDrawing())
  const svg=$('copybook')
  svg.insertAdjacentHTML('beforeend','<g id="finger32">'+handDrawing().replace('<svg ','<svg x="-15" y="-5" ')+'</g>')
  const pen=$('pencil'),hand=$('finger32')
  const track=()=>{hand.style.display=pen.style.display;hand.setAttribute('transform','translate('+pen.getAttribute('cx')+' '+pen.getAttribute('cy')+')')}
  new MutationObserver(track).observe(pen,{attributes:true})
 }
 function traced(i){
  const s=state()
  if(!s.done.includes(i))s.done.push(i)
  question.rehearsal?.push(i)
  $('nextGlyph').disabled=false
  $('nextGlyph').innerHTML=pair('下一步','Next')+' ›'
  modal.querySelector('.label32').classList.add('written')
 }
 function finish(later){
  const line=later?['先把蘋果帶走，下次再描。','Take the apples. We can trace later.']:['野餐卡做好了！','Our picnic card is ready!']
  naturePanel(pair('摘蘋果去野餐','Pick a picnic'),`<div id="orchardAsk"></div><div class="lawn32 final32">${apples()}<div>${later?goodsArt(10):word()}<b>1 + 1 = 2</b></div></div><button class="pill green" id="cardDone">${itemArt('basket')}${pair('帶去野餐','Pack for our picnic')} ›</button>`,'apple32')
  modal.classList.add('onIsland')
  dialogue($('orchardAsk'),line,who,2)
  $('cardDone').onclick=win
 }
 function replay(){
  panel(`<h2>${pair('小卡已收好！','Card packed!')}</h2>${btn('slot1',pair('下一題','Next question'),'action green')}${btn('back',pair('繼續探索','Explore'),'action')}`)
 }
 return {begin,caption,say,bind,traced,replay}
})()

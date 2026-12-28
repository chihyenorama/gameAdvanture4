'use strict'
const Voyage=(()=>{
// Safety is rehearsed on shore, without points or a time penalty.
const vest=air=>`<svg viewBox="0 0 120 120" aria-hidden="true">${air?'<rect x="4" y="20" rx="15" width="112" height="80" fill="#174d64"/><path d="M20 24L95 98M100 24L20 98" stroke="#f7cc65" stroke-width="14"/>':'<path d="M8 38L27 8L47 10Q60 53 73 10L93 8L112 38L100 53L109 104Q63 118 11 104L20 53Z" fill="#ff7f29" stroke="#a33b21" stroke-width="4"/><path d="M31 24L42 49M89 24L78 49" stroke="#fff7bd" stroke-width="12"/><path d="M60 38V109" stroke="#ad4521" stroke-width="5"/>'}<path d="M13 72H107" stroke="#253f59" stroke-width="12"/><rect x="46" y="60" width="28" height="23" rx="5" fill="#ffda75" stroke="#65402d" stroke-width="4"/></svg>`
function boarding(i,air){
 const steps=air?[['繫好安全帶','Put on your seat belt.'],['按下搭扣','Click the buckle.'],['請大人檢查，準備起飛！','Ask a grown-up to check. Ready to fly!']]:[['把救生衣穿上','Put on your lifejacket.'],['扣好救生衣','Fasten your lifejacket.'],['請船長檢查，準備上船！','Ask the captain to check before boarding.']]
 naturePanel(pair(destinations[i],english[destinations[i]]),`<h2 id="equipLine"></h2><div class="safetyDeck ${air?'sceneAir':'sceneSea'}"><button id="tryVest" aria-label="${kids[who]}">${sprite(who)}</button><button id="vest" aria-label="${steps[0][0]}">${vest(air)}</button></div><button id="equip" class="action green"></button>`,'boarding')
 let step=0
 const equip=$('equip'),item=$('vest'),model=$('tryVest')
 function render(){
  const words=steps[step]
  $('equipLine').innerHTML=pair(...words);speak(...words)
  equip.innerHTML=pair(...[['穿戴','Put on'],['扣好','Buckle up'],['檢查並出發','Check and go']][step])
  if(step){model.classList.add('dressed');model.insertAdjacentHTML('beforeend',step===1?vest(air):'<b>✓</b>');item.hidden=true}
 }
 const advance=()=>{if(!equip.isConnected||!remaining())return;ping(true);if(step===2){depart(i,air);return}step++;render()}
 render()
 equip.onclick=model.onclick=advance
 item.onpointerdown=e=>{if(!e.isPrimary)return;item.setPointerCapture(e.pointerId);const x=e.clientX,y=e.clientY
 item.onpointermove=f=>{item.style.translate=(f.clientX-x)+'px '+(f.clientY-y)+'px'}
 item.onpointercancel=()=>{item.style.translate='';item.onpointermove=null}
 item.onpointerup=f=>{
  item.onpointercancel()
  const r=model.getBoundingClientRect()
  if(Math.hypot(f.clientX-x,f.clientY-y)<12||f.clientX>=r.left&&f.clientX<=r.right&&f.clientY>=r.top&&f.clientY<=r.bottom)advance()
 }}
 item.onclick=e=>{if(!e.detail&&!step)advance()}
}
function approach(){crossing?.sailTo?.('spot')}
function mount(){
 const {i,air,list,at}=trip,k=trip.k,sea=board.querySelector('.vista'),fish=sea.querySelector('.sighting')
 Family.record(air?'air':'sea',{island:i})
 const route=crossing={paused:false,frame:0}
 trip.pace=0
 const pet=petSet(),craft=sea.querySelector('.rideCraft')
 let high=!!trip.down,celebrate=0,angle=high?1:0
 sea.classList.add('voyage','helming')
 if(!air)craft.remove()
 sea.insertAdjacentHTML('afterbegin',`<canvas class="waterCanvas"></canvas>
 <button aria-label="${destinations[i]}" class="approach toPort" style="--x:${i%4*100/3}%;--y:${i>3?100:0}%"></button>
 <button id="helm" aria-label="掌舵 · Steer"></button>${air?'<div class="cloudLayer">'+[0,1,2,3].map((_,j)=>'<i style="top:'+(15+j*19)+'%;animation-delay:-'+j*8+'s">'+goodsArt(11)+'</i>').join('')+'</div>':''}`)
 const canvas=sea.querySelector('canvas'),c=canvas.getContext('2d'),helm=$('helm'),port=sea.querySelector('.toPort')
 const dock=ui.querySelector('.travelDock')
 dock.innerHTML=`<button id="viewToggle" class="pill" data-act="life-view"></button>${air?btn('life-above',pair('找地標','Find it'),'pill'):''}<button id="pauseWay" class="pill" data-act="life-pause">${pair('停一停','Pause')}</button>
 <button class="pill gold" id="autoPilot">${pair('回到航線','Auto return')}</button>${btn('x-spot',pair('望遠鏡','Look closer'),'pill')}${btn('x-next',at===list.length-1?pair('登島','Land'):pair('下一站','Next'),'pill green')}`
 const auto=$('autoPilot'),view=$('viewToggle')
 const portPos=[.82,.28],sightPos=[.65,.575]
 function cameraLabel(){
  sea.classList.toggle('birdEye',high)
  sea.classList.toggle('bowCam',angle===2)
  view.innerHTML=pair(...(angle===0?['俯瞰','From above']:angle===1?['看前方','Look ahead']:['看全景','Full view']))
  sea.querySelector('.toPort').style.setProperty('--scale',angle===2?1.28:high?.77:1)
 }
 route.switchView=()=>{angle=(angle+1)%3;trip.down=high=angle===1;cameraLabel()}
 cameraLabel()
 const autoWord=()=>auto.innerHTML=trip.guided?pair('自己掌舵','Take the helm'):pair('回到航線','Auto return')
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=Math.hypot;
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),night=matchMedia("(prefers-color-scheme:dark)");
const hullColors={red:'#cb3529',cream:'#ffefd1',wood:'#995338',trim:'#0d5e8e',sun:'#ffc352',hair:'#442423'};
let W=0,H=0,X=.32,Y=.64,yaw=.27,speed=0,aim=null,pitch=.71,t=0,now=0,last=0,track=[],downId=null,foam=0,hover=0;
const water=document.createElement('canvas'),g=water.getContext("2d");
function paintSea(){
const w=water.width=Math.min(1350,Math.round(W*1.2)),h=water.height=Math.min(1200,Math.round(H*1.2));
let base=g.createLinearGradient(0,0,w*.2,h);base.addColorStop(0,"#046ba7");base.addColorStop(.6,"#009dc4");base.addColorStop(1,"#11bdb9");g.fillStyle=base;g.fillRect(0,0,w,h);
function haze(x,y,r,k){const a=g.createRadialGradient(x*w,y*h,0,x*w,y*h,r*w);a.addColorStop(0,k);a.addColorStop(1,"#00bcb500");g.fillStyle=a;g.fillRect(0,0,w,h)}
haze(.78,.32,.42,"#49ffdb");haze(.02,1,.52,"#9fffc5");haze(.38,.65,.35,"#0068b3");haze(.05,.05,.4,"#15beea");
let seed=91;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
for(let j=0;j<1600;j++){const x=rnd()*w,y=rnd()*h,r=(.01+.078*rnd())*w;g.fillStyle=j%3?"#e1fffd0b":"#003c8111";g.beginPath();g.ellipse(x,y,r,r*.11,(rnd()-.5)*.42,0,TAU);g.fill()}
const pixels=g.getImageData(0,0,w,h),v=pixels.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){
const a=i/w*40,b=j/w*66,x=a+.58*sin(b*1.45+a*.73)+.14*sin(a*4+b*2.7),y=b+.45*cos(a*1.5-b*.77)+.1*sin(b*4-a);
let k=Math.abs(sin(1.5*x)+cos(1.85*y)+.45*sin(2.1*x+1.5*y)),shine=clamp(1-k*3.3,0,1)**2*(.28+.42*(j/h)+.3*sin(.45*x+y*.37)),f=(rnd()-.5)*7+shine*45,p=(j*w+i)*4;v[p]+=f;v[p+1]+=f*.88;v[p+2]+=f*.76}
g.putImageData(pixels,0,0);if(night.matches){g.fillStyle="#062a5530";g.fillRect(0,0,w,h)}}
function resize(){if(!sea.clientWidth||W===sea.clientWidth&&H===sea.clientHeight)return;W=sea.clientWidth;H=sea.clientHeight;const r=Math.min(devicePixelRatio||1,2);canvas.width=W*r;canvas.height=H*r;c.setTransform(r,0,0,r,0,0);track=[];if(!air)paintSea()}
function ring(x,y,r,alpha,thin=1.4,h=.38){c.strokeStyle='rgba(239,255,246,'+alpha+')';c.lineWidth=thin;c.beginPath();c.ellipse(x,y,r,r*h,0,0,TAU);c.stroke()}
function oval(x,y,a,b,color,rot=0){c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fillStyle=color;c.fill()}
function drawWater(dt){
c.drawImage(water,0,0,W,H);
for(let i=0;i<127;i++){
const x=((i*.618033+1+.005*sin(t+i))%1)*W,y=((i*.32+i*.01235+1+.007*cos(t*.75+i*.31))%1)*H;
const len=W*.003*(1+(i%6)),a=.18+.18*sin(t*1.7+i*5);oval(x,y,len,.74+.22*(i%3),'rgba(219,255,255,'+a+')',sin(i)*.12);
if(i%7===0&&a>.3)oval(x,y,1.1,(a-.29)*84,"#fffbd2bf")
}
for(let j=0;j<3;j++){const f=(t*.36+j/3)%1;ring(.82*W,.36*H,(.151+.06*f)*W,(1-f)*.75,2,.29);ring(.68*W,.643*H,(.045+f*.08)*W,(1-f)*.95,1.9,.34)}
if(aim){const f=(now*1.1)%1;ring(aim.x*W,aim.y*H,8+f*19,1-f,2,.64);oval(aim.x*W,aim.y*H,4,3,"#ffdb68")}
if(speed>.02&&now-foam>.033){foam=now;track.push({x:X*W,y:Y*H,u:cos(yaw),v:sin(yaw),born:now,w:speed/.23})}
track=track.filter(a=>now-a.born<1.55);const scale=boatSize();
for(let j=0;j<track.length;j++){const a=track[j],u=(now-a.born)/1.55;for(let i=-1;i<=1;i++){
const r=i*(21+u*49)*scale,xx=a.x-a.v*r-a.u*scale*12,yy=a.y+a.u*r*pitch-a.v*scale*12;
oval(xx,yy,(i?5:10)*scale,(i?2.3:3)*scale,'rgba(237,255,250,'+((1-u)*a.w*(i?.62:.16))+')',Math.atan2(a.v,a.u));if(i)oval(xx+i*6*sin(a.born*55),yy+4*cos(a.born*50),1.4,1.2,'rgba(255,255,248,'+(.84*(1-u))+')')}}
}
function boatSize(){return Math.min(W*.00156,H*.00196)*(angle===2?1.16:1)*(1-.32*(pitch-.71)/.23)}
function drawBoat(){
const d=boatSize(),ax=cos(yaw),ay=sin(yaw),p=pitch,h=Math.sqrt(1-p*p),rock=reduce.matches?0:.038*sin(1.85*t)+.017*cos(3.3*t),tip=reduce.matches?0:.042*cos(t*2.05)+speed*.17,bob=reduce.matches?0:2.1*sin(2.05*t)+.75*cos(t*3.75);
const Hc=hullColors;c.save();c.translate(X*W,Y*H);c.scale(d,d);c.lineJoin='round';c.lineCap='round';
function point(x,y,z){const yy=y-rock*z,xx=x-tip*z,zz=z+x*tip+y*rock+bob,depth=ay*xx+ax*yy;return [ax*xx-ay*yy,p*depth-h*zz,h*depth+p*zz]}
function path(a,fill,stroke,width=1){c.beginPath();for(let i=0;i<a.length;i++){const v=point(...a[i]);i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])}if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function ball(x,y,z,r,col,dark,sy=1){const [a,b]=point(x,y,z),g=c.createRadialGradient(a-r*.33,b-r*.5,r*.06,a,b,r);g.addColorStop(0,col);g.addColorStop(.68,col);g.addColorStop(1,dark||col);oval(a,b,r,sy*r,g)}
function stick(a,b,color,w){path([a,b],null,color,w)}
const outline=[[74,0],[63,12],[46,23],[25,29],[0,32],[-35,31],[-57,26],[-64,19],[-64,-19],[-57,-26],[-35,-31],[0,-32],[25,-29],[46,-23],[63,-12]];
const edge=(i,z,k=1)=>[outline[i][0]*k,outline[i][1]*k,z+Math.max(0,outline[i][0]-27)*.12];
const layer=(z,k)=>outline.map((_,i)=>edge(i,z,k));
c.save();c.scale(1,p);c.rotate(yaw);oval(-4,4,76,35,"#09486752");oval(-2,2,69,29,"#073c5977");c.restore();
for(let j=0;j<2;j++){
 const wave=layer(-1,1.03+.057*j+.017*sin(t*2)).map(a=>point(...a)),N=wave.length;
 c.beginPath();for(let i=0;i<=N;i++){const [x,y]=wave[i%N],[xx,yy]=wave[(i+1)%N];if(!i)c.moveTo((x+xx)/2,(y+yy)/2);else c.quadraticCurveTo(x,y,(x+xx)/2,(y+yy)/2)}
 c.strokeStyle=j?"#e9ffff76":"#e9ffffdb";c.lineWidth=j?1.3:3;c.stroke()
}
path(layer(0,.88),Hc.red);
const faces=outline.map((a,i)=>{const j=(i+1)%outline.length,b=outline[j],near=ax*(a[0]-b[0])+ay*(b[1]-a[1]);return {i,j,near:near>0}});
function wall({i,j},z1,z2,k1,k2,fill){path([edge(i,z1,k1),edge(j,z1,k1),edge(j,z2,k2),edge(i,z2,k2)],fill,fill,.86)}
faces.forEach(f=>{wall(f,0,10,.89,.96,f.i%2?'#c3392b':'#ce4530');wall(f,10,18,.96,1,Hc.cream);wall(f,18,23,1,1,Hc.trim)});
path(layer(22,1),'#9d5230','#143b55',2);
path(layer(22,.91),'#b8703f','#75422c',2);path(layer(15,.87),'#e09b52');
for(let j=-2;j<=2;j++){stick([-53,j*7,15],[60-7*Math.abs(j),j*7,15],'#a56838',1.25)}
for(const j of [-42,-12,29]){path([[j-6,-26,20],[j+6,-26,20],[j+6,26,20],[j-6,26,20]],'#fdca77','#a0522e',1.5)}
path([[43,-19,23],[69,0,28],[43,19,23]],'#f4b361','#b36c39',1.5);stick([45,0,25],[62,0,27],'#be723e',1.4);
const rim=f=>{const a=edge(f.i,23),b=edge(f.j,23);stick(a,b,'#165682',6.5);stick([a[0],a[1],a[2]+1],[b[0],b[1],b[2]+1],'#6cbde3',2.5)};
faces.filter(f=>!f.near).forEach(rim);
function child(){
const z=58+(reduce.matches?0:.42*sin(t*2.05-.4));
for(const s of [-1,1]){stick([-13,6*s,26],[1,s*6,19],who?'#c191bf':'#4265a0',10);ball(3,6*s,19,5,'#fff7e2','#997360')}
ball(-12,0,33,13,'#ff852a','#a76838',1.13);
for(const s of [-1,1]){stick([-16,s*7,39],[-7,s*7,28],'#fc872e',8);stick([-10,s*11,35],[-3,s*14,29],who?'#8ec1e9':'#fff3e5',7);let wave=s===-1&&celebrate>0;stick([-4,s*14,30],[wave?3:5,s*(wave?22:13),wave?48:27],'#efaf7f',5);ball(wave?3:6,s*(wave?22:13),wave?49:27,3.9,'#ffd1a4','#c17f59')}
stick([-22,-7,36],[-22,7,36],'#ffe7aa',3);
ball(-11,0,z-4,16.6,'#ffc592','#ad633b');
for(const s of [-1,1]){
ball(-12,s*16,z-4,3.5,'#ffd6a5','#ae6340');
if(ay>-.4){ball(3,6*s,z-7,2.2,'#3e2423','#241615');ball(4,s*6,z-6.3,.72,'#fff9e6');ball(1.5,9*s,z-10,2.4,'#fba583','#ef996d',.63)}}
ball(-17,0,z+1,17.3,'#5b352b','#24151c',.94);
for(let k=-2;k<=2;k++)ball(-4-Math.abs(k)*2,6*k,z+4-Math.abs(k),6.2,'#543126','#341e21',.92);
for(const s of [-1,1]){
ball(-20,15*s,z+1,4.5,who?'#a862ca':'#ff8ba3','#b33b60');
ball(-23,s*21,z+1,7.8,'#573125','#2c1920');
ball(-26,s*22,z-5,6.6,'#573125','#2c1920');
ball(-28,s*23,z-10,4.5,'#473026','#2c1920')}
}
function onBoardPet(){
const colors=[['#f7c175','#944825'],['#c4b7ae','#6b6361'],['#fffdfa','#bb988a'],['#ffdc35','#d78b2b']][player.pet]
ball(26,1,26,9,...colors);ball(28,1,32,9,'#f2492b','#a72115',.62);ball(29,1,39,11.4,...colors);for(const s of [-1,1]){if(player.pet!==3)ball(26,1+s*(player.pet?6:10),player.pet?49:39,player.pet?4:5.4,colors[1],colors[0],player.pet===2?2.6:1.3);if(ay>-.46)ball(38,1+s*4,38,1.65,'#261f1b')}if(ay>-.46){ball(39,1,35,5,'#fff2ce','#bf8752');ball(42,1,37,player.pet===3?5:2.5,player.pet===3?'#ff9224':'#392622')}}
if(pet&&ay>0){child();onBoardPet()}else{if(pet)onBoardPet();child()}
for(const f of faces)if(f.near){wall(f,2,10,.9,.96,'#d43a29');wall(f,10,18,.96,1,'#ffe1a6');wall(f,18,23,1,1,'#12618c');rim(f)}
const side=ax>0?1:-1;for(let j=0;j<12;j++){const a=j*TAU/12,b=(j+1)*TAU/12;stick([-32+9*cos(a),32*side,14+9*sin(a)],[-32+9*cos(b),32*side,14+9*sin(b)],j%3===1?'#fff7de':'#ee4e35',4.5)}
stick([-55,0,21],[-55,0,55],'#633b25',3);path([[-55,0,55],[-81,3*sin(5*t),50],[-55,0,42]],'#ffbe27','#ce6421',1);ball(-55,0,56,3,'#ffef9c','#d98e29');
c.restore()}

 resize()
 function unpause(){if(route.paused)pausePassage()}
 function aimAt(x,y,action=''){
  unpause();aim={x:clamp(x,.15,.85),y:clamp(y,.265,.78),action}
 }
 route.sailTo=action=>{
  if(trip.preview&&action==='spot'){encounter();return}
  trip.guided=action==='auto';autoWord()
  if(action==='spot')aimAt(.46,.605,'spot')
  else if(action==='auto')aimAt(.46,.46,'join')
  else aimAt(.695,.368,'land')
 }
 auto.onclick=()=>{
  if(trip.guided){aim=null;speed=0;trip.guided=false;autoWord()}
  else route.sailTo('auto')
 }
 port.onclick=()=>route.sailTo('land')
 function encounter(){
  look(k)
  const f=$('fact')
  if(f)f.insertAdjacentHTML('beforebegin',`<div class="voyHello">${expressionPic(2)}<span>${kids[who]}</span><button id="waveHello" class="pill green">${pair('打招呼','Say hello')}</button></div>`)
  if($('waveHello'))$('waveHello').onclick=()=>{close();celebrate=2.1;greet('嗨，你好！','Hello there!')}
 }
 function steer(e){
  const r=sea.getBoundingClientRect()
  trip.guided=false;autoWord()
  aimAt((e.clientX-r.left)/W,(e.clientY-r.top)/H)
 }
 helm.onpointerdown=e=>{if(!e.isPrimary)return;downId=e.pointerId;helm.setPointerCapture(downId);steer(e)}
 helm.onpointermove=e=>{if(e.pointerId===downId)steer(e)}
 helm.onpointerup=helm.onpointercancel=()=>{downId=null}
 helm.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(d){e.preventDefault();trip.guided=false;autoWord();aimAt(X+d[0]*.15,Y+d[1]*.15)}
 }
 function arrival(a){
  if(a==='join'){aimAt(.695,.368,'auto');return}
  if(a==='spot'){encounter();return}
  if(a==='land'||a==='auto'){nextLeg();return}
  if(dist(X-portPos[0],Y-portPos[1])<.13){nextLeg();return}
  if(dist(X-sightPos[0],Y-sightPos[1])<.105&&!trip.claimed)encounter()
 }
 function advance(time){
  if(crossing!==route||screen!=='trip'||!sea.isConnected)return
  route.frame=requestAnimationFrame(advance)
  const dt=Math.min(.075,(time-last)/1000);if(dt<.022)return;last=time
  resize()
  const paused=route.paused||!!modal.firstChild||!visible
  sea.classList.toggle('still',paused)
  if(paused||!W)return
  now+=dt;if(!reduce.matches)t+=dt
  pitch+=((high?.94:angle===2?.47:.71)-pitch)*(reduce.matches?1:1-Math.exp(-5.6*dt))
  if(aim){
   const x=aim.x-X,y=(aim.y-Y)*H/W,r=dist(x,y)
   const target=Math.atan2(y,x),diff=Math.atan2(sin(target-yaw),cos(target-yaw))
   yaw+=clamp(diff,-4.6*dt,4.6*dt)
   speed+=(Math.min(trip.guided?.154:.22,r*4.9)*Math.max(0,cos(diff))-speed)*(1-Math.exp(-10*dt))
   if(r<.006){const a=aim.action;X=aim.x;Y=aim.y;aim=null;speed=0;arrival(a);if(route!==crossing)return}
   else {const v=Math.min(r,speed*dt);X=clamp(X+cos(yaw)*v,.131,.875);Y=clamp(Y+sin(yaw)*v*W/H,.235,.813)}
  }
  if(celebrate>0)celebrate=Math.max(0,celebrate-dt)
  const bounce=reduce.matches?0:sin(Math.PI*celebrate/2.1)
  fish.style.setProperty('--jump',(-32*bounce+2.5*sin(t*2))+'%')
  if(air){
   c.clearRect(0,0,W,H)
   craft.style.left=X*100+'%';craft.style.top=Y*100+'%'
   craft.style.transform='translate(-50%,calc(-50% + '+(sin(t*1.7)*4)+'px)) rotate('+(cos(yaw)*-6*speed/.22+sin(t*1.3)*2)+'deg) scaleX('+(cos(yaw)<0?-1:1)+')'
   if(aim)ring(aim.x*W,aim.y*H,10+now*16%14,.92,3,.74)
  }else{drawWater(dt);drawBoat()}
  if(trip.guided){
   c.save();c.lineWidth=3;c.strokeStyle='#fff9cc';c.setLineDash([4,14]);c.lineCap='round'
   c.beginPath();c.moveTo(X*W,Y*H);if(aim?.action==='join')c.lineTo(.46*W,.46*H);c.lineTo(.695*W,.368*H);c.stroke();c.restore()
  }
 }
 if(trip.guided)route.sailTo('auto')
 else if(!trip.preview)aimAt(.36,.61)
 advance(performance.now())
}
return {boarding,approach,mount,vest}
})()


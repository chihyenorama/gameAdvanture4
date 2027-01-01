const prefix='island-'+self.registration.scope+'-'
const cacheName=prefix+'7fbf7460d5c7'
const files=["bay3.css","bay3.js","blossom.webp","day.css","day.js","discover.css","discover.js","faces.webp","family.css","family.js","farm-animals.webp","farm-island.webp","farm-map.webp","farm-play.webp","farm3.css","feeling0.webp","feeling1.webp","feelings.js","fieldbook.webp","game.css","game.js","gear.webp","home-play.webp","horizon.webp","icon.png","index.html","island.css","island.js","islands5.css","lagoon.webp","life-objects.webp","manifest.webmanifest","market.js","market.webp","meadow.glb","observe.css","ocean.webp","orchard.js","our-farm.css","pets.webp","ports.webp","prairie.webp","puzzle-scenes.webp","quests.js","royal.webp","sea-atlas.webp","sisters.webp","sky-atlas.webp","sounds40.js","sprites.webp","stride.webp","studio40.css","sunboat.glb","voyage.js","wildlife.webp","woodland.webp"]
const allowed=new Set(files.map(f=>new URL(f,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const u=new URL(event.request.url)
 u.search='';u.hash=''
 const key=u.href===self.registration.scope?new URL('index.html',u).href:u.href
 if(allowed.has(key))event.respondWith(caches.open(cacheName).then(async c=>(await c.match(key))||fetch(event.request)))
})

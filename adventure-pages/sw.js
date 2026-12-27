const prefix='island-'+self.registration.scope+'-'
const cacheName=prefix+'28e3c021c5c3'
const files=["blossom.webp","faces.webp","farm-animals.webp","farm-island.webp","farm-map.webp","farm-play.webp","fieldbook.webp","game.css","game.js","gear.webp","home-play.webp","horizon.webp","icon.png","index.html","island.css","island.js","lagoon.webp","life-objects.webp","manifest.webmanifest","market.webp","ocean.webp","pets.webp","ports.webp","prairie.webp","puzzle-scenes.webp","royal.webp","sea-atlas.webp","sisters.webp","sky-atlas.webp","sprites.webp","stride.webp","woodland.webp"]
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

const prefix='island-'+self.registration.scope+'-'
const cacheName=prefix+'e3f72703ccfa'
const files=["index.html","game.js","game.css","manifest.webmanifest","icon.png","ocean.webp","prairie.webp","sprites.webp","sisters.webp","woodland.webp","lagoon.webp","blossom.webp","royal.webp","pets.webp","farm-island.webp","puzzle-scenes.webp","farm-map.webp","farm-animals.webp","life-objects.webp","farm-play.webp","home-play.webp","fieldbook.webp","gear.webp","horizon.webp","sea-atlas.webp","sky-atlas.webp"]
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

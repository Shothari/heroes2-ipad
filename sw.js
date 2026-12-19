const P="heroes2-ipad-",C=P+"cb2e455d";
const FILES=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fheroes2.js","fheroes2.wasm","fheroes2.data","fheroes2.jpeg","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
const cached=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
e.respondWith(e.request.mode==="navigate"?fetch(e.request,{cache:"no-cache"}).then(r=>r.ok?r:cached().then(c=>c||r)).catch(cached):cached().then(r=>r||fetch(e.request)))});

const CACHE="feversdevs-chess-v1";
const ASSETS=["./","./index.html","./style.css","./app.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/avatar.svg"];
const ENGINE="https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js";
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(ASSETS);
 const response=await fetch(ENGINE,{mode:"cors"});if(!response.ok)throw new Error("Chess engine download failed");
 await cache.put("/vendor/chess.js",response);await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener("fetch",event=>{const url=new URL(event.request.url);if(event.request.method!=="GET")return;
 if(url.origin===location.origin)event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(event.request)||fetch(event.request);})());
});
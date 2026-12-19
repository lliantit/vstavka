'use strict';
const PREFIX='vstavka-'+self.registration.scope;
const CACHE=PREFIX+'-v34';
const FILES=['./index.html','./style.css?v=34','./app.js?v=34','./manifest.json?v=34','./icon-192.png','./icon-512.png'];
const assets=new Map(FILES.map(file=>[new URL(file,self.registration.scope).pathname,file]));

self.addEventListener('install',event=>{
 // The IDE server may serve index.html even if a request for the directory fails.
 event.waitUntil(caches.open(CACHE)
  .then(cache=>cache.addAll(FILES.map(file=>new Request(file,{cache:'reload'}))))
  .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys
  .filter(key=>key.startsWith(PREFIX+'-v')&&key!==CACHE)
  .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});

async function loadGameFile(request,key){
 let response,networkError;
 try{
  response=await fetch(request,{cache:'no-cache'});
  if(response.ok)return response;
 }catch(error){networkError=error;}
 // An expired preview link can also return 404 while the game is cached.
 const cache=await caches.open(CACHE);
 const cached=await cache.match(key);
 if(cached)return cached;
 if(response)return response;
 throw networkError;
}

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
 const key=request.mode==='navigate'?'./index.html':assets.get(new URL(request.url).pathname);
 if(key)event.respondWith(loadGameFile(request,key));
});

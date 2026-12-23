// Increment VERSION after updating offline files.
const VERSION = 'v7';
const PREFIX = 'rjd-cafe-offline-';
const CACHE = PREFIX + VERSION;
const CORE = ['./','./index.html','./script.js?v=7','./style.css?v=7','./manifest.json'];
const IMAGES = [
  "./images/1.jpg",
  "./images/2.jpg",
  "./images/3.jpg",
  "./images/4.jpg",
  "./images/5.jpg",
  "./images/6.jpg",
  "./images/7.jpg",
  "./images/8.jpg",
  "./images/9.jpg",
  "./images/Amirecano.jpg",
  "./images/cappuccino.jpg",
  "./images/caramel.jpg",
  "./images/cold1.jpg",
  "./images/cold10.jpg",
  "./images/cold11.jpg",
  "./images/cold12.jpg",
  "./images/cold13.jpg",
  "./images/cold14.jpg",
  "./images/cold2.jpg",
  "./images/cold3.jpg",
  "./images/cold4.jpg",
  "./images/cold5.jpg",
  "./images/cold6.jpg",
  "./images/cold8.jpg",
  "./images/cold9.jpg",
  "./images/cookies.jpg",
  "./images/Iced.jpg",
  "./images/latte.jpg",
  "./images/mocha.jpg",
  "./images/nato.jpg",
  "./images/shop-logo.png",
  "./images/silde3.jpg",
  "./images/slide11.jpg",
  "./images/Tea.jpg"
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data!=='CHECK_OFFLINE'||!event.ports[0])return;
 event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const queue=IMAGES.slice();
 async function save(){
 while(queue.length){
 const url=queue.shift();
 try{if(!await cache.match(url))await cache.add(new Request(url,{priority:'low'}));}catch{}
 }}
 await Promise.all([save(),save()]);
 const entries=await Promise.all([...CORE,...IMAGES].map(url=>cache.match(url)));
 event.ports[0].postMessage({ready:entries.every(Boolean)});
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 const cached=await cache.match(req);
 if(cached&&req.destination==='image')return cached;
 try{
 const response=await fetch(req);
 if(response.ok)await cache.put(req,response.clone()).catch(()=>{});
 return response;
 }catch{return cached||(req.mode==='navigate'&&await cache.match('./index.html'))||Response.error()}
 })());
});
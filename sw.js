// Offline support. Pages come from the network first; readings, fonts and libraries from the saved copy first.
const C="rd-v3";
const CORE=["./","firebase-config.js?v=3","manifest.webmanifest?v=2","icons/icon-192.png?v=2"];
const LIB=["fonts.googleapis.com","fonts.gstatic.com","cdn.jsdelivr.net"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(k,r)=>{if(r&&(r.ok||r.type==="opaque")){const x=r.clone();caches.open(C).then(c=>c.put(k,x))}return r};
self.addEventListener("fetch",e=>{
 const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
 const own=u.origin===location.origin;
 if(!own&&!LIB.includes(u.hostname))return;
 if(own&&!u.pathname.includes("/r/")){
  const home=q.mode==="navigate"&&!u.pathname.endsWith(".html");
  e.respondWith(fetch(q).then(r=>put(home?"./":q,r)).catch(()=>caches.match(home?"./":q).then(r=>r||Response.error())));return}
 const net=fetch(q).then(r=>put(q,r));
 e.respondWith(caches.match(q).then(r=>{if(r){e.waitUntil(net.catch(()=>{}));return r}return net}));
});
/* daily reminders */
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){}
 e.waitUntil(self.registration.showNotification(d.title||"Religion Daily",{body:d.body||"Today's reading is ready.",icon:"icons/icon-192.png?v=2",badge:"icons/badge.png",tag:"daily",data:"./#daily"}))});
self.addEventListener("notificationclick",e=>{e.notification.close();
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(w=>w.length?w[0].focus():self.clients.openWindow("./#daily")))});

// 版: b9efdf7477
importScripts("vault.js");
const SHELL="gk-shell-b9efdf7477",FONT="gk-font",FILES=["./","boot.js","vault.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("gk-shell-")&&k!==SHELL)await caches.delete(k);await clients.claim()})()));
async function site(req,p){const m=await VAULT.local();
 if(m&&m.files[p])try{return await VAULT.read(m,p)}catch(e){if(p!=="index.html")return new Response("",{status:503})}
 return await(await caches.open(SHELL)).match(p==="index.html"?"./":p)||fetch(req)}
async function font(req){const c=await caches.open(FONT),h=await c.match(req);if(h)return h;const r=await fetch(req);if(r.ok||r.type==="opaque")c.put(req,r.clone());return r}
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(font(e.request));
 const f=u.origin+u.pathname;if(!f.startsWith(VAULT.BASE))return;const p=decodeURIComponent(f.slice(VAULT.BASE.length))||"index.html";
 if(p==="files.json"||p==="sw.js"||p.startsWith("d/"))return;e.respondWith(site(e.request,p))});

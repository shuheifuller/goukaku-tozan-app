// 暗号化した教材を取り出して端末に置く。ページと sw.js の両方から使う。
self.VAULT=(()=>{
const BASE=new URL("./",self.location.href).href,DATA="gk-data",at=p=>BASE+"x/"+p;
const TYPE={html:"text/html; charset=utf-8",js:"text/javascript; charset=utf-8",css:"text/css; charset=utf-8",mp4:"audio/mp4"};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const db=()=>new Promise((r,j)=>{const q=indexedDB.open("gk",1);q.onupgradeneeded=()=>q.result.createObjectStore("k");q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const tx=async(m,f)=>{const d=await db();try{return await new Promise((r,j)=>{const t=d.transaction("k",m),q=f(t.objectStore("k"));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})}finally{d.close()}};
const getKey=()=>tx("readonly",s=>s.get("key")),setKey=k=>tx("readwrite",s=>s.put(k,"key"));
const norm=s=>s.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g,"");
async function derive(code,m){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(norm(code)),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:b64(m.salt),iterations:m.iter},k,{name:"AES-GCM",length:256},false,["decrypt"])}
const open=(key,buf)=>crypto.subtle.decrypt({name:"AES-GCM",iv:buf.subarray(0,12)},key,buf.subarray(12));
const check=(key,m)=>open(key,b64(m.check)).then(()=>true,()=>false);
const remote=async()=>{const r=await fetch(BASE+"files.json",{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);return r.json()};
const local=async()=>{const r=await(await caches.open(DATA)).match(at("files.json"));return r?r.json():null};
const save=async m=>(await caches.open(DATA)).put(at("files.json"),new Response(JSON.stringify(m)));
const has=async(m,p)=>!!(await(await caches.open(DATA)).match(at(m.files[p])));
// 端末にあればそれを返し、なければ取り込んで復号し、端末に置く
async function read(m,p,key){const c=await caches.open(DATA),u=at(m.files[p]),h=await c.match(u);if(h)return h;
 key=key||await getKey();if(!key)throw Error("no key");
 const r=await fetch(BASE+"d/"+m.files[p]+".bin");if(!r.ok)throw Error("HTTP "+r.status);
 const res=new Response(await open(key,new Uint8Array(await r.arrayBuffer())),{headers:{"content-type":TYPE[p.split(".").pop()]||"application/octet-stream"}});
 await c.put(u,res.clone());return res}
async function fetchAll(m,ps,key,on=()=>{}){let i=0,n=0;await Promise.all([0,1,2,3].map(async()=>{while(i<ps.length){const p=ps[i++];await read(m,p,key);on(++n,ps.length)}}))}
async function tidy(m){const c=await caches.open(DATA),ok=new Set([at("files.json"),...Object.values(m.files).map(at)]);for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r)}
const core=m=>Object.keys(m.files).filter(p=>!p.startsWith("audio/")),audio=m=>Object.keys(m.files).filter(p=>p.startsWith("audio/"));
return{BASE,getKey,setKey,derive,check,open,remote,local,save,has,read,fetchAll,tidy,core,audio,norm}})();

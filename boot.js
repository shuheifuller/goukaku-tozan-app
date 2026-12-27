// 最初の1回だけ出る画面。合言葉を確かめ、本体を端末に取り込んでからアプリを開く。
(async()=>{
const $=s=>document.querySelector(s),say=t=>{$("#msg").textContent=t},form=$("#f"),inp=$("#code"),btn=$("#go");
const bad=t=>{form.hidden=false;btn.disabled=false;say(t)};
if(!("serviceWorker"in navigator)||!crypto.subtle||!self.indexedDB)return say("このブラウザでは使えません。iPhoneはSafari、AndroidはChromeの通常のタブで開いてください。");
const ctl=new Promise(r=>{if(navigator.serviceWorker.controller)r();else navigator.serviceWorker.addEventListener("controllerchange",()=>r(),{once:true})});
try{await navigator.serviceWorker.register("sw.js")}catch(e){return say("準備できませんでした。通信を確かめて、開き直してください。")}
async function start(m,key){form.hidden=true;$("#bar").hidden=false;say("教材を取り込んでいます…");
 const ps=VAULT.core(m);await VAULT.fetchAll(m,ps,key,(n,t)=>{$("#bar i").style.width=n/t*100+"%"});await VAULT.save(m);
 await Promise.race([ctl,new Promise(r=>setTimeout(r,4000))]);
 const n=+(sessionStorage.gkBoot||0)+1;sessionStorage.gkBoot=n;if(n>3){sessionStorage.gkBoot=0;return say("アプリを開けませんでした。いったん閉じて、開き直してください。")}
 location.reload()}
form.addEventListener("submit",async e=>{e.preventDefault();if(VAULT.norm(inp.value).length!==16)return bad("合言葉は英数字16文字です。");btn.disabled=true;say("確かめています…");
 try{const m=await VAULT.remote(),k=await VAULT.derive(inp.value,m);if(!await VAULT.check(k,m))return bad("合言葉が違います。");await VAULT.setKey(k);await start(m,k)}
 catch(e){bad("取り込めませんでした。通信を確かめて、もう一度押してください。")}});
try{const k=await VAULT.getKey();if(k){say("開いています…");const m=await VAULT.remote();if(await VAULT.check(k,m))return await start(m,k);say("合言葉が変わりました。新しい合言葉を入れてください。")}
 else if(/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone)say("先に、共有メニューの「ホーム画面に追加」でアイコンを作ってください。合言葉は、アイコンから開いた画面で入れます（Safariとは保存場所が別のためです）。");
 else say("合言葉を入れるのは最初の1回だけです。音声が約26MBあるので、Wi-Fiで開くのがおすすめです。")}
catch(e){return bad("取り込めませんでした。通信を確かめてください。")}
form.hidden=false;
})();

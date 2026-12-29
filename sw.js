// 電波がなくても開けるように、最後に開いた版を端末に置く。つながるときは、いつも新しい版
const C='kb-2',MINE=['./','app.bin','icon5.png'],FONT=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(MINE.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const own=u.origin===location.origin,font=FONT.includes(u.host);if(!own&&!font)return;
  if(own&&u.pathname.endsWith('/v.txt'))return; // 版の番号は、いつもネットから
  if(own&&u.searchParams.has('v')){const k=u.origin+u.pathname;e.respondWith(fetch(q).then(async r=>{if(r.ok)await (await caches.open(C)).put(k,r.clone());return r}));return} // 新しい中身を取り切ってから、控えを入れ替える
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(q,{ignoreSearch:own,ignoreVary:true});
    const net=fetch(q).then(r=>{if(r.ok)e.waitUntil(c.put(q,r.clone()));return r});
    if(!old)return net;
    if(font){net.catch(()=>{});return old}
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(k=>setTimeout(()=>k(old),q.mode==='navigate'?1200:2500))]);
  })());
});

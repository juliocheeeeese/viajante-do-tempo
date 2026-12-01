/* Expedição Oriente Médio: funcionamento offline (escopo só desta pasta) */
const V='om-dd04fc720d',BASE=["./", "manifest.webmanifest", "icones/icone-192.png", "arte/abertura/abertura.png", "arte/cen/ataturk.png", "arte/cen/bagda.png", "arte/cen/beirute.png", "arte/cen/bosforo.png", "arte/cen/damavand.png", "arte/cen/dubai.png", "arte/cen/jerusalem.png", "arte/cen/kuwait.png", "arte/cen/lut.png", "arte/cen/marmorto.png", "arte/cen/ormuz.png", "arte/cen/pantanos.png", "arte/cen/qatar.png", "arte/cen/riad.png", "arte/cen/rubalkhali.png", "arte/cen/shiraz.png", "arte/cen/socotra.png", "arte/cen/zaatari.png", "arte/museu/bosforo.jpg", "arte/museu/damavand.jpg", "arte/museu/marmorto.jpg", "arte/museu/ormuz.jpg", "arte/museu/pantanos.jpg", "arte/museu/sinai.jpg", "arte/spr/abufaisal.png", "arte/spr/abuhaidar.png", "arte/spr/abuyousef.png", "arte/spr/ahmed.png", "arte/spr/avi.png", "arte/spr/cometa-cauda1.png", "arte/spr/cometa-cauda2.png", "arte/spr/cometa-cauda3.png", "arte/spr/cometa-corpo.png", "arte/spr/cometa-pisca.png", "arte/spr/cometa1.png", "arte/spr/cometa2.png", "arte/spr/dariush.png", "arte/spr/elif.png", "arte/spr/hamdan.png", "arte/spr/hossein.png", "arte/spr/karim.png", "arte/spr/lara-f.png", "arte/spr/lara-w1.png", "arte/spr/lara-w2.png", "arte/spr/lara.png", "arte/spr/leila.png", "arte/spr/maryam.png", "arte/spr/mehmet.png", "arte/spr/nadia.png", "arte/spr/noura.png", "arte/spr/rafael-f.png", "arte/spr/rafael-w1.png", "arte/spr/rafael-w2.png", "arte/spr/rafael.png", "arte/spr/rajesh.png", "arte/spr/rania.png", "arte/spr/salim.png", "arte/spr/shirin.png", "arte/spr/vargas.png", "arte/spr/yasmin.png", "arte/spr/zafir-fala.png", "arte/spr/zafir-pisca.png", "arte/spr/zafir-voa.png", "arte/spr/zafir.png", "arte/spr/zf-corpo.png", "arte/spr/zf-fala.png", "arte/spr/zf-pisca.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('om-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* o Safari pede áudio em pedaços (Range): responde com o pedaço certo a partir do arquivo guardado */
async function pedaco(resp,range){
  const buf=await resp.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range)||[];
  let a=m[1]?+m[1]:0,b=m[2]?+m[2]:buf.byteLength-1;if(!m[1]&&m[2]){a=Math.max(0,buf.byteLength-(+m[2]));b=buf.byteLength-1;}
  b=Math.min(b,buf.byteLength-1);
  if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+buf.byteLength}});
  return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':resp.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${b}/${buf.byteLength}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}});
}
async function guardado(req){
  const c=await caches.open(V),url=req.url.split('?')[0];
  let r=await c.match(url);
  if(!r){r=await fetch(url);if(r.ok&&r.status===200)await c.put(url,r.clone());else return r;}
  const range=req.headers.get('range');return range?pedaco(r,range):r;
}
async function pagina(req){
  const c=await caches.open(V);
  try{const r=await fetch(req);if(r.ok)c.put('./',r.clone());return r;}catch(e){return (await c.match('./'))||Response.error();}
}
async function fonte(req){
  const c=await caches.open('om-fontes'),r=await c.match(req);if(r)return r;
  const n=await fetch(req);if(n.ok||n.type==='opaque')c.put(req,n.clone());return n;
}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin===location.origin){
    if(req.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){e.respondWith(pagina(req));return;}
    if(/\.(mp3|png|jpg|webmanifest)$/.test(u.pathname)){e.respondWith(guardado(req).catch(()=>Response.error()));return;}
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(fonte(req).catch(()=>Response.error()));}
});

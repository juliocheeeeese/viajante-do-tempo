/* Viajante do Tempo: funcionamento offline */
const V='vt-46d9ef3480',BASE=["./", "manifest.webmanifest", "icones/icone-192.png", "arte/abertura/abertura.png", "arte/abertura/crono.png", "arte/cen/bolsa.png", "arte/cen/camara.png", "arte/cen/campinas.png", "arte/cen/campo.png", "arte/cen/catete.png", "arte/cen/congresso.png", "arte/cen/escola.png", "arte/cen/fortaleza.png", "arte/cen/gazeta.png", "arte/cen/ibicaba.png", "arte/cen/irmandade.png", "arte/cen/itu.png", "arte/cen/minas.png", "arte/cen/olinda.png", "arte/cen/senado.png", "arte/cen/tribunal.png", "arte/spr/arruda.png", "arte/spr/baraovale.png", "arte/spr/benedito.png", "arte/spr/benjamin.png", "arte/spr/cadete.png", "arte/spr/colonos.png", "arte/spr/cometa-cauda1.png", "arte/spr/cometa-cauda2.png", "arte/spr/cometa-cauda3.png", "arte/spr/cometa-corpo.png", "arte/spr/cometa-pisca.png", "arte/spr/cometa1.png", "arte/spr/cometa2.png", "arte/spr/constituinte.png", "arte/spr/coronel.png", "arte/spr/dama.png", "arte/spr/davatz.png", "arte/spr/deputado.png", "arte/spr/dragao.png", "arte/spr/eleitor.png", "arte/spr/especulador.png", "arte/spr/gama.png", "arte/spr/joana.png", "arte/spr/padre.png", "arte/spr/patrocinio.png", "arte/spr/reboucas.png", "arte/spr/secretario.png", "arte/spr/senador.png", "arte/spr/vendedor.png", "arte/spr/viajante-f.png", "arte/spr/viajante-w1.png", "arte/spr/viajante-w2.png", "arte/spr/viajante.png", "arte/museu/aurea.jpg", "arte/museu/calixto.jpg", "arte/museu/ecos.jpg", "arte/museu/gaensly.jpg", "arte/museu/liteira.jpg", "arte/museu/manifesto.jpg", "arte/museu/patria.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vt-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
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
  const c=await caches.open('vt-fontes'),r=await c.match(req);if(r)return r;
  const n=await fetch(req);if(n.ok||n.type==='opaque')c.put(req,n.clone());return n;
}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.pathname.includes('/oriente-medio/'))return; // o outro jogo, na pasta oriente-medio, tem o próprio service worker
  if(u.origin===location.origin){
    if(req.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){e.respondWith(pagina(req));return;}
    if(/\.(mp3|png|jpg|webmanifest)$/.test(u.pathname)){e.respondWith(guardado(req).catch(()=>Response.error()));return;}
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(fonte(req).catch(()=>Response.error()));}
});

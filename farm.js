// Farming view: herb and ore spawn spots per zone, with a suggested loop route.
(()=>{
const COLORS=['#e8b64c','#6fb3ff','#ff7a8a','#7ee0a1','#c49bff','#f0a648'];
const MAP_BASE='https://warcraft.wiki.gg/wiki/Special:FilePath/';
let data=null,chosen=store.get('farmNodes',['Mithril Deposit']);
const $f=s=>document.querySelector(s);

// Router: #farming shows the farming view, anything else the market.
function route(){const v=location.hash=='#farming'?'farming':'market';
 $f('#market').hidden=v!='market';$f('#farming').hidden=v!='farming';
 for(const a of document.querySelectorAll('#nav a'))a.classList.toggle('on',a.dataset.v==v);
 if(v=='farming')load()}
addEventListener('hashchange',route);

async function load(){if(data){draw();return}
 $f('#maps').innerHTML='<div class="card muted">Loading spawn data…</div>';
 try{data=await (await fetch('data/nodes.json')).json();chosen=chosen.filter(n=>data.nodes[n]);if(!chosen.length)chosen=['Mithril Deposit'];chips();draw()}
 catch(e){$f('#maps').innerHTML='<div class="card">Spawn data didn\'t load: '+esc(e.message)+'</div>'}}

const itemByName=n=>Object.values(items).find(i=>i.name==n);
function chips(){const q=$f('#fq').value.toLowerCase(),t=$f('#ft').value;
 $f('#fchips').innerHTML=Object.entries(data.nodes).filter(([n,d])=>(!t||d.type==t)&&(!q||n.toLowerCase().includes(q)||chosen.includes(n)))
  .sort((a,b)=>a[1].type.localeCompare(b[1].type)||a[0].localeCompare(b[0]))
  .map(([n])=>{const k=chosen.indexOf(n);return `<button data-n="${esc(n)}" class="${k>=0?'on':''}">${k>=0?`<i style="background:${COLORS[k%COLORS.length]}"></i>`:''}${esc(n)}</button>`}).join('')||'<span class="muted">Nothing matches.</span>'}

// Merge spots closer than ~1% of the map, so the same spot listed twice counts once.
function spots(zone){const out=[];
 chosen.forEach((n,k)=>{for(const [x,y] of data.nodes[n].z[zone]||[]){if(!out.some(p=>p.k==k&&Math.abs(p.x-x)<1&&Math.abs(p.y-y)<1))out.push({x,y,k})}});return out}

// Loop route: nearest neighbour, then 2-opt clean-up. Y is scaled because maps are 3:2.
function loop(pts){const n=pts.length;if(n<3)return pts.slice();
 const d=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*668/1002);
 const left=new Set(pts.keys());let cur=pts.reduce((b,p,i)=>p.x<pts[b].x?i:b,0);const ord=[cur];left.delete(cur);
 while(left.size){let best=-1,bd=1e9;for(const j of left){const x=d(pts[cur],pts[j]);if(x<bd){bd=x;best=j}}ord.push(best);left.delete(best);cur=best}
 const t0=performance.now();let better=true;
 while(better&&performance.now()-t0<120){better=false;
  for(let i=0;i<n-1;i++)for(let j=i+2;j<n;j++){const a=pts[ord[i]],b=pts[ord[i+1]],c=pts[ord[j]],e=pts[ord[(j+1)%n]];
   if(d(a,c)+d(b,e)<d(a,b)+d(c,e)-1e-9){let l=i+1,r=j;while(l<r){[ord[l],ord[r]]=[ord[r],ord[l]];l++;r--}better=true}}}
 return ord.map(i=>pts[i])}

function mapCard(z,i,pts){const zone=data.zones[z],r=$f('#froute').checked&&pts.length>2?loop(pts):null;
 const counts=chosen.map((n,k)=>[n,k,pts.filter(p=>p.k==k).length]).filter(c=>c[2]);
 return `<div class="card"><div class="mh"><h2 style="margin:0">${i+1}. ${esc(zone.name)}</h2><span class="gold">${pts.length} spawn spots</span></div>
 <div class="map"><img src="${MAP_BASE+encodeURIComponent(zone.map)}" alt="" loading="lazy" onerror="this.remove()">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none">${r?`<polygon points="${r.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".35" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:2px"/>`:''}
 ${pts.map(p=>`<ellipse cx="${p.x}" cy="${p.y}" rx=".75" ry="1.1" fill="${COLORS[p.k%COLORS.length]}" stroke="#000" stroke-width=".25"/>`).join('')}
 ${r?`<ellipse cx="${r[0].x}" cy="${r[0].y}" rx="1.6" ry="2.4" fill="none" stroke="#fff" stroke-width=".5"/>`:''}</svg></div>
 <div class="legend muted">${counts.map(([n,k,c])=>`<span><i style="background:${COLORS[k%COLORS.length]}"></i>${esc(n)} · ${c}</span>`).join('')}${r?'<span>White loop starts at the ringed spot</span>':''}</div></div>`}

function draw(){if(!data)return;
 const zs=Object.keys(data.zones).map(z=>[z,spots(z)]).filter(([,p])=>p.length).sort((a,b)=>b[1].length-a[1].length);
 const prices=[...new Set(chosen.map(n=>data.nodes[n].item))].map(it=>{const i=itemByName(it);return i?`${ic(i.id,'s')}${esc(it)} <span class="gold">${money(i.minp)}</span> on the AH`:''}).filter(Boolean);
 $f('#fsum').innerHTML=prices.join(' · ');
 $f('#maps').innerHTML=zs.slice(0,4).map(([z,p],i)=>mapCard(z,i,p)).join('')||'<div class="card muted">Pick a herb or ore above.</div>';
 $f('#fmore').textContent=zs.length>4?'Also found in: '+zs.slice(4).map(([z,p])=>data.zones[z].name+' ('+p.length+')').join(', '):''}

$f('#fchips').onclick=e=>{const b=e.target.closest('button[data-n]');if(!b)return;const n=b.dataset.n,k=chosen.indexOf(n);
 if(k>=0)chosen.splice(k,1);else chosen.push(n);store.set('farmNodes',chosen);chips();draw()};
$f('#fq').oninput=chips;$f('#ft').oninput=chips;$f('#froute').oninput=draw;
window.farmDraw=draw;
route();
})();

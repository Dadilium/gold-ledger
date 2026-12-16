const API='https://umbralmarket.com/api/forever/v1', HOUSE=114, CUT=.95;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let items={},recipes=[],crafts=[],sel=null,period='7d',sort={k:'profit',d:-1},fixed=store.get('fixed',{}),names={},hist={};
function money(c){if(c==null||isNaN(c))return '–';const s=c<0?'-':'';c=Math.round(Math.abs(c));const g=Math.floor(c/1e4),si=Math.floor(c%1e4/100),co=c%100;
 if(g)return s+g.toLocaleString('en')+'g '+si+'s';if(si)return s+si+'s'+(co?' '+co+'c':'');return s+co+'c'}
async function get(path){const r=await fetch(API+path);if(!r.ok)throw new Error(path+' answered '+r.status);return r.json()}
function fail(e){const b=$('#err');b.style.display='block';b.textContent='Something didn\'t load. Copy this to Claude and it can fix it:\n\n'+(e.stack||e);$('#status').textContent='Error'}
function profName(r,P){let p=r.profession,x=P&&P[p];if(x)p=typeof x==='string'?x:(x.name||p);p=String(p).toLowerCase();return p.includes('alchem')?'Alchemy':p.includes('blacksmith')?'Blacksmithing':null}
const price=id=>fixed[id]??items[id]?.minp??null;
const nameOf=id=>items[id]?.name||names[id]||('Item #'+id);
function compute(){crafts=recipes.map(r=>{const it=items[r.product],q=r.qty||1;
  let cost=0,missing=[];for(const [id,n] of r.reagents){const p=price(id);if(p==null||p<=0)missing.push(id);else cost+=p*n}
  const sale=it?.minp>0?it.minp*q:null,ok=!missing.length&&sale!=null,profit=ok?sale*CUT-cost:null;
  return{r,prof:r._p,name:r.name||nameOf(r.product),cost:missing.length?null:cost,sale,profit,margin:ok&&cost>0?profit/cost*100:null,sold:it?.sold_per_day??null,listed:it?.qty??0,missing}})}
function verdict(c){if(c.missing.length)return['dim','Mat price missing'];if(c.profit==null)return['dim','Not listed'];if(c.profit<=0)return['dim','Loses gold'];
 if((c.sold??0)<5)return['dim','Slow seller'];if(c.margin<25)return['warn','Thin margin'];return['ok','Craft']}
function render(){compute();
 const q=$('#q').value.toLowerCase(),pf=$('#prof').value,ms=+$('#minsold').value;
 const list=crafts.filter(c=>(!q||c.name.toLowerCase().includes(q))&&(!pf||c.prof==pf)&&(q||(c.sold??0)>=ms))
  .sort((a,b)=>{const x=a[sort.k],y=b[sort.k];if(x==null)return 1;if(y==null)return -1;return(x>y?1:x<y?-1:0)*sort.d});
 $('#rows').innerHTML=list.map(c=>{const v=verdict(c);return `<tr data-id="${esc(c.r.recipe)}" class="${sel&&sel.r.recipe==c.r.recipe?'on':''}"><td><b>${esc(c.name)}</b></td><td>${money(c.cost)}</td><td class="gold">${money(c.profit)}</td><td>${c.margin==null?'–':Math.round(c.margin)+'%'}</td><td>${c.sold==null?'–':Math.round(c.sold).toLocaleString('en')}</td><td>${(c.listed||0).toLocaleString('en')}</td><td><span class="chip ${v[0]}">${v[1]}</span></td></tr>`}).join('')||'<tr><td colspan="7">Nothing matches these filters.</td></tr>';
 const good=crafts.filter(c=>verdict(c)[1]=='Craft').sort((a,b)=>b.profit-a.profit),deals=findDeals(),sp=crafts.find(c=>/shadow power/i.test(c.name));
 const k=(l,v,s)=>`<div class="card kpi"><span class="muted">${l}</span><b>${v}</b><span class="muted">${esc(s)}</span></div>`;
 $('#kpis').innerHTML=k('Best craft right now',good[0]?'+'+money(good[0].profit):'–',good[0]?.name||'Nothing above 25% margin')+k('Good crafts',good.length,'25%+ margin and 5+ sold a day')+k('Deals under median',deals.length,deals[0]?'Best one is '+deals[0].off+'% off':'None right now')+k('Shadow Power profit',sp?money(sp.profit):'–',sp?.margin!=null?Math.round(sp.margin)+'% margin':'No price yet');
 $('#deals').innerHTML=deals.slice(0,15).map(d=>`<div class="row"><div><b>${esc(d.name)}</b><div class="muted">median ${money(d.med)} · sells ~${Math.round(d.sold_per_day)}/day · ${d.qty.toLocaleString('en')} listed</div></div><div class="r"><span class="gold">${money(d.minp)}</span><div class="muted">${d.off}% under</div></div></div>`).join('')||'<div class="muted">No deals right now.</div>';
 shop();}
function findDeals(){return Object.values(items).filter(i=>i.minp>0&&i.med>0&&i.minp<=i.med*.7&&i.sold_per_day>=5).map(i=>({...i,off:Math.round((1-i.minp/i.med)*100)})).sort((a,b)=>b.off-a.off)}
function shop(){const el=$('#shop');if(!sel){el.innerHTML='<div class="muted">Click a craft in the table.</div>';return}
 const c=crafts.find(x=>x.r.recipe==sel.r.recipe),n=Math.max(1,+$('#n').value||1),keep=(+$('#keep').value||0)/100;
 let varCost=0,fixCost=0;for(const [id,k] of c.r.reagents){const p=price(id)||0;if(id in fixed)fixCost+=p*k;else varCost+=p*k}
 const budget=c.sale!=null?c.sale*CUT/(1+keep)-fixCost:null,f=budget!=null&&varCost>0?Math.max(0,budget/varCost):null;
 el.innerHTML=`<div class="muted" style="margin-bottom:8px">${esc(c.name)} × ${n}</div>`+c.r.reagents.map(([id,k])=>{const p=price(id),fx=id in fixed;
  return `<div class="row"><div><b>${esc(nameOf(id))}</b><div class="muted">${k*n} needed · ${fx?'your price':(items[id]?.qty||0).toLocaleString('en')+' listed'}</div></div><div class="r"><span class="gold">${fx?money(p):p&&f!=null?'max '+money(p*f):'–'}</span><div class="muted">${fx?'fixed':'now '+money(p)}</div><div class="muted"><a href="#" data-fix="${id}">${fx?'use AH price':'set vendor price'}</a></div></div></div>`}).join('')
  +`<div class="row"><span>Expected profit at current prices</span><span class="gold">${c.profit==null?'–':money(c.profit*n)}</span></div>`;}
function svg(pts){if(pts.length<2)return '<div class="muted" style="padding:40px 0">Not enough price history for this craft yet.</div>';
 const v=pts.map(p=>p[1]),lo=Math.min(0,...v),hi=Math.max(1,...v),t0=pts[0][0],t1=pts.at(-1)[0];
 const X=t=>(t-t0)/(t1-t0||1)*600,Y=x=>210-(x-lo)/(hi-lo)*190;
 const d=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' '),D=t=>new Date(t*1000).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 return `<svg viewBox="0 0 600 220" style="width:100%;display:block"><path d="M0 ${Y(0)}H600" stroke="#353d4f"/><path d="${d} L600 ${Y(0)} L0 ${Y(0)}Z" fill="#e8b64c" fill-opacity=".12"/><path d="${d}" fill="none" stroke="#e8b64c" stroke-width="2.5" stroke-linejoin="round"/></svg><div style="display:flex;justify-content:space-between" class="muted"><span>${D(t0)}</span><span>low ${money(Math.min(...v))} · high ${money(Math.max(...v))}</span><span>${D(t1)}</span></div>`}
async function series(id){const key=id+period;return hist[key]??=get(`/history/${id}?region=eu&house=${HOUSE}&period=${period}`).then(j=>{const t=j.fields.indexOf('ts'),m=j.fields.indexOf('minp'),o=new Map();for(const p of j.points)if(p[m]>0)o.set(p[t],p[m]);return o}).catch(e=>{delete hist[key];throw e})}
let req=0;
async function chart(){if(!sel)return;const mine=++req,c=sel,el=$('#chart');$('#ctitle').textContent=c.name;el.innerHTML='<div class="muted" style="padding:40px 0">Loading history…</div>';
 try{const ids=c.r.reagents.filter(([id])=>!(id in fixed));
  const [out,...mats]=await Promise.all([series(c.r.product),...ids.map(([id])=>series(id))]);if(mine!=req)return;
  const base=c.r.reagents.reduce((s,[id,k])=>s+(id in fixed?fixed[id]*k:0),0),pts=[];
  for(const [t,p] of [...out].sort((a,b)=>a[0]-b[0])){let cost=base,ok=true;ids.forEach(([id,k],i)=>{const x=mats[i].get(t);if(x==null)ok=false;else cost+=x*k});if(ok)pts.push([t,p*(c.r.qty||1)*CUT-cost])}
  el.innerHTML=svg(pts);
 }catch(e){if(mine==req)el.innerHTML='<div class="muted" style="padding:40px 0">History didn\'t load: '+esc(e.message)+'</div>'}}
async function load(){$('#status').textContent='Loading…';$('#err').style.display='none';
 try{const [I,R]=await Promise.all([get('/items?region=eu&set=B&faction=horde'),get('/recipes')]);
  const F=I.fields,next={};for(const row of I.rows){const o=Object.fromEntries(F.map((f,i)=>[f,row[i]]));if(!next[o.id]||(o.qty||0)>(next[o.id].qty||0))next[o.id]=o}
  if(!Object.keys(next).length)throw new Error('The price feed came back empty');
  items=next;hist={};recipes=R.recipes.map(r=>({...r,_p:profName(r,R.professions)})).filter(r=>r._p&&r.product&&Array.isArray(r.reagents)&&r.reagents.length);
  if(!recipes.length)throw new Error('No recipes matched. Sample: '+JSON.stringify({professions:R.professions,first:R.recipes.slice(0,2)}).slice(0,900));
  render();
  if(!sel)sel=crafts.find(c=>/shadow power/i.test(c.name))||crafts[0];else sel=crafts.find(c=>c.r.recipe==sel.r.recipe)||crafts[0];
  render();chart();
  $('#status').textContent='Updated '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
 }catch(e){fail(e)}}
$('#rows').onclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;sel=crafts.find(c=>String(c.r.recipe)==tr.dataset.id);render();chart()};
document.querySelector('thead').onclick=e=>{const k=e.target.dataset.k;if(!k)return;sort={k,d:sort.k==k?-sort.d:(k=='name'?1:-1)};render()};
for(const id of ['q','prof','minsold'])$('#'+id).oninput=render;
for(const id of ['n','keep'])$('#'+id).oninput=shop;
$('#periods').onclick=e=>{if(!e.target.dataset.p)return;period=e.target.dataset.p;for(const b of $('#periods').children)b.classList.toggle('on',b==e.target);chart()};
$('#shop').onclick=e=>{const id=e.target.dataset.fix;if(!id)return;e.preventDefault();
 if(id in fixed)delete fixed[id];else{const v=prompt('Vendor price for '+nameOf(id)+', in silver (e.g. 4 or 0.2):');if(v==null)return;const s=parseFloat(v.replace(',','.'));if(!(s>=0))return;fixed[id]=Math.round(s*100)}
 store.set('fixed',fixed);render();chart()};
$('#refresh').onclick=load;
load();setInterval(load,36e5);

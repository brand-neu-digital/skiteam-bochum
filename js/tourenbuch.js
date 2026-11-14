/* Tourenbuch: liest alle Beiträge aus data/beitraege.json.
   Neue Beiträge kommen NUR in diese Datei (+ Fotoordner touren/<slug>/), hier muss nichts geändert werden. */
(function(){
const MONTHS=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const MONTHS_LONG=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const CATS=['Yetis on Snow','Dein Weg zum Skilehrer','Yeti Events'];
const PREVIEW=12;
const book=document.getElementById('book');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const linkify=s=>esc(s)
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g,'<a href="mailto:$1">$1</a>')
  .replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+\.[a-z]{2,}[^\s<]*)/g,u=>`<a href="${u.startsWith('http')?u:'https://'+u}" target="_blank" rel="noopener">${u}</a>`);
/* Saison: ab August zählt zur nächsten Wintersaison, z. B. 2018-12-31 -> 2018/19 */
const season=iso=>{const y=+iso.slice(0,4),m=+iso.slice(5,7);return m>=8?`${y}/${String(y+1).slice(2)}`:`${y-1}/${String(y).slice(2)}`;};
const longDate=iso=>{const [y,m,d]=iso.split('-');return `${d}. ${MONTHS_LONG[+m-1]} ${y}`;};
let POSTS=[],state={cat:'all',season:'all'},seasons=[];

fetch('data/beitraege.json').then(r=>r.json()).then(data=>{
  POSTS=data.map(p=>({...p,season:season(p.datum)})).sort((a,b)=>a.datum<b.datum?1:-1);
  seasons=[...new Set(POSTS.map(p=>p.season))];
  document.getElementById('stats').innerHTML=
    `<span><b>${POSTS.length}</b>Beiträge</span><span><b>${POSTS.reduce((a,p)=>a+p.fotos.length,0)}</b>Fotos</span><span><b>${seasons.length}</b>Saisons</span>`;
  renderFilters();render();jump();
}).catch(()=>{book.innerHTML='<p class="empty">Die Beiträge konnten nicht geladen werden. Bitte die Seite neu laden.</p>';});

function renderFilters(){
  const f=document.getElementById('filters');
  const count=c=>POSTS.filter(p=>c==='all'||p.rubrik===c).length;
  f.innerHTML=[`<button class="chip" data-cat="all" aria-pressed="${state.cat==='all'}">Alle<span class="n">${count('all')}</span></button>`,
    ...CATS.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${state.cat===c}">${c}<span class="n">${count(c)}</span></button>`),
    '<span class="sep" aria-hidden="true"></span>',
    ...seasons.map(s=>`<button class="chip" data-season="${s}" aria-pressed="${state.season===s}">${s}</button>`)].join('');
}
document.getElementById('filters').addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;
  if(b.dataset.cat){state.cat=b.dataset.cat;}
  if(b.dataset.season){state.season=state.season===b.dataset.season?'all':b.dataset.season;}
  renderFilters();render();
  window.scrollTo({top:document.querySelector('.filters').offsetTop-68,behavior:'smooth'});
});

const src=(p,i,klein)=>`touren/${p.slug}/${klein?'klein/':''}${p.fotos[i]}`;
function tiles(p,limit){
  const n=p.fotos.length, show=limit?Math.min(n,PREVIEW):n;
  let h='';
  for(let i=0;i<show;i++){
    const more=(limit&&i===show-1&&n>show)?` more" data-more="+${n-show+1}`:'';
    h+=`<button class="tile${more}" type="button" data-post="${p.slug}" data-i="${i}" aria-label="Foto ${i+1} von ${n} vergrößern"><img src="${src(p,i,true)}" alt="${esc(p.titel)} – Foto ${i+1}" loading="lazy" decoding="async"></button>`;
  }
  return h;
}

function entry(p){
  const [y,m,d]=p.datum.split('-');
  const text=p.text.length?`<div class="text">${p.text.map(b=>`<p>${linkify(b)}</p>`).join('')}</div>`:'';
  const files=p.pdfs.length?`<div class="files">${p.pdfs.map(f=>`<a class="file" href="pdf/${encodeURIComponent(f)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l6 6v14H6V2Zm7 1.5V9h5.5L13 3.5ZM8 13v2h8v-2H8Zm0 4v2h8v-2H8Z"/></svg>${esc(f.replace(/\.pdf$/i,''))}<small>PDF</small></a>`).join('')}</div>`:'';
  const single=p.fotos.length===1;
  const grid=p.fotos.length?`<div class="grid${single?' single':''}" id="g-${p.slug}">${tiles(p,true)}</div>${p.fotos.length>PREVIEW?`<button class="show-all" type="button" data-all="${p.slug}">Alle ${p.fotos.length} Fotos zeigen</button>`:''}`:'';
  return `<article class="entry" id="${p.slug}">
    <div class="ticket" aria-hidden="true"><span class="d">${d}</span><span class="m">${MONTHS[+m-1]}</span><span class="y">${y}</span></div>
    <div class="entry-body">
      <span class="cat">${esc(p.rubrik)} · <time datetime="${p.datum}">${longDate(p.datum)}</time></span>
      <h3>${esc(p.titel)}</h3>${text}${files}${grid}
    </div></article>`;
}

function render(){
  const list=POSTS.filter(p=>(state.cat==='all'||p.rubrik===state.cat)&&(state.season==='all'||p.season===state.season));
  if(!list.length){book.innerHTML='<p class="empty">Keine Beiträge für diese Auswahl.</p>';return;}
  let h='',cur=null;
  for(const p of list){
    if(p.season!==cur){
      if(cur)h+='</section>';cur=p.season;
      const [a,b]=p.season.split('/');
      const n=list.filter(x=>x.season===cur).length;
      h+=`<section class="season" aria-label="Saison ${cur}"><div class="season-head"><h2>${a}<span>/${b}</span></h2><p>Saison · ${n} ${n===1?'Beitrag':'Beiträge'}</p></div>`;
    }
    h+=entry(p);
  }
  book.innerHTML=h+'</section>';
}

book.addEventListener('click',e=>{
  const all=e.target.closest('[data-all]');
  if(all){const p=POSTS.find(x=>x.slug===all.dataset.all);document.getElementById('g-'+p.slug).innerHTML=tiles(p,false);all.remove();return;}
  const t=e.target.closest('.tile');if(t)openLb(t.dataset.post,+t.dataset.i);
});

/* Großansicht */
const lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg');
let lbPost=null,lbI=0,lastFocus=null;
function show(i){
  const n=lbPost.fotos.length;lbI=(i+n)%n;
  lbImg.classList.add('swap');
  const s=src(lbPost,lbI,false);
  const pre=new Image();pre.onload=pre.onerror=()=>{lbImg.src=s;lbImg.alt=`${lbPost.titel} – Foto ${lbI+1}`;requestAnimationFrame(()=>lbImg.classList.remove('swap'));};pre.src=s;
  document.getElementById('lbCount').textContent=`${lbI+1} / ${n}`;
  document.getElementById('lbPrev').hidden=document.getElementById('lbNext').hidden=n<2;
  [lbI+1,lbI-1].forEach(j=>{const im=new Image();im.src=src(lbPost,(j+n)%n,false);});
}
function openLb(slug,i){lbPost=POSTS.find(p=>p.slug===slug);lastFocus=document.activeElement;document.getElementById('lbTitle').textContent=lbPost.titel;lb.hidden=false;requestAnimationFrame(()=>lb.classList.add('open'));document.body.style.overflow='hidden';show(i);document.getElementById('lbClose').focus();}
function closeLb(){lb.classList.remove('open');document.body.style.overflow='';setTimeout(()=>{lb.hidden=true;lbImg.removeAttribute('src');},200);if(lastFocus)lastFocus.focus();}
document.getElementById('lbClose').onclick=closeLb;
document.getElementById('lbPrev').onclick=()=>show(lbI-1);
document.getElementById('lbNext').onclick=()=>show(lbI+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target.id==='lbStage')closeLb();});
document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')show(lbI+1);if(e.key==='ArrowLeft')show(lbI-1);});
let sx=null;const st=document.getElementById('lbStage');
st.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')sx=e.clientX;});
st.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40)show(lbI+(dx<0?1:-1));});

/* Direktlink von der Startseite: tourenbuch.html#<slug> */
/* Bilder oberhalb laden nach und verschieben die Seite: solange niemand selbst scrollt,
   wird das Ziel bis zu 5 Sekunden lang nachjustiert. */
let follow=false;
function jump(){
  const id=decodeURIComponent(location.hash.slice(1));if(!id)return;
  const el=document.getElementById(id);if(!el)return;
  el.scrollIntoView();follow=true;setTimeout(()=>follow=false,5000);
}
['wheel','touchstart','keydown','pointerdown'].forEach(ev=>window.addEventListener(ev,()=>{follow=false;},{passive:true}));
if('ResizeObserver' in window){new ResizeObserver(()=>{if(follow){const el=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(el)el.scrollIntoView();}}).observe(book);}
window.addEventListener('hashchange',jump);
})();

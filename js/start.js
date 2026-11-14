(function(){
  /* header: transparent over hero, solid after */
  var top=document.getElementById('top');
  var ridges=[].slice.call(document.querySelectorAll('.ridge'));
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking=false;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY;
      top.classList.toggle('solid',y>40);
      if(!reduce&&y<window.innerHeight*1.2){
        ridges.forEach(function(r){r.style.transform='translateY('+(y*parseFloat(r.dataset.speed||0))+'px)';});
      }
      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* back to top: scroll the page itself, works in every browser */
  document.getElementById('toTop').addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});

  /* mobile menu */
  var btn=document.getElementById('menuBtn'),nav=document.getElementById('nav');
  btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Schließen':'Menü';});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.textContent='Menü';}});

  /* active nav item */
  var links=[].slice.call(nav.querySelectorAll('a'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);});}});},{rootMargin:'-45% 0px -50% 0px'});
    links.forEach(function(a){var s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s);});
  }

  /* snowfall */
  var c=document.getElementById('snow'),ctx=c.getContext('2d'),flakes=[],w,h,dpr;
  function size(){dpr=Math.min(window.devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(160,w*h/9000));flakes=[];for(var i=0;i<n;i++)flakes.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.2+.6,s:Math.random()*.6+.25,d:Math.random()*Math.PI*2});}
  function draw(){ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(255,255,255,.85)';
    for(var i=0;i<flakes.length;i++){var f=flakes[i];ctx.globalAlpha=.35+f.r/4;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill();
      if(!reduce){f.y+=f.s*(f.r*.6);f.d+=.01;f.x+=Math.sin(f.d)*.35;if(f.y>h+4){f.y=-4;f.x=Math.random()*w;}if(f.x>w+4)f.x=-4;if(f.x<-4)f.x=w+4;}}
    ctx.globalAlpha=1;if(!reduce)raf=requestAnimationFrame(draw);}
  var raf;size();draw();
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){cancelAnimationFrame(raf);size();draw();},150);});
  document.addEventListener('visibilitychange',function(){if(document.hidden)cancelAnimationFrame(raf);else if(!reduce){cancelAnimationFrame(raf);draw();}});

  /* copy email */
  document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
    var el=document.getElementById(b.dataset.copy),t=el.textContent;
    function done(){b.textContent='Kopiert';setTimeout(function(){b.textContent='Kopieren';},1600);}
    try{navigator.clipboard.writeText(t).then(done,function(){sel(el);});}catch(e){sel(el);}
  });});
  function sel(el){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);}

  /* contact form: no backend yet, so prepare the text for the mail program */
  var form=document.getElementById('cform'),msg=document.getElementById('formMsg');
  form.addEventListener('submit',function(e){e.preventDefault();
    var miss=[].slice.call(form.querySelectorAll('[required]')).filter(function(f){return !f.value.trim()||(f.type==='email'&&!/^\S+@\S+\.\S+$/.test(f.value));});
    msg.hidden=false;
    if(miss.length){msg.textContent='Bitte fülle Name, eine gültige E-Mail-Adresse und Deine Nachricht aus.';miss[0].focus();return;}
    msg.textContent='Danke! Schicke Deine Nachricht bitte an info@skiteam-bochum.de – das Online-Formular wird gerade eingerichtet.';
  });
})();

/* ---------- Inhalte aus den Datendateien ---------- */
(function(){
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  var fmt=function(iso){var p=iso.split('-');return p[2]+'.'+p[1]+'.'+p[0];};

  /* Reisen: data/reisen.json */
  fetch('data/reisen.json').then(function(r){return r.json();}).then(function(d){
    var h=document.getElementById('reisen-hinweis');
    if(d.hinweis){h.textContent=d.hinweis;h.hidden=false;}
    document.getElementById('reisen-liste').innerHTML=d.reisen.map(function(t){
      var ext=/^https?:/.test(t.link)?' target="_blank" rel="noopener"':'';
      return '<article class="trip reveal"><div class="ticket"><span class="m">'+esc(t.monate)+'</span><span class="d">'+esc(t.von)+'</span><span class="n">bis '+esc(t.bis)+'</span></div>'+
        '<div class="body"><span class="where">'+esc(t.ort)+'</span><h3>'+esc(t.titel)+'</h3><p>'+esc(t.text)+'</p>'+
        (t.link?'<a class="more" href="'+esc(t.link)+'"'+ext+'>'+esc(t.link_text||'Mehr')+' →</a>':'')+'</div></article>';
    }).join('');
  }).catch(function(){document.getElementById('reisen-liste').innerHTML='<p class="hint">Die Reisetermine konnten nicht geladen werden.</p>';});

  /* Tourenbuch-Vorschau: data/beitraege.json (neueste zuerst) */
  fetch('data/beitraege.json').then(function(r){return r.json();}).then(function(list){
    list.sort(function(a,b){return a.datum<b.datum?1:-1;});
    var fotos=list.reduce(function(n,e){return n+e.fotos.length;},0);
    var first=list[list.length-1].datum.slice(0,4);
    document.getElementById('tb-zahlen').textContent=list.length+' Beiträge · '+fotos+' Fotos · seit '+first;
    var cards=list.filter(function(e){return e.rubrik!=='Yeti Events';}).slice(0,10);
    document.getElementById('tb-karten').innerHTML=cards.map(function(e){
      var teaser=e.teaser||(e.text[0]?(e.text[0].length>110?e.text[0].slice(0,107).replace(/\s+\S*$/,'')+' …':e.text[0]):e.fotos.length+' Fotos');
      var thumb=e.fotos.length?'<span class="thumb"><img src="touren/'+e.slug+'/klein/'+e.fotos[0]+'" alt="" loading="lazy" decoding="async"></span>':'';
      return '<a class="post" href="tourenbuch.html#'+e.slug+'">'+thumb+'<time datetime="'+e.datum+'">'+fmt(e.datum)+'</time><span class="cat">'+esc(e.rubrik)+'</span><h3>'+esc(e.titel)+'</h3><p>'+esc(teaser)+'</p><span class="go">'+(e.text.length?'Weiterlesen':'Bilder ansehen')+' →</span></a>';
    }).join('');
    var ev=list.filter(function(e){return e.rubrik==='Yeti Events'&&e.fotos.length>1;}).slice(0,4);
    document.getElementById('tb-events').innerHTML=ev.map(function(e){
      var p=e.datum.split('-');
      return '<a href="tourenbuch.html#'+e.slug+'">'+esc(e.titel.replace(/^Impressionen\s*[-–:]?\s*/i,''))+' <small>'+p[1]+'/'+p[0]+'</small></a>';
    }).join('');
  }).catch(function(){document.getElementById('tb-karten').innerHTML='<p class="hint">Die Beiträge konnten nicht geladen werden. <a href="tourenbuch.html">Zum Tourenbuch</a></p>';});
})();

/* New Year's Eve push: switches itself off after 31 Dec 2026, London time */
(function(){
  var today; try{ today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date()); }catch(e){ today=new Date().toISOString().slice(0,10); }
  if(today>'2026-12-31'){ if(document.body.classList.contains('nye-page')) location.replace('whats-on.html'); return; }
  var URL='https://www.opentable.co.uk/booking/experiences-availability?rid=704265&restref=704265&experienceId=892489&utm_source=external&utm_medium=referral&utm_campaign=shared';
  var root=document.documentElement; root.classList.add('nye-on');
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* booking CTAs: written buttons and links that go to OpenTable, plus in-page "Book" buttons */
  function ctas(){
    document.querySelectorAll('a[href*="opentable.co.uk"],a.pill[href="#book"]').forEach(function(a){
      /* normal booking stays on: brunch, lunch and dinner (.part), Sunday roast, and pre-theatre */
      if(a.dataset.nye||a.closest('.ot-widget,.part,.roast,body.pt:not(.nye-page) main')||/roast|pre-theatre/i.test(a.textContent)) return;
      a.dataset.nye='1'; a.href=URL; a.target='_blank'; a.rel='noopener';
      if(a.classList.contains('pill')) a.textContent=a.closest('.site-header,.menu-head')?'Book NYE':"Book New Year's Eve";
    });
  }
  ctas(); new MutationObserver(ctas).observe(document.body,{childList:true,subtree:true});

  /* set menu drop-downs on the New Year's Eve page, one open at a time. Listens on the document because
     the homepage can swap that page in without running its scripts. */
  function openCourse(sec,open){
    var y=sec.getBoundingClientRect().top+scrollY-84;
    sec.parentNode.querySelectorAll('.mh').forEach(function(o){
      var on=o===sec&&open;
      if(o!==sec&&o.dataset.open==='true'&&(o.compareDocumentPosition(sec)&4)) y-=o.querySelector('.mh-panel').offsetHeight; /* a course closing above moves this one up */
      o.dataset.open=on?'true':'false'; o.querySelector('button').setAttribute('aria-expanded',on?'true':'false');
    });
    if(open) setTimeout(function(){ window.scrollTo({top:y,behavior:reduced?'auto':'smooth'}); },60);
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.nye-menu .mh>button'); if(!b) return;
    var sec=b.parentNode, open=sec.dataset.open!=='true'; openCourse(sec,open);
    if(open) history.replaceState(history.state,'','#'+sec.id);
  });
  var linked=location.hash.length>1&&document.getElementById(location.hash.slice(1));
  if(linked&&linked.matches('.nye-menu .mh')) openCourse(linked,true);

  /* silver mirror ball: small tiles on a turning sphere; "party" adds coloured reflections, the ball itself stays silver */
  function Ball(cv){
    var c=cv.getContext('2d'), rows=22, hues=[44,330,205,275,18];
    return function(t,party){
      var d=Math.min(window.devicePixelRatio||1,2), w=Math.round(cv.clientWidth*d); if(!w) return;
      if(cv.width!==w){ cv.width=w; cv.height=w; }
      var R=w/2-1, i,j; c.clearRect(0,0,w,w); c.fillStyle='#4d525c'; c.beginPath(); c.arc(w/2,w/2,R,0,7); c.fill();
      for(i=0;i<rows;i++){
        var a0=-Math.PI/2+Math.PI*i/rows, a1=a0+Math.PI/rows*.92, am=(a0+a1)/2, n=Math.max(4,Math.round(rows*2*Math.cos(am)));
        for(j=0;j<n;j++){
          var s=6.2832/n, b=(j*s+t)%6.2832, m=b+s/2; if(Math.cos(m)<.02) continue;
          var b1=b+s*.92, x=Math.cos(am)*Math.sin(m), y=Math.sin(am), z=Math.cos(am)*Math.cos(m);
          var h=Math.sin(i*127.1+j*311.7)*43758.5; h-=Math.floor(h);
          var l=Math.max(0,x*-.45+y*-.6+z*.6), g=Math.pow(Math.max(0,Math.sin(m*3+h*6.28+i)),10);
          var L=Math.min(98,38+l*36+h*15+g*22), tint=party&&h>1-.45*party;
          c.fillStyle=tint?'hsl('+hues[Math.floor(h*97)%5]+',75%,'+Math.min(80,L*.85)+'%)':'hsl(215,6%,'+L+'%)';
          c.beginPath();
          [[a0,b],[a0,b1],[a1,b1],[a1,b]].forEach(function(p,k){ var X=w/2+R*Math.cos(p[0])*Math.sin(p[1]),Y=w/2+R*Math.sin(p[0]); k?c.lineTo(X,Y):c.moveTo(X,Y); });
          c.fill();
        }
      }
    };
  }

  /* the travelling ball: string, ball and logo, placed by centre point and diameter */
  function Fly(tag,B){
    var string=document.createElement('span'), el=document.createElement(tag);
    string.className='nye-string'; string.setAttribute('aria-hidden','true');
    el.className='nye-ball'; el.innerHTML='<canvas></canvas><img src="assets/img/logo-cream.webp" alt="" width="560" height="558">';
    document.body.append(string,el);
    var draw=Ball(el.firstChild), f={el:el,logo:el.lastChild,x:0,y:0,d:B};
    f.base=function(b){ B=b; el.style.width=el.style.height=b+'px'; };
    f.place=function(x,y,d){ f.x=x; f.y=y; f.d=d; el.style.transform='translate3d('+(x-B/2)+'px,'+(y-B/2)+'px,0) scale('+d/B+')'; string.style.transform='translate3d('+(x-1)+'px,'+(y-d/2+1)+'px,0)'; };
    f.draw=draw; f.show=function(v){ el.style.display=string.style.display=v?'':'none'; };
    f.base(B); return f;
  }

  /* the lights: they fan out from the ball, drift slowly and never strobe */
  function Scene(){
    var n=document.createElement('div'); n.className='nye-scene'; n.setAttribute('aria-hidden','true'); n.innerHTML='<div class="nye-dim"></div><canvas class="nye-lights"></canvas>'; document.body.appendChild(n);
    var lv=n.lastChild, lc=lv.getContext('2d'), Q=2.5, hues=[44,330,205,275,18], spots=[], q; for(q=0;q<90;q++) spots.push({a:q*2.39996,r:.12+Math.sqrt(q/90)*1.05,s:.5+(q*7%10)/10,h:hues[q%5]});
    return {show:function(v){ n.style.visibility=v?'visible':'hidden'; },
      level:function(dim,light){ n.firstChild.style.opacity=dim; lv.style.opacity=light; },
      draw:function(bx,by,grow,t){
      var W=Math.round(innerWidth/Q), H=Math.round(innerHeight/Q), cx=bx/Q, cy=by/Q, D=Math.hypot(W,H)*grow, k;
      if(lv.width!==W||lv.height!==H){ lv.width=W; lv.height=H; } else lc.clearRect(0,0,W,H);
      if(D<1) return;
      for(k=0;k<10;k++){
        var a=k*.6283+t*.22, g=lc.createRadialGradient(cx,cy,0,cx,cy,D), w;
        g.addColorStop(0,'hsla('+hues[k%5]+',85%,65%,.3)'); g.addColorStop(1,'hsla('+hues[k%5]+',85%,60%,0)'); lc.fillStyle=g;
        for(w=.12;w>.04;w-=.045){ lc.beginPath(); lc.moveTo(cx,cy); lc.lineTo(cx+Math.cos(a-w)*D,cy+Math.sin(a-w)*D); lc.lineTo(cx+Math.cos(a+w)*D,cy+Math.sin(a+w)*D); lc.fill(); }
      }
      spots.forEach(function(p){
        var a=p.a+t*.28, z=(5+p.r*11)*p.s*Math.max(.7,innerWidth/1350)*1.5/Q;
        lc.save(); lc.translate(cx+Math.cos(a)*p.r*D*.8,cy+Math.sin(a)*p.r*D*.8); lc.rotate(a);
        lc.fillStyle='hsla('+p.h+',90%,70%,.2)'; lc.fillRect(-z*1.35,-z*.95,z*2.7,z*1.9);
        lc.fillStyle='hsla('+p.h+',90%,76%,.55)'; lc.fillRect(-z,-z*.62,z*2,z*1.24); lc.restore();
      });
    }};
  }
  var mix=function(a,b,k){ return a+(b-a)*k; }, clamp=function(v){ return Math.max(0,Math.min(1,v)); }, ease=function(k){ return k*k*(3-2*k); }, glide=function(k){ return k*k*k*(k*(k*6-15)+10); };

  /* New Year's Eve page: the ball hanging above the heading; returns a stop function */
  function hangBall(box,spin){
    var draw=Ball(box.querySelector('canvas')), prev=0, live=true;
    draw(spin,0);
    if(reduced) window.addEventListener('resize',function(){ draw(0,0); });
    else requestAnimationFrame(function loop(now){ if(!live) return; requestAnimationFrame(loop); if(prev) spin+=Math.min(now-prev,60)/1000*.3; prev=now; if(scrollY<innerHeight) draw(spin,0); });
    return function(){ live=false; };
  }
  var hang=document.querySelector('.nye-hang');
  if(hang){ hangBall(hang,0); return; }

  var card=document.querySelector('.hero-card'), mark=card&&card.querySelector('.mark');
  if(!card||!mark) return;

  var old=card.querySelector('.pt-stamp:not(.xd-stamp)');
  if(old){
    var st=old.cloneNode(true); st.classList.add('nye-stamp'); st.href=URL; st.target='_blank'; st.rel='noopener';
    st.setAttribute('aria-label',"Book New Year's Eve at The Reach Riverside, Thursday 31 December");
    st.innerHTML=st.innerHTML.replace(/pts-top/g,'nye-top').replace(/pts-bot/g,'nye-bot').replace('PRE-THEATRE DINING',"NEW YEAR'S EVE").replace('tap me for','celebrate').replace('>20%<','>31 DEC<').replace('>OFF<','>BOOK<');
    card.appendChild(st);
  }

  /* the clock line opens in the middle so the string can pass between the words */
  var time=document.getElementById('clock'), line=time&&time.parentNode;
  if(line){
    var L=document.createElement('span'), Rr=document.createElement('span');
    L.textContent='Local time at '; Rr.append('The Reach: ',time); line.textContent=''; line.append(L,Rr); line.classList.add('nye-clock');
  }

  var PAGE='new-years-eve.html', hero=document.querySelector('.hero'), body=document.body;
  root.classList.add('nye-home');
  /* let the hero scroll away at once instead of holding, so the page and the ball move together */
  if(hero.parentNode.classList.contains('hold')) hero.parentNode.classList.add('nye-free');
  var ball=Fly('a',mark.offsetWidth*1.16), scene=Scene();
  ball.el.href=PAGE; ball.el.setAttribute('aria-label',"Tap me: New Year's Eve at The Reach Riverside");
  /* "tap me" curves around the ball's top left, ending just before the string; it goes as the ball leaves the hero */
  ball.logo.insertAdjacentHTML('beforebegin','<svg class="nye-tap" viewBox="0 0 100 100" aria-hidden="true"><path id="nye-tap-arc" d="M-3.5 50A53.5 53.5 0 0 1 50 -3.5" fill="none"/><text text-anchor="end"><textPath href="#nye-tap-arc" startOffset="94%">tap me</textPath></text></svg>');
  var tap=ball.el.querySelector('.nye-tap');

  /* where the ball belongs at a given scroll: it leaves with the hero, then settles small in the header */
  var home={};
  function measure(){
    var r=card.getBoundingClientRect(), top=hero.getBoundingClientRect().top, ph=innerWidth<=640; /* measured inside the hero, so it is right at any scroll position */
    home={x:r.left+r.width/2,y:r.top-top+r.height/2,d:mark.offsetWidth*1.16,dx:ph?innerWidth/2:68,dy:ph?33:44,dd:ph?54:76};
    home.run=(home.y-home.dy)*1.25; ball.base(home.d);
  }
  function spot(s){
    var p=clamp(s/home.run), e=reduced?(p<1?0:1):ease(p);
    return {x:mix(home.x,home.dx,e),y:mix(home.y-s,home.dy,e),d:mix(home.d,home.dd,e),p:e};
  }
  var idle=0, raf=0, last=0, busy=false, away=null;
  function render(){ var q=spot(Math.max(0,scrollY)); ball.place(q.x,q.y,q.d); tap.style.opacity=1-clamp(q.p*4); ball.draw(idle+scrollY*.0045,0); return q; }
  function frame(now){
    raf=0; if(busy||away) return;
    var dt=last?Math.min(now-last,60):16; last=now;
    var q=render(); idle+=dt/1000*.3*(1-q.p); /* turns gently in the hero; in the header only the scroll turns it */
    if(!document.hidden&&q.p<1) raf=requestAnimationFrame(frame); else last=0;
  }
  function wake(){ if(raf||busy||away) return; if(reduced){ render(); return; } raf=requestAnimationFrame(frame); }
  function remeasure(){ if(busy||away) return; measure(); render(); wake(); }
  measure(); render(); wake();
  /* the hero now passes under the header straight away, so the header turns solid sooner than main.js does it */
  var bar=document.querySelector('.site-header');
  function solid(){ if(!away) bar.classList.toggle('scrolled',scrollY>40); }
  window.addEventListener('scroll',solid,{passive:true}); solid();
  window.addEventListener('scroll',wake,{passive:true}); window.addEventListener('resize',remeasure); window.addEventListener('load',remeasure);
  if('ResizeObserver' in window) new ResizeObserver(remeasure).observe(hero);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(remeasure);
  document.addEventListener('visibilitychange',wake);

  /* The New Year's Eve page is fetched ahead of time, so the lights can turn one page into the other
     without the browser reloading in the middle. If anything is missing, the link simply opens the page. */
  var next=null, asked=null;
  function prepare(){
    if(asked) return asked;
    return asked=fetch(PAGE).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html'), im=new Image(), m=d.querySelector('main'), f=d.querySelector('footer');
      if(!m||!f) throw 0;
      im.src='assets/img/reach-sketch.jpg';
      return (im.decode?im.decode():Promise.resolve()).catch(function(){}).then(function(){
        next={main:document.adoptNode(m),foot:document.adoptNode(f),css:[].map.call(d.querySelectorAll('head>style'),function(x){ return x.textContent; }).join('\n'),cls:d.body.className,title:d.title,img:im};
        [].forEach.call(next.main.querySelectorAll('.rv'),function(x){ x.classList.add('in'); });
      });
    }).catch(function(){ next=null; });
  }
  if(!reduced){ if(document.readyState==='complete') setTimeout(prepare,600); else window.addEventListener('load',function(){ setTimeout(prepare,600); }); }

  function swapIn(){
    var m=document.querySelector('main'), f=document.querySelector('body>footer'), st=document.createElement('style');
    away={main:m,foot:f,cls:body.className,title:document.title,y:scrollY,style:st};
    st.textContent=next.css; document.head.appendChild(st);
    try{ history.scrollRestoration='manual'; }catch(x){}
    history.pushState({nye:1},'',PAGE);
    m.replaceWith(next.main); f.replaceWith(next.foot); body.className=next.cls; document.title=next.title; root.classList.remove('nye-home');
    [].forEach.call(document.querySelectorAll('body>.timeline'),function(n){ n.style.display='none'; });
    window.scrollTo(0,0); window.dispatchEvent(new Event('scroll'));
  }
  function swapBack(){
    var a=away; if(a.stop) a.stop(); if(a.end) a.end(); away=null; busy=false;
    document.querySelector('main').replaceWith(a.main); document.querySelector('body>footer').replaceWith(a.foot);
    a.style.remove(); body.className=a.cls; document.title=a.title; root.classList.add('nye-home');
    [].forEach.call(document.querySelectorAll('body>.timeline'),function(n){ n.style.display=''; });
    ball.show(true); ball.logo.style.opacity=''; ball.el.classList.remove('nye-over'); scene.show(false);
    window.scrollTo(0,a.y); measure(); render(); wake();
  }
  window.addEventListener('popstate',function(e){
    var on=e.state&&e.state.nye;
    if(away&&!on) swapBack(); else if(!away&&on) location.reload();
  });

  /* one unbroken movement: the lights open from the ball, the page changes underneath, the ball glides to its new place */
  var OPEN=900, CLEAR=1500;
  function go(){
    busy=true; var t0=0, prev=0, spin=idle+scrollY*.0045, t=0, box=null, t1=0, from=null, ended=false;
    ball.el.classList.add('nye-over'); scene.level(0,0); scene.show(true);
    function finish(){ if(ended) return; ended=true; scene.show(false); ball.show(false); ball.el.classList.remove('nye-over'); if(box) box.style.visibility=''; busy=false; }
    requestAnimationFrame(function step(now){
      if(ended) return;
      if(!t0) t0=prev=now;
      var dt=Math.min(now-prev,34)/1000; prev=now; t+=dt;
      if(!box){
        var k=clamp(t*1000/OPEN), e=ease(k); spin+=dt*mix(.4,2.2,e); tap.style.opacity=Math.min(tap.style.opacity,1-clamp(k*3));
        ball.draw(spin,Math.max(.01,e)); scene.draw(ball.x,ball.y,glide(clamp(k*.8+.2)),t); scene.level(e,ease(clamp(k*1.3)));
        if(k===1){
          swapIn(); away.end=finish; box=document.querySelector('.nye-hang'); box.style.visibility='hidden';
          from={x:ball.x,y:ball.y,d:ball.d}; t1=t;
        }
      } else {
        var u=clamp((t-t1)*1000/CLEAR), g=glide(u), h=box.getBoundingClientRect();
        spin+=dt*mix(2.2,.3,ease(u));
        ball.place(mix(from.x,h.left+h.width/2,g),mix(from.y,h.top+h.height/2,g),mix(from.d,h.width,g));
        ball.draw(spin,1-ease(u)); ball.logo.style.opacity=1-ease(clamp(u*1.8));
        scene.draw(ball.x,ball.y,1,t); scene.level(1-ease(clamp((u-.08)/.8)),1-ease(u));
        if(u===1){ away.stop=hangBall(box,spin); finish(); var h1=document.getElementById('nye-h1'); if(h1){ h1.tabIndex=-1; h1.focus({preventScroll:true}); } return; }
      }
      requestAnimationFrame(step);
    });
  }
  ball.el.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced) return;
    if(busy){ e.preventDefault(); return; }
    if(!next) return; /* not ready: ordinary link */
    e.preventDefault(); go();
  });
  ball.el.addEventListener('pointerenter',prepare);
})();

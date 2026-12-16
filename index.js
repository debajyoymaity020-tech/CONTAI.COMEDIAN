(function(){
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  var links = document.querySelectorAll('[data-link]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  menuBtn.addEventListener('click', function(){
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.forEach(function(a){
    a.addEventListener('click', function(){
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- scroll reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- highlight current section in navbar ---------- */
  var sections = ['home','about','creators','videos','contact'].map(function(id){ return document.getElementById(id); });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          links.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function(s){ so.observe(s); });
  }

  /* ---------- creators marquee (right to left, seamless loop) ---------- */
  var marquee = document.getElementById('marquee');
  var track = document.getElementById('track');

  function updateMarqueePause(){
    /* while any card is flipped, the whole marquee stays paused */
    marquee.classList.toggle('paused', !!track.querySelector('.flipped'));
  }

  function buildMarquee(){
    track.querySelectorAll('.clone').forEach(function(n){ n.remove(); });
    var originals = Array.prototype.slice.call(track.children);
    var setWidth = track.scrollWidth;
    var copies = Math.ceil(marquee.offsetWidth / setWidth) + 1;
    for (var i = 0; i < copies; i++) {
      originals.forEach(function(card){
        var c = card.cloneNode(true);
        c.classList.add('clone');
        c.classList.remove('flipped');
        c.setAttribute('aria-hidden', 'true');
        c.setAttribute('tabindex', '-1');
        track.appendChild(c);
      });
    }
    track.style.setProperty('--shift', setWidth + 'px');
    track.style.setProperty('--dur', (setWidth / 70) + 's');   /* 70px per second, bigger number = faster */
    updateMarqueePause();
  }
  buildMarquee();
  var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(buildMarquee, 200); });

  /* click (or Enter / Space) flips a creator card */
  track.addEventListener('click', function(e){
    var card = e.target.closest('.creator');
    if (!card) return;
    card.classList.toggle('flipped');
    updateMarqueePause();
  });
  track.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('.creator');
    if (!card) return;
    e.preventDefault();
    card.classList.toggle('flipped');
    updateMarqueePause();
  });

  /* ---------- videos auto scroller ---------- */
  var scroller = document.getElementById('videoScroller');
  var prevBtn = document.getElementById('vPrev');
  var nextBtn = document.getElementById('vNext');

  var pos = 0;              /* exact scroll position (can be a decimal) */
  var dir = 1;              /* 1 = content moves right to left, -1 = back */
  var speed = 45;           /* pixels per second, bigger number = faster */
  var hovering = false;     /* mouse is over the videos */
  var locked = false;       /* a video was clicked and is probably playing */
  var pausedUntil = 0;      /* short pause after touch / wheel / arrows */
  var last = 0;

  function frame(ts){
    if (!last) last = ts;
    var dt = Math.min((ts - last) / 1000, 0.1);
    last = ts;

    if (!hovering && !locked && !document.hidden && Date.now() > pausedUntil && !reduceMotion) {
      var max = scroller.scrollWidth - scroller.clientWidth;
      if (max > 0) {
        pos += dir * speed * dt;
        if (pos >= max) { pos = max; dir = -1; }
        else if (pos <= 0) { pos = 0; dir = 1; }
        scroller.scrollLeft = pos;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* keep our position in sync when the person scrolls by hand */
  scroller.addEventListener('scroll', function(){
    if (Math.abs(scroller.scrollLeft - pos) > 2) pos = scroller.scrollLeft;
  });

  /* pause while the cursor is on the videos */
  scroller.addEventListener('pointerenter', function(e){
    if (e.pointerType === 'mouse') { hovering = true; }
  });
  scroller.addEventListener('pointerleave', function(e){
    if (e.pointerType === 'mouse') { hovering = false; }
  });

  /* touch and wheel: pause for a moment, then continue */
  scroller.addEventListener('touchstart', function(){ pausedUntil = Date.now() + 4000; }, { passive: true });
  scroller.addEventListener('touchend',   function(){ pausedUntil = Date.now() + 2500; }, { passive: true });
  scroller.addEventListener('wheel',      function(){ pausedUntil = Date.now() + 2500; }, { passive: true });

  /* Browsers cannot see inside Instagram's player, so we use this trick:
     when someone clicks inside a video, the window loses focus to that iframe.
     We treat that as "video is playing" and keep scrolling stopped until
     they click anywhere else on the page (or press the status button). */
  window.addEventListener('blur', function(){
    setTimeout(function(){
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && scroller.contains(a)) { locked = true; }
    }, 0);
  });
  document.addEventListener('click', function(e){
    if (locked && !scroller.contains(e.target)) { locked = false; }
  });

  /* arrows */
  function nudge(sign){
    pausedUntil = Date.now() + 3500;
    scroller.scrollBy({ left: sign * 370, behavior: 'smooth' });
  }
  prevBtn.addEventListener('click', function(){ nudge(-1); });
  nextBtn.addEventListener('click', function(){ nudge(1); });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
const cwu=document.getElementById('cwu');
cwu.addEventListener('click',function(){
  alert("This Feature is not avelable right now !!")
})
const cw=document.getElementById('cw');
cw.addEventListener('click',function(){
  alert("This Feature is not avelable right now !!")
})
const c=document.getElementById('contai');
let word="ontai Comedian";
let type=true;
let i=0;
let ani=setInterval(function(){
  if(type==true){
    i++;
  }
  else{
    i--;
  }
  c.innerText="C"+word.slice(0,i)+" |";
  if(word.length==i){
    type=false;
  }
  if(i==0){
    type=true;
  }
},300)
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

  /* ---------- creators marquee: auto run + hand drag ---------- */
  var marquee = document.getElementById('marquee');
  var track = document.getElementById('track');

  var mPos = 0;             /* how far the track has moved left */
  var mSetWidth = 0;        /* width of one full set of cards */
  var mSpeed = 70;          /* pixels per second, bigger number = faster */
  var mHover = false;       /* mouse is over the marquee */
  var mDrag = false;        /* user is holding and dragging */
  var mMoved = false;       /* the drag really moved (not just a tap) */
  var mStartX = 0;
  var mStartPos = 0;
  var mLast = 0;

  /* JS moves the track now, so turn off the old CSS animation */
  track.style.animation = 'none';
  /* up/down still scrolls the page, left/right drags the cards */
  marquee.style.touchAction = 'pan-y';
  marquee.style.cursor = 'grab';

  function updateMarqueePause(){
    marquee.classList.toggle('paused', !!track.querySelector('.flipped'));
  }

  function buildMarquee(){
    track.querySelectorAll('.clone').forEach(function(n){ n.remove(); });
    var originals = Array.prototype.slice.call(track.children);
    mSetWidth = track.scrollWidth;
    var copies = Math.ceil(marquee.offsetWidth / mSetWidth) + 1;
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
    mPos = 0;
    updateMarqueePause();
  }
  buildMarquee();

  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(buildMarquee, 200); });

  function wrapPos(){
    if (mSetWidth <= 0) return;
    while (mPos >= mSetWidth) mPos -= mSetWidth;
    while (mPos < 0) mPos += mSetWidth;
  }

  function marqueeFrame(ts){
    if (!mLast) mLast = ts;
    var dt = Math.min((ts - mLast) / 1000, 0.1);
    mLast = ts;

    var flipped = !!track.querySelector('.flipped');
    if (!mHover && !mDrag && !flipped && !document.hidden && !reduceMotion) {
      mPos += mSpeed * dt;
    }
    wrapPos();
    track.style.transform = 'translate3d(' + (-mPos) + 'px,0,0)';
    requestAnimationFrame(marqueeFrame);
  }
  requestAnimationFrame(marqueeFrame);

  /* pause while the mouse is on the marquee */
  marquee.addEventListener('pointerenter', function(e){
    if (e.pointerType === 'mouse') mHover = true;
  });
  marquee.addEventListener('pointerleave', function(e){
    if (e.pointerType === 'mouse') mHover = false;
  });

  /* drag with mouse or finger */
  marquee.addEventListener('pointerdown', function(e){
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    mDrag = true;
    mMoved = false;
    mStartX = e.clientX;
    mStartPos = mPos;
    marquee.style.cursor = 'grabbing';
  });
  window.addEventListener('pointermove', function(e){
    if (!mDrag) return;
    var dx = e.clientX - mStartX;
    if (Math.abs(dx) > 6) mMoved = true;
    mPos = mStartPos - dx;
  });
  function endDrag(){
    if (!mDrag) return;
    mDrag = false;
    marquee.style.cursor = 'grab';
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  /* stop the browser from dragging the photos like files */
  marquee.addEventListener('dragstart', function(e){ e.preventDefault(); });

  /* if it was a drag, do not flip the card */
  track.addEventListener('click', function(e){
    if (mMoved) {
      e.stopPropagation();
      e.preventDefault();
      mMoved = false;
    }
  }, true);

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

  var pos = 0;
  var dir = 1;
  var speed = 45;
  var hovering = false;
  var locked = false;
  var pausedUntil = 0;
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

  scroller.addEventListener('scroll', function(){
    if (Math.abs(scroller.scrollLeft - pos) > 2) pos = scroller.scrollLeft;
  });

  scroller.addEventListener('pointerenter', function(e){
    if (e.pointerType === 'mouse') { hovering = true; }
  });
  scroller.addEventListener('pointerleave', function(e){
    if (e.pointerType === 'mouse') { hovering = false; }
  });

  scroller.addEventListener('touchstart', function(){ pausedUntil = Date.now() + 4000; }, { passive: true });
  scroller.addEventListener('touchend',   function(){ pausedUntil = Date.now() + 2500; }, { passive: true });
  scroller.addEventListener('wheel',      function(){ pausedUntil = Date.now() + 2500; }, { passive: true });

  window.addEventListener('blur', function(){
    setTimeout(function(){
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && scroller.contains(a)) { locked = true; }
    }, 0);
  });
  document.addEventListener('click', function(e){
    if (locked && !scroller.contains(e.target)) { locked = false; }
  });

  function nudge(sign){
    pausedUntil = Date.now() + 3500;
    scroller.scrollBy({ left: sign * 370, behavior: 'smooth' });
  }
  prevBtn.addEventListener('click', function(){ nudge(-1); });
  nextBtn.addEventListener('click', function(){ nudge(1); });

  document.getElementById('year').textContent = new Date().getFullYear();
})();

/* ---------- typing animation in the logo ---------- */
const c = document.getElementById('contai');
let word = "ontai Comedian";
let type = true;
let i = 0;
let ani = setInterval(function(){
  if (type == true) {
    i++;
  } else {
    i--;
  }
  c.innerText = "C" + word.slice(0, i) + " |";
  if (word.length == i) {
    type = false;
  }
  if (i == 0) {
    type = true;
  }
}, 300);
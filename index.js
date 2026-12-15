(function(){
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  var links = document.querySelectorAll('[data-link]');

  /* mobile menu */
  menuBtn.addEventListener('click', function(){
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.forEach(function(a){ a.addEventListener('click', function(){ nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); }); });

  /* scroll reveal */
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

  /* highlight current section in navbar */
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

  /* creators marquee: right to left, loops seamlessly */
  var track = document.getElementById('track');
  function buildMarquee(){
    track.querySelectorAll('.clone').forEach(function(n){ n.remove(); });
    var originals = Array.prototype.slice.call(track.children);
    var setWidth = track.scrollWidth;
    var copies = Math.ceil(track.parentElement.offsetWidth / setWidth) + 1;
    for (var i = 0; i < copies; i++) {
      originals.forEach(function(card){
        var c = card.cloneNode(true);
        c.classList.add('clone');
        c.setAttribute('aria-hidden','true');
        track.appendChild(c);
      });
    }
    track.style.setProperty('--shift', setWidth + 'px');
    track.style.setProperty('--dur', (setWidth / 70) + 's');   /* 70px per second, badi value = tez */
  }
  buildMarquee();
  var t; window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(buildMarquee, 200); });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
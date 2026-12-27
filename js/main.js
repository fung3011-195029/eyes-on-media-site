// Eyes On Media — draft interactions
(function () {
  // Date in top bar
  var d = document.getElementById('today-date');
  if (d) {
    try {
      var f = new Intl.DateTimeFormat('zh-HK', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
      var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      d.textContent = p.year + '年' + p.month + '月' + p.day + '日（' + p.weekday + '）';
    } catch (e) {}
  }

  // Carousel
  var car = document.getElementById('carousel');
  if (car) {
    var slides = Array.prototype.slice.call(car.querySelectorAll('.slide'));
    var dots = Array.prototype.slice.call(car.querySelectorAll('#car-dots button'));
    var i = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    }
    function start() { if (!reduce) { stop(); timer = setInterval(function () { show(i + 1); }, 6000); } }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    document.getElementById('car-prev').addEventListener('click', function () { show(i - 1); start(); });
    document.getElementById('car-next').addEventListener('click', function () { show(i + 1); start(); });
    dots.forEach(function (b, k) { b.addEventListener('click', function () { show(k); start(); }); });
    car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', start);
    var x0 = null;
    car.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    car.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
      x0 = null; start();
    });
    show(0); start();
  }

  // Mobile menu
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('main-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Search (filters demo titles on this page)
  var sBtn = document.getElementById('search-btn');
  var panel = document.getElementById('search-panel');
  var input = document.getElementById('search-input');
  var out = document.getElementById('search-results');
  function closeSearch() { panel.hidden = true; sBtn.setAttribute('aria-expanded', 'false'); }
  if (sBtn && panel) {
    sBtn.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      sBtn.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      if (!panel.hidden) input.focus();
    });
    document.getElementById('search-close').addEventListener('click', closeSearch);
    var titles = [];
    document.querySelectorAll('main h2 a, main h3 a, .pick-title, .mini-title, .rank-title').forEach(function (el) {
      var t = el.textContent.trim(); var key = function (x) { return x.replace(/（示範(標題)?）/g, '').replace(/\s/g, ''); };
      if (t && !titles.some(function (x) { return key(x) === key(t); })) titles.push(t);
    });
    input.addEventListener('input', function () {
      var q = input.value.trim();
      out.innerHTML = '';
      if (!q) return;
      var hits = titles.filter(function (t) { return t.indexOf(q) !== -1; }).slice(0, 8);
      if (!hits.length) { var n = document.createElement('div'); n.className = 'none'; n.textContent = '搵唔到相關示範文章'; out.appendChild(n); return; }
      hits.forEach(function (t) { var a = document.createElement('a'); a.href = '#'; a.textContent = t; out.appendChild(a); });
    });
  }

  // Placeholder social links: don't jump
  document.querySelectorAll('a[data-placeholder="social"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();

/* Amritha M, portfolio. Small, plain JavaScript. No libraries. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero highlight plays once the page is ready ---------- */
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { root.classList.add('is-ready'); });
  });

  var viewSwitch = document.getElementById('palakkad-view');
  if (viewSwitch) {
    viewSwitch.hidden = false;
    viewSwitch.addEventListener('click', function () {
      var active = root.classList.toggle('palakkad-view');
      viewSwitch.setAttribute('aria-checked', String(active));
    });
  }

  /* ---------- theme toggle ---------- */
  var themeBtn = document.getElementById('theme-btn');
  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintThemeBtn() {
    if (!themeBtn) return;
    var dark = currentTheme() === 'dark';
    themeBtn.querySelector('.theme-btn-text').textContent = dark ? 'Light' : 'Dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#15140f' : '#f1ece2');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintThemeBtn();
    });
    paintThemeBtn();
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('nav');
  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- highlight the nav link of the section in view ---------- */
  var spyLinks = {};
  document.querySelectorAll('[data-spy]').forEach(function (a) { spyLinks[a.getAttribute('data-spy')] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var link = spyLinks[en.target.id];
        if (!link) return;
        if (en.isIntersecting) {
          Object.keys(spyLinks).forEach(function (k) { spyLinks[k].classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(spyLinks).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ---------- DocXtract: hover a row, light up its source sentence ---------- */
  var rows = document.querySelectorAll('.extract tbody tr[data-ref]');
  var lines = document.querySelectorAll('.doc-line[data-src]');
  function light(ref) {
    lines.forEach(function (l) { l.classList.toggle('is-lit', l.getAttribute('data-src') === ref); });
    rows.forEach(function (r) { r.classList.toggle('is-lit', r.getAttribute('data-ref') === ref); });
  }
  function clearLight() {
    lines.forEach(function (l) { l.classList.remove('is-lit'); });
    rows.forEach(function (r) { r.classList.remove('is-lit'); });
  }
  rows.forEach(function (r) {
    var ref = r.getAttribute('data-ref');
    r.addEventListener('mouseenter', function () { light(ref); });
    r.addEventListener('mouseleave', clearLight);
    r.addEventListener('focus', function () { light(ref); });
    r.addEventListener('blur', clearLight);
    r.addEventListener('click', function () { light(ref); });
  });
  if (rows.length) {
    /* Light the lowest-confidence field once, so people see what the panel does. */
    var low = document.querySelector('.extract tr.is-low');
    if (low && !reduceMotion && 'IntersectionObserver' in window) {
      var once = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            setTimeout(function () { light(low.getAttribute('data-ref')); }, 900);
            setTimeout(clearLight, 3200);
            once.disconnect();
          }
        });
      }, { threshold: 0.6 });
      once.observe(document.querySelector('.extract'));
    }
  }

  /* ---------- ResolveAI: simple what-if panel ---------- */
  var sim = document.querySelector('[data-sim]');
  if (sim) {
    var cases = {
      clear: {
        q: '“How do I reset my password?”',
        gates: { confidence: true, similarity: true, keywords: true },
        out: 'Answer sent. It is written in the customer’s language and appears word by word.',
        human: false
      },
      unclear: {
        q: '“I was charged twice and nobody is helping me!”',
        gates: { confidence: false, similarity: false, keywords: false },
        out: 'Handed to a person. The customer gets a ticket number (for example RA-1042), so nothing is lost.',
        human: true
      }
    };
    var qEl = sim.querySelector('#sim-q');
    var outBox = sim.querySelector('#sim-out');
    var outText = sim.querySelector('#sim-out-text');
    var outLabel = outBox.querySelector('.label');
    var buttons = sim.querySelectorAll('[data-case]');

    function show(name) {
      var c = cases[name];
      qEl.textContent = c.q;
      sim.querySelectorAll('.gate').forEach(function (g) {
        var ok = c.gates[g.getAttribute('data-gate')];
        g.classList.toggle('is-fail', !ok);
        g.querySelector('.gate-state').textContent = ok ? 'Pass' : 'Fail';
      });
      outBox.classList.toggle('is-human', c.human);
      outLabel.textContent = c.human ? 'Result: handed to a person' : 'Result: answered';
      outText.textContent = c.out;
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-case') === name ? 'true' : 'false'); });
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-case')); });
    });
    show('clear');
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copy-btn');
  var status = document.getElementById('copy-status');
  var EMAIL = 'amritha.manikandan74@gmail.com';
  if (copyBtn && status) {
    copyBtn.addEventListener('click', function () {
      function done(ok) {
        status.textContent = ok ? 'Copied.' : 'Could not copy. Please select the address above.';
        setTimeout(function () { status.textContent = ''; }, 2600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); });
      } else {
        var t = document.createElement('textarea');
        t.value = EMAIL; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(t);
        done(ok);
      }
    });
  }
})();

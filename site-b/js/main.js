/* =========================================================
   Coffeur — Direction B "Splash" — interactions
   ========================================================= */
(function () {
  'use strict';

  var D = window.COFFEUR;
  var qs = C.qs, qsa = C.qsa;
  var reduced = C.reduced;
  var R = gsap.utils.random;

  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip);
  gsap.defaults({ ease: 'power3.out', duration: .8 });

  var lenis = C.initLenis();
  C.smoothAnchors(lenis, -20);

  var CAT = {};
  D.categories.forEach(function (c) { CAT[c.id] = c; });
  var COLORS = { milk: '#FFF4E2', leaf: '#19A35B', cocoa: '#5B2D17', berry: '#FF6F8E', tangerine: '#FF7B1C', jungle: '#0D4F31', mango: '#FFC53A' };

  /* ---------------------------------------------------------
     Waves between sections (two layers sliding at different speeds)
     --------------------------------------------------------- */
  function wavePath(w, h, amp, waves, phase, base) {
    var d = 'M0 ' + h + ' L0 ' + base.toFixed(1);
    var steps = waves * 28;
    for (var i = 0; i <= steps; i++) {
      var x = (i / steps) * w;
      var y = base + Math.sin((i / steps) * waves * Math.PI * 2 + phase) * amp;
      d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d + ' L' + w + ' ' + h + ' Z';
  }
  qsa('[data-wave]').forEach(function (el) {
    var c = COLORS[el.getAttribute('data-wave')] || el.getAttribute('data-wave');
    el.innerHTML = '<svg viewBox="0 0 2880 90" preserveAspectRatio="none">' +
      '<path class="w-back" fill="' + c + '" d="' + wavePath(2880, 90, 16, 4, 1.4, 36) + '"/>' +
      '<path class="w-front" fill="' + c + '" d="' + wavePath(2880, 90, 18, 4, 0, 50) + '"/></svg>';
    // the svg itself is 200% wide; slide the paths for a seamless loop
  });
  qs('.hero__crest path').setAttribute('d', wavePath(1440, 140, 26, 3, 0, 70));

  /* ---------------------------------------------------------
     Splash droplets (canvas)
     --------------------------------------------------------- */
  var Splash = (function () {
    var cv = qs('.splash');
    var ctx = cv.getContext('2d');
    var parts = [];
    var raf = null;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    size();
    window.addEventListener('resize', size);
    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += .42; p.vx *= .985;
        p.x += p.vx; p.y += p.vy;
        p.life -= .014;
        if (p.life <= 0 || p.y > innerHeight + 60) { parts.splice(i, 1); continue; }
        var sp = Math.hypot(p.vx, p.vy);
        ctx.globalAlpha = Math.min(1, p.life * 1.5);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x * dpr, p.y * dpr);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.beginPath();
        ctx.ellipse(0, 0, (p.r + sp * .45) * dpr, p.r * dpr, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      raf = parts.length ? requestAnimationFrame(tick) : null;
    }
    function burst(x, y, colors, n, power) {
      if (reduced) return;
      n = n || 22; power = power || 1;
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.25;
        var v = (5 + Math.random() * 9) * power;
        parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          r: 3 + Math.random() * 6 * power, life: .9 + Math.random() * .3, color: colors[i % colors.length] });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function from(el, colors, n, power, yFrac) {
      var r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * (yFrac == null ? .2 : yFrac), colors, n, power);
    }
    return { burst: burst, from: from };
  })();

  /* ---------------------------------------------------------
     Quick view (shared by menu cards, lab, bottles, croffles)
     --------------------------------------------------------- */
  var qvEl = qs('[data-qv]');
  var qvCard = qs('.qv__card', qvEl);
  var resetCursor = function () {};
  function itemColor(item) { var f = D.flavours[item.flavour] || D.flavours.latte; return f; }

  var qv = C.dialog(qvEl, {
    lenis: lenis,
    onOpen: function (item) {
      resetCursor();
      var f = itemColor(item);
      qvEl.style.setProperty('--qbg', f.tint);
      var art = qs('[data-qv-art]', qvEl);
      if (item.img && item.cutout) art.innerHTML = '<img src="' + item.img + '" alt="' + item.name + '">';
      else if (item.img) art.innerHTML = '<img class="is-photo" src="' + item.img + '" alt="' + item.name + '">';
      else art.innerHTML = ART.vessel(item, D.flavours);
      qs('[data-qv-cat]', qvEl).textContent = CAT[item.cat].name + (item.signature ? ', a Coffeur favourite' : '');
      qs('[data-qv-title]', qvEl).textContent = item.name;
      qs('[data-qv-desc]', qvEl).textContent = item.desc;
      var chips = ['<li>' + C.icon('timer') + 'Ready in ' + item.prep + '</li>'];
      if (item.kcal) chips.push('<li>' + C.icon('flame') + item.kcal + ' kcal</li>');
      chips.push('<li>' + D.price(item.price) + ' <small>sample</small></li>');
      qs('[data-qv-chips]', qvEl).innerHTML = chips.join('');
      if (reduced) return;
      gsap.fromTo(qs('.qv__scrim', qvEl), { opacity: 0 }, { opacity: 1, duration: .4 });
      gsap.fromTo(qvCard, { scale: .6, y: 80, rotation: -4, opacity: 0 },
        { scale: 1, y: 0, rotation: 0, opacity: 1, duration: 1, ease: 'elastic.out(1, .7)' });
      gsap.fromTo(art.firstElementChild, { scale: .4, rotation: -20, y: 60 },
        { scale: 1, rotation: 0, y: 0, duration: 1.2, ease: 'elastic.out(1, .5)', delay: .1 });
      gsap.fromTo(qsa('.qv__body > *', qvEl), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, delay: .15 });
      setTimeout(function () { Splash.from(art, ['#FFF4E2', f.liquid, f.top], 26, 1, .3); }, 220);
    },
    onClose: function (done) {
      if (reduced) return done();
      gsap.to(qvCard, { scale: .7, y: 60, opacity: 0, duration: .35, ease: 'back.in(1.6)' });
      gsap.to(qs('.qv__scrim', qvEl), { opacity: 0, duration: .35, delay: .05, onComplete: done });
    }
  });
  function openItem(id, opener) { var it = D.item(id); if (it) qv.open(it, opener); }

  /* ---------------------------------------------------------
     HERO: pick a flavour
     --------------------------------------------------------- */
  var HERO = [
    { item: 'mocha', label: 'Mocha', bg: '#5B2D17', ink: '#FFF4E2', blob: '#7A3E22', splash: ['#FFF4E2', '#C98A4B', '#9C5530'] },
    { item: 'caramel-macchiato', label: 'Caramel', bg: '#FF7B1C', ink: '#3F1D0E', blob: '#FF9A4D', splash: ['#FFF4E2', '#FFC53A', '#C8742E'] },
    { item: 'frappe-hazelnut-mocha', label: 'Frappe', bg: '#139651', ink: '#FFF4E2', blob: '#2DBE73', splash: ['#FFF4E2', '#5E2F1C', '#FFC53A'] },
    { item: 'bottle-chocolate-signature', label: 'Choco', bg: '#FF6F8E', ink: '#3F1D0E', blob: '#FF93AB', splash: ['#5E2F1C', '#FFF4E2', '#8E1D3A'] },
    { item: 'bottle-butterscotch', label: 'Butterscotch', bg: '#0D4F31', ink: '#FFC53A', blob: '#17703F', splash: ['#FFC53A', '#FFF4E2', '#F2C14E'] }
  ];
  var hero = qs('[data-hero]');
  var heroWord = qs('[data-word]');
  var cupImg = qs('[data-cup]');
  var flood = qs('.hero__flood');
  var sticker = qs('[data-hi]');
  var picker = qs('[data-picker]');
  var current = 0;
  var switching = false;

  HERO.forEach(function (h) { var im = new Image(); im.src = D.item(h.item).img; });

  picker.innerHTML = HERO.map(function (h, i) {
    var it = D.item(h.item);
    return '<button class="flav" role="radio" aria-checked="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '" style="--fbg:' + h.bg + '">' +
      '<span class="flav__dot"><img src="' + it.img + '" alt=""></span><span class="flav__label">' + h.label + '</span></button>';
  }).join('');
  var flavBtns = qsa('.flav', picker);

  function fitWord() {
    var inner = qs('.hero__wordin', heroWord);
    if (!inner) return;
    heroWord.style.fontSize = '100px';
    var w = inner.offsetWidth || 1;
    var size = Math.min(100 * (window.innerWidth * .78) / w, window.innerHeight * .36);
    heroWord.style.fontSize = size.toFixed(1) + 'px';
  }
  function setWord(text) {
    heroWord.innerHTML = '<span class="hero__wordin">' +
      text.split('').map(function (ch) { return '<span class="ch">' + ch + '</span>'; }).join('') + '</span>';
    fitWord();
    return qsa('.ch', heroWord);
  }
  function setCard(h) {
    var it = D.item(h.item);
    qs('[data-hero-name]').textContent = it.name;
    qs('[data-hero-desc]').textContent = it.desc;
    var chips = ['<li>' + C.icon('timer') + 'Ready in ' + it.prep + '</li>'];
    if (it.kcal) chips.push('<li>' + C.icon('flame') + it.kcal + ' kcal</li>');
    chips.push('<li>' + CAT[it.cat].name + '</li>');
    qs('[data-hero-chips]').innerHTML = chips.join('');
    sticker.textContent = 'Hai, saya ' + h.label + '!';
  }
  function applyColors(h, includeBg) {
    hero.style.setProperty('--hink', h.ink);
    hero.style.setProperty('--hblob', h.blob);
    if (includeBg) hero.style.setProperty('--hbg', h.bg);
  }

  function switchFlavour(i) {
    if (i === current || switching) return;
    var h = HERO[i];
    var it = D.item(h.item);
    current = i;
    flavBtns.forEach(function (b, k) { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });

    if (reduced) {
      applyColors(h, true);
      cupImg.src = it.img;
      setWord(h.label);
      setCard(h);
      return;
    }
    switching = true;
    hero.style.setProperty('--flood', h.bg);
    var oldChars = qsa('.ch', heroWord);
    var card = qsa('.hero__name, .hero__desc, .hero__chips', hero);
    var tl = gsap.timeline({ onComplete: function () { switching = false; } });
    tl.fromTo(flood, { yPercent: 0 }, { yPercent: -100, duration: 1.15, ease: 'power2.inOut' }, 0)
      .add(function () { applyColors(h, true); gsap.set(flood, { yPercent: 0 }); }, 1.15)
      .to(oldChars, { yPercent: 130, rotation: function () { return R(-35, 35); }, opacity: 0,
        stagger: { each: .03, from: 'random' }, duration: .5, ease: 'power2.in' }, 0)
      .to(cupImg, { y: -60, rotation: -22, scale: .72, opacity: 0, duration: .45, ease: 'power2.in' }, 0)
      .to(sticker, { scale: 0, rotation: -30, duration: .3, ease: 'back.in(2)' }, 0)
      .to(card, { opacity: 0, y: -10, stagger: .04, duration: .3, ease: 'power2.in' }, 0)
      .add(function () {
        applyColors(h, false);
        cupImg.src = it.img;
        setCard(h);
        var chars = setWord(h.label);
        gsap.fromTo(chars, { yPercent: -140, rotation: function () { return R(-25, 25); }, opacity: 0 },
          { yPercent: 0, rotation: 0, opacity: 1, stagger: .045, duration: 1.1, ease: 'elastic.out(1, .55)' });
      }, .62)
      .fromTo(cupImg, { y: 200, rotation: 24, scale: .55, opacity: 0 },
        { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.4, ease: 'elastic.out(1, .55)' }, .66)
      .add(function () { Splash.from(cupImg, h.splash, 34, 1.15, .08); }, .9)
      .fromTo(sticker, { scale: 0, rotation: -40 }, { scale: 1, rotation: -8, duration: 1, ease: 'elastic.out(1, .5)' }, 1)
      .to(card, { opacity: 1, y: 0, stagger: .06, duration: .6 }, .75);
  }

  picker.addEventListener('click', function (e) {
    var b = e.target.closest('.flav');
    if (b) switchFlavour(+b.getAttribute('data-i'));
  });
  picker.addEventListener('keydown', function (e) {
    var i = flavBtns.indexOf(document.activeElement);
    if (i < 0) return;
    var n = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % flavBtns.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + flavBtns.length) % flavBtns.length;
    if (n === null) return;
    e.preventDefault();
    flavBtns[n].focus();
    switchFlavour(n);
  });

  setCard(HERO[0]);
  applyColors(HERO[0], true);

  // goo blobs drifting behind the cup, one of them follows the pointer
  (function blobs() {
    var wrap = qs('.hero__blobs');
    var specs = [[260, 30, 40], [200, 62, 30], [170, 22, 66], [230, 70, 70], [150, 48, 18], [190, 40, 82], [130, 82, 46]];
    var html = specs.map(function (s) {
      return '<span class="blob" style="width:' + s[0] + 'px;height:' + s[0] + 'px"></span>';
    }).join('') + '<span class="blob blob--cursor" style="width:150px;height:150px"></span>';
    wrap.innerHTML = html;
    var els = qsa('.blob', wrap);
    function place() {
      var W = wrap.clientWidth, H = wrap.clientHeight;
      specs.forEach(function (s, i) { gsap.set(els[i], { x: W * s[1] / 100 - s[0] / 2, y: H * s[2] / 100 - s[0] / 2 }); });
      gsap.set(els[els.length - 1], { x: W / 2 - 75, y: H / 2 - 75 });
    }
    place();
    if (reduced) return;
    specs.forEach(function (s, i) {
      gsap.to(els[i], {
        x: function () { return wrap.clientWidth * R(.12, .88) - s[0] / 2; },
        y: function () { return wrap.clientHeight * R(.12, .88) - s[0] / 2; },
        scale: function () { return R(.75, 1.2); },
        duration: R(4, 7), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true, delay: -R(0, 4)
      });
    });
    var cur = els[els.length - 1];
    var bx = gsap.quickTo(cur, 'x', { duration: 1.1, ease: 'power3.out' });
    var by = gsap.quickTo(cur, 'y', { duration: 1.1, ease: 'power3.out' });
    hero.addEventListener('mousemove', function (e) {
      var r = wrap.getBoundingClientRect();
      bx(e.clientX - r.left - 75); by(e.clientY - r.top - 75);
    });
  })();

  // foam bubbles rising
  (function bubbles() {
    var wrap = qs('.hero__bubbles');
    var html = '';
    for (var i = 0; i < 28; i++) {
      var s = R(8, 36, 1);
      html += '<span class="bub" style="left:' + R(2, 98, 1) + '%;width:' + s + 'px;height:' + s + 'px;' +
        'animation-duration:' + R(8, 17, .1) + 's;animation-delay:-' + R(0, 16, .1) + 's;--sx:' + R(-60, 60, 1) + 'px"></span>';
    }
    wrap.innerHTML = html;
  })();

  // beans, ice cubes and drops floating around the cup
  (function floaters() {
    var wrap = qs('.hero__floaters');
    var list = [
      { svg: ART.bean('#7A3E22'), x: 27, y: 24, w: 46, d: .6, r: -24 },
      { svg: ART.cube(), x: 66, y: 64, w: 64, d: 1.1, r: 14 },
      { svg: ART.bean('#3F1D0E'), x: 73, y: 18, w: 38, d: .9, r: 30 },
      { svg: ART.cube(), x: 31, y: 58, w: 50, d: .7, r: -12 },
      { svg: ART.drop('#FFF4E2'), x: 61, y: 13, w: 30, d: 1.3, r: 0 },
      { svg: ART.bean('#9C5530'), x: 43, y: 82, w: 34, d: 1.2, r: 60 }
    ];
    wrap.innerHTML = list.map(function (f) {
      return '<span class="floater" style="left:' + f.x + '%;top:' + f.y + '%;width:' + f.w + 'px" data-d="' + f.d + '">' + f.svg + '</span>';
    }).join('');
    var els = qsa('.floater', wrap);
    els.forEach(function (el, i) { gsap.set(el, { rotation: list[i].r }); });
    if (reduced) return;
    els.forEach(function (el, i) {
      gsap.to(el.firstElementChild, { y: R(-18, -8), rotation: R(-12, 12), duration: R(2.4, 3.6), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -i * .4 });
    });
    var qx = els.map(function (el) { return gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }); });
    var qy = els.map(function (el) { return gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }); });
    hero.addEventListener('mousemove', function (e) {
      var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      els.forEach(function (el, i) { var d = list[i].d * 40; qx[i](nx * -d); qy[i](ny * -d); });
    });
  })();

  /* ---------------------------------------------------------
     Tape marquees: speed follows your scroll
     --------------------------------------------------------- */
  var tapes = [];
  (function tape() {
    var words = ['Till last sip', 'Frappe o’clock', 'Croffle time', 'Bottled & chilled', 'Jom singgah'];
    qsa('[data-tape]').forEach(function (band, k) {
      var dir = +band.getAttribute('data-tape');
      var color = k ? '#FFC53A' : '#5B2D17';
      var one = '<span class="tape__item">' + words.map(function (w) { return '<span>' + w + '</span>' + ART.bean(color); }).join('') + '</span>';
      var track = qs('.tape__track', band);
      track.innerHTML = one + one;
      if (reduced) return;
      var tw = dir > 0
        ? gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 })
        : gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 30, ease: 'none', repeat: -1 });
      tapes.push(tw);
    });
    if (reduced || !tapes.length) return;
    var boost = 1;
    if (lenis) lenis.on('scroll', function (e) { boost = Math.min(6, 1 + Math.abs(e.velocity) * .35); });
    gsap.ticker.add(function () {
      boost += (1 - boost) * .05;
      tapes.forEach(function (t) { t.timeScale(boost); });
    });
  })();

  /* ---------------------------------------------------------
     CUP LAB: pick a drink, watch it pour
     --------------------------------------------------------- */
  var DRINKS = [
    { name: 'Americano', item: 'americano', iced: true, note: 'Two shots of espresso topped up with water. No milk, all coffee.',
      layers: [{ n: 'Espresso', c: '#3B1E10', f: .34, p: '2 shots' }, { n: 'Water', c: '#8A5A33', f: .48, p: 'Lots' }, { n: 'Crema', c: '#C98A4B', f: .05, p: 'A little' }] },
    { name: 'Latte', item: 'latte', iced: true, note: 'Mostly milk, one shot of espresso and a thin cap of foam.',
      layers: [{ n: 'Espresso', c: '#3B1E10', f: .22, p: '1 shot' }, { n: 'Milk', c: '#F0D9B5', f: .55, p: 'Lots' }, { n: 'Foam', c: '#FFF8EE', f: .1, p: 'A little', foam: true }] },
    { name: 'Cappuccino', item: 'cappuccino', iced: false, note: 'Equal parts espresso, steamed milk and thick foam.',
      layers: [{ n: 'Espresso', c: '#3B1E10', f: .28, p: '1/3' }, { n: 'Steamed milk', c: '#E3C298', f: .28, p: '1/3' }, { n: 'Foam', c: '#FFF8EE', f: .3, p: '1/3', foam: true }] },
    { name: 'Mocha', item: 'mocha', iced: true, note: 'Chocolate at the bottom, espresso and cold milk on top, over ice.',
      layers: [{ n: 'Chocolate', c: '#4A2010', f: .16, p: 'A pump' }, { n: 'Espresso', c: '#6B3A20', f: .22, p: '1 shot' }, { n: 'Milk', c: '#EBD3B2', f: .4, p: 'Lots' }, { n: 'Cream', c: '#FFF8EE', f: .1, p: 'On top', foam: true }] },
    { name: 'Caramel Macchiato', item: 'caramel-macchiato', iced: true, note: 'Vanilla milk first, espresso poured on top, caramel drizzle to finish.',
      layers: [{ n: 'Vanilla', c: '#F2D9A6', f: .1, p: 'A pump' }, { n: 'Milk', c: '#F6E7CF', f: .5, p: 'Lots' }, { n: 'Espresso', c: '#6B3A1C', f: .2, p: '1 shot' }, { n: 'Caramel', c: '#E9A35A', f: .06, p: 'Drizzle' }] },
    { name: 'Matcha Latte', item: 'nc-matcha', iced: true, note: 'Matcha whisked into cold milk. No coffee at all.',
      layers: [{ n: 'Milk', c: '#F4F1DE', f: .5, p: 'Lots' }, { n: 'Matcha', c: '#7DB246', f: .3, p: '2 scoops' }, { n: 'Foam', c: '#F7FBEA', f: .08, p: 'A little', foam: true }] }
  ];

  var Lab = (function () {
    var host = qs('[data-glass]');
    var BOTTOM = 424, TOP = 66, SPAN = BOTTOM - TOP;
    var GLASS = 'M40 40 H280 L256 404 Q254 424 234 424 H86 Q66 424 64 404 Z';
    host.innerHTML =
      '<svg viewBox="0 -60 320 500">' +
      '<defs><clipPath id="lab-clip"><path d="M46 44 H274 L251 402 Q249 418 232 418 H88 Q71 418 69 402 Z"/></clipPath></defs>' +
      '<rect class="lab__stream" x="146" y="-60" width="28" height="0" rx="14"/>' +
      '<g class="lab__steam" opacity="0" fill="none" stroke="#C98A4B" stroke-width="6" stroke-linecap="round">' +
        '<path d="M120 20 C100 -6 140 -20 120 -46"/><path d="M160 14 C140 -12 180 -26 160 -54"/><path d="M200 20 C180 -6 220 -20 200 -46"/></g>' +
      '<g clip-path="url(#lab-clip)"><g class="lab__layers"></g><g class="lab__ice"></g><g class="lab__foam"></g></g>' +
      '<g class="lab__straw"><rect x="196" y="-30" width="18" height="300" rx="9" fill="#FF7B1C" transform="rotate(12 205 120)"/>' +
        '<rect x="196" y="-30" width="18" height="300" rx="9" fill="url(#stripes)" opacity=".4" transform="rotate(12 205 120)"/></g>' +
      '<path d="' + GLASS + '" fill="#fff" fill-opacity=".18" stroke="#3F1D0E" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M66 70 L82 392" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M252 90 L246 170" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>' +
      '<rect x="30" y="30" width="260" height="14" rx="7" fill="#3F1D0E"/>' +
      '</svg>';
    var layersG = qs('.lab__layers', host);
    var iceG = qs('.lab__ice', host);
    var foamG = qs('.lab__foam', host);
    var stream = qs('.lab__stream', host);
    var steam = qs('.lab__steam', host);
    var straw = qs('.lab__straw', host);
    var NS = 'http://www.w3.org/2000/svg';
    var pool = [];
    for (var i = 0; i < 4; i++) {
      var p = document.createElementNS(NS, 'path');
      layersG.insertBefore(p, layersG.firstChild); // top-most layers are drawn first
      pool.push({ el: p, top: BOTTOM, color: '#ffffff', alpha: 1 });
    }
    for (var k = 0; k < 5; k++) {
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('width', 46); r.setAttribute('height', 46); r.setAttribute('rx', 11);
      r.setAttribute('fill', '#fff'); r.setAttribute('fill-opacity', '.42'); r.setAttribute('stroke', '#fff'); r.setAttribute('stroke-width', '3');
      iceG.appendChild(r);
    }
    var ice = qsa('rect', iceG);
    var foamDots = '';
    for (var d = 0; d < 26; d++) foamDots += '<circle r="' + R(2, 6, .5) + '" cx="' + R(70, 250) + '" cy="0" fill="#fff" opacity="' + R(.5, .95, .05) + '"/>';
    foamG.innerHTML = foamDots;
    var dots = qsa('circle', foamG);

    var state = { phase: 0, amp: 3 };
    var active = null;

    function render() {
      // layers: each fills from its wavy top to the glass bottom
      pool.forEach(function (L, idx) {
        var y = L.top;
        var d = 'M30 450 L30 ' + y.toFixed(1);
        for (var x = 30; x <= 290; x += 13) {
          d += ' L' + x + ' ' + (y + Math.sin(x * .045 + state.phase + idx * 1.7) * state.amp).toFixed(1);
        }
        d += ' L290 450 Z';
        L.el.setAttribute('d', d);
        L.el.setAttribute('fill', L.color);
        L.el.setAttribute('fill-opacity', L.alpha);
      });
      // ice bobs at the surface
      var surface = Math.min.apply(null, pool.map(function (L) { return L.top; }));
      ice.forEach(function (r, i) {
        var x = 78 + i * 36 + Math.sin(state.phase * .7 + i) * 4;
        var y = surface - 18 + (i % 2) * 26 + Math.sin(state.phase + i * 2) * 4;
        r.setAttribute('x', x.toFixed(1)); r.setAttribute('y', y.toFixed(1));
        r.setAttribute('transform', 'rotate(' + ((i * 23 + state.phase * 6) % 40 - 20).toFixed(1) + ' ' + (x + 23).toFixed(1) + ' ' + (y + 23).toFixed(1) + ')');
      });
      // foam dots sit in the foam layer
      var foamLayer = active && active.layers.filter(function (l) { return l.foam; })[0];
      dots.forEach(function (c, i) {
        if (!foamLayer) { c.setAttribute('cy', -40); return; }
        c.setAttribute('cy', (surface + 6 + (i % 5) * 7 + Math.sin(state.phase + i) * 2).toFixed(1));
      });
    }
    gsap.ticker.add(function (t) { state.phase = t * 2.2; render(); });

    function show(drink, animate) {
      active = drink;
      var tops = [];
      var acc = BOTTOM;
      drink.layers.forEach(function (l) { acc -= l.f * SPAN / .95; tops.push(acc); });
      gsap.to(straw, { opacity: drink.iced ? 1 : 0, duration: .4 });
      gsap.to(iceG, { opacity: drink.iced ? 1 : 0, duration: .4 });
      gsap.to(steam, { opacity: drink.iced ? 0 : .7, duration: .6 });
      if (!animate || reduced) {
        pool.forEach(function (L, i) {
          var l = drink.layers[i];
          L.top = l ? tops[i] : BOTTOM; L.color = l ? l.c : '#ffffff'; L.alpha = l ? 1 : 0;
        });
        return;
      }
      var tl = gsap.timeline();
      tl.to(pool.map(function (L) { return L; }), { top: BOTTOM, duration: .45, ease: 'power2.in', stagger: { each: .04, from: 'end' } })
        .to(state, { amp: 10, duration: .3 }, 0);
      drink.layers.forEach(function (l, i) {
        var L = pool[i];
        var at = .5 + i * .42;
        tl.add(function () { L.color = l.c; L.alpha = 1; L.top = (i ? tops[i - 1] : BOTTOM); stream.setAttribute('fill', l.c); }, at)
          .fromTo(stream, { attr: { height: 0, y: -60 } }, { attr: { height: 470 }, duration: .22, ease: 'power2.in' }, at)
          .to(L, { top: tops[i], duration: .5, ease: 'power2.out' }, at + .14)
          .add(function () {
            var r = host.getBoundingClientRect();
            var sy = r.top + r.height * ((tops[i] + 60) / 500);
            Splash.burst(r.left + r.width / 2, sy, [l.c, '#FFFFFF'], 10, .55);
          }, at + .3);
      });
      pool.slice(drink.layers.length).forEach(function (L) { L.alpha = 0; L.top = BOTTOM; });
      var end = .5 + drink.layers.length * .42 + .2;
      tl.to(stream, { attr: { y: 420, height: 0 }, duration: .25, ease: 'power2.in' }, end)
        .to(state, { amp: 3, duration: 1.4, ease: 'elastic.out(1, .4)' }, end);
    }
    return { show: show };
  })();

  (function labUI() {
    var wrap = qs('[data-drinks]');
    var legend = qs('[data-legend]');
    wrap.innerHTML = DRINKS.map(function (d, i) {
      var stops = d.layers.map(function (l) { return l.c; }).reverse().join(',');
      return '<button class="drink" role="radio" aria-checked="' + (i === 1) + '" tabindex="' + (i === 1 ? 0 : -1) + '" data-i="' + i + '" data-jelly>' +
        '<span class="drink__dot" style="--dot: linear-gradient(180deg,' + stops + ')"></span>' + d.name + '</button>';
    }).join('');
    var btns = qsa('.drink', wrap);
    var currentDrink = 1;
    function select(i, animate) {
      currentDrink = i;
      var d = DRINKS[i];
      btns.forEach(function (b, k) { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
      qs('[data-lab-name]').textContent = d.name;
      qs('[data-lab-note]').textContent = d.note;
      var max = Math.max.apply(null, d.layers.map(function (l) { return l.f; }));
      legend.innerHTML = d.layers.slice().reverse().map(function (l) {
        return '<li style="--c:' + l.c + '"><span class="swatch"></span><span>' + l.n + '</span><span class="portion">' + l.p + '</span>' +
          '<span class="bar"><span style="transform:scaleX(' + (l.f / max).toFixed(2) + ')"></span></span></li>';
      }).join('');
      if (animate && !reduced) {
        gsap.from(qsa('li', legend), { x: 30, opacity: 0, stagger: .07, duration: .6, ease: 'back.out(1.7)' });
        gsap.from(qsa('.bar span', legend), { scaleX: 0, stagger: .07, duration: .9, delay: .2, ease: 'power3.out' });
        gsap.fromTo('[data-lab-name]', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'back.out(2)' });
      }
      Lab.show(d, animate);
    }
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('.drink');
      if (b) select(+b.getAttribute('data-i'), true);
    });
    wrap.addEventListener('keydown', function (e) {
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % btns.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
      if (n === null) return;
      e.preventDefault(); btns[n].focus(); select(n, true);
    });
    qs('[data-lab-open]').addEventListener('click', function (e) { openItem(DRINKS[currentDrink].item, e.currentTarget); });
    select(1, false);
    // pour the first drink when the lab scrolls into view
    ScrollTrigger.create({ trigger: '.lab', start: 'top 60%', once: true, onEnter: function () { select(1, true); } });
  })();

  /* ---------------------------------------------------------
     MENU: chips + Flip filtering + tilt cards
     --------------------------------------------------------- */
  var FAVES = ['caramel-macchiato', 'mocha', 'frappe-hazelnut-mocha', 'bottle-chocolate-signature', 'bottle-butterscotch', 'croffle-nutella', 'frappe-matcha', 'nc-strawberry'];
  (function menu() {
    var grid = qs('[data-grid]');
    var chipsEl = qs('[data-chips]');
    var chipDefs = [{ id: 'faves', name: 'Faves', n: FAVES.length }].concat(D.categories.map(function (c) {
      return { id: c.id, name: c.name, n: D.inCategory(c.id).length };
    }));
    chipsEl.innerHTML = chipDefs.map(function (c, i) {
      return '<button class="chip" role="tab" aria-selected="' + (i === 0) + '" data-cat="' + c.id + '" data-jelly>' + c.name + '<sup>' + c.n + '</sup></button>';
    }).join('');
    grid.innerHTML = D.items.map(function (it) {
      var f = itemColor(it);
      var fav = FAVES.indexOf(it.id) > -1;
      return '<button class="card" data-item="' + it.id + '" data-cat="' + it.cat + '" data-fave="' + (fav ? 1 : 0) + '" data-cursor="Tap!"' +
        ' style="--tint:' + f.tint + '"' + (fav ? '' : ' hidden') + ' aria-label="' + it.name + ', ' + D.price(it.price) + '">' +
        (it.signature ? '<span class="sticker card__badge">Fave!</span>' : '') +
        '<span class="card__art">' + ART.vessel(it, D.flavours) + '</span>' +
        '<span class="card__name">' + it.name + '</span>' +
        '<span class="card__meta"><span class="card__price">' + it.price.toFixed(2) + '</span>' +
        (it.kcal ? '<span class="card__kcal">' + it.kcal + ' kcal</span>' : '') + '</span>' +
        '<span class="card__plus">' + C.icon('plus') + '</span></button>';
    }).join('');
    var cards = qsa('.card', grid);
    var chips = qsa('.chip', chipsEl);

    function filter(cat) {
      chips.forEach(function (c) { c.setAttribute('aria-selected', c.getAttribute('data-cat') === cat); });
      var show = function (c) { return cat === 'faves' ? c.getAttribute('data-fave') === '1' : c.getAttribute('data-cat') === cat; };
      if (reduced) { cards.forEach(function (c) { c.hidden = !show(c); }); ScrollTrigger.refresh(); return; }
      var state = Flip.getState(cards);
      grid.style.minHeight = grid.offsetHeight + 'px'; // hold the layout while cards fly
      cards.forEach(function (c) { c.hidden = !show(c); });
      Flip.from(state, {
        duration: .75, ease: 'power3.inOut', absolute: true, scale: true, stagger: .015,
        onEnter: function (els) {
          return gsap.fromTo(els, { opacity: 0, scale: .5, y: 60, rotation: function () { return R(-12, 12); } },
            { opacity: 1, scale: 1, y: 0, rotation: 0, duration: .9, ease: 'back.out(1.6)', stagger: .04 });
        },
        onLeave: function (els) { return gsap.to(els, { opacity: 0, scale: .5, duration: .35, ease: 'power2.in' }); },
        onComplete: function () { grid.style.minHeight = ''; ScrollTrigger.refresh(); }
      });
    }
    chipsEl.addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (c) filter(c.getAttribute('data-cat'));
    });

    // 3D tilt towards the pointer
    if (!reduced) {
      cards.forEach(function (card) {
        gsap.set(card, { transformPerspective: 900 });
        var rx = gsap.quickTo(card, 'rotationX', { duration: .5, ease: 'power3.out' });
        var ry = gsap.quickTo(card, 'rotationY', { duration: .5, ease: 'power3.out' });
        card.addEventListener('mousemove', function (e) {
          var r = card.getBoundingClientRect();
          rx(((e.clientY - r.top) / r.height - .5) * -14);
          ry(((e.clientX - r.left) / r.width - .5) * 16);
        });
        card.addEventListener('mouseleave', function () {
          gsap.to(card, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, .4)', overwrite: 'auto' });
        });
      });
    }
  })();

  /* ---------------------------------------------------------
     CROFFLE: pick a sauce
     --------------------------------------------------------- */
  var SAUCES = [
    { label: 'Nutella', item: 'croffle-nutella', c: '#5A2A17', bits: ['#C99A6B', '#E2C097'], kind: 'nut' },
    { label: 'Chocolate', item: 'croffle-chocolate', c: '#3B1A0C', bits: ['#2A1208', '#4A2010'], kind: 'chip' },
    { label: 'Pistachio', item: 'croffle-pistachio', c: '#9CC46B', bits: ['#6E9A3C', '#B5D38A', '#8A5A33'], kind: 'crumb' },
    { label: 'Ovomaltine', item: 'croffle-ovomaltine', c: '#8C5A2F', bits: ['#5E3A1C', '#B8865A', '#E3C49A'], kind: 'crumb' },
    { label: 'Plain', item: 'croffle-plain', c: '#FFF6E6', bits: ['#FFFFFF'], kind: 'sugar' }
  ];
  (function croffle() {
    var section = qs('.croffle');
    var art = qs('[data-croffle]');
    var tops = qs('[data-toppings]');
    var drips = qs('[data-drips]');
    var wrap = qs('[data-sauces]');
    var priceEl = qs('[data-sauce-price]');
    art.innerHTML = ART.croffleShape({ liquid: SAUCES[0].c }, { viewBox: '-10 -40 290 260', drizzleWidth: 14 });
    var drizzle = qs('.croffle__drizzle', art);
    var len = drizzle.getTotalLength();

    // drips hanging from the top edge
    var dd = 'M0 0 H1440 V34 ';
    var x = 1440;
    var dripEls = [];
    while (x > 0) {
      var w = R(40, 90), l = R(30, 120);
      var x0 = x - w;
      dd += 'Q' + (x - w * .1) + ' 34 ' + (x - w * .3) + ' ' + (34 + l * .6) + ' A' + (w * .2) + ' ' + (w * .2) + ' 0 0 1 ' + (x - w * .7) + ' ' + (34 + l * .6) + ' Q' + (x0 + w * .1) + ' 34 ' + x0 + ' 34 ';
      x = x0 - R(10, 60);
      dd += 'L' + Math.max(0, x) + ' 34 ';
    }
    dd += 'L0 34 Z';
    drips.innerHTML = '<path d="' + dd + '"/>';
    var dripPath = qs('path', drips);

    wrap.innerHTML = SAUCES.map(function (s, i) {
      return '<button class="sauce" role="radio" aria-checked="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '" style="--c:' + s.c + '" data-jelly>' +
        '<span class="sauce__dot"></span>' + s.label + '</button>';
    }).join('');
    var btns = qsa('.sauce', wrap);

    function toppings(s, animate) {
      var html = '';
      var n = s.kind === 'sugar' ? 70 : 24;
      for (var i = 0; i < n; i++) {
        var t = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
        var px = 50 + Math.cos(t) * rr * 36, py = 52 + Math.sin(t) * rr * 22;
        var size = s.kind === 'sugar' ? R(3, 6) : s.kind === 'chip' ? R(9, 14) : R(6, 12);
        var c = s.bits[i % s.bits.length];
        var radius = s.kind === 'chip' ? '50% 50% 50% 0' : s.kind === 'sugar' ? '50%' : R(20, 45) + '%';
        html += '<span class="topping" style="left:' + px.toFixed(1) + '%;top:' + py.toFixed(1) + '%;width:' + size.toFixed(1) + 'px;height:' + (size * (s.kind === 'nut' ? .7 : 1)).toFixed(1) + 'px;' +
          'background:' + c + ';border-radius:' + radius + ';transform:rotate(' + R(0, 360, 1) + 'deg)"></span>';
      }
      tops.innerHTML = html;
      if (animate && !reduced) gsap.from(qsa('.topping', tops), { y: -140, opacity: 0, stagger: { each: .012, from: 'random' }, duration: .7, ease: 'bounce.out' });
    }

    function select(i, animate) {
      var s = SAUCES[i];
      var it = D.item(s.item);
      btns.forEach(function (b, k) { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
      priceEl.innerHTML = D.price(it.price) + (it.kcal ? '<small>' + it.kcal + ' kcal</small>' : '') + '<small>sample price</small>';
      section.style.setProperty('--sauce', s.c === '#FFF6E6' ? '#FFF6E6' : s.c);
      drizzle.setAttribute('stroke', s.c);
      drizzle.style.opacity = s.kind === 'sugar' ? 0 : 1;
      toppings(s, animate);
      if (!animate || reduced) return;
      gsap.fromTo(drizzle, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' });
      gsap.fromTo(art, { rotation: -14, scale: .92 }, { rotation: -8, scale: 1, duration: 1.1, ease: 'elastic.out(1, .45)' });
      gsap.fromTo(dripPath, { scaleY: .2, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 1.4, ease: 'elastic.out(1, .35)' });
      Splash.from(art, [s.c, '#FFF4E2'], 18, .8, .3);
    }
    wrap.addEventListener('click', function (e) { var b = e.target.closest('.sauce'); if (b) select(+b.getAttribute('data-i'), true); });
    wrap.addEventListener('keydown', function (e) {
      var i = btns.indexOf(document.activeElement); if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % btns.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
      if (n === null) return;
      e.preventDefault(); btns[n].focus(); select(n, true);
    });
    select(0, false);
    ScrollTrigger.create({ trigger: section, start: 'top 55%', once: true, onEnter: function () { select(0, true); } });
  })();

  /* ---------------------------------------------------------
     BOTTLES: click to shake
     --------------------------------------------------------- */
  (function bottles() {
    var stick = qs('.bottles__sticker');
    var bs = qsa('[data-shake]');
    if (!reduced) {
      bs.forEach(function (b, i) {
        gsap.to(b, { y: -14, rotation: i ? 2.5 : -2.5, duration: R(2.4, 3), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .8 });
      });
    }
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var img = qs('img', b);
        if (reduced) return;
        gsap.timeline()
          .to(img, { keyframes: { rotation: [-16, 14, -12, 10, -6, 3, 0], y: [-30, -10, -26, -6, -14, 0, 0] }, duration: .9, ease: 'power1.inOut' });
        Splash.from(img, ['#FFF4E2', '#FFC53A', '#C98A4B'], 30, 1, .05);
        gsap.killTweensOf(stick);
        gsap.timeline()
          .fromTo(stick, { scale: 0, rotation: -20 }, { scale: 1, rotation: 10, duration: .8, ease: 'elastic.out(1, .45)' })
          .to(stick, { scale: 0, duration: .3, ease: 'back.in(2)' }, 1.8);
      });
    });
    var list = qs('[data-bottle-list]');
    list.innerHTML = D.inCategory('bottles').map(function (it) {
      return '<li><button class="bchip" data-item="' + it.id + '" data-jelly><i style="--c:' + itemColor(it).liquid + '"></i>' + it.name + '</button></li>';
    }).join('');
  })();

  /* ---------------------------------------------------------
     CREW: drag & toss polaroids
     --------------------------------------------------------- */
  (function crew() {
    var board = qs('[data-board]');
    var spots = [[1, 6, -7], [20, 30, 5], [39, 2, -3], [58, 26, 6], [77, 4, -6]];
    var caps = ['Latte art in progress', 'Two shots, coming up', 'Steady pour', 'Your order’s up!', 'Ask us what’s good'];
    board.innerHTML = D.crew.map(function (c, i) {
      return '<figure class="polaroid" data-cursor="Drag" style="left:' + spots[i][0] + '%;top:' + spots[i][1] + '%">' +
        '<img src="' + c.img + '" alt="' + c.alt + '" draggable="false" loading="lazy"><figcaption>' + caps[i] + '</figcaption></figure>';
    }).join('');
    var pols = qsa('.polaroid', board);
    var z = 10;
    pols.forEach(function (p, i) {
      gsap.set(p, { rotation: spots[i][2] });
      Draggable.create(p, {
        type: 'x,y', bounds: board, inertia: true, edgeResistance: .7,
        onPress: function () { z += 1; p.style.zIndex = z; gsap.to(p, { scale: 1.07, rotation: 0, duration: .4, ease: 'back.out(2)' }); },
        onRelease: function () { gsap.to(p, { scale: 1, rotation: spots[i][2] + R(-6, 6), duration: .9, ease: 'elastic.out(1, .4)' }); }
      });
    });
  })();

  /* ---------------------------------------------------------
     LOVE / VISIT / GRAM content
     --------------------------------------------------------- */
  (function content() {
    // star burst
    var pts = [];
    for (var i = 0; i < 36; i++) {
      var a = (i / 36) * Math.PI * 2, r = i % 2 ? 84 : 98;
      pts.push((100 + Math.cos(a) * r).toFixed(1) + ',' + (100 + Math.sin(a) * r).toFixed(1));
    }
    qs('.burst__shape path').setAttribute('d', 'M' + pts.join(' L') + 'Z');
    qs('[data-reviews]').innerHTML = D.reviews.map(function (r) {
      return '<figure class="bubble"><blockquote>“' + r.quote + '”</blockquote><cite>' + r.name + '<span>' + r.place + '</span></cite></figure>';
    }).join('');
    qs('[data-services]').innerHTML = D.services.map(function (s) {
      return '<li class="sticker">' + C.icon(s.icon) + s.label + '</li>';
    }).join('');
    qs('[data-tickets]').innerHTML = D.outlets.map(function (o) {
      return '<article class="ticket">' +
        '<img class="ticket__img" src="' + o.img + '" alt="The Coffeur counter at ' + o.name + '" loading="lazy">' +
        '<div class="ticket__body"><p class="ticket__venue">' + o.venue + '</p>' +
        '<h3 class="ticket__name">' + o.name + '</h3><address>' + o.address + '</address>' +
        '<p class="ticket__hours">' + C.icon('clock') + o.hours + '</p>' +
        '<a class="pill pill--ink" href="' + o.maps + '" target="_blank" rel="noopener" data-jelly>' + C.icon('map-pin') + 'Get directions</a></div></article>';
    }).join('');
    qs('[data-posts]').innerHTML = D.posts.map(function (p, i) {
      return '<div class="post-cell"><button class="post" data-post="' + i + '" data-cursor="Peek" style="--r:' + ([-3, 2, -1.5, 3, -2.5][i % 5]) + 'deg" aria-label="Open post: ' + p.alt + '">' +
        '<img src="' + p.img + '" alt="" loading="lazy"></button></div>';
    }).join('');
  })();

  var lbEl = qs('[data-lb]');
  var lb = C.dialog(lbEl, {
    lenis: lenis,
    onOpen: function (i) {
      resetCursor();
      var p = D.posts[i];
      qs('[data-lb-img]', lbEl).src = p.img;
      qs('[data-lb-img]', lbEl).alt = p.alt;
      qs('[data-lb-cap]', lbEl).textContent = p.alt;
      if (reduced) return;
      gsap.fromTo(qs('.lb__scrim', lbEl), { opacity: 0 }, { opacity: 1, duration: .4 });
      gsap.fromTo(qs('.lb__fig', lbEl), { scale: .5, rotation: -8, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1, ease: 'elastic.out(1, .6)' });
    },
    onClose: function (done) {
      if (reduced) return done();
      gsap.to(qs('.lb__fig', lbEl), { scale: .6, opacity: 0, duration: .3, ease: 'back.in(1.7)' });
      gsap.to(qs('.lb__scrim', lbEl), { opacity: 0, duration: .3, delay: .05, onComplete: done });
    }
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-item]');
    if (t) { openItem(t.getAttribute('data-item'), t); return; }
    var p = e.target.closest('[data-post]');
    if (p) lb.open(+p.getAttribute('data-post'), p);
  });

  /* ---------------------------------------------------------
     FOOTER letters + Sip-o-meter
     --------------------------------------------------------- */
  (function footer() {
    var word = qs('[data-footword]');
    word.innerHTML = word.textContent.split('').map(function (c) { return '<span class="ch">' + c + '</span>'; }).join('');
    if (reduced) return;
    qsa('.ch', word).forEach(function (ch) {
      ch.addEventListener('mouseenter', function () {
        gsap.timeline()
          .to(ch, { keyframes: { scaleY: [1.25, .8, 1.08, 1], scaleX: [.85, 1.15, .95, 1], y: [-30, 6, -8, 0], rotation: [R(-10, 10), 0] }, duration: .9, ease: 'power1.out', transformOrigin: '50% 100%' });
      });
    });
  })();

  (function sip() {
    var btn = qs('[data-sip]');
    var liquid = qs('.sip__liquid', btn);
    var done = qs('[data-done]');
    var level = 0, shown = 0, celebrated = false;
    function draw(t) {
      shown += (level - shown) * .12;
      var y = 34 + shown * 58;
      var d = 'M0 100 L0 ' + y.toFixed(1);
      for (var x = 0; x <= 80; x += 8) d += ' L' + x + ' ' + (y + Math.sin(x * .2 + t * 4) * 2).toFixed(1);
      liquid.setAttribute('d', d + ' L80 100 Z');
    }
    gsap.ticker.add(function (t) { draw(t); });
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        level = self.progress;
        if (self.progress > .985 && !celebrated) {
          celebrated = true;
          done.classList.add('is-on');
          Splash.from(btn, ['#FF7B1C', '#FFC53A', '#19A35B', '#FF6F8E', '#FFF4E2'], 46, 1.3, .1);
          if (!reduced) gsap.fromTo(btn, { scale: 1.3, rotation: -12 }, { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, .4)' });
        }
        if (self.progress < .9 && celebrated) { celebrated = false; done.classList.remove('is-on'); }
      }
    });
    btn.addEventListener('click', function () {
      if (lenis) lenis.scrollTo(0, { duration: 2 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  })();

  /* ---------------------------------------------------------
     Cursor blob + jelly buttons
     --------------------------------------------------------- */
  (function cursor() {
    if (reduced || window.matchMedia('(hover: none)').matches) return;
    var el = qs('.cursor');
    var label = qs('span', el);
    var pos = { x: innerWidth / 2, y: innerHeight / 2 }, target = { x: pos.x, y: pos.y };
    function hoverState(node) {
      var t = node && node.closest && node.closest('[data-cursor]');
      if (t) { label.textContent = t.getAttribute('data-cursor'); el.classList.add('is-big'); }
      else el.classList.remove('is-big');
    }
    window.addEventListener('mousemove', function (e) {
      target.x = e.clientX; target.y = e.clientY;
      el.classList.add('is-on');
      hoverState(e.target);
    });
    // the page can move under a still pointer (wheel scrolling), so re-check what's beneath it
    window.addEventListener('scroll', function () { hoverState(document.elementFromPoint(target.x, target.y)); }, { passive: true });
    document.addEventListener('mouseleave', function () { el.classList.remove('is-on'); });
    gsap.ticker.add(function () {
      var dx = target.x - pos.x, dy = target.y - pos.y;
      pos.x += dx * .2; pos.y += dy * .2;
      var sp = Math.min(Math.hypot(dx, dy) / 60, .7);
      gsap.set(el, { x: pos.x, y: pos.y, rotation: Math.atan2(dy, dx) * 180 / Math.PI, scaleX: 1 + sp, scaleY: 1 - sp * .45 });
      gsap.set(label, { rotation: -Math.atan2(dy, dx) * 180 / Math.PI });
    });
    resetCursor = function () { el.classList.remove('is-big'); };
  })();

  (function jelly() {
    if (reduced) return;
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('[data-jelly]');
      if (!b) return;
      gsap.to(b, { scaleX: 1.12, scaleY: .86, duration: .12, ease: 'power2.out', overwrite: 'auto' });
      var up = function () {
        gsap.to(b, { scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1.2, .35)', overwrite: 'auto' });
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointerup', up);
    });
  })();

  /* ---------------------------------------------------------
     Scroll entrances + nav
     --------------------------------------------------------- */
  function entrances() {
    qsa('[data-bounce]').forEach(function (h) {
      var split = SplitText.create(h, { type: 'words,chars', charsClass: 'char' });
      gsap.from(split.chars, {
        yPercent: 120, rotation: function () { return R(-25, 25); }, opacity: 0,
        stagger: .025, duration: 1, ease: 'back.out(2.2)',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true }
      });
    });
    gsap.from('.tickets .ticket', { y: 80, rotation: function (i) { return i ? 4 : -4; }, opacity: 0, stagger: .15, duration: 1, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.tickets', start: 'top 85%', once: true } });
    gsap.from('.stickers li', { scale: 0, rotation: function () { return R(-40, 40); }, stagger: .08, duration: .8, ease: 'back.out(2.5)',
      scrollTrigger: { trigger: '.stickers', start: 'top 88%', once: true } });
    gsap.from('.bubble', { y: 70, scale: .8, opacity: 0, stagger: .14, duration: 1, ease: 'back.out(1.7)',
      scrollTrigger: { trigger: '.bubbles', start: 'top 85%', once: true } });
    gsap.from('.burst', { scale: 0, rotation: -120, duration: 1.4, ease: 'elastic.out(1, .5)',
      scrollTrigger: { trigger: '.burst', start: 'top 85%', once: true } });
    gsap.from('.post-cell', { y: 60, scale: .7, opacity: 0, stagger: { each: .05, from: 'random' }, duration: .9, ease: 'back.out(1.8)',
      scrollTrigger: { trigger: '.gram__grid', start: 'top 85%', once: true } });
    gsap.from('.grid .card:not([hidden])', { y: 80, opacity: 0, rotation: function () { return R(-8, 8); }, stagger: .07, duration: 1, ease: 'back.out(1.5)',
      scrollTrigger: { trigger: '.grid', start: 'top 85%', once: true } });
    gsap.from('.crew__board .polaroid', { y: 120, opacity: 0, stagger: .1, duration: 1, ease: 'back.out(1.5)',
      scrollTrigger: { trigger: '.crew__board', start: 'top 80%', once: true } });
    gsap.from('.bottle', { yPercent: 40, opacity: 0, stagger: .2, duration: 1.2, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.bottles__stage', start: 'top 80%', once: true } });
    gsap.from('.foot__word .ch', { yPercent: 100, opacity: 0, stagger: .06, duration: 1.2, ease: 'elastic.out(1, .5)',
      scrollTrigger: { trigger: '.foot__word', start: 'top 92%', once: true } });

    // hero eases away as you scroll down
    gsap.to('.hero__cup, .hero__word', { yPercent: function (i) { return i ? -20 : 14; }, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  function nav() {
    var navEl = qs('[data-nav]');
    ScrollTrigger.create({
      start: 200, end: 'max',
      onUpdate: function (self) { navEl.classList.toggle('is-hidden', self.direction === 1); }
    });
    ScrollTrigger.create({ start: 0, end: 200, onEnter: function () { navEl.classList.remove('is-hidden'); }, onEnterBack: function () { navEl.classList.remove('is-hidden'); } });
    qsa('.nav__links a').forEach(function (a) {
      var sec = qs(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: function (self) { a.classList.toggle('is-active', self.isActive); } });
    });
  }

  function intro() {
    var chars = setWord(HERO[0].label);
    if (reduced) return;
    var tl = gsap.timeline({ delay: .15 });
    // animate `top`, not transform: the nav's transform belongs to CSS (centering + hide-on-scroll)
    tl.fromTo('.nav', { top: -90, opacity: 0 }, { top: 18, opacity: 1, duration: 1, ease: 'back.out(1.6)', clearProps: 'top,opacity' }, 0)
      .from(chars, { yPercent: -150, rotation: function () { return R(-30, 30); }, opacity: 0, stagger: .06, duration: 1.3, ease: 'elastic.out(1, .5)' }, .1)
      .from(cupImg, { y: 260, rotation: 18, scale: .5, opacity: 0, duration: 1.6, ease: 'elastic.out(1, .55)' }, .35)
      .add(function () { Splash.from(cupImg, HERO[0].splash, 40, 1.2, .08); }, .7)
      .from('.blob', { scale: 0, duration: 1.2, stagger: .05, ease: 'elastic.out(1, .5)' }, .2)
      .from('.hero__card', { x: -60, opacity: 0, duration: 1, ease: 'back.out(1.5)' }, .7)
      .from('.flav', { x: 80, opacity: 0, stagger: .07, duration: .9, ease: 'back.out(1.8)' }, .8)
      .from('.floater', { scale: 0, stagger: .06, duration: .9, ease: 'back.out(2.5)' }, .9)
      .fromTo(sticker, { scale: 0, rotation: -40 }, { scale: 1, rotation: -8, duration: 1, ease: 'elastic.out(1, .5)' }, 1.2);
  }

  window.addEventListener('resize', function () { fitWord(); });

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    intro();
    if (!reduced) entrances();
    nav();
    ScrollTrigger.refresh();
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

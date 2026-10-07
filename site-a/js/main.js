/* =========================================================
   Coffeur — Direction A "Reserve" — interactions
   ========================================================= */
(function () {
  'use strict';

  var D = window.COFFEUR;
  var qs = C.qs, qsa = C.qsa;
  var reduced = C.reduced;

  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin);
  gsap.defaults({ ease: 'expo.out', duration: 1 });

  var lenis = C.initLenis();
  var resetCursor = function () {};
  C.smoothAnchors(lenis, 0);

  var CAT = {};
  D.categories.forEach(function (c) { CAT[c.id] = c; });

  /* ---------------------------------------------------------
     Content rendering
     --------------------------------------------------------- */
  function itemThumb(item) {
    if (item.img && item.cutout) return '<img src="' + item.img + '" alt="">';
    return C.icon('coffee');
  }

  function renderMoments() {
    var track = qs('[data-track]');
    var html = D.moments.map(function (m) {
      var item = D.item(m.pair);
      var article = /^[aeiou]/i.test(item.name) ? 'an' : 'a';
      return '' +
        '<article class="moment">' +
          '<figure class="moment__img"><img src="' + m.img + '" alt="" loading="lazy"></figure>' +
          '<div class="moment__body">' +
            '<p class="moment__label">' + m.label + '</p>' +
            '<blockquote class="moment__line">' + m.line + '</blockquote>' +
            '<button class="moment__pair" data-item="' + item.id + '" data-cursor="View">' +
              '<span class="moment__thumb">' + itemThumb(item) + '</span>' +
              '<span>Pair it with ' + article + ' ' + item.name + '</span>' +
            '</button>' +
          '</div>' +
        '</article>';
    }).join('');
    track.insertAdjacentHTML('beforeend', html);
  }

  function renderVisit() {
    qs('[data-services]').innerHTML = D.services.map(function (s) {
      return '<li>' + C.icon(s.icon) + s.label + '</li>';
    }).join('');
    qs('[data-outlets]').innerHTML = D.outlets.map(function (o) {
      return '' +
        '<article class="outlet">' +
          '<figure class="outlet__media" data-reveal-img><img src="' + o.img + '" alt="The Coffeur counter at ' + o.name + '" loading="lazy"></figure>' +
          '<div class="outlet__body">' +
            '<p class="outlet__venue">' + o.venue + '</p>' +
            '<h3 class="outlet__name">' + o.name + '</h3>' +
            '<address>' + o.address + '</address>' +
            '<p class="outlet__hours">' + C.icon('clock') + o.hours + '</p>' +
            '<a class="btn btn--ink" data-magnetic href="' + o.maps + '" target="_blank" rel="noopener">' +
              '<span class="btn__label">Get directions</span>' +
            '</a>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function renderCrew() {
    qs('[data-crew]').innerHTML = D.crew.map(function (c) {
      return '<figure class="crew__fig" data-reveal-img><img src="' + c.img + '" alt="' + c.alt + '" loading="lazy"></figure>';
    }).join('');
  }

  function renderPosts() {
    qs('[data-strip]').innerHTML = D.posts.map(function (p, i) {
      return '<button class="post" data-post="' + i + '" data-cursor="View" aria-label="Open post: ' + p.alt + '">' +
               '<img src="' + p.img + '" alt="" loading="lazy" draggable="false">' +
             '</button>';
    }).join('');
  }

  renderMoments();
  renderVisit();
  renderCrew();
  renderPosts();

  /* ---------------------------------------------------------
     Product drawer
     --------------------------------------------------------- */
  var drawerEl = qs('[data-drawer]');
  var panel = qs('.drawer__panel', drawerEl);
  var scrim = qs('.drawer__scrim', drawerEl);

  function fillDrawer(item) {
    var media = qs('[data-d-media]', drawerEl);
    if (item.img && item.cutout) media.innerHTML = '<img class="cut" src="' + item.img + '" alt="' + item.name + '">';
    else if (item.img) media.innerHTML = '<img class="photo" src="' + item.img + '" alt="' + item.name + '">';
    else media.innerHTML = '<p class="typo">' + item.name + '<small>' + CAT[item.cat].name + '</small></p>';
    qs('[data-d-cat]', drawerEl).textContent = CAT[item.cat].name + (item.signature ? ', signature' : '');
    qs('[data-d-title]', drawerEl).textContent = item.name;
    qs('[data-d-desc]', drawerEl).textContent = item.desc;
    var facts = [
      '<div><dt>Price</dt><dd>' + D.price(item.price) + '<small>Sample price</small></dd></div>',
      '<div><dt>Ready in</dt><dd>' + item.prep + '</dd></div>'
    ];
    facts.push(item.kcal
      ? '<div><dt>Energy</dt><dd>' + item.kcal + ' kcal</dd></div>'
      : '<div><dt>Category</dt><dd>' + CAT[item.cat].name + '</dd></div>');
    qs('[data-d-facts]', drawerEl).innerHTML = facts.join('');
  }

  var drawer = C.dialog(drawerEl, {
    lenis: lenis,
    onOpen: function (item) {
      resetCursor();
      fillDrawer(item);
      if (reduced) return;
      gsap.timeline()
        .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, 0)
        .fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: .9 }, 0)
        .fromTo(qsa('.drawer__media > *, .drawer__body > *', drawerEl), { y: 30, opacity: 0 },
          { y: 0, opacity: 1, stagger: .06, duration: .9 }, .2);
    },
    onClose: function (done) {
      if (reduced) return done();
      gsap.timeline({ onComplete: done })
        .to(panel, { xPercent: 100, duration: .6, ease: 'expo.in' }, 0)
        .to(scrim, { opacity: 0, duration: .4, ease: 'power2.in' }, .15);
    }
  });

  function openItem(id, opener) {
    var item = D.item(id);
    if (item) drawer.open(item, opener);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-item]');
    if (t) openItem(t.getAttribute('data-item'), t);
  });

  /* ---------------------------------------------------------
     Menu: tabs, rows, preview
     --------------------------------------------------------- */
  var tabsEl = qs('[data-tabs]');
  var listEl = qs('[data-list]');
  var noteEl = qs('[data-note]');
  var panelEl = qs('[data-panel]');
  var preview = qs('[data-preview]');
  var pImg = qs('.preview__img', preview);
  var pName = qs('.preview__name', preview);
  var pMeta = qs('.preview__meta', preview);
  var pType = qs('.preview__type', preview);
  var currentCat = null;
  var previewId = null;

  tabsEl.innerHTML = D.categories.map(function (c, i) {
    var n = D.inCategory(c.id).length;
    return '<button class="tab" role="tab" id="tab-' + c.id + '" data-cat="' + c.id + '" aria-controls="menu-panel"' +
           ' aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + c.name + '<sup>' + n + '</sup></button>';
  }).join('') + '<span class="menu__ink" aria-hidden="true"></span>';
  panelEl.id = 'menu-panel';
  var ink = qs('.menu__ink', tabsEl);
  var tabs = qsa('.tab', tabsEl);

  function moveInk(tab, instant) {
    var props = { x: tab.offsetLeft, width: tab.offsetWidth };
    if (instant || reduced) gsap.set(ink, props);
    else gsap.to(ink, Object.assign({ duration: .8 }, props));
  }

  function showPreview(item) {
    if (!item || item.id === previewId) return;
    previewId = item.id;
    var hasImg = !!item.img;
    pName.textContent = item.name;
    pMeta.textContent = CAT[item.cat].name + (item.kcal ? ', ' + item.kcal + ' kcal' : '') + ', ready in ' + item.prep;
    if (hasImg) {
      pImg.src = item.img;
      pImg.classList.toggle('is-photo', !item.cutout);
      pImg.alt = '';
    } else {
      pImg.removeAttribute('src');
    }
    pType.style.visibility = hasImg ? 'hidden' : 'visible';
    if (reduced) return;
    var target = hasImg ? pImg : pType;
    gsap.set([pImg, pType], { clearProps: 'transform,opacity' });
    gsap.fromTo(target, { opacity: 0, y: hasImg && item.cutout ? 40 : 14, scale: hasImg && !item.cutout ? 1.08 : 1 },
      { opacity: 1, y: 0, scale: 1, duration: .9, overwrite: true });
  }

  function renderRows(cat, animate) {
    var items = D.inCategory(cat);
    noteEl.textContent = CAT[cat].note;
    listEl.innerHTML = items.map(function (it) {
      return '<li><button class="row" data-item="' + it.id + '" data-preview-id="' + it.id + '">' +
        '<span class="row__top"><span class="row__name">' + it.name + '</span>' +
        '<span class="row__lead" aria-hidden="true"></span>' +
        '<span class="row__price">' + it.price.toFixed(2) + '</span></span>' +
        '<span class="row__desc">' + it.desc +
          (it.kcal ? '<span class="row__mark">' + it.kcal + ' kcal</span>' : '') +
          (it.signature ? '<span class="row__mark">Signature</span>' : '') +
        '</span></button></li>';
    }).join('');
    var first = items.filter(function (i) { return i.img; })[0] || items[0];
    previewId = null;
    showPreview(first);
    if (animate && !reduced) {
      gsap.fromTo(qsa('.row', listEl), { y: 26, opacity: 0 }, { y: 0, opacity: 1, stagger: .035, duration: .9 });
      gsap.fromTo(noteEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8 });
    }
  }

  function selectCat(cat, focus) {
    if (cat === currentCat) return;
    var animate = currentCat !== null;
    currentCat = cat;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-cat') === cat;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on) {
        moveInk(t, !animate);
        panelEl.setAttribute('aria-labelledby', t.id);
        if (focus) t.focus();
      }
    });
    if (animate && !reduced) {
      gsap.to(qsa('.row', listEl), {
        y: -14, opacity: 0, stagger: .015, duration: .3, ease: 'power2.in', overwrite: true,
        onComplete: function () { renderRows(cat, true); ScrollTrigger.refresh(); }
      });
    } else {
      renderRows(cat, false);
    }
  }

  tabsEl.addEventListener('click', function (e) {
    var t = e.target.closest('.tab');
    if (t) selectCat(t.getAttribute('data-cat'));
  });
  tabsEl.addEventListener('keydown', function (e) {
    var i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var next = null;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === 'Home') next = tabs[0];
    if (e.key === 'End') next = tabs[tabs.length - 1];
    if (next) { e.preventDefault(); selectCat(next.getAttribute('data-cat'), true); }
  });
  ['mouseover', 'focusin'].forEach(function (ev) {
    listEl.addEventListener(ev, function (e) {
      var r = e.target.closest('[data-preview-id]');
      if (r) showPreview(D.item(r.getAttribute('data-preview-id')));
    });
  });
  selectCat('coffee');
  window.addEventListener('resize', function () {
    var on = qs('.tab[aria-selected="true"]', tabsEl);
    if (on) moveInk(on, true);
  });

  /* ---------------------------------------------------------
     Reviews slider
     --------------------------------------------------------- */
  (function quotes() {
    var stage = qs('.quotes__stage');
    var label = qs('[data-count-label]');
    stage.innerHTML = D.reviews.map(function (r, i) {
      return '<figure class="quote"' + (i ? ' hidden' : '') + '><blockquote>“' + r.quote + '”</blockquote>' +
        '<cite>' + r.name + '<span>' + r.place + '</span></cite></figure>';
    }).join('');
    var slides = qsa('.quote', stage);
    var idx = 0, busy = false;
    function go(dir) {
      if (busy) return;
      var from = slides[idx];
      idx = (idx + dir + slides.length) % slides.length;
      var to = slides[idx];
      label.textContent = (idx + 1) + ' / ' + slides.length;
      if (reduced) { from.hidden = true; to.hidden = false; return; }
      busy = true;
      gsap.to(from, { opacity: 0, y: -18 * dir, duration: .45, ease: 'power2.in', onComplete: function () {
        from.hidden = true;
        to.hidden = false;
        var split = SplitText.create(qs('blockquote', to), { type: 'lines', mask: 'lines' });
        gsap.set(to, { opacity: 1, y: 0 });
        gsap.timeline({ onComplete: function () { split.revert(); busy = false; } })
          .from(split.lines, { yPercent: 105, stagger: .07, duration: 1 })
          .from(qs('cite', to), { opacity: 0, y: 12, duration: .8 }, .25);
      } });
    }
    qs('[data-prev]').addEventListener('click', function () { go(-1); });
    qs('[data-next]').addEventListener('click', function () { go(1); });
  })();

  /* ---------------------------------------------------------
     Instagram strip: drag with inertia, click to enlarge
     --------------------------------------------------------- */
  var lbEl = qs('[data-lightbox]');
  var lbFig = qs('.lightbox__fig', lbEl);
  var lightbox = C.dialog(lbEl, {
    lenis: lenis,
    onOpen: function (i) {
      resetCursor();
      var p = D.posts[i];
      qs('[data-lb-img]', lbEl).src = p.img;
      qs('[data-lb-img]', lbEl).alt = p.alt;
      qs('[data-lb-cap]', lbEl).textContent = p.alt;
      if (!reduced) {
        gsap.fromTo(qs('.lightbox__scrim', lbEl), { opacity: 0 }, { opacity: 1, duration: .5 });
        gsap.fromTo(lbFig, { y: 40, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .9 });
      }
    },
    onClose: function (done) {
      if (reduced) return done();
      gsap.to(lbFig, { y: 30, opacity: 0, duration: .35, ease: 'power2.in' });
      gsap.to(qs('.lightbox__scrim', lbEl), { opacity: 0, duration: .4, delay: .1, onComplete: done });
    }
  });

  (function strip() {
    var strip = qs('[data-strip]');
    var dragged = false;
    if (!reduced) {
      Draggable.create(strip, {
        type: 'x',
        inertia: true,
        bounds: { minX: -(strip.scrollWidth - window.innerWidth * .9), maxX: 0 },
        dragClickables: true,
        onPress: function () { dragged = false; },
        onDrag: function () { dragged = true; },
        onThrowUpdate: function () { dragged = true; }
      });
    }
    strip.addEventListener('click', function (e) {
      var b = e.target.closest('[data-post]');
      if (!b || dragged) return;
      lightbox.open(+b.getAttribute('data-post'), b);
    });
  })();

  /* ---------------------------------------------------------
     Hero: fronds, light, parallax
     --------------------------------------------------------- */
  (function fronds() {
    var svg = qs('.hero__fronds');
    var NS = 'http://www.w3.org/2000/svg';
    var specs = [
      { p0: [-40, 110], p1: [280, 30], p2: [660, 230], n: 36, len: 170, w: 13 },
      { p0: [-60, 330], p1: [260, 280], p2: [560, 560], n: 30, len: 150, w: 12 },
      { p0: [140, -60], p1: [350, 120], p2: [430, 460], n: 26, len: 130, w: 11 }
    ];
    function bez(a, b, c, t) { var u = 1 - t; return u * u * a + 2 * u * t * b + t * t * c; }
    specs.forEach(function (s, k) {
      var g = document.createElementNS(NS, 'g');
      var d = 'M' + s.p0[0] + ',' + s.p0[1] + ' Q' + s.p1[0] + ',' + s.p1[1] + ' ' + s.p2[0] + ',' + s.p2[1];
      var stem = document.createElementNS(NS, 'path');
      stem.setAttribute('d', d);
      stem.setAttribute('fill', 'none');
      stem.setAttribute('stroke', 'currentColor');
      stem.setAttribute('stroke-width', '5');
      stem.style.color = '#020D08';
      g.appendChild(stem);
      var leaves = '';
      for (var i = 2; i < s.n; i++) {
        var t = i / s.n;
        var x = bez(s.p0[0], s.p1[0], s.p2[0], t), y = bez(s.p0[1], s.p1[1], s.p2[1], t);
        var x2 = bez(s.p0[0], s.p1[0], s.p2[0], t + .01), y2 = bez(s.p0[1], s.p1[1], s.p2[1], t + .01);
        var ang = Math.atan2(y2 - y, x2 - x);
        var L = s.len * (1 - t * .7) * (.75 + .25 * Math.sin(t * 9 + k));
        [1, -1].forEach(function (side) {
          var a = ang + side * (1.05 - t * .45) + .18;
          var tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L + L * .18;
          var mx = (x + tx) / 2, my = (y + ty) / 2;
          var nx = -Math.sin(a) * s.w * (1 - t * .5), ny = Math.cos(a) * s.w * (1 - t * .5);
          leaves += 'M' + x.toFixed(1) + ',' + y.toFixed(1) +
            ' Q' + (mx + nx).toFixed(1) + ',' + (my + ny).toFixed(1) + ' ' + tx.toFixed(1) + ',' + ty.toFixed(1) +
            ' Q' + (mx - nx).toFixed(1) + ',' + (my - ny).toFixed(1) + ' ' + x.toFixed(1) + ',' + y.toFixed(1) + 'Z';
        });
      }
      var lp = document.createElementNS(NS, 'path');
      lp.setAttribute('d', leaves);
      g.appendChild(lp);
      svg.appendChild(g);
      if (!reduced) {
        gsap.to(g, { rotation: k % 2 ? -1.6 : 1.8, svgOrigin: s.p0[0] + ' ' + s.p0[1], duration: 5 + k * 1.3,
                     ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
    });
  })();

  if (!reduced) {
    var hero = qs('.hero');
    var glow = qs('.hero__glow');
    var prods = qsa('.prod');
    var fronds = qs('.hero__fronds');
    gsap.set(glow, { '--gx': 22, '--gy': 18 });
    var gx = gsap.quickTo(glow, '--gx', { duration: 1.6, ease: 'power3.out' });
    var gy = gsap.quickTo(glow, '--gy', { duration: 1.6, ease: 'power3.out' });
    var fx = gsap.quickTo(fronds, 'x', { duration: 2, ease: 'power3.out' });
    var fy = gsap.quickTo(fronds, 'y', { duration: 2, ease: 'power3.out' });
    var px = prods.map(function (p) { return gsap.quickTo(p, 'x', { duration: 1.4, ease: 'power3.out' }); });
    hero.addEventListener('mousemove', function (e) {
      var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
      gx(22 + nx * 22); gy(18 + ny * 20);
      fx(nx * -26); fy(ny * -16);
      prods.forEach(function (p, i) { px[i](nx * (p.classList.contains('prod--back') ? 7 : 15)); });
    });
    // gentle scroll-away: products sink, title drifts
    gsap.to('.hero__inner', { yPercent: -18, opacity: .2, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.counter', { yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------------------------------------------------------
     Header: solid after the hero, hides on the way down
     (created after the pinned section so positions include its spacer)
     --------------------------------------------------------- */
  function header() {
    var hdr = qs('[data-hdr]');
    ScrollTrigger.create({
      start: function () { return window.innerHeight - 90; },
      end: 'max',
      onUpdate: function (self) {
        hdr.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > window.innerHeight);
      },
      onToggle: function (self) { hdr.classList.toggle('is-solid', self.isActive); }
    });
    qsa('.hdr__nav a').forEach(function (a) {
      var sec = qs(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: function (self) { a.classList.toggle('is-active', self.isActive); } });
    });
  }

  /* ---------------------------------------------------------
     Scroll storytelling
     --------------------------------------------------------- */
  function sectionReveals() {
    // headings unmask line by line (one consistent treatment for titles)
    qsa('.menu__title, .visit__title, .crew__title, .gram__title, .premix__title, .moments__title, .reviews__stat, .ftr__line').forEach(function (h) {
      SplitText.create(h, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 110, stagger: .08, duration: 1.3,
            scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
        }
      });
    });

    // story statement fills with ink as you read
    var st = qs('[data-fill]');
    var split = SplitText.create(st, { type: 'words', wordsClass: 'word' });
    gsap.to(split.words, {
      color: 'rgba(43, 27, 18, 1)', stagger: .12, ease: 'none',
      scrollTrigger: { trigger: st, start: 'top 78%', end: 'bottom 42%', scrub: .6 }
    });
    qsa('.pill', st).forEach(function (p) {
      gsap.fromTo(p, { scale: .2, rotate: -12 }, { scale: 1, rotate: 0, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'top 55%', scrub: .6 } });
    });

    // images: wipe up into their frames, then drift
    qsa('.story__media, .premix__media, [data-reveal-img]').forEach(function (m) {
      gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut',
        scrollTrigger: { trigger: m, start: 'top 88%', once: true } });
    });
    qsa('[data-parallax]').forEach(function (m) {
      var img = qs('img', m);
      var dir = parseFloat(m.getAttribute('data-parallax')) < 0 ? -1 : 1;
      gsap.fromTo(img, { yPercent: dir > 0 ? -14 : 0 }, { yPercent: dir > 0 ? 0 : -14, ease: 'none',
        scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // crew columns drift at slightly different speeds
    qsa('.crew__fig').forEach(function (f, i) {
      gsap.fromTo(f, { y: 40 + (i % 3) * 30 }, { y: -(20 + (i % 2) * 40), ease: 'none',
        scrollTrigger: { trigger: '.crew__row', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Instagram strip drifts with the page
    gsap.fromTo('.gram__viewport', { x: 120 }, { x: -160, ease: 'none',
      scrollTrigger: { trigger: '.gram', start: 'top bottom', end: 'bottom top', scrub: true } });

    // reviewer count
    var n = qs('[data-count]');
    var obj = { v: 0 };
    gsap.to(obj, { v: +n.getAttribute('data-count'), duration: 1.8, ease: 'power2.out', snap: { v: 1 },
      onUpdate: function () { n.textContent = obj.v; },
      scrollTrigger: { trigger: n, start: 'top 85%', once: true } });

    // first quote
    var q = qs('.quote blockquote');
    SplitText.create(q, { type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: function (self) {
        return gsap.from(self.lines, { yPercent: 105, stagger: .07, duration: 1.2,
          scrollTrigger: { trigger: q, start: 'top 85%', once: true } });
      } });

    // footer wordmark rises letter by letter
    gsap.from('.ftr__word span', { yPercent: 100, stagger: .05, duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: '.ftr__word', start: 'top 95%', once: true } });

    // rows of the first menu category
    gsap.from('.menu__list .row', { y: 26, opacity: 0, stagger: .04, duration: 1,
      scrollTrigger: { trigger: '.menu__list', start: 'top 85%', once: true } });
  }

  function moments() {
    var section = qs('.moments');
    var track = qs('[data-track]');
    var bar = qs('[data-progress]');
    function distance() { return Math.max(0, track.scrollWidth - window.innerWidth); }
    var tween = gsap.to(track, {
      x: function () { return -distance(); },
      ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: function () { return '+=' + distance(); },
        pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (self) { gsap.set(bar, { scaleX: self.progress }); }
      }
    });
    qsa('.moment', track).forEach(function (m) {
      var img = qs('.moment__img img', m);
      gsap.fromTo(img, { xPercent: -9 }, { xPercent: 9, ease: 'none',
        scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(qsa('.moment__body > *', m), { y: 40, opacity: 0, stagger: .1, duration: 1.2,
        scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 70%', once: true } });
    });
  }

  /* ---------------------------------------------------------
     Cursor + magnetic buttons
     --------------------------------------------------------- */
  (function cursor() {
    if (reduced || window.matchMedia('(hover: none)').matches) return;
    var el = qs('.cursor');
    var label = qs('.cursor__label', el);
    var cx = gsap.quickTo(el, 'x', { duration: .45, ease: 'power3.out' });
    var cy = gsap.quickTo(el, 'y', { duration: .45, ease: 'power3.out' });
    var last = { x: -100, y: -100 };
    function hoverState(node) {
      var t = node && node.closest && node.closest('[data-cursor]');
      if (t) { label.textContent = t.getAttribute('data-cursor'); el.classList.add('is-view'); }
      else el.classList.remove('is-view');
    }
    window.addEventListener('mousemove', function (e) {
      el.classList.add('is-on');
      last.x = e.clientX; last.y = e.clientY;
      cx(e.clientX); cy(e.clientY);
      hoverState(e.target);
    });
    // the page can move under a still pointer (wheel scrolling), so re-check what's beneath it
    window.addEventListener('scroll', function () { hoverState(document.elementFromPoint(last.x, last.y)); }, { passive: true });
    document.addEventListener('mouseleave', function () { el.classList.remove('is-on'); });
    resetCursor = function () { el.classList.remove('is-view'); };
  })();

  (function magnetic() {
    if (reduced || window.matchMedia('(hover: none)').matches) return;
    qsa('[data-magnetic]').forEach(function (b) {
      var mx = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' });
      var my = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .22);
        my((e.clientY - r.top - r.height / 2) * .32);
      });
      b.addEventListener('mouseleave', function () {
        gsap.to(b, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .4)', overwrite: true });
      });
    });
  })();

  /* ---------------------------------------------------------
     Intro: the mark draws, the curtain lifts, drinks rise onto the counter
     --------------------------------------------------------- */
  function intro() {
    var introEl = qs('.intro');
    var path = qs('.intro__path');
    path.setAttribute('d', window.COFFEUR_MARK_PATH || '');
    var heroLines = qsa('.hero__line > span');
    var prodsAll = qsa('.prod');

    function finish() {
      document.body.classList.remove('is-intro');
      introEl.remove();
      gsap.set('.hdr', { clearProps: 'transform,opacity' }); // let the CSS hide/show classes take over
      if (lenis) lenis.start();
      ScrollTrigger.refresh();
    }

    if (reduced) { finish(); return; }
    if (lenis) lenis.stop();

    var len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(heroLines, { yPercent: 110 });
    gsap.set('.hero__aside', { opacity: 0, y: 30 });
    gsap.set(prodsAll, { yPercent: 104 });
    gsap.set('.hdr', { yPercent: -100, opacity: 0 });
    gsap.set('.counter__plaque', { opacity: 0, y: 14 });

    var tl = gsap.timeline({ onComplete: finish });
    tl.to(path, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' })
      .to('.intro__word', { opacity: 1, letterSpacing: '.75em', duration: 1.2, ease: 'power2.out' }, .35)
      .to(path, { fillOpacity: 1, strokeOpacity: 0, duration: .55, ease: 'power2.out' }, 1.25)
      .to('.intro__mark', { scale: .82, opacity: 0, duration: .6, ease: 'power3.in' }, 1.95)
      .to('.intro__word', { opacity: 0, duration: .4 }, 1.95)
      .to(introEl, { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, 2.2)
      .to(heroLines, { yPercent: 0, stagger: .12, duration: 1.5 }, 2.75)
      .to(prodsAll, { yPercent: 0, stagger: { each: .1, from: 'center' }, duration: 1.6, ease: 'expo.out' }, 2.85)
      .to('.hero__aside', { opacity: 1, y: 0, duration: 1.2 }, 3.15)
      .to('.counter__plaque', { opacity: 1, y: 0, duration: 1 }, 3.3)
      .to('.hdr', { yPercent: 0, opacity: 1, duration: 1.2 }, 3.2);

    // a click or key press skips ahead
    function skip() { tl.timeScale(5); window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); }
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
  }

  /* ---------------------------------------------------------
     Boot (after fonts so line splits measure correctly)
     --------------------------------------------------------- */
  function boot() {
    moveInk(qs('.tab[aria-selected="true"]', tabsEl), true);
    if (!reduced) {
      moments();
      sectionReveals();
      header();
    } else {
      header();
      gsap.set('[data-fill] .word', { color: 'rgba(43,27,18,1)' });
    }
    intro();
  }
  if (reduced) {
    // split for consistency, then fill immediately
    SplitText.create(qs('[data-fill]'), { type: 'words', wordsClass: 'word' });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

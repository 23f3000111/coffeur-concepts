/* Small helpers shared by both directions. Plain script (file:// safe). */
window.C = (function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function icon(name, cls) {
    return '<svg class="i ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  /* Lenis smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync */
  function initLenis() {
    if (reduced || !window.Lenis) return null;
    var lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  /* Anchor links scroll smoothly through Lenis when it is running */
  function smoothAnchors(lenis, offset) {
    qsa('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = qs(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: offset || 0, duration: 1.4 });
        else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* Accessible dialog: focus trap, Esc to close, focus returns to the opener */
  function dialog(el, opts) {
    opts = opts || {};
    var lastFocus = null;
    var isOpen = false;
    function focusables() {
      return qsa('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', el)
        .filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function open(payload, opener) {
      lastFocus = opener || document.activeElement;
      isOpen = true;
      el.hidden = false;
      el.setAttribute('aria-hidden', 'false');
      document.addEventListener('keydown', onKey);
      if (opts.lenis) opts.lenis.stop();
      if (opts.onOpen) opts.onOpen(payload);
      var f = qs('[data-autofocus]', el) || focusables()[0];
      if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60);
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      document.removeEventListener('keydown', onKey);
      var done = function () {
        el.hidden = true;
        el.setAttribute('aria-hidden', 'true');
        if (opts.lenis) opts.lenis.start();
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      };
      if (opts.onClose) opts.onClose(done); else done();
    }
    qsa('[data-close]', el).forEach(function (b) { b.addEventListener('click', close); });
    return { open: open, close: close, get isOpen() { return isOpen; } };
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  return { reduced: reduced, qs: qs, qsa: qsa, icon: icon, initLenis: initLenis,
           smoothAnchors: smoothAnchors, dialog: dialog, clamp: clamp };
})();

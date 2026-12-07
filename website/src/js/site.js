/**
 * Runs on every page: smooth scrolling, header behaviour, mobile menu, counters, video dialog,
 * review mode and the chat assistant. Page features load on demand when their markup is present.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');

/* ---------- Smooth scroll ---------- */
export let lenis = null;
function initScroll() {
  if (reducedMotion) return;
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToTarget(target, { offset } = {}) {
  const header = document.querySelector('[data-header]');
  const top = offset ?? -((header?.offsetHeight || 0) + 16);
  if (lenis) lenis.scrollTo(target, { offset: top, duration: 1.2 });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (typeof target === 'number') window.scrollTo({ top: target });
    else if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + top });
  }
}

function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    if (url.search !== location.search) history.replaceState(null, '', url.pathname + url.search + url.hash);
    else history.replaceState(null, '', url.hash);
    scrollToTarget(el);
    el.dispatchEvent(new CustomEvent('coffeur:navigate', { bubbles: true, detail: { url } }));
    if (el.matches('main, section, [tabindex]') === false) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });
  // Arriving with a hash: wait for layout (fonts, story height) then land precisely.
  if (location.hash.length > 1) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) window.addEventListener('load', () => setTimeout(() => scrollToTarget(el, { offset: -((document.querySelector('[data-header]')?.offsetHeight || 0) + 16) }), 60), { once: true });
  }
}

/* ---------- Header ---------- */
function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const menuOpen = root.classList.contains('has-menu-open');
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!menuOpen && y > 400 && goingDown) header.classList.add('is-hidden');
    if (goingUp || y < 400) header.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  onScroll();
}

/* ---------- Mobile menu ---------- */
function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!toggle || !menu) return;
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    root.classList.toggle('has-menu-open', open);
    document.querySelector('[data-header]')?.classList.remove('is-hidden');
    if (open) {
      lenis?.stop();
      menu.querySelector('a')?.focus();
    } else {
      lenis?.start();
    }
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 1181px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

/* ---------- Counters (numbers count up once, when first seen) ---------- */
export function countUp(el, { duration = 1.6 } = {}) {
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end) || reducedMotion) return;
  // Rebuild as [number text][suffix] with DOM nodes, keeping any <sup> the markup already has.
  const sup = el.querySelector('sup');
  const num = document.createTextNode('');
  el.replaceChildren(num, sup ?? document.createTextNode(el.dataset.suffix || ''));
  const plain = 'plain' in el.dataset;
  const obj = { v: plain ? Math.max(0, end - 12) : 0 };
  gsap.to(obj, {
    v: end,
    duration,
    ease: 'power3.out',
    onUpdate: () => {
      num.data = String(Math.round(obj.v));
    }
  });
}
function initCounters() {
  const els = document.querySelectorAll('[data-stats] [data-count]');
  if (!els.length || reducedMotion) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        countUp(e.target);
      }
    },
    { threshold: 0.6 }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Dialogs (video reels, photos) ---------- */
export function openDialog(dialog) {
  lenis?.stop();
  dialog.showModal();
  dialog.addEventListener(
    'close',
    () => {
      lenis?.start();
    },
    { once: true }
  );
}
function initDialogs() {
  document.addEventListener('click', (e) => {
    const close = e.target.closest('[data-dialog-close]');
    if (close) close.closest('dialog')?.close();
    const dlg = e.target.closest('dialog');
    if (dlg && e.target === dlg) dlg.close(); // click on the backdrop
  });
  const videoDialog = document.querySelector('[data-video-dialog]');
  if (videoDialog) {
    const video = videoDialog.querySelector('video');
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-reel]');
      if (!btn) return;
      video.src = btn.dataset.reel;
      video.poster = btn.dataset.poster || '';
      videoDialog.setAttribute('aria-label', btn.dataset.reelTitle || 'Video');
      openDialog(videoDialog);
      video.play().catch(() => {});
    });
    videoDialog.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    });
  }
}

/* ---------- Review mode: ?review outlines placeholder content ---------- */
function initReview() {
  if (!new URLSearchParams(location.search).has('review')) return;
  root.classList.add('review');
  const n = document.querySelectorAll('[data-placeholder]').length;
  const note = document.createElement('div');
  note.className = 'review-banner';
  note.setAttribute('role', 'status');
  note.textContent = `Review mode: ${n} item${n === 1 ? '' : 's'} on this page (dashed outline) need Coffeur's approval or real content before launch.`;
  document.body.append(note);
}

/* ---------- Boot ---------- */
export function boot() {
  initScroll();
  initAnchors();
  initHeader();
  initMenu();
  initCounters();
  initDialogs();
  initReview();
  if (document.querySelector('[data-chat]')) import('./chat.js').then((m) => m.initChat());
  if (document.querySelector('[data-form]')) import('./forms.js').then((m) => m.initForms());
  if (document.querySelector('[data-menu-grid]')) import('./menu.js').then((m) => m.initMenuPage());
  if (document.querySelector('[data-reel-filter], [data-photo]')) import('./media.js').then((m) => m.initMediaPage());
}

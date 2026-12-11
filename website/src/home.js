/**
 * Home page: everything from main.js, plus the three parts the client asked for after seeing zuscoffee.com (Dec 2026):
 *  - the hero's brand film, full screen behind the headline;
 *  - the photo chapters, which slide up over each other as the page scrolls (CSS; this file only fades their words in);
 *  - "Our journey", which stays on screen while the page's scroll moves its cards sideways, and ends on the 3D map of
 *    Malaysia that roasted beans gather into (three/story.js).
 *
 * Performance budget (the site used to stall integrated graphics): native scrolling (nothing here listens to the wheel
 * or touch; the sideways move is computed from the scroll position), one video at a time (the film pauses once the
 * hero leaves the screen), no CSS filters or blend modes over it, nothing drawn in WebGL until the map panel comes in,
 * no environment map, and the canvas resolution adapts to the frame rate (three/quality.js).
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { boot, reducedMotion, countUp } from './js/site.js';
import { fillTip } from './js/place-tip.js';
import { webglAvailable, pickTier, detectDevice } from './three/quality.js';
import { journeyLayout, journeyScroll, mapArrival, storyProgress } from './js/journey-math.js';
import { TALL_SCREEN } from './js/screens.js';

boot();

const hero = document.querySelector('[data-hero]');
if (hero) initHeroFilm(hero);
const chapters = document.querySelector('.chapters');
if (chapters) initChapters(chapters);
const journey = document.querySelector('[data-journey]');
if (journey) initJourney(journey);

/** Run cb once the page has loaded and the main thread is idle (Safari has no requestIdleCallback). */
function whenSettled(cb) {
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

/*
 * The brand film: the wide cut on laptops, the tall cut on phones and tall windows (swapped if the window changes), loaded
 * once the page has settled so the still stays the first thing to paint, faded in once it plays, and played only while
 * the hero is on screen and the tab is visible. Reduced motion and data saver keep the still.
 */
function initHeroFilm(hero) {
  const film = hero.querySelector('[data-hero-film]');
  if (!film || reducedMotion || navigator.connection?.saveData) return;
  const tall = matchMedia(TALL_SCREEN);
  let inView = true;
  const sync = () => {
    if (!film.getAttribute('src')) return;
    if (inView && !document.hidden) film.play().catch(() => {});
    else film.pause();
  };
  const load = () => {
    film.classList.remove('is-playing');
    film.src = tall.matches ? film.dataset.srcTall : film.dataset.srcWide;
    sync();
  };
  film.addEventListener('playing', () => film.classList.add('is-playing'));
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    sync();
  }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  tall.addEventListener('change', () => film.getAttribute('src') && load());
  whenSettled(load);
}

/* Photo chapters: the words rise in and the picture eases back once a chapter is half on screen (pages.css). */
function initChapters(root) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        e.target.classList.add('is-shown');
      }
    },
    { threshold: 0.5 }
  );
  root.querySelectorAll('[data-chapter]').forEach((c) => io.observe(c));
  root.classList.add('is-ready');
}

/*
 * Our journey. Pinned mode (not with reduced motion): the section is made as tall as the track's sideways distance plus
 * a screen and a short hold, the stage stays on screen (sticky), and each scroll position moves the track left by the
 * same distance (js/journey-math.js). As the map panel comes in, the 3D beans gather into the map, and the outlet pins
 * light up during the hold. Without the pinned mode the track is a row you can swipe and the map is the SVG one.
 */
function initJourney(section) {
  const stage = section.querySelector('.journey__stage');
  const track = section.querySelector('[data-journey-track]');
  const mapPanel = section.querySelector('[data-journey-map]');
  const bar = section.querySelector('.journey__bar span');
  const canvas = section.querySelector('[data-story-canvas]');
  const pinned = !reducedMotion;
  const use3D = pinned && Boolean(canvas) && webglAvailable();
  if (use3D) document.documentElement.classList.add('story-live');
  else canvas?.remove();

  let layout = { distance: 0, holdPx: 0, height: 0 };
  let top = 0;
  let inView = false;
  let render = false;
  let progress3D = storyProgress(0, 0);
  let story = null; // set once the scene is built and its shaders are compiled
  let loading = false;

  /* Count the figures up once their card is half on screen (works through the track's transform). */
  const counters = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        counters.unobserve(e.target);
        e.target.querySelectorAll('[data-count]').forEach((el) => countUp(el, { duration: 1.4 }));
      }
    },
    { threshold: 0.5 }
  );
  section.querySelectorAll('.journey__facts, .journey__card--goal').forEach((el) => counters.observe(el));

  /*
   * The 3D scene is built once the page has settled, or as soon as the journey comes near, whichever is first; the
   * work is split into separate tasks (load the code, then build), so the page never freezes for long.
   */
  function load3D() {
    if (loading || !use3D) return;
    loading = true;
    import('./three/story.js')
      .then((mod) => new Promise((resolve) => setTimeout(() => resolve(mod))))
      .then(({ createStory }) => {
        const s = createStory(canvas, { tier: pickTier(detectDevice()) });
        return s.ready.then(() => s);
      })
      .then((s) => {
        story = s;
        s.setProgress(progress3D);
        if (import.meta.env.DEV) window.__story = s;
        canvas.classList.add('is-ready');
        mapPanel.classList.add('has-3d');
        run3D();
      })
      .catch(() => {
        // The page still works without the 3D layer: the SVG map stays.
        canvas.remove();
        document.documentElement.classList.remove('story-live');
      });
  }
  // Draw only while the journey is on screen, the tab is visible and the map panel is coming in.
  function run3D() {
    if (!story) return;
    canvas.style.visibility = render ? '' : 'hidden';
    if (inView && render && !document.hidden) story.start();
    else story.stop();
  }
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    run3D();
  }).observe(section);
  document.addEventListener('visibilitychange', run3D);
  if (use3D) {
    whenSettled(load3D);
    new IntersectionObserver(([e]) => e.isIntersecting && load3D(), { rootMargin: '0px 0px 100% 0px' }).observe(section);
  }

  if (!pinned) return;

  let mapStart = 0; // the map panel's left edge within the stage, before the track moves
  function measure() {
    section.classList.add('is-pinned');
    layout = journeyLayout({ trackWidth: track.scrollWidth, viewportWidth: innerWidth, viewportHeight: stage.offsetHeight });
    section.style.height = `${layout.height}px`;
    top = section.getBoundingClientRect().top + scrollY;
    mapStart = mapPanel.offsetLeft;
  }
  function update() {
    const { shift, holdK } = journeyScroll(scrollY, top, layout);
    track.style.transform = `translate3d(${-shift}px, 0, 0)`;
    const range = layout.distance + layout.holdPx;
    bar?.style.setProperty('--p', range ? ((shift + holdK * layout.holdPx) / range).toFixed(4) : '0');
    progress3D = storyProgress(mapArrival(mapStart - shift, innerWidth), holdK);
    story?.setProgress(progress3D);
    const on = progress3D >= 0.66;
    if (on !== render) {
      render = on;
      run3D();
    }
  }

  measure();
  // Measure before ScrollTrigger works out where its triggers start and end, since measuring changes the page height.
  ScrollTrigger.addEventListener('refreshInit', measure);
  const trigger = ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: update });
  // Late fonts and images change the track's width: measure again, and let ScrollTrigger re-read the page.
  let pending = 0;
  const remeasure = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const before = layout.height;
      measure();
      if (layout.height !== before) ScrollTrigger.refresh();
      else update();
    });
  };
  new ResizeObserver(remeasure).observe(track);
  new ResizeObserver(remeasure).observe(stage);
  document.fonts?.ready.then(remeasure);
  update();

  /*
   * Keyboard focus on something in the track (the map's buttons, the SVG beans) must not scroll the stage sideways,
   * which pages.css prevents with overflow: clip; instead, scroll the page to where that panel is in view.
   */
  track.addEventListener('focusin', (e) => {
    stage.scrollLeft = 0; // browsers without overflow: clip
    const panel = e.target.closest('.journey__map, .journey__card, .journey__intro');
    if (!panel) return;
    const want = Math.min(Math.max(panel.offsetLeft - (innerWidth - panel.offsetWidth) / 2, 0), layout.distance);
    const { shift } = journeyScroll(scrollY, top, layout);
    if (Math.abs(want - shift) > 1 || scrollY < top || scrollY > top + layout.distance + layout.holdPx) {
      window.scrollTo({ top: top + want, behavior: 'auto' });
    }
  });

  // Gentle parallax on the 3D layer.
  section.addEventListener('pointermove', (e) => {
    story?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  });
  initPinTips(section, () => (story && render ? story : null));
  if (import.meta.env.DEV) window.__journey = { trigger, get layout() { return layout; }, get progress3D() { return progress3D; } };
}

/*
 * Pop-ups for the 3D map (the client's request, Dec 2026): pointing at, or tapping, one of the glowing outlets or gold
 * rings shows the place, with a link to its map and directions. The pop-up lives outside the moving track, in screen
 * coordinates, so it can be clicked.
 */
function initPinTips(section, getStory) {
  const tip = document.createElement('div');
  tip.className = 'map-tip map-tip--fixed';
  tip.hidden = true;
  section.append(tip);
  let timer = 0;
  let shown = null;
  const nearest = (x, y) => {
    const story = getStory();
    if (!story) return null;
    let best = null;
    for (const pin of story.pinsOnScreen()) {
      const d = Math.hypot(pin.x - x, pin.y - y);
      if (d < 28 && (!best || d < best.d)) best = { ...pin, d };
    }
    return best;
  };
  const show = (pin) => {
    clearTimeout(timer);
    if (shown !== pin.place.id) fillTip(tip, pin.place);
    shown = pin.place.id;
    tip.hidden = false;
    const half = tip.offsetWidth / 2 + 8;
    tip.style.left = `${Math.min(Math.max(pin.x, half), innerWidth - half)}px`;
    tip.style.top = `${pin.y - 10}px`;
    section.style.cursor = 'pointer';
  };
  const hideSoon = () => {
    clearTimeout(timer);
    section.style.cursor = '';
    timer = setTimeout(() => {
      tip.hidden = true;
      shown = null;
    }, 260);
  };
  let frame = 0;
  section.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || tip.contains(e.target)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const pin = nearest(e.clientX, e.clientY);
      if (pin) show(pin);
      else if (shown) hideSoon();
    });
  });
  section.addEventListener('click', (e) => {
    if (tip.contains(e.target)) return;
    const pin = nearest(e.clientX, e.clientY);
    if (pin) show(pin);
  });
  tip.addEventListener('pointerenter', () => clearTimeout(timer));
  tip.addEventListener('pointerleave', hideSoon);
  addEventListener('scroll', () => !tip.hidden && hideSoon(), { passive: true });
}

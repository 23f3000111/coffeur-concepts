/**
 * Home page: everything from main.js, plus the scroll story. The story's panels scroll like a normal page over a sticky
 * stage (no pinning, no scroll-jacking): the hero video sits behind the first two panels, a photo of the Healthy Mix
 * box behind the third, and the 3D scene (three.js) gathers roasted beans into a map of Malaysia behind the last. The 3D scene is built once the page has settled, and
 * only on devices that can run it without reduced motion; without it the panels simply scroll over the green stage.
 *
 * Performance budget (the site used to stall integrated graphics): native scrolling, one video at a time, no CSS
 * filters or blend modes over it, nothing drawn in WebGL until the Healthy Mix scene, no environment map, and the canvas
 * resolution adapts to the frame rate (see three/quality.js).
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { boot, reducedMotion, countUp } from './js/site.js';
import { fillTip } from './js/place-tip.js';
import { webglAvailable, pickTier, detectDevice, smoothstep, storyPhase, scenePosition } from './three/quality.js';

boot();

const section = document.querySelector('[data-story]');
if (section) initStory(section);

/*
 * The hero video loads only on larger landscape screens, without reduced motion or data saver (everyone else keeps
 * the still), fades in once it is playing, and plays only while its scenes are on screen and wanted.
 * Returns a switch the scroll story uses to stop it once Healthy Mix takes over.
 */
function initFilm(film) {
  const skip = reducedMotion || navigator.connection?.saveData || matchMedia('(max-width: 759px), (max-aspect-ratio: 4/5)').matches;
  if (!film || skip) return () => {};
  film.src = film.dataset.src;
  film.addEventListener('playing', () => film.classList.add('is-playing'), { once: true });
  let inView = false;
  let wanted = true;
  const sync = () => {
    if (inView && wanted && !document.hidden) film.play().catch(() => {});
    else film.pause();
  };
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    sync();
  }).observe(section);
  document.addEventListener('visibilitychange', sync);
  return (on) => {
    if (on === wanted) return;
    wanted = on;
    sync();
  };
}

/** Run cb once the page has loaded and the main thread is idle (Safari has no requestIdleCallback). */
function whenSettled(cb) {
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

function initStory(section) {
  const media = section.querySelector('[data-story-media]');
  const product = section.querySelector('[data-story-product]');
  const stacked = matchMedia('(max-width: 759px), (max-aspect-ratio: 4/5)'); // picture on top, text below (pages.css)
  const setFilm = initFilm(section.querySelector('[data-story-film]'));
  const panels = [...section.querySelectorAll('[data-scene]')];
  const dots = [...section.querySelectorAll('.story__progress li')];
  const use3D = !reducedMotion && webglAvailable();
  const canvas = section.querySelector('[data-story-canvas]');
  if (use3D) document.documentElement.classList.add('story-live');
  else canvas?.remove();

  let story = null; // set once the scene is built and its shaders are compiled
  let loading = false;
  let inView = false;
  let phase = storyPhase(0);
  let current = -1;
  let counted = false;
  let tops = [];

  /*
   * The scene is built once the page has settled (the visitor is usually still reading the headline), or as soon as
   * they scroll towards it, whichever comes first. Nothing is drawn until the Healthy Mix scene, and the work is split
   * into separate tasks (load the code, then build), so the page never freezes for long.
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
        s.setProgress(progress());
        if (import.meta.env.DEV) window.__story = s;
        canvas.classList.add('is-ready');
        run3D();
      })
      .catch(() => {
        // The page still works without the 3D layer.
        canvas.remove();
      });
  }

  // Draw only while the story is on screen, the tab is visible and a 3D scene is showing.
  function run3D() {
    if (!story) return;
    canvas.style.visibility = phase.render3D ? '' : 'hidden';
    if (inView && phase.render3D && !document.hidden) story.start();
    else story.stop();
  }
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    run3D();
  }).observe(section);
  document.addEventListener('visibilitychange', run3D);
  if (use3D) whenSettled(load3D);

  // Panel offsets inside the story (the section is their offset parent), measured again on layout changes.
  function measure() {
    tops = panels.map((p) => p.offsetTop);
  }
  /** Story progress 0..1: panel i fills the screen at i / 3. */
  function progress() {
    if (!tops.length) measure();
    return scenePosition(-section.getBoundingClientRect().top, tops) / (panels.length - 1);
  }

  function setScene(i) {
    if (i === current) return;
    current = i;
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    if (i === 1 && !counted) {
      counted = true;
      panels[1].querySelectorAll('[data-count]').forEach((el) => countUp(el, { duration: 1.4 }));
    }
  }

  function update() {
    const p = progress();
    const next = storyPhase(p);
    if (next.load3D) load3D();
    if (next.render3D !== phase.render3D || next.video !== phase.video) {
      phase = next;
      run3D();
      setFilm(phase.video);
    }
    story?.setProgress(p);
    if (media) {
      // The hero leads the first two panels, easing in a little, then gives way to Healthy Mix and the map.
      const out = smoothstep(0.4, 0.52, p);
      media.style.opacity = String(1 - out);
      media.style.visibility = out >= 1 ? 'hidden' : '';
      media.style.setProperty('--zoom', (1 + 0.06 * smoothstep(0, 0.5, p)).toFixed(4));
    }
    if (product) {
      // The Healthy Mix photo takes over from the video, then gives way to the beans that gather into the map. On phones
      // the text scrolls across the picture, so it shows only while the Healthy Mix panel sits near its resting place.
      const [a, b, c, d] = stacked.matches ? [0.54, 0.63, 0.71, 0.78] : [0.42, 0.54, 0.74, 0.84];
      const shown = smoothstep(a, b, p) * (1 - smoothstep(c, d, p));
      product.style.opacity = shown.toFixed(3);
      product.style.visibility = shown <= 0.001 ? 'hidden' : 'visible'; // hidden by default in CSS (no JavaScript)
      product.style.setProperty('--zoom', (1 + 0.05 * smoothstep(0.42, 0.84, p)).toFixed(4));
    }
    setScene(Math.round(p * (panels.length - 1)));
  }

  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: () => (measure(), update()) });
  measure();
  update();

  // Gentle parallax on the 3D layer.
  section.addEventListener('pointermove', (e) => {
    story?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  });
  initPinTips(section, () => (story && phase.render3D ? story : null));
}

/*
 * Pop-ups for the 3D map (the client's request, Dec 2026): pointing at, or tapping, one of the glowing outlets or gold
 * rings shows the place, with a link to its map and directions. The pop-up lives outside the stage, so it can be
 * clicked above the scrolling panels.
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

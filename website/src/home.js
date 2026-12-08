/**
 * Home page: everything from main.js, plus the scroll story. The hero is a still and a looping video; the 3D scene
 * (three.js) is built once the page has settled, and only on devices that can run it without reduced motion.
 * Without it the story stays a simple, stacked set of panels over the hero still.
 *
 * Performance budget (the site used to stall integrated graphics): one video at a time, no CSS filters or blend
 * modes over it, nothing drawn in WebGL until the Healthy Mix scene, no environment map, and the canvas resolution
 * adapts to the frame rate (see three/quality.js).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { boot, reducedMotion, countUp, scrollToTarget } from './js/site.js';
import { webglAvailable, pickTier, detectDevice, smoothstep, storyPhase } from './three/quality.js';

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
  const setFilm = initFilm(section.querySelector('[data-story-film]'));
  if (reducedMotion || !webglAvailable()) return;

  document.documentElement.classList.add('story-live');
  const canvas = section.querySelector('[data-story-canvas]');
  const panels = [...section.querySelectorAll('[data-scene]')];
  const dots = [...section.querySelectorAll('.story__progress li')];
  let story = null; // set once the scene is built and its shaders are compiled
  let loading = false;
  let inView = false;
  let phase = storyPhase(0);
  let current = 0;
  let counted = false;
  dots[0]?.classList.add('is-active');
  panels[0]?.classList.add('is-active');

  /*
   * The scene is built once the page has settled (the visitor is usually still reading the headline), or as soon as
   * they scroll into the story, whichever comes first. Nothing is drawn until the Healthy Mix scene, and the work is
   * split into separate tasks (load the code, then build), so the page never freezes for long.
   */
  function load3D() {
    if (loading) return;
    loading = true;
    import('./three/story.js')
      .then((mod) => new Promise((resolve) => setTimeout(() => resolve(mod))))
      .then(({ createStory }) => {
        const s = createStory(canvas, { tier: pickTier(detectDevice()) });
        return s.ready.then(() => s);
      })
      .then((s) => {
        story = s;
        s.setProgress(trigger.progress);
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
    canvas.style.visibility = phase.render3D ? '' : 'hidden';
    if (!story) return;
    if (inView && phase.render3D && !document.hidden) story.start();
    else story.stop();
  }
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    run3D();
  }).observe(section);
  document.addEventListener('visibilitychange', run3D);
  whenSettled(load3D);

  function show(i) {
    const prev = panels[current];
    const next = panels[i];
    current = i;
    prev.classList.remove('is-active');
    next.classList.add('is-active');
    gsap.to(prev, { opacity: 0, y: -18, duration: 0.4, ease: 'power2.in', overwrite: true });
    gsap.fromTo(next, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.18, ease: 'power3.out', overwrite: true });
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    if (i === 1 && !counted) {
      counted = true;
      next.querySelectorAll('[data-count]').forEach((el) => countUp(el, { duration: 1.4 }));
    }
  }

  function update(p) {
    const next = storyPhase(p);
    if (next.load3D) load3D();
    if (next.render3D !== phase.render3D || next.video !== phase.video) {
      phase = next;
      run3D();
      setFilm(phase.video);
    }
    story?.setProgress(p);
    if (media) {
      // The hero leads the first two scenes, easing in a little, then gives way to Healthy Mix and the map.
      const out = smoothstep(0.32, 0.42, p);
      media.style.opacity = String(1 - out);
      media.style.visibility = out >= 1 ? 'hidden' : '';
      media.style.transform = `scale(${(1 + 0.06 * smoothstep(0, 0.42, p)).toFixed(4)})`;
    }
    const i = Math.min(3, Math.floor(p * 4));
    if (i !== current) show(i);
  }

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => update(self.progress)
  });
  update(trigger.progress);

  // Keyboard users: tabbing into a panel that is not showing scrolls the story to it.
  section.addEventListener('focusin', (e) => {
    const panel = e.target.closest('[data-scene]');
    if (!panel) return;
    const i = Number(panel.dataset.scene);
    if (i === current) return;
    const range = section.offsetHeight - innerHeight;
    scrollToTarget(section.offsetTop + range * ((i + 0.5) / 4), { offset: 0 });
  });

  // Gentle parallax on the 3D layer.
  section.addEventListener('pointermove', (e) => {
    story?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  });
}

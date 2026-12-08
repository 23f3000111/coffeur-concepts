/**
 * Home page: everything from main.js, plus the scroll story. The 3D scene (three.js) only loads when the
 * device can run it and the visitor has not asked for reduced motion; otherwise the story stays a simple,
 * stacked set of panels over a still of the café film.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { boot, reducedMotion, countUp, scrollToTarget } from './js/site.js';
import { webglAvailable, pickTier, detectDevice, smoothstep } from './three/quality.js';

boot();

const section = document.querySelector('[data-story]');
if (section) initStory(section);

function initFilm(film) {
  const tall = matchMedia('(max-aspect-ratio: 4/5)').matches;
  if (tall && film.dataset.posterTall) film.poster = film.dataset.posterTall;
  const saveData = navigator.connection?.saveData;
  if (reducedMotion || saveData) return;
  film.src = tall ? film.dataset.srcTall : film.dataset.srcWide;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) film.play().catch(() => {});
    else film.pause();
  });
  io.observe(section);
}

/* The generated coffee loop: plays while the hero is on screen; reduced motion keeps its still poster. */
function initVisual(wrap) {
  const video = wrap.querySelector('video');
  if (reducedMotion || navigator.connection?.saveData) return;
  video.src = video.dataset.src;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && wrap.style.visibility !== 'hidden') video.play().catch(() => {});
    else video.pause();
  });
  io.observe(section);
}

function initStory(section) {
  const film = section.querySelector('[data-story-film]');
  if (film) initFilm(film);
  const visual = section.querySelector('[data-story-visual]');
  if (visual) initVisual(visual);
  if (reducedMotion || !webglAvailable()) return;

  document.documentElement.classList.add('story-live');
  const canvas = section.querySelector('[data-story-canvas]');
  const panels = [...section.querySelectorAll('[data-scene]')];
  const dots = [...section.querySelectorAll('.story__progress li')];
  let story = null;
  let current = 0;
  let counted = false;
  dots[0]?.classList.add('is-active');
  panels[0]?.classList.add('is-active');

  import('./three/story.js')
    .then(({ createStory }) => {
      story = createStory(canvas, { tier: pickTier(detectDevice()) });
      if (import.meta.env.DEV) window.__story = story;
      story.ready.then(() => canvas.classList.add('is-ready'));
      story.setProgress(trigger.progress);
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? story.start() : story.stop()));
      io.observe(section);
      document.addEventListener('visibilitychange', () => (document.hidden ? story.stop() : story.start()));
    })
    .catch(() => {
      // The page still works without the 3D layer.
      canvas.remove();
    });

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

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate(self) {
      story?.setProgress(self.progress);
      if (visual) {
        // The coffee visual leads scenes 1–2, then makes way for Healthy Mix and the map.
        const p = self.progress;
        const out = smoothstep(0.38, 0.5, p);
        const video = visual.querySelector('video');
        visual.style.opacity = String(1 - out);
        // Scale the video, not the wrapper: the wrapper's CSS transform does the centring.
        gsap.set(video, { scale: 1 + 0.08 * smoothstep(0.05, 0.4, p) });
        if (out >= 1 && !video.paused) video.pause();
        else if (out < 1 && video.paused && video.src) video.play().catch(() => {});
        visual.style.visibility = out >= 1 ? 'hidden' : '';
      }
      const i = Math.min(3, Math.floor(self.progress * 4));
      if (i !== current) show(i);
    }
  });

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

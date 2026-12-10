/**
 * Rendering budgets for the home story, and the maths that maps scroll progress to scenes.
 * No three.js imports here, so it runs under node:test.
 */
/*
 * Budgets measured on integrated graphics (Dec 2026): at 2x pixel density the full-screen canvas drew 5 million
 * pixels a frame and the bean map fell to 44 fps, so no tier goes above 1.5x and the scene adapts at runtime.
 * No tier uses a generated (PMREM) environment map: compiling its blur shader blocked the page for ~0.8 s on a
 * first visit, for a difference in gloss that is hard to see. Direct lights do the work instead.
 */
export const TIERS = {
  high: { maxDpr: 1.5, antialias: true, beanSegments: 22, freeBeans: 40, mapBeans: 340 },
  medium: { maxDpr: 1.25, antialias: true, beanSegments: 22, freeBeans: 32, mapBeans: 260 },
  low: { maxDpr: 1, antialias: false, beanSegments: 14, freeBeans: 22, mapBeans: 160 }
};

const round2 = (x) => Math.round(x * 100) / 100;

/**
 * Next canvas pixel ratio from the median frame time of the last window. Slow (under ~45 fps): drop 20% and lower
 * the ceiling, so a level that was too slow is not tried again. Keeping pace with a 60 Hz display: creep back up
 * towards the ceiling (rAF never runs faster than the display, so "at refresh rate" is the only headroom signal).
 */
export function adaptPixelRatio({ ratio, ceiling }, frameMs, min) {
  if (frameMs > 22) {
    const next = Math.max(min, round2(ratio * 0.8));
    return { ratio: next, ceiling: Math.max(next, round2(ratio - 0.05)) };
  }
  if (frameMs < 18 && ratio < ceiling) return { ratio: Math.min(ceiling, round2(ratio + 0.1)), ceiling };
  return { ratio, ceiling };
}

/** Median of a list of numbers: one long stall (a garbage collection, a tab switch) does not skew it. */
export function median(list) {
  const a = [...list].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/**
 * What the home story needs at scroll progress p (0..1, see scenePosition): the hero video plays while the welcome and
 * journey panels are up, a product photo takes the Healthy Mix panel, the 3D scene draws only once the beans start
 * gathering for the map, and scrolling this far builds it if the idle-time build has not yet.
 */
export function storyPhase(p) {
  return { video: p < 0.52, render3D: p >= 0.7, load3D: p >= 0.08 };
}

/**
 * The story's four panels scroll like a normal page over a sticky background. tops are the panels' offsets from the top
 * of the story; the result is a continuous panel index (1.5 = halfway from panel 1 to panel 2), clamped to 0..last.
 */
export function scenePosition(y, tops) {
  if (y <= tops[0]) return 0;
  for (let i = 0; i < tops.length - 1; i++) {
    if (y < tops[i + 1]) return i + (y - tops[i]) / (tops[i + 1] - tops[i]);
  }
  return tops.length - 1;
}

/** @param {{dpr:number, cores:number, mem:number, mobile:boolean, webgl2:boolean, width:number}} d */
export function pickTier({ cores = 4, mem = 4, mobile = false, webgl2 = true, width = 1280 }) {
  if (!webgl2) return 'low';
  if (mobile && (cores <= 4 || mem <= 3)) return 'low';
  if (mobile || cores <= 6 || width < 1100) return 'medium';
  return 'high';
}

/** Read the device for pickTier (browser only). */
export function detectDevice() {
  const c = document.createElement('canvas');
  const webgl2 = Boolean(c.getContext('webgl2'));
  return {
    dpr: window.devicePixelRatio || 1,
    cores: navigator.hardwareConcurrency || 4,
    mem: navigator.deviceMemory || 4,
    mobile: matchMedia('(pointer: coarse)').matches || window.innerWidth < 760,
    webgl2,
    width: window.innerWidth
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export const lerp = (a, b, t) => a + (b - a) * t;

/** The story has four scenes; panel i fills the screen at p = i / 3, so the hand-overs sit halfway between. */
export const SCENE_EDGES = [1 / 6, 1 / 2, 5 / 6];
const HALF = 0.06;

/** Weights of scenes 0..3 at scroll progress p; they always sum to 1. */
export function sceneWeights(p) {
  const s = SCENE_EDGES.map((e) => smoothstep(e - HALF, e + HALF, p));
  return [1 - s[0], s[0] - s[1], s[1] - s[2], s[2]];
}

/** Blend numbers or same-length arrays by scene weights. */
export function blend(values, w) {
  if (typeof values[0] === 'number') return values.reduce((acc, v, i) => acc + v * w[i], 0);
  return values[0].map((_, k) => values.reduce((acc, v, i) => acc + v[k] * w[i], 0));
}

/**
 * Rendering budgets for the home story, and the maths that maps scroll progress to scenes.
 * No three.js imports here, so it runs under node:test.
 */
export const TIERS = {
  high: { maxDpr: 2, antialias: true, physical: true, freeBeans: 46, mapBeans: 420, ribbon: [260, 24], droplets: 44, env: true },
  medium: { maxDpr: 1.5, antialias: true, physical: true, freeBeans: 36, mapBeans: 300, ribbon: [200, 18], droplets: 30, env: true },
  low: { maxDpr: 1.25, antialias: false, physical: false, freeBeans: 22, mapBeans: 180, ribbon: [140, 12], droplets: 16, env: false }
};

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

/** The story has four scenes, each a quarter of the scroll, with soft hand-overs. */
export const SCENE_EDGES = [0.25, 0.5, 0.75];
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

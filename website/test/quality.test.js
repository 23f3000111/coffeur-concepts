import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier, TIERS, sceneWeights, smoothstep } from '../src/three/quality.js';

test('a mid-range phone (mobile, 4 cores) gets the low tier', () => {
  assert.equal(pickTier({ dpr: 3, cores: 4, mem: 4, mobile: true, webgl2: true, width: 390 }), 'low');
});

test('a phone without WebGL2 gets the low tier', () => {
  assert.equal(pickTier({ dpr: 2, cores: 8, mem: 8, mobile: true, webgl2: false, width: 414 }), 'low');
});

test('a strong phone or a small laptop gets the medium tier', () => {
  assert.equal(pickTier({ dpr: 3, cores: 8, mem: 8, mobile: true, webgl2: true, width: 430 }), 'medium');
  assert.equal(pickTier({ dpr: 1, cores: 4, mem: 8, mobile: false, webgl2: true, width: 1366 }), 'medium');
});

test('a desktop with 8 cores gets the high tier', () => {
  assert.equal(pickTier({ dpr: 2, cores: 8, mem: 16, mobile: false, webgl2: true, width: 1920 }), 'high');
});

test('the low tier keeps the phone budget from the plan: at most 40 floating beans and DPR 1.5', () => {
  assert.ok(TIERS.low.freeBeans <= 40);
  assert.ok(TIERS.low.maxDpr <= 1.5);
  assert.equal(TIERS.low.physical, false);
  for (const t of Object.values(TIERS)) assert.ok(t.mapBeans >= 120, 'enough beans to read as a map');
});

test('smoothstep clamps and eases', () => {
  assert.equal(smoothstep(0, 1, -1), 0);
  assert.equal(smoothstep(0, 1, 2), 1);
  assert.equal(smoothstep(0, 1, 0.5), 0.5);
});

test('scene weights always sum to 1 and pick the right scene in the middle of each quarter', () => {
  for (let p = 0; p <= 1.0001; p += 0.01) {
    const w = sceneWeights(p);
    assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-9, `p=${p}`);
  }
  assert.deepEqual(sceneWeights(0.12).map((x) => Math.round(x)), [1, 0, 0, 0]);
  assert.deepEqual(sceneWeights(0.37).map((x) => Math.round(x)), [0, 1, 0, 0]);
  assert.deepEqual(sceneWeights(0.62).map((x) => Math.round(x)), [0, 0, 1, 0]);
  assert.deepEqual(sceneWeights(0.95).map((x) => Math.round(x)), [0, 0, 0, 1]);
});

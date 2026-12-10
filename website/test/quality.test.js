import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier, TIERS, sceneWeights, smoothstep, adaptPixelRatio, median, storyPhase, scenePosition } from '../src/three/quality.js';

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
  for (const t of Object.values(TIERS)) assert.ok(t.mapBeans >= 120, 'enough beans to read as a map');
});

test('smoothstep clamps and eases', () => {
  assert.equal(smoothstep(0, 1, -1), 0);
  assert.equal(smoothstep(0, 1, 2), 1);
  assert.equal(smoothstep(0, 1, 0.5), 0.5);
});

test('scene weights always sum to 1 and pick the scene whose panel fills the screen', () => {
  for (let p = 0; p <= 1.0001; p += 0.01) {
    const w = sceneWeights(p);
    assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-9, `p=${p}`);
  }
  // Four full-height panels scroll past: panel i fills the screen at p = i / 3.
  assert.deepEqual(sceneWeights(0.03).map((x) => Math.round(x)), [1, 0, 0, 0]);
  assert.deepEqual(sceneWeights(1 / 3).map((x) => Math.round(x)), [0, 1, 0, 0]);
  assert.deepEqual(sceneWeights(2 / 3).map((x) => Math.round(x)), [0, 0, 1, 0]);
  assert.deepEqual(sceneWeights(0.98).map((x) => Math.round(x)), [0, 0, 0, 1]);
});

test('scenePosition turns the scroll offset into a continuous panel index, whatever the panel heights', () => {
  const even = [0, 800, 1600, 2400];
  assert.equal(scenePosition(-50, even), 0);
  assert.equal(scenePosition(0, even), 0);
  assert.equal(scenePosition(400, even), 0.5);
  assert.equal(scenePosition(2400, even), 3);
  assert.equal(scenePosition(3000, even), 3);
  assert.equal(scenePosition(1300, [0, 800, 1800, 2400]), 1.5);
});

test('no tier draws the 3D layer above 1.5x pixel density (2x made the bean map drop to 44 fps)', () => {
  for (const [name, t] of Object.entries(TIERS)) assert.ok(t.maxDpr <= 1.5, `${name} maxDpr ${t.maxDpr}`);
  assert.equal(TIERS.low.maxDpr, 1);
});

test('adaptPixelRatio steps down when frames are slow and never returns to a level that was slow', () => {
  assert.deepEqual(adaptPixelRatio({ ratio: 1.5, ceiling: 1.5 }, 30, 0.75), { ratio: 1.2, ceiling: 1.45 });
  assert.deepEqual(adaptPixelRatio({ ratio: 0.8, ceiling: 1 }, 40, 0.75), { ratio: 0.75, ceiling: 0.75 }); // floor
});

test('adaptPixelRatio climbs back while frames keep pace with a 60 Hz display, up to the ceiling', () => {
  assert.deepEqual(adaptPixelRatio({ ratio: 1.2, ceiling: 1.45 }, 16.7, 0.75), { ratio: 1.3, ceiling: 1.45 });
  assert.deepEqual(adaptPixelRatio({ ratio: 1.4, ceiling: 1.45 }, 16.7, 0.75), { ratio: 1.45, ceiling: 1.45 });
  assert.deepEqual(adaptPixelRatio({ ratio: 1.45, ceiling: 1.45 }, 8.3, 0.75), { ratio: 1.45, ceiling: 1.45 });
  assert.deepEqual(adaptPixelRatio({ ratio: 1.2, ceiling: 1.45 }, 20, 0.75), { ratio: 1.2, ceiling: 1.45 }); // in between
});

test('median ignores a single long stall in the frame window', () => {
  assert.equal(median([16, 17, 250, 16, 18]), 17);
  assert.equal(median([10, 20]), 15);
});

test('storyPhase: video for the opening scenes, the Healthy Mix photo next, 3D only for the bean map', () => {
  assert.deepEqual(storyPhase(0), { video: true, render3D: false, load3D: false });
  assert.deepEqual(storyPhase(0.2), { video: true, render3D: false, load3D: true });
  assert.deepEqual(storyPhase(1 / 3), { video: true, render3D: false, load3D: true }); // our journey: still the video
  assert.deepEqual(storyPhase(0.46), { video: true, render3D: false, load3D: true }); // hand-over to the Healthy Mix photo
  assert.deepEqual(storyPhase(2 / 3), { video: false, render3D: false, load3D: true }); // Healthy Mix: photo only
  assert.deepEqual(storyPhase(0.72), { video: false, render3D: true, load3D: true }); // beans gather for the map
  assert.deepEqual(storyPhase(1), { video: false, render3D: true, load3D: true });
});

test('no tier generates an environment map (its cold shader compile froze the page for ~0.8 s)', () => {
  for (const [name, t] of Object.entries(TIERS)) assert.ok(!t.env, `${name} still asks for an environment map`);
});

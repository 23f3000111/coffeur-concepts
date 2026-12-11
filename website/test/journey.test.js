import { test } from 'node:test';
import assert from 'node:assert/strict';
import { journeyLayout, journeyScroll, mapArrival, storyProgress } from '../src/js/journey-math.js';

test('journeyLayout: the section is as tall as the sideways distance plus a screen and a half-screen hold', () => {
  assert.deepEqual(journeyLayout({ trackWidth: 5000, viewportWidth: 1440, viewportHeight: 900 }), { distance: 3560, holdPx: 450, height: 4910 });
});

test('journeyLayout: a track that fits the screen needs no pinning', () => {
  assert.deepEqual(journeyLayout({ trackWidth: 1200, viewportWidth: 1440, viewportHeight: 900 }), { distance: 0, holdPx: 0, height: 900 });
});

test('journeyLayout: fractional sizes (zoomed pages) still give whole pixels', () => {
  assert.deepEqual(journeyLayout({ trackWidth: 4999.6, viewportWidth: 1440.4, viewportHeight: 899.5 }), { distance: 3559, holdPx: 450, height: 4909 });
});

test('journeyScroll: the track follows the scroll 1:1, then holds on the map', () => {
  const L = { distance: 3560, holdPx: 450, height: 4910 };
  assert.deepEqual(journeyScroll(1000, 2000, L), { shift: 0, holdK: 0 }); // before the section
  assert.deepEqual(journeyScroll(3000, 2000, L), { shift: 1000, holdK: 0 });
  assert.deepEqual(journeyScroll(5560, 2000, L), { shift: 3560, holdK: 0 });
  assert.deepEqual(journeyScroll(5785, 2000, L), { shift: 3560, holdK: 0.5 });
  assert.deepEqual(journeyScroll(9000, 2000, L), { shift: 3560, holdK: 1 }); // past the end
  assert.deepEqual(journeyScroll(9000, 2000, { distance: 0, holdPx: 0, height: 900 }), { shift: 0, holdK: 0 });
});

test('mapArrival: 0 while the map panel waits off the right edge, 1 once it fills the screen', () => {
  assert.equal(mapArrival(1440, 1440), 0);
  assert.equal(mapArrival(2000, 1440), 0);
  assert.equal(mapArrival(720, 1440), 0.5);
  assert.equal(mapArrival(0, 1440), 1);
  assert.equal(mapArrival(-300, 1440), 1);
});

test('storyProgress keeps the 3D timeline: beans gather as the map arrives, pins light during the hold', () => {
  assert.equal(storyProgress(0, 0), 0.62);
  assert.ok(Math.abs(storyProgress(1, 0) - 0.96) < 1e-9);
  assert.equal(storyProgress(1, 1), 1);
});

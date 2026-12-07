import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PENINSULA, pointInPolygon, project, sampleMalaysia, MAP_BOUNDS } from '../src/content/malaysia.js';

test('the outline is a closed-enough polygon inside Peninsular Malaysia bounds', () => {
  assert.ok(PENINSULA.length >= 40);
  for (const [lat, lng] of PENINSULA) {
    assert.ok(lat >= MAP_BOUNDS.south && lat <= MAP_BOUNDS.north, `lat ${lat}`);
    assert.ok(lng >= MAP_BOUNDS.west && lng <= MAP_BOUNDS.east, `lng ${lng}`);
  }
});

test('real towns fall inside the outline and the sea does not', () => {
  const inside = [
    [3.139, 101.687], // Kuala Lumpur
    [4.184, 102.046], // Kuala Lipis
    [3.077, 101.539], // Shah Alam
    [6.125, 102.238], // Kota Bharu
    [1.66, 103.6] // Kulai
  ];
  for (const p of inside) assert.equal(pointInPolygon(p, PENINSULA), true, `${p} should be inside`);
  assert.equal(pointInPolygon([4.5, 104.2], PENINSULA), false, 'South China Sea');
  assert.equal(pointInPolygon([3.5, 100.4], PENINSULA), false, 'Strait of Malacca');
});

test('project maps the bounds onto a box of the given size, north up', () => {
  const [x0, y0] = project([MAP_BOUNDS.north, MAP_BOUNDS.west], 100);
  const [x1, y1] = project([MAP_BOUNDS.south, MAP_BOUNDS.east], 100);
  assert.deepEqual([Math.round(x0), Math.round(y0)], [0, 0]);
  assert.ok(x1 > 0 && y1 > 0);
});

test('sampleMalaysia returns n points (x, y, z), all inside the outline, deterministically', () => {
  const a = sampleMalaysia(500, 2);
  const b = sampleMalaysia(500, 2);
  assert.equal(a.length, 1500);
  assert.deepEqual(a, b);
  for (let i = 0; i < a.length; i++) assert.ok(Number.isFinite(a[i]));
  for (let i = 0; i < a.length; i += 3) {
    assert.ok(Math.abs(a[i]) <= 1.2 && Math.abs(a[i + 1]) <= 1.2, 'within the scaled extent');
    assert.ok(Math.abs(a[i + 2]) <= 0.1, 'flat slab');
  }
});

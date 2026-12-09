import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapLinks } from '../src/content/maps.js';
import { outlets } from '../src/content/outlets.js';

test('mapLinks builds a keyless Google Maps embed, a route embed and the app links for a place', () => {
  const l = mapLinks("Lotus's Mutiara Damansara, Petaling Jaya");
  const q = encodeURIComponent("Lotus's Mutiara Damansara, Petaling Jaya");
  assert.equal(l.embed, `https://maps.google.com/maps?q=${q}&z=16&output=embed`);
  assert.equal(l.directions, `https://www.google.com/maps/dir/?api=1&destination=${q}`);
  assert.equal(l.waze, `https://waze.com/ul?q=${q}&navigate=yes`);
  assert.equal(l.route({ lat: 3.1412, lng: 101.68653 }), `https://maps.google.com/maps?saddr=3.14120,101.68653&daddr=${q}&output=embed`);
});

test('every outlet has a map query to search for', () => {
  for (const o of outlets) assert.ok(typeof o.mapQuery === 'string' && o.mapQuery.length > 5, o.id);
});

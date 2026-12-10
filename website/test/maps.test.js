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

test('mapPlaces lists open outlets, the one coming soon and the pipeline, without duplicates at the same spot', async () => {
  const { mapPlaces, KIND_LABEL } = await import('../src/content/places.js');
  const places = mapPlaces();
  const aeon = places.find((p) => p.id === 'aeon-shah-alam');
  assert.deepEqual(
    { kind: aeon.kind, name: aeon.name, where: aeon.where, outlet: aeon.outlet },
    { kind: 'open', name: 'Coffeur AEON Mall Shah Alam', where: 'Seksyen 13, Selangor · Mall kiosk', outlet: 'aeon-shah-alam' }
  );
  const soon = places.find((p) => p.id === 'dayabumi');
  assert.equal(soon.kind, 'soon');
  const kb = places.find((p) => p.name === 'Kota Bharu');
  assert.deepEqual({ kind: kb.kind, where: kb.where, outlet: kb.outlet }, { kind: 'planned', where: 'Kelantan', outlet: null });
  const spots = places.map((p) => `${p.lat},${p.lng}`);
  assert.equal(new Set(spots).size, spots.length, 'one bean per spot');
  assert.deepEqual(KIND_LABEL, { open: 'Open now', soon: 'Coming soon', planned: 'Planned' });
});

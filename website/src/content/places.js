/**
 * Everything the outlet maps mark (the bean map on Outlets and Business opportunities, and the 3D map on Home): the
 * open outlets, the one coming soon and the expansion pipeline. Hovering or tapping a bean shows this information
 * (the client's request, Dec 2026). A pipeline site at the same spot as an outlet is left out, so each spot has one bean.
 */
import { outlets, pipeline } from './outlets.js';

export const KIND_LABEL = { open: 'Open now', soon: 'Coming soon', planned: 'Planned' };

export function mapPlaces() {
  const spot = (p) => `${p.lat},${p.lng}`;
  const fromOutlet = (o) => {
    const open = o.status === 'operating';
    return {
      id: o.id,
      outlet: o.id,
      kind: open ? 'open' : 'soon',
      name: `Coffeur ${o.name}`,
      where: [[o.area, o.state].filter(Boolean).join(', '), open ? o.format : null].filter(Boolean).join(' · '),
      lat: o.lat,
      lng: o.lng
    };
  };
  const taken = new Set(outlets.map(spot));
  const sites = pipeline.sites
    .filter((s) => !taken.has(spot(s)))
    .map((s, i) => ({ id: `site-${i + 1}`, outlet: null, kind: 'planned', name: s.name, where: s.state, lat: s.lat, lng: s.lng }));
  return [...outlets.map(fromOutlet), ...sites];
}

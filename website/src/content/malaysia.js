/**
 * Simplified outline of Peninsular Malaysia as [lat, lng] pairs (clockwise from the Perlis coast).
 * Accurate to roughly 10 km: good for a stylised map, not for navigation.
 */
export const PENINSULA = [
  [6.66, 100.14], [6.7, 100.33], [6.45, 100.7], [6.2, 100.98], [5.8, 101.08], [5.85, 101.4], [6.05, 101.65],
  [6.1, 101.95], [6.24, 102.1], [6.21, 102.33],
  // east coast
  [6.12, 102.37], [5.85, 102.55], [5.6, 102.8], [5.33, 103.13], [4.95, 103.42], [4.55, 103.46], [4.1, 103.43],
  [3.8, 103.36], [3.5, 103.45], [3.2, 103.46], [2.8, 103.5], [2.5, 103.83], [2.1, 104.05], [1.75, 104.25],
  [1.4, 104.28],
  // south coast
  [1.38, 104.05], [1.47, 103.85], [1.4, 103.62], [1.28, 103.5], [1.5, 103.3], [1.8, 103.0],
  // west coast
  [2.05, 102.57], [2.2, 102.25], [2.45, 101.95], [2.8, 101.55], [3.0, 101.38], [3.35, 101.2], [3.7, 100.95],
  [4.0, 100.8], [4.25, 100.6], [4.6, 100.58], [4.9, 100.45], [5.2, 100.4], [5.55, 100.35], [5.85, 100.35],
  [6.1, 100.28], [6.4, 100.13]
];

export const MAP_BOUNDS = { north: 6.8, south: 1.2, west: 100.0, east: 104.4 };

/** Ray-casting point-in-polygon on [lat, lng]. */
export function pointInPolygon([lat, lng], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i];
    const [yj, xj] = poly[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Equirectangular projection of [lat, lng] to [x, y] in a box `width` wide (north up, y down). */
export function project([lat, lng], width) {
  const k = width / (MAP_BOUNDS.east - MAP_BOUNDS.west);
  return [(lng - MAP_BOUNDS.west) * k, (MAP_BOUNDS.north - lat) * k];
}

export const MAP_ASPECT = (MAP_BOUNDS.north - MAP_BOUNDS.south) / (MAP_BOUNDS.east - MAP_BOUNDS.west);

/** Small deterministic PRNG so the bean map looks the same on every visit. */
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * n points spread evenly inside the peninsula, centred on 0 and scaled so the map is `height` tall.
 * Returns Float32Array [x0, y0, z0, x1, …] with y up and a little z jitter.
 */
export function sampleMalaysia(n, height = 2, seed = 7) {
  const rand = mulberry32(seed);
  const out = new Float32Array(n * 3);
  const latMid = (MAP_BOUNDS.north + MAP_BOUNDS.south) / 2;
  const lngMid = (MAP_BOUNDS.west + MAP_BOUNDS.east) / 2;
  const scale = height / (MAP_BOUNDS.north - MAP_BOUNDS.south);
  let i = 0;
  while (i < n) {
    const lat = MAP_BOUNDS.south + rand() * (MAP_BOUNDS.north - MAP_BOUNDS.south);
    const lng = MAP_BOUNDS.west + rand() * (MAP_BOUNDS.east - MAP_BOUNDS.west);
    if (!pointInPolygon([lat, lng], PENINSULA)) continue;
    out[i * 3] = (lng - lngMid) * scale;
    out[i * 3 + 1] = (lat - latMid) * scale;
    out[i * 3 + 2] = (rand() - 0.5) * 0.12;
    i++;
  }
  return out;
}

/** Same transform as sampleMalaysia, for placing pins. */
export function toMapXY([lat, lng], height = 2) {
  const latMid = (MAP_BOUNDS.north + MAP_BOUNDS.south) / 2;
  const lngMid = (MAP_BOUNDS.west + MAP_BOUNDS.east) / 2;
  const scale = height / (MAP_BOUNDS.north - MAP_BOUNDS.south);
  return [(lng - lngMid) * scale, (lat - latMid) * scale];
}

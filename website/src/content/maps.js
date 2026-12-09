/**
 * Map and directions links for an outlet (the client asked for a map with directions when an outlet is clicked).
 * No API key needed: Google's classic embed URL shows the place (or a route when given a starting point), and the
 * Google Maps and Waze links open turn-by-turn directions in the visitor's own app.
 */
export function mapLinks(query) {
  const q = encodeURIComponent(query);
  return {
    embed: `https://maps.google.com/maps?q=${q}&z=16&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    waze: `https://waze.com/ul?q=${q}&navigate=yes`,
    /** Route on the embedded map from the visitor's position ({ lat, lng }). */
    route: ({ lat, lng }) => `https://maps.google.com/maps?saddr=${lat.toFixed(5)},${lng.toFixed(5)}&daddr=${q}&output=embed`
  };
}

/**
 * Outlet map and directions (the client asked for a map with directions when an outlet is clicked, like the
 * BalrCutz booking page). The Google map loads only when the dialog opens; the visitor's location is asked for only
 * when they press "Route from my location".
 */
import { openDialog } from './site.js';
import { mapLinks } from '../content/maps.js';

export function initOutlets() {
  const dialog = document.querySelector('[data-outlet-dialog]');
  const dataEl = document.getElementById('outlet-data');
  if (!dialog || !dataEl) return;
  const outlets = JSON.parse(dataEl.textContent);
  const $ = (sel) => dialog.querySelector(sel);
  const frame = $('[data-outlet-frame]');
  const routeBtn = $('[data-outlet-route]');
  const note = $('[data-outlet-note]');
  let links = null;

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-outlet]');
    if (!trigger) return;
    const o = outlets.find((x) => x.id === trigger.dataset.outlet);
    if (!o) return;
    links = mapLinks(o.query);
    $('[data-outlet-name]').textContent = o.name;
    $('[data-outlet-where]').textContent = o.where;
    const status = $('[data-outlet-status]');
    status.textContent = o.soon ? 'Coming soon' : 'Open now';
    status.classList.toggle('status--soon', o.soon);
    $('[data-outlet-gmaps]').href = links.directions;
    $('[data-outlet-waze]').href = links.waze;
    frame.title = `Map showing ${o.name}`;
    frame.src = links.embed;
    note.textContent = '';
    routeBtn.disabled = false;
    openDialog(dialog);
  });

  routeBtn.addEventListener('click', () => {
    if (!links) return;
    if (!('geolocation' in navigator)) {
      note.textContent = 'This browser cannot share your location. Use Google Maps or Waze for directions.';
      return;
    }
    routeBtn.disabled = true;
    note.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        frame.src = links.route({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        note.textContent = 'Showing the route from your location.';
        routeBtn.disabled = false;
      },
      () => {
        note.textContent = 'Location is turned off, so the map shows the outlet only. Google Maps or Waze can give you turn-by-turn directions.';
        routeBtn.disabled = false;
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });

  // Unload the map when the dialog closes, so it stops using the network and memory.
  dialog.addEventListener('close', () => {
    frame.src = 'about:blank';
  });
}

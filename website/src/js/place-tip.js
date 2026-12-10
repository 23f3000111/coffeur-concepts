/** The pop-up shown for a place on the outlet maps (bean map and 3D map): status, name, where, and directions. */
import { KIND_LABEL } from '../content/places.js';

export function fillTip(tip, place) {
  const directions = place.outlet && document.querySelector('[data-outlet-dialog]');
  tip.innerHTML = `<span class="status${place.kind === 'open' ? '' : ' status--soon'}">${KIND_LABEL[place.kind]}</span><strong class="map-tip__name"></strong><span class="map-tip__where"></span>${
    directions ? `<button class="map-tip__go" type="button" data-outlet="${place.outlet}">Map &amp; directions</button>` : ''
  }`;
  tip.querySelector('.map-tip__name').textContent = place.name;
  tip.querySelector('.map-tip__where').textContent = place.where;
}

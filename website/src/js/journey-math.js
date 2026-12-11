/**
 * Scroll maths for the home page's sideways journey (no DOM, so it runs under node:test).
 *
 * The journey section stays on screen (sticky) while the page scrolls past it; the scroll is turned into a sideways
 * move of the card track, 1 px for 1 px, then the section holds on the map panel for half a screen so the bean map
 * can finish forming before the page moves on.
 */
import { clamp } from '../three/quality.js';

/** Section height for a track of trackWidth px: the sideways distance, one screen, and the hold on the map. */
export function journeyLayout({ trackWidth, viewportWidth, viewportHeight, hold = 0.5 }) {
  const distance = Math.max(0, Math.round(trackWidth - viewportWidth));
  const holdPx = distance > 0 ? Math.round(hold * viewportHeight) : 0;
  return { distance, holdPx, height: Math.round(distance + viewportHeight + holdPx) };
}

/** How far to move the track left (px) at this scroll position, and how far through the hold (0..1) the page is. */
export function journeyScroll(scrollY, top, { distance, holdPx }) {
  const s = scrollY - top;
  return {
    shift: Math.min(Math.max(s, 0), distance),
    holdK: holdPx > 0 ? clamp((s - distance) / holdPx) : 0
  };
}

/** How far the map panel has come in from the right edge: 0 off screen, 1 once its left edge reaches the left. */
export function mapArrival(panelLeft, viewportWidth) {
  return clamp((viewportWidth - panelLeft) / viewportWidth);
}

/**
 * The 3D story's progress (three/story.js, 0..1) from the map's arrival: beans drift in and gather into the map of
 * Malaysia while the panel slides in (0.62 → 0.96), and the outlet pins light up during the hold (→ 1).
 */
export function storyProgress(mapIn, holdK) {
  return 0.62 + 0.34 * mapIn + 0.04 * holdK;
}

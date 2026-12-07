/**
 * Canvas-drawn textures for the 3D story: the glazed Coffeur mug, latte art, the Healthy Mix sachet and the
 * plain faces of the retail box. Drawn with the site's own fonts and the official logo paths.
 */
import * as THREE from 'three';
import { LOGO_PATHS } from '../content/logo.js';

const MARK_BOX = { x: 186, y: 412, w: 149, h: 176 };
const WORD_BOX = { x: 358, y: 436, w: 458, h: 76 };

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c, renderer, { repeatX = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (repeatX) t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Draw a group of logo paths so its box is centred at (cx, cy), `height` tall, squashed by sx. */
function drawPaths(ctx, paths, box, cx, cy, height, { sx = 1, color = '#f3ecdf' } = {}) {
  const k = height / box.h;
  ctx.save();
  ctx.translate(cx - (box.w * k * sx) / 2, cy - height / 2);
  ctx.scale(k * sx, k);
  ctx.translate(-box.x, -box.y);
  ctx.fillStyle = color;
  for (const d of paths) ctx.fill(new Path2D(d));
  ctx.restore();
}

function speckle(ctx, w, h, n, alpha) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * alpha})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
  }
}

/**
 * Mug glaze. v (0 = bottom of the canvas) follows the lathe profile: the outside wall runs from v=0 to `vRim`,
 * the inside from `vRim` to 1. The logo sits on the outside at u = 0.5.
 */
export function mugTexture(renderer, { vRim, vBase, aspectFix }) {
  const W = 2048;
  const H = 1024;
  const [c, ctx] = canvas(W, H);
  const yRim = H * (1 - vRim);
  // Inside: warm porcelain
  const inner = ctx.createLinearGradient(0, 0, 0, yRim);
  inner.addColorStop(0, '#d9cbb3');
  inner.addColorStop(1, '#f4ecdf');
  ctx.fillStyle = inner;
  ctx.fillRect(0, 0, W, yRim);
  // Outside: emerald glaze, deeper at the foot
  const outer = ctx.createLinearGradient(0, yRim, 0, H);
  outer.addColorStop(0, '#1b6a4d');
  outer.addColorStop(0.18, '#145a40');
  outer.addColorStop(0.85, '#0c3e2c');
  outer.addColorStop(1, '#082a1e');
  ctx.fillStyle = outer;
  ctx.fillRect(0, yRim, W, H - yRim);
  speckle(ctx, W, H, 2600, 0.05);
  // Glazed rim edge
  ctx.fillStyle = '#efe5d3';
  ctx.fillRect(0, yRim - 6, W, 12);
  // Unglazed foot ring
  ctx.fillStyle = '#c9b796';
  ctx.fillRect(0, H * (1 - vBase), W, H * vBase);
  // Logo: mark above the wordmark, centred on the front of the mug
  const wallTop = yRim;
  const wallBottom = H * (1 - vBase);
  const mid = wallTop + (wallBottom - wallTop) * 0.46;
  const markH = (wallBottom - wallTop) * 0.36;
  drawPaths(ctx, LOGO_PATHS.mark, MARK_BOX, W / 2, mid - markH * 0.18, markH, { sx: aspectFix });
  drawPaths(ctx, LOGO_PATHS.word, WORD_BOX, W / 2, mid + markH * 0.62, markH * 0.2, { sx: aspectFix });
  return toTexture(c, renderer, { repeatX: true });
}

/** Crema with a tulip pour, seen from above. */
export function latteTexture(renderer) {
  const S = 1024;
  const [c, ctx] = canvas(S, S);
  const r = S / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, '#d29a5c');
  g.addColorStop(0.55, '#b9773c');
  g.addColorStop(0.88, '#7c431c');
  g.addColorStop(1, '#4a2410');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Microfoam tulip: stacked hearts, then the pull-through line.
  ctx.fillStyle = '#f6ead6';
  const heart = (cx, cy, w, h) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.5);
    ctx.bezierCurveTo(cx - w * 0.62, cy + h * 0.05, cx - w * 0.5, cy - h * 0.55, cx, cy - h * 0.22);
    ctx.bezierCurveTo(cx + w * 0.5, cy - h * 0.55, cx + w * 0.62, cy + h * 0.05, cx, cy + h * 0.5);
    ctx.fill();
  };
  heart(r, r + 150, 360, 250);
  ctx.fillStyle = '#c98c51';
  heart(r, r + 108, 300, 170);
  ctx.fillStyle = '#f6ead6';
  heart(r, r + 70, 260, 175);
  ctx.fillStyle = '#c98c51';
  heart(r, r + 28, 190, 115);
  ctx.fillStyle = '#f6ead6';
  heart(r, r - 20, 170, 150);
  ctx.strokeStyle = '#f6ead6';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(r, r - 120);
  ctx.lineTo(r, r + 250);
  ctx.stroke();
  speckle(ctx, S, S, 1800, 0.08);
  return toTexture(c, renderer);
}

const DISPLAY = '"Antonio Variable", "Antonio", "Arial Narrow", sans-serif';
const BODY = '"Lexend Variable", "Lexend", "Segoe UI", sans-serif';

/** Front of a Healthy Mix sachet. */
export function sachetTexture(renderer) {
  const W = 512;
  const H = 1600;
  const [c, ctx] = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#0b2a22');
  g.addColorStop(0.45, '#1a4d40');
  g.addColorStop(0.62, '#21594a');
  g.addColorStop(1, '#0c2c24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Crimped seals
  for (const y0 of [0, H - 90]) {
    for (let y = y0; y < y0 + 90; y += 9) {
      ctx.fillStyle = y % 18 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, y, W, 4);
    }
  }
  // Gold ring badge
  const cy = 430;
  ctx.beginPath();
  ctx.arc(W / 2, cy, 190, 0, Math.PI * 2);
  ctx.fillStyle = '#11231d';
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#d9a85b';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W / 2, cy, 165, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(217,168,91,0.7)';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7f1e6';
  ctx.font = `600 96px ${DISPLAY}`;
  ctx.fillText('COFFEUR', W / 2, cy + 20);
  ctx.fillStyle = '#e2bb73';
  ctx.font = `500 30px ${BODY}`;
  ctx.fillText('HEALTHY MIX', W / 2, cy + 70);
  ctx.fillStyle = '#e2bb73';
  ctx.font = `600 58px ${DISPLAY}`;
  ctx.fillText('PREMIX COFFEE', W / 2, 760);
  ctx.fillStyle = '#f3ecdf';
  ctx.font = `400 30px ${BODY}`;
  ctx.fillText('WITH MCT OIL & STEVIA', W / 2, 812);
  // A cup, as on the pack
  const cupY = 1240;
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.ellipse(W / 2, cupY, 170, 110, 0, 0, Math.PI);
  ctx.fill();
  const crema = ctx.createRadialGradient(W / 2, cupY, 10, W / 2, cupY, 160);
  crema.addColorStop(0, '#d9a066');
  crema.addColorStop(1, '#8a4c22');
  ctx.fillStyle = crema;
  ctx.beginPath();
  ctx.ellipse(W / 2, cupY, 160, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(243,236,223,0.75)';
  ctx.font = `400 26px ${BODY}`;
  ctx.fillText('NET WEIGHT: 25 G', W / 2, 1450);
  return toTexture(c, renderer);
}

/** Plain faces of the retail box (sides, top, back), matching the printed pack. */
export function boxFaceTexture(renderer, kind) {
  const sizes = { side: [512, 1160], top: [1024, 512], back: [1024, 1160] };
  const [W, H] = sizes[kind];
  const [c, ctx] = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1c4a3f');
  g.addColorStop(1, '#123a31');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 900, 0.04);
  ctx.textAlign = 'center';
  if (kind === 'side') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#f3ecdf';
    ctx.font = `600 150px ${DISPLAY}`;
    ctx.fillText('COFFEUR', 0, 20);
    ctx.fillStyle = '#d9a85b';
    ctx.font = `500 44px ${BODY}`;
    ctx.fillText('HEALTHY MIX', 0, 90);
    ctx.restore();
  } else if (kind === 'top') {
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 150, 0, Math.PI * 2);
    ctx.fillStyle = '#0f241c';
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#d9a85b';
    ctx.stroke();
    ctx.fillStyle = '#f3ecdf';
    ctx.font = `600 78px ${DISPLAY}`;
    ctx.fillText('COFFEUR', W / 2, H / 2 + 28);
  } else {
    ctx.fillStyle = '#f3ecdf';
    ctx.font = `600 120px ${DISPLAY}`;
    ctx.fillText('COFFEUR', W / 2, 330);
    ctx.fillStyle = '#d9a85b';
    ctx.font = `500 44px ${BODY}`;
    ctx.fillText('PREMIX COFFEE WITH MCT OIL & STEVIA', W / 2, 420);
    ctx.fillStyle = 'rgba(243,236,223,0.8)';
    ctx.font = `400 38px ${BODY}`;
    ctx.fillText('12 sachets × 25 g  ·  300 g', W / 2, 520);
    ctx.fillText('Fuel your focus, elevate your day', W / 2, 590);
  }
  return toTexture(c, renderer);
}

/** Soft round sprite for gold dust and pin glows. */
export function glowTexture(renderer, { ring = false } = {}) {
  const S = 128;
  const [c, ctx] = canvas(S, S);
  if (ring) {
    ctx.strokeStyle = 'rgba(240,201,131,1)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S / 2 - 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(255,236,190,1)');
    g.addColorStop(0.25, 'rgba(240,201,131,0.75)');
    g.addColorStop(1, 'rgba(217,168,91,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  return toTexture(c, renderer);
}

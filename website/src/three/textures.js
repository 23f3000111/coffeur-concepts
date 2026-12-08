/**
 * Canvas-drawn textures for the 3D story: the Healthy Mix sachet, the plain faces of the retail box and
 * soft glow sprites. Drawn with the site's own fonts.
 */
import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c, renderer) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

function speckle(ctx, w, h, n, alpha) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * alpha})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
  }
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

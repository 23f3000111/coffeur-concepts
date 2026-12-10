/** Canvas-drawn textures for the 3D story: soft glow sprites for the gold dust and the map pins. */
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

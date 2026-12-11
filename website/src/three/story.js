/**
 * The 3D bean map at the end of the home page's journey, driven by a progress value (0..1). home.js derives it from how
 * far the map panel has come in (js/journey-math.js storyProgress: 0.62 → 0.96 as the panel slides in, → 1 during the
 * hold), so roasted beans drift in, gather into the map of Malaysia and the outlet pins light up. The scene keeps the
 * timeline it had when it ran behind four story panels; nothing before 0.62 is ever shown.
 * createStory(canvas, { tier }) → { setProgress, setPointer, start, stop, dispose, ready, pinsOnScreen }
 * home.js only starts the frame loop once `ready` (shaders compiled) and only while the map panel is coming in.
 */
import * as THREE from 'three';
import { TIERS, sceneWeights, smoothstep, blend, clamp, lerp, adaptPixelRatio, median } from './quality.js';
import { makeMaterials, makeBeans, makePins, makeDust } from './objects.js';

const FOV = 30;
const CAM_Z = 7.4;
const MAP_HEIGHT = 3.0;

export function createStory(canvas, { tier: tierName = 'medium', onReady } = {}) {
  const tier = TIERS[tierName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier.antialias, alpha: true, powerPreference: 'high-performance' });
  // Canvas resolution: capped per tier, then lowered at runtime if frames run slow (see frame()).
  const maxDpr = Math.min(window.devicePixelRatio || 1, tier.maxDpr);
  const minDpr = Math.min(maxDpr, 0.75);
  let res = { ratio: maxDpr, ceiling: maxDpr };
  renderer.setPixelRatio(res.ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0.35, CAM_Z);

  // Direct lights only (no environment map, see TIERS): warm key, emerald rim, soft fill and a gold glint.
  const key = new THREE.DirectionalLight(0xffe2b8, 2.8);
  key.position.set(-3, 4.5, 5);
  const rim = new THREE.DirectionalLight(0x7fe0b0, 1.6);
  rim.position.set(4, 2, -4);
  const fill = new THREE.HemisphereLight(0xfff1dc, 0x0b2a1f, 1.1);
  const glint = new THREE.PointLight(0xf0c983, 6, 7, 2);
  glint.position.set(1.8, 1.4, 2.2);
  scene.add(key, rim, fill, glint);

  const mats = makeMaterials();

  /* Beans, dust, map */
  const beans = makeBeans(tier, mats.bean);
  scene.add(beans.mesh);
  const dust = makeDust(renderer, tierName === 'low' ? 70 : 160);
  scene.add(dust);
  const mapGroup = new THREE.Group();
  const pins = makePins(renderer, MAP_HEIGHT);
  mapGroup.add(pins.group);
  scene.add(mapGroup);

  /* Layout: where things sit for this viewport */
  let L = {};
  function layout() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const visW = visH * camera.aspect;
    const portrait = camera.aspect < 0.95;
    if (portrait) {
      L = { portrait, mx: 0.05, my: visH * 0.3, ms: clamp(visW / 3.9, 0.42, 0.9), visW, visH };
    } else {
      const hx = clamp(visW * 0.19, 0.95, 1.75);
      L = { portrait, mx: hx + 0.15, my: 0.02, ms: 1, visW, visH };
    }
  }
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(canvas);

  /* State */
  let target = 0;
  let progress = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = 0;
  let elapsed = 0;
  let running = false;
  const frameTimes = [];
  let raf = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qFree = new THREE.Quaternion();
  const qMap = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const vMap = new THREE.Vector3();
  const vPin = new THREE.Vector3();
  const scl = new THREE.Vector3();

  function update(dt) {
    elapsed += dt;
    progress += (target - progress) * Math.min(1, dt * 6);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const p = progress;
    const w = sceneWeights(p);
    // Beans and dust arrive on the way to the map; the scenes before belong to the hero video and the product photo.
    const appear = smoothstep(0.68, 0.82, p);

    /* Camera */
    camera.position.set(pointer.x * 0.25, 0.35 + pointer.y * 0.12, blend([CAM_Z, CAM_Z - 0.5, CAM_Z - 0.2, CAM_Z + 0.2], w));
    camera.lookAt(0, 0, 0);

    /* Map: beans swarm into Peninsular Malaysia */
    const mapMix = smoothstep(0.8, 0.96, p);
    mapGroup.position.set(L.mx, L.my, 0);
    mapGroup.scale.setScalar(L.ms * MAP_HEIGHT);
    mapGroup.rotation.set(-0.42 + pointer.y * 0.06, -0.18 + pointer.x * 0.22 + Math.sin(elapsed * 0.3) * 0.05, 0.05);
    mapGroup.updateMatrixWorld();
    pins.group.scale.setScalar(1 / MAP_HEIGHT);
    const pinShow = smoothstep(0.92, 1, p);
    pins.pins.forEach((pin, i) => {
      const k = smoothstep(i * 0.04, i * 0.04 + 0.6, pinShow);
      pin.k = k;
      if (pin.open) {
        pin.core.scale.setScalar(Math.max(0.0001, k));
        pin.halo.scale.setScalar(0.42 * k * (0.9 + 0.1 * Math.sin(elapsed * 3 + i)));
        const ph = (elapsed * 0.7 + i * 0.25) % 1;
        pin.pulse.scale.setScalar(0.08 + ph * 0.45 * k);
        pin.pulse.material.opacity = (1 - ph) * k;
      } else {
        pin.core.scale.setScalar(Math.max(0.0001, 0.11 * k));
      }
    });

    const visW = L.visW;
    beans.beans.forEach((b, i) => {
      const mi = smoothstep(b.delay, b.delay + 0.6, mapMix);
      // free state: drift upward, wrap around, tumble
      let fy = b.home.y + elapsed * b.vy;
      fy = ((((fy + 4) % 8) + 8) % 8) - 4;
      // On narrow screens the text sits under the scene, so floating beans stay further back.
      v.set(b.free ? b.home.x * (visW / 12) * 1.15 : b.home.x, b.free ? fy : b.home.y, b.home.z - (L.portrait && b.free ? 2.4 : 0));
      e.set(b.rot0.x + elapsed * b.spin.x, b.rot0.y + elapsed * b.spin.y, b.rot0.z + elapsed * b.spin.z);
      qFree.setFromEuler(e);
      // map state
      vMap.copy(b.map).applyMatrix4(mapGroup.matrixWorld);
      if (mi > 0) {
        v.lerp(vMap, mi);
        qMap.multiplyQuaternions(mapGroup.quaternion, b.flat);
        q.copy(qFree).slerp(qMap, mi);
      } else q.copy(qFree);
      let size;
      if (b.free) size = lerp(b.size * appear, 0.072 * L.ms, mi); // beans grow in on the way to the map
      else size = 0.072 * L.ms * mi;
      m4.compose(v, q, scl.setScalar(Math.max(0.0001, size)));
      beans.mesh.setMatrixAt(i, m4);
    });
    beans.mesh.instanceMatrix.needsUpdate = true;

    /* Gold dust drifts and fades a little on the map */
    dust.rotation.y = elapsed * 0.02;
    dust.position.y = Math.sin(elapsed * 0.2) * 0.2;
    dust.material.opacity = (0.65 - mapMix * 0.3) * appear;
  }

  function frame(now = performance.now()) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    const dt = Math.min(0.05, Math.max(0, ms / 1000));
    last = now;
    update(dt);
    renderer.render(scene, camera);
    // Every 45 frames, adapt the resolution to the median frame time (the first frames after a start are skipped).
    frameTimes.push(ms);
    if (frameTimes.length === 45) {
      const next = adaptPixelRatio(res, median(frameTimes.slice(5)), minDpr);
      if (next.ratio !== res.ratio) renderer.setPixelRatio(next.ratio);
      res = next;
      frameTimes.length = 0;
    }
  }

  const api = {
    setProgress(p) {
      target = clamp(p);
    },
    /** Screen positions (CSS px) of the map pins that are showing, for the hover pop-ups in home.js. */
    pinsOnScreen() {
      const rect = canvas.getBoundingClientRect();
      return pins.pins
        .filter((pin) => (pin.k || 0) > 0.5)
        .map((pin) => {
          pin.core.getWorldPosition(vPin).project(camera);
          return { place: pin.place, x: rect.left + ((vPin.x + 1) / 2) * rect.width, y: rect.top + ((1 - vPin.y) / 2) * rect.height };
        });
    },
    setPointer(x, y) {
      pointer.tx = clamp(x, -1, 1);
      pointer.ty = clamp(y, -1, 1);
    },
    start() {
      if (running) return;
      running = true;
      // Nothing was drawn while stopped, so jump to the current scroll position instead of easing from the old one.
      progress = target;
      frameTimes.length = 0;
      last = performance.now();
      frame();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      api.stop();
      ro.disconnect();
      renderer.dispose();
    },
    debug: { scene, camera, beans, renderer, get dpr() { return res.ratio; } },
    // Compile every shader without blocking the page, then draw once (hidden) so textures and buffers are uploaded
    // before the scene first shows.
    ready: renderer
      .compileAsync(scene, camera)
      .then(() => {
        update(0.016);
        renderer.render(scene, camera);
        onReady?.();
      })
  };
  return api;
}

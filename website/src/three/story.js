/**
 * The home story: one WebGL scene driven by scroll progress (0..1) through four scenes:
 *   0 roasted beans drifting over the café film · 1 the journey · 2 Healthy Mix · 3 beans form the Malaysia map.
 * The hero's coffee visual itself is a video layer in the page (see home.js), not part of this scene.
 * createStory(canvas, { tier }) → { setProgress, setPointer, start, stop, dispose, ready }
 */
import * as THREE from 'three';
import { TIERS, sceneWeights, smoothstep, blend, clamp, lerp } from './quality.js';
import { makeMaterials, makeBeans, makeProducts, makePins, makeDust } from './objects.js';

const FOV = 30;
const CAM_Z = 7.4;
const MAP_HEIGHT = 3.0;

/** Reflection environment: a dark emerald room with warm softboxes, so gloss reads gold, not grey. */
function warmStudio() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.045, 0.032), side: THREE.BackSide }));
  env.add(room);
  const panel = (w, h, color, pos, look = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(...look);
    env.add(m);
  };
  panel(6, 4, new THREE.Color(5.2, 4.0, 2.6), [-5, 5, 5]); // warm key softbox, upper left
  panel(1.2, 7, new THREE.Color(3.4, 2.4, 1.1), [7, 1, 1]); // gold strip, right
  panel(8, 1.5, new THREE.Color(0.25, 0.9, 0.6), [0, -5, -4]); // emerald bounce from below-behind
  panel(3, 3, new THREE.Color(1.6, 1.4, 1.2), [0, 6, -6]); // soft top fill
  return env;
}

export function createStory(canvas, { tier: tierName = 'medium', onReady } = {}) {
  const tier = TIERS[tierName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier.antialias, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.maxDpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0.35, CAM_Z);

  if (tier.env) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(warmStudio(), 0.03).texture;
    scene.environmentIntensity = 1;
    pmrem.dispose();
  }
  const key = new THREE.DirectionalLight(0xffe2b8, tier.env ? 2.1 : 2.8);
  key.position.set(-3, 4.5, 5);
  const rim = new THREE.DirectionalLight(0x7fe0b0, 1.6);
  rim.position.set(4, 2, -4);
  const fill = new THREE.HemisphereLight(0xfff1dc, 0x0b2a1f, tier.env ? 0.45 : 1.1);
  const glint = new THREE.PointLight(0xf0c983, 6, 7, 2);
  glint.position.set(1.8, 1.4, 2.2);
  scene.add(key, rim, fill, glint);

  const mats = makeMaterials(tier);

  /* Beans, dust, map */
  const beans = makeBeans(tier, mats.bean);
  scene.add(beans.mesh);
  const dust = makeDust(renderer, tierName === 'low' ? 70 : 160);
  scene.add(dust);
  const mapGroup = new THREE.Group();
  const pins = makePins(renderer, MAP_HEIGHT);
  mapGroup.add(pins.group);
  scene.add(mapGroup);

  /* Products (box front texture loads async) */
  let products = null;
  const loader = new THREE.TextureLoader();
  const productsReady = new Promise((resolve) => {
    loader.load(
      `${import.meta.env.BASE_URL}3d/box-front.webp`,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        products = makeProducts(renderer, mats, tex);
        products.group.scale.setScalar(0.0001);
        scene.add(products.group);
        resolve();
      },
      undefined,
      () => resolve()
    );
  });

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
      const s = clamp(visW / 3.3, 0.45, 0.9);
      L = { portrait, s, px: 0, py: visH * 0.19, mx: 0.05, my: visH * 0.3, ms: clamp(visW / 3.9, 0.42, 0.9), visW, visH };
    } else {
      const s = clamp(visW / 7.2, 0.66, 0.98);
      const hx = clamp(visW * 0.19, 0.95, 1.75);
      L = { portrait, s, px: hx + 0.05, py: 0.05, mx: hx + 0.15, my: 0.02, ms: 1, visW, visH };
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
  let introT = 0;
  let running = false;
  let raf = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qFree = new THREE.Quaternion();
  const qMap = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const vMap = new THREE.Vector3();
  const scl = new THREE.Vector3();

  function update(dt) {
    elapsed += dt;
    introT = Math.min(1, introT + dt / 2.2);
    progress += (target - progress) * Math.min(1, dt * 6);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const p = progress;
    const w = sceneWeights(p);
    const intro = 1 - Math.pow(1 - introT, 3);

    /* Camera */
    camera.position.set(pointer.x * 0.25, 0.35 + pointer.y * 0.12, blend([CAM_Z, CAM_Z - 0.5, CAM_Z - 0.2, CAM_Z + 0.2], w));
    camera.lookAt(0, 0, 0);

    /* Products */
    if (products) {
      const enter = smoothstep(0.42, 0.56, p);
      const exit = smoothstep(0.7, 0.8, p);
      const pPos = L.portrait ? [L.px, L.py, 0.2] : [L.px, L.py, 0.5];
      products.group.position.set(pPos[0] + (1 - enter) * 2.4 - exit * 0.6, pPos[1] - (1 - enter) * 0.5 + exit * 1.8, pPos[2] - exit * 2);
      products.group.scale.setScalar(Math.max(0.0001, L.s * (L.portrait ? 1 : 1.12) * enter * (1 - exit)));
      products.group.rotation.y = -0.42 + Math.sin(elapsed * 0.45) * 0.28 + pointer.x * 0.3 + (1 - enter) * 1.2;
      products.group.rotation.x = 0.06 + pointer.y * 0.08;
      products.box.position.y = Math.sin(elapsed * 0.9) * 0.04;
      for (const m of products.sachets) {
        const a = m.userData.phase + elapsed * m.userData.speed;
        m.position.set(Math.cos(a) * m.userData.orbit, m.userData.lift + Math.sin(elapsed * 1.1 + m.userData.phase) * 0.06, Math.sin(a) * m.userData.orbit * 0.7);
        m.rotation.set(0.25 * Math.sin(a), -a + Math.PI / 2, 0.35 * Math.cos(a));
      }
    }

    /* Map: beans swarm into Peninsular Malaysia */
    const mapMix = smoothstep(0.72, 0.9, p);
    mapGroup.position.set(L.mx, L.my, 0);
    mapGroup.scale.setScalar(L.ms * MAP_HEIGHT);
    mapGroup.rotation.set(-0.42 + pointer.y * 0.06, -0.18 + pointer.x * 0.22 + Math.sin(elapsed * 0.3) * 0.05, 0.05);
    mapGroup.updateMatrixWorld();
    pins.group.scale.setScalar(1 / MAP_HEIGHT);
    const pinShow = smoothstep(0.86, 0.95, p);
    pins.pins.forEach((pin, i) => {
      const k = smoothstep(i * 0.04, i * 0.04 + 0.6, pinShow);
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
      if (b.free) size = lerp(b.size * (0.2 + 0.8 * intro), 0.072 * L.ms, mi); // beans grow in on load
      else size = 0.072 * L.ms * mi;
      // free beans thin out while the products are on stage, so the pack stays clear
      if (b.free && b.home.z > -1) size *= 1 - 0.6 * w[2] * (1 - mi);
      m4.compose(v, q, scl.setScalar(Math.max(0.0001, size)));
      beans.mesh.setMatrixAt(i, m4);
    });
    beans.mesh.instanceMatrix.needsUpdate = true;

    /* Gold dust drifts and fades a little on the map */
    dust.rotation.y = elapsed * 0.02;
    dust.position.y = Math.sin(elapsed * 0.2) * 0.2;
    dust.material.opacity = 0.65 - mapMix * 0.3;
  }

  function frame(now = performance.now()) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    renderer.render(scene, camera);
  }

  const api = {
    setProgress(p) {
      target = clamp(p);
    },
    setPointer(x, y) {
      pointer.tx = clamp(x, -1, 1);
      pointer.ty = clamp(y, -1, 1);
    },
    start() {
      if (running) return;
      running = true;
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
    debug: { scene, camera, beans, renderer },
    ready: Promise.all([productsReady]).then(() => {
      update(0.016);
      renderer.render(scene, camera);
      onReady?.();
    })
  };
  return api;
}

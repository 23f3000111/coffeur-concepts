/** Geometry and object factories for the home story. Units: the mug is 1.2 tall. */
import * as THREE from 'three';
import { mugTexture, latteTexture, sachetTexture, boxFaceTexture, glowTexture } from './textures.js';
import { sampleMalaysia, toMapXY } from '../content/malaysia.js';
import { outlets, pipeline } from '../content/outlets.js';

const COFFEE = 0x4a2410;

export function makeMaterials(tier) {
  const Physical = tier.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  return {
    // Liquids use the standard material: clearcoat on these vertex-coloured, wobbling meshes rendered them dark.
    coffee: new THREE.MeshStandardMaterial({ color: COFFEE, roughness: 0.16, metalness: 0.08, envMapIntensity: 1.2 }),
    ribbon: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.08, envMapIntensity: 1.15, emissive: 0x2a1205, emissiveIntensity: 0.25 }),
    bean: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.02, envMapIntensity: 0.45 }),
    glaze: (map) => new Physical({ map, roughness: 0.3, metalness: 0, ...(tier.physical ? { clearcoat: 0.85, clearcoatRoughness: 0.12 } : {}) }),
    handle: new Physical({ color: 0x135a40, roughness: 0.3, ...(tier.physical ? { clearcoat: 0.85, clearcoatRoughness: 0.12 } : {}) }),
    print: (map) => new Physical({ map, roughness: 0.48, metalness: 0, ...(tier.physical ? { clearcoat: 0.25, clearcoatRoughness: 0.4 } : {}) })
  };
}

/** Make a material wobble along its normals like a liquid (adds uTime). */
export function liquify(material, { amp = 0.007, freq = 34, speed = 2.2, axis = 'uv' } = {}) {
  const uniforms = { uTime: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute float aT;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float wob = sin(${axis === 'uv' ? 'aT' : 'position.y'} * ${freq.toFixed(1)} + uTime * ${speed.toFixed(2)});
        transformed += normal * wob * ${amp.toFixed(4)};`
      );
  };
  material.customProgramCacheKey = () => `liquid-${amp}-${freq}-${speed}-${axis}`;
  return uniforms;
}

/* ---------- Mug ---------- */
const PROFILE = [
  [0, 0], [0.55, 0], [0.64, 0.015], [0.68, 0.06], [0.7, 0.25], [0.715, 0.7], [0.735, 1.1], [0.745, 1.165],
  [0.742, 1.195], [0.73, 1.208], [0.716, 1.198], [0.708, 1.17], [0.7, 1.1], [0.685, 0.6], [0.665, 0.16],
  [0.6, 0.105], [0, 0.095]
];
const RIM_INDEX = 9;
const FOOT_INDEX = 3;

function resample(points, n) {
  const seg = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    seg.push(d);
    total += d;
  }
  const at = (index) => seg.slice(0, index).reduce((a, b) => a + b, 0) / total;
  const out = [];
  for (let k = 0; k < n; k++) {
    let target = (k / (n - 1)) * total;
    let i = 0;
    while (i < seg.length - 1 && target > seg[i]) target -= seg[i++];
    const f = seg[i] ? target / seg[i] : 0;
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    out.push(new THREE.Vector2(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f));
  }
  return { points: out, vRim: at(RIM_INDEX), vBase: at(FOOT_INDEX), total };
}

export function makeMug(renderer, mats) {
  const group = new THREE.Group();
  const { points, vRim, vBase, total } = resample(PROFILE, 110);
  const body = new THREE.LatheGeometry(points, 112);
  // Texture pixels per unit: around = 2048 / circumference, along = 1024 / profile length.
  const aspectFix = 1024 / total / (2048 / (2 * Math.PI * 0.72));
  const glaze = mats.glaze(mugTexture(renderer, { vRim, vBase, aspectFix }));
  const mesh = new THREE.Mesh(body, glaze);
  group.add(mesh);

  const handleGeo = new THREE.TorusGeometry(0.3, 0.07, 18, 56, (Math.PI * 4) / 3);
  const handle = new THREE.Mesh(handleGeo, mats.handle);
  handle.rotation.z = Math.PI / 3;
  handle.position.set(-0.76, 0.6, 0);
  group.add(handle);

  const latteMat = new (mats.coffee.constructor)({ map: latteTexture(renderer), roughness: 0.32, metalness: 0, ...(mats.coffee.clearcoat !== undefined ? { clearcoat: 0.6, clearcoatRoughness: 0.2 } : {}) });
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.695, 72), latteMat);
  surface.rotation.x = -Math.PI / 2;
  surface.rotation.z = Math.PI; // pour pattern points at the viewer once the mug is turned around
  surface.position.y = 1.09;
  group.add(surface);
  // Logo faces u = 0.5 (local -z); turn the mug so it faces the camera.
  group.rotation.y = Math.PI;
  return { group, surfaceY: 1.09 };
}

/* ---------- Coffee ribbon ---------- */
const RIBBON_COLORS = ['#5a2a0e', '#93501f', '#c27c34', '#e2a95c', '#f4d49c'].map((c) => new THREE.Color(c));
function ribbonColor(t, out) {
  const x = Math.min(0.9999, t) * (RIBBON_COLORS.length - 1);
  const i = Math.floor(x);
  return out.copy(RIBBON_COLORS[i]).lerp(RIBBON_COLORS[i + 1], x - i);
}

export function makeRibbon([seg, radial], material) {
  const turns = 1.3;
  const ctrl = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const a = -0.4 + t * Math.PI * 2 * turns;
    const R = 1.0 + 0.3 * Math.sin(Math.PI * t);
    const y = -0.38 + 1.95 * t + 0.09 * Math.sin(t * Math.PI * 3.2);
    ctrl.push(new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R));
  }
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  // Frames: N points out from the mug axis, B runs up the band; the band twists as it flows.
  const T = new THREE.Vector3();
  const N0 = new THREE.Vector3();
  const B0 = new THREE.Vector3();
  const frames = { normals: [], binormals: [] };
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    curve.getTangentAt(t, T);
    const p0 = curve.getPointAt(t);
    N0.set(p0.x, 0, p0.z).normalize();
    N0.addScaledVector(T, -N0.dot(T)).normalize();
    B0.crossVectors(T, N0).normalize();
    const twist = t * Math.PI * 1.5;
    const ct = Math.cos(twist);
    const st = Math.sin(twist);
    frames.normals.push(N0.clone().multiplyScalar(ct).addScaledVector(B0, st));
    frames.binormals.push(B0.clone().multiplyScalar(ct).addScaledVector(N0, -st));
  }
  const ring = radial + 1;
  const pos = new Float32Array((seg + 1) * ring * 3);
  const nor = new Float32Array((seg + 1) * ring * 3);
  const col = new Float32Array((seg + 1) * ring * 3);
  const aT = new Float32Array((seg + 1) * ring);
  const P = new THREE.Vector3();
  const n = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    curve.getPointAt(t, P);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const w = 0.15 * Math.pow(Math.sin(Math.PI * t), 0.55) + 0.004;
    const th = w * 0.42;
    ribbonColor(t, c);
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      const k = (i * ring + j) * 3;
      pos[k] = P.x + N.x * cv * th + B.x * sv * w;
      pos[k + 1] = P.y + N.y * cv * th + B.y * sv * w;
      pos[k + 2] = P.z + N.z * cv * th + B.z * sv * w;
      n.set(0, 0, 0).addScaledVector(N, cv / th).addScaledVector(B, sv / w).normalize();
      nor[k] = n.x;
      nor[k + 1] = n.y;
      nor[k + 2] = n.z;
      const shade = 0.86 + 0.14 * sv; // a little darker underneath
      col[k] = c.r * shade;
      col[k + 1] = c.g * shade;
      col[k + 2] = c.b * shade;
      aT[i * ring + j] = t;
    }
  }
  const idx = [];
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      // (along the section) × (along the ribbon) points outward, so faces wind a → a+1 → b
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  return { mesh, indexCount: idx.length };
}

/* ---------- Pour stream and splash ---------- */
export function makePour(material, dropletCount) {
  const group = new THREE.Group();
  const streamGeo = new THREE.CylinderGeometry(0.045, 0.06, 1, 18, 40, true);
  streamGeo.translate(0, -0.5, 0); // top at y = 0, grows downward when scaled
  const aT = new Float32Array(streamGeo.attributes.position.count);
  for (let i = 0; i < aT.length; i++) aT[i] = streamGeo.attributes.position.getY(i);
  streamGeo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  const stream = new THREE.Mesh(streamGeo, material);
  stream.frustumCulled = false;
  group.add(stream);

  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), material, dropletCount);
  drops.frustumCulled = false;
  const seeds = Array.from({ length: dropletCount }, (_, i) => ({
    a: (i / dropletCount) * Math.PI * 2 + Math.random() * 0.3,
    speed: 0.28 + Math.random() * 0.3,
    up: 0.55 + Math.random() * 0.55,
    size: 0.012 + Math.random() * 0.02,
    phase: Math.random()
  }));
  group.add(drops);
  return { group, stream, drops, seeds };
}

/* ---------- Beans ---------- */
export function beanGeometry(segments) {
  const g = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.75));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 0.6;
    let y = p.getY(i) * 0.42;
    const z = p.getZ(i) * 0.86;
    if (y > 0) y *= 0.74;
    const along = 1 - Math.min(1, (z / 0.86) ** 2);
    const crease = Math.exp(-((x / 0.07) ** 2)) * (y > 0 ? 1 : 0) * along;
    y -= crease * 0.24;
    x *= 1 + 0.06 * Math.sin(z * 4);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export function makeBeans(tier, material, rand = Math.random) {
  const total = tier.mapBeans;
  const free = tier.freeBeans;
  const mesh = new THREE.InstancedMesh(beanGeometry(tier.physical ? 22 : 14), material, total);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const mapLocal = sampleMalaysia(total, 1, 11);
  const color = new THREE.Color();
  const beans = [];
  for (let i = 0; i < total; i++) {
    const isFree = i < free;
    const z = isFree ? 1.8 - 9 * Math.pow(rand(), 0.6) : -2 + rand() * 3;
    let x = (rand() * 2 - 1) * 6.2;
    if (isFree && z > -2.5) x = 1.2 + rand() * 5; // beans near the front stay right of the text column
    const startAngle = rand() * Math.PI * 2;
    beans.push({
      free: isFree,
      home: new THREE.Vector3(isFree ? x : Math.cos(startAngle) * 9, isFree ? (rand() * 2 - 1) * 3.2 : Math.sin(startAngle) * 6, z),
      vy: 0.05 + rand() * 0.12,
      spin: new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.5) * 0.9, (rand() - 0.5) * 0.9),
      rot0: new THREE.Euler(rand() * 6.28, rand() * 6.28, rand() * 6.28),
      size: isFree ? 0.1 + rand() * 0.07 + Math.max(0, z) * 0.02 : 0.1,
      map: new THREE.Vector3(mapLocal[i * 3], mapLocal[i * 3 + 1], mapLocal[i * 3 + 2]),
      flat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + (rand() - 0.5) * 0.5, 0, rand() * 6.28)), // crease towards the viewer
      delay: rand() * 0.4
    });
    color.setHSL(0.055 + rand() * 0.02, 0.5 + rand() * 0.15, 0.07 + rand() * 0.06);
    mesh.setColorAt(i, color);
  }
  mesh.instanceColor.needsUpdate = true;
  return { mesh, beans };
}

/* ---------- Healthy Mix box and sachets ---------- */
export function makeProducts(renderer, mats, boxFront) {
  const group = new THREE.Group();
  const front = mats.print(boxFront);
  const side = mats.print(boxFaceTexture(renderer, 'side'));
  const top = mats.print(boxFaceTexture(renderer, 'top'));
  const back = mats.print(boxFaceTexture(renderer, 'back'));
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1.13, 0.5), [side, side, top, top, front, back]);
  group.add(box);

  const sachetGeo = new THREE.BoxGeometry(0.3, 0.95, 0.06, 1, 16, 1);
  const p = sachetGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 0.475;
    const puff = 1 - Math.pow(Math.abs(y), 6);
    p.setZ(i, p.getZ(i) * (0.15 + 0.85 * puff));
  }
  sachetGeo.computeVertexNormals();
  const sFront = mats.print(sachetTexture(renderer));
  const sPlain = new THREE.MeshStandardMaterial({ color: 0x113a30, roughness: 0.35, metalness: 0.2 });
  const sachets = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(sachetGeo, [sPlain, sPlain, sPlain, sPlain, sFront, sPlain]);
    m.userData = { orbit: 1.05 + i * 0.08, speed: 0.32 + i * 0.05, phase: (i * Math.PI * 2) / 3, lift: [0.35, -0.25, 0.05][i] };
    group.add(m);
    return m;
  });
  return { group, box, sachets };
}

/* ---------- Map pins ---------- */
export function makePins(renderer, mapHeight) {
  const group = new THREE.Group();
  const glow = glowTexture(renderer);
  const ring = glowTexture(renderer, { ring: true });
  const pins = [];
  for (const o of outlets.filter((x) => x.status === 'operating')) {
    const [x, y] = toMapXY([o.lat, o.lng], mapHeight);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf6d595 }));
    core.position.set(x, y, 0.3);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xf0c983, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.42);
    halo.position.copy(core.position);
    const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: ring, color: 0xf0c983, transparent: true, depthWrite: false, depthTest: false }));
    pulse.position.copy(core.position);
    group.add(core, halo, pulse);
    pins.push({ core, halo, pulse, open: true });
  }
  for (const s of pipeline.sites) {
    const [x, y] = toMapXY([s.lat, s.lng], mapHeight);
    const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: ring, color: 0xd9a85b, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false }));
    mark.position.set(x, y, 0.28);
    mark.scale.setScalar(0.11);
    group.add(mark);
    pins.push({ core: mark, open: false });
  }
  return { group, pins };
}

/* ---------- Gold dust ---------- */
export function makeDust(renderer, count = 160) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 6.5;
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 3.8;
    pos[i * 3 + 2] = -6 + Math.random() * 7;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: glowTexture(renderer),
    color: 0xf0c983,
    size: 0.07,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

/** Geometry and object factories for the home story: roasted beans, the Healthy Mix box, map pins and dust. */
import * as THREE from 'three';
import { sachetTexture, boxFaceTexture, glowTexture } from './textures.js';
import { sampleMalaysia, toMapXY } from '../content/malaysia.js';
import { outlets, pipeline } from '../content/outlets.js';

export function makeMaterials(tier) {
  const Physical = tier.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  return {
    bean: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.02, envMapIntensity: 0.45 }),
    print: (map) => new Physical({ map, roughness: 0.48, metalness: 0, ...(tier.physical ? { clearcoat: 0.25, clearcoatRoughness: 0.4 } : {}) })
  };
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

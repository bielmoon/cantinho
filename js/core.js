// Núcleo: renderer, câmera, luzes e o "estilo pintado" (toon + textura + contorno irregular)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

export const C = {
  ink: 0x3e2a20, cream: 0xf3e4c8, creamLight: 0xfaf1e0, white: 0xfbf6ec,
  walnut: 0x8a5a3b, wood: 0xc99a6b, woodLight: 0xdcb487, woodDark: 0x6e4630,
  terracotta: 0xc8674a, brick: 0xb0533c, sage: 0x8fa77f, deepGreen: 0x4f7352, leaf: 0x6b9460,
  mustard: 0xdba745, dusty: 0x6f8fa6, navy: 0x3f5068, rose: 0xd89a8b, blush: 0xe9b7a6, plum: 0x7d4b5e,
  caramel: 0xc78e5c, cardboard: 0xc99c68, plaster: 0xeedbc2, charcoal: 0x47403f, grey: 0x9a918a,
  aqua: 0x5fc8d8, aquaDeep: 0x2b9db5, lime: 0x9ed86a,
};

/* ---------- renderer / cena / câmera ---------- */
export const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
export const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
export const canvas = renderer.domElement;

export const scene = new THREE.Scene();
export const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
export const VIEW_H = 2.7;
export const CAM_HOME = new THREE.Vector3(0.05, 0.95, 0);
export const cam = { theta: 0.72, phi: 0.6, zoom: 0.93, tTheta: 0.72, tPhi: 0.6, tZoom: 0.93,
  target: CAM_HOME.clone(), tTarget: CAM_HOME.clone() };
function resize() {
  const a = innerWidth / innerHeight;
  // em tela em pé (celular) garante que o quarto caiba na largura
  const halfH = Math.max(VIEW_H * (innerHeight < 520 ? 1.12 : 1), 3.15 / a);   // telas baixas (celular deitado): um pouco mais de folga
  camera.left = -halfH * a; camera.right = halfH * a; camera.top = halfH; camera.bottom = -halfH;
  camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
}
resize(); addEventListener('resize', resize);
export function updateCamera(dt) {
  const k = 1 - Math.exp(-dt * 9);
  cam.theta += (cam.tTheta - cam.theta) * k; cam.phi += (cam.tPhi - cam.phi) * k;
  cam.zoom += (cam.tZoom - cam.zoom) * k; cam.target.lerp(cam.tTarget, k);
  const r = 24;
  camera.position.set(
    cam.target.x + Math.sin(cam.theta) * Math.cos(cam.phi) * r,
    cam.target.y + Math.sin(cam.phi) * r,
    cam.target.z + Math.cos(cam.theta) * Math.cos(cam.phi) * r);
  camera.lookAt(cam.target);
  camera.zoom = cam.zoom; camera.updateProjectionMatrix();
}

scene.add(new THREE.HemisphereLight(0xfff0dc, 0xb48a70, 1.35));
export const sun = new THREE.DirectionalLight(0xfff1de, 2.0);
sun.position.set(3.6, 7, 4.6);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 2048 : 4096, MOBILE ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -3.8, right: 3.8, top: 3.8, bottom: -3.8, near: 1, far: 20 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.018; sun.shadow.radius = 3;
scene.add(sun);

/* ---------- utilidades de estilo ---------- */
export const gradTex = (() => {
  const t = new THREE.DataTexture(new Uint8Array([105, 168, 222, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
export const n3 = (x, y, z) => Math.sin(x * 1.7 + Math.sin(y * 2.3)) * Math.cos(z * 1.3 + Math.sin(x * 0.7)) * 0.7
  + Math.sin(x * 3.1 + y * 2.7 + z * 1.9) * 0.3;
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const hex = h => new THREE.Color(h).getStyle();

export function canvasTex(w, h, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.userData = { canvas: c, draw };
  return t;
}

const texCache = new Map();
/** textura com cara de pintura: cor base + pinceladas + grão */
export function paintTex(base, o = {}) {
  const key = base + JSON.stringify(o, (k, v) => typeof v === 'function' ? v.toString().slice(0, 80) : v);
  if (texCache.has(key)) return texCache.get(key);
  const S = o.size || 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const col0 = new THREE.Color(base), hsl = {}; col0.getHSL(hsl);
  g.fillStyle = col0.getStyle(); g.fillRect(0, 0, S, S);
  if (o.pattern) o.pattern(g, S, col0);
  const n = o.strokes ?? 240, vary = o.vary ?? 0.07, len = o.len ?? 1;
  for (let i = 0; i < n; i++) {
    const col = new THREE.Color().setHSL(hsl.h + (rnd() - .5) * 0.025,
      Math.min(1, Math.max(0, hsl.s + (rnd() - .5) * 0.12)),
      Math.min(1, Math.max(0, hsl.l + (rnd() - .5) * vary * 2)));
    g.globalAlpha = (0.12 + rnd() * 0.18) * (o.alpha ?? 1); g.fillStyle = col.getStyle();
    const x = rnd() * S, y = rnd() * S, a = o.angle != null ? o.angle + (rnd() - .5) * .5 : rnd() * Math.PI;
    const rx = (5 + rnd() * 16) * len * S / 256, ry = (1.5 + rnd() * 3.5) * S / 256;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      if (x + dx < -40 || x + dx > S + 40 || y + dy < -40 || y + dy > S + 40) continue;
      g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, a, 0, Math.PI * 2); g.fill();
    }
  }
  if (o.over) { g.globalAlpha = 1; o.over(g, S, col0); }
  g.globalAlpha = 1;
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = (rnd() - .5) * 10; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  texCache.set(key, t); return t;
}

/** material toon pintado */
export function toon(base, o = {}) {
  let map = o.map || paintTex(base, o.tex || {});
  if (o.rep) { map = map.clone(); map.repeat.set(o.rep[0], o.rep[1]); map.needsUpdate = true; }
  const m = new THREE.MeshToonMaterial({ color: o.tint ?? 0xffffff, map, gradientMap: gradTex, side: o.side || THREE.FrontSide });
  if (o.emissive !== undefined) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.emissiveIntensity ?? 0; if (o.emissiveMap) m.emissiveMap = o.emissiveMap; }
  if (o.transparent) { m.transparent = true; m.opacity = o.opacity ?? 0.6; m.depthWrite = false; }
  return m;
}
/** material brilhante translúcido (para os poucos itens estilo "aero") */
export function aero(base, o = {}) {
  return new THREE.MeshPhongMaterial({
    color: base, shininess: o.shininess ?? 160, specular: 0xffffff,
    transparent: o.opacity !== undefined && o.opacity < 1, opacity: o.opacity ?? 1,
    emissive: base, emissiveIntensity: o.glow ?? 0.12, side: o.side || THREE.FrontSide,
    depthWrite: !(o.opacity !== undefined && o.opacity < 1),
  });
}
export const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

export const furnOutline = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
let curOutline = furnOutline;
export const setOutline = m => { curOutline = m || furnOutline; };

export function wobble(geo, amt, f = 7) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + amt * n3(x * f, y * f, z * f), y + amt * n3(y * f + 3, z * f, x * f), z + amt * n3(z * f + 7, x * f, y * f));
  }
  geo.computeVertexNormals(); return geo;
}
export function addOutline(mesh, thick) {
  let g = mesh.geometry.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g.clearGroups();
  g = mergeVertices(g, 1e-4); g.computeVertexNormals();
  const p = g.attributes.position, nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = thick * (0.55 + 0.9 * (0.5 + 0.5 * n3(x * 31, y * 29, z * 37)));
    p.setXYZ(i, x + nr.getX(i) * t, y + nr.getY(i) * t, z + nr.getZ(i) * t);
  }
  const hull = new THREE.Mesh(g, curOutline);
  hull.userData.hull = true; hull.raycast = () => {};
  mesh.add(hull); return hull;
}
/** cria um mesh "pintado": posição/rotação, sombra, contorno e leve irregularidade */
export function part(geo, mat, o = {}) {
  if (o.wob) wobble(geo, o.wob, o.wobF || 7);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(o.x || 0, o.y || 0, o.z || 0);
  m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
  if (o.outline !== 0) addOutline(m, o.outline ?? 0.005);
  if (o.add) o.add.add(m);
  return m;
}
export const RB = (w, h, d, r = 0.01, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.max(0.0005, Math.min(r, w / 2.05, h / 2.05, d / 2.05)));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function rod(a, b, r, mat, o = {}) {
  const len = a.distanceTo(b);
  const m = part(new THREE.CylinderGeometry(o.r2 ?? r, r, len, o.seg || 12), mat, { ...o, add: undefined });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  if (o.add) o.add.add(m);
  return m;
}
export function lathe(pts, seg = 32) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); }
export function tube(points, r, mat, o = {}) {
  const curve = new THREE.CatmullRomCurve3(points);
  return part(new THREE.TubeGeometry(curve, o.seg || 32, r, 8, false), mat, o);
}
/** brilho branco falso para superfícies "aero" */
export function shine(r, o = {}) {
  const g = new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.35);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o.opacity ?? 0.45, depthWrite: false }));
  m.position.set(o.x || 0, o.y || 0, o.z || 0); m.rotation.set(o.rx ?? -0.5, 0, o.rz ?? 0.4);
  m.raycast = () => {}; m.userData.noGhost = true;
  return m;
}
export function glowTex() {
  if (glowTex.t) return glowTex.t;
  return (glowTex.t = canvasTex(128, 128, g => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.35, 'rgba(255,200,120,.45)'); gr.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }));
}
export function glowSprite(color, size, opacity = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.userData.noGhost = true; return s;
}

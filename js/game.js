// Jogo: caixas, segurar/posicionar itens (chão, móveis, parede, gavetas), interações, salvar
import { THREE, C, scene, camera, canvas, renderer, cam, CAM_HOME, updateCamera, toon, part, RB, canvasTex, setOutline, glowTex, V, rnd } from './core.js';
import { audio, SFX, setMusic, setMuted } from './audio.js';
import { ROOM, colliders, surfaces, OB, wallRects, drawers, softSurfaces } from './room.js';
import { ITEMS_A } from './items1.js';
import { ITEMS_B } from './items2.js';

const DEFS = { ...ITEMS_A, ...ITEMS_B };
const BOXES = [
  { id: 'cxEscritorio', label: 'escritório', x: 0.38, z: -0.22, rot: 0.12, items: ['monitor', 'teclado', 'mouse', 'mousepad', 'gabinete', 'fones', 'caixinha', 'notebook', 'controle'] },
  { id: 'cxEletronicos', label: 'eletrônicos', x: -0.55, z: 0.55, rot: -0.15, items: ['celular', 'mp3', 'bolha', 'radio', 'camera', 'toca', 'despertador', 'relogio', 'aquario'] },
  { id: 'cxDecoracao', label: 'decoração', x: 0.22, z: 0.78, rot: 0.08, items: ['planta', 'cacto', 'flores', 'retrato', 'posterSerra', 'posterFormas', 'quadro', 'espelho', 'varal'] },
  { id: 'cxEssenciais', label: 'essenciais', x: -0.22, z: 1.32, rot: -0.06, items: ['livro1', 'livro2', 'livro3', 'caneca', 'garrafa', 'caderno', 'estojo', 'lapis', 'luminaria'] },
  { id: 'cxAconchego', label: 'aconchego ♥', x: 0.86, z: 1.36, rot: 0.18, items: ['vela', 'globo', 'urso', 'coelho', 'mochila', 'tenis', 'almofada1', 'almofada2', 'cobertor'] },
];
const ITEM_COUNT = BOXES.reduce((n, b) => n + b.items.length, 0);

/* ================= caixa (como entidade móvel) ================= */
function boxDef(label) {
  return {
    name: 'Caixa', box: true, sound: 'box', w: 0.56, d: 0.42, h: 0.42, floorOnly: true,
    build(g, e) {
      const W = 0.56, D = 0.42, H = 0.4, t = 0.014;
      const cb = toon(C.cardboard, { tex: { strokes: 300, vary: 0.06, angle: Math.PI / 2, len: 1.5 } });
      const inner = toon(0xa87b4f, { tex: { strokes: 200 } }), tape = toon(0xe9d3a6, { tex: { strokes: 60 } });
      const body = new THREE.Group(); g.add(body);
      const P = (geo, m, o) => part(geo, m, { ...o, add: body });
      P(RB(W, t, D, 0.004), inner, { y: t / 2, outline: 0.005 });
      P(RB(W, H, t, 0.005), cb, { y: H / 2, z: D / 2 - t / 2, outline: 0.006, wob: 0.002 });
      P(RB(W, H, t, 0.005), cb, { y: H / 2, z: -D / 2 + t / 2, outline: 0.006, wob: 0.002 });
      P(RB(t, H, D - 2 * t, 0.005), cb, { x: W / 2 - t / 2, y: H / 2, outline: 0.006, wob: 0.002 });
      P(RB(t, H, D - 2 * t, 0.005), cb, { x: -W / 2 + t / 2, y: H / 2, outline: 0.006, wob: 0.002 });
      P(RB(0.08, 0.12, 0.004, 0.002), tape, { y: H - 0.06, z: D / 2 + 0.001, outline: 0 });
      const lt = canvasTex(256, 128, (c) => {
        c.fillStyle = '#f6ead2'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#b08960'; c.lineWidth = 4; c.strokeRect(6, 6, 244, 116);
        c.fillStyle = '#4a3428'; c.font = '46px "Patrick Hand", cursive'; c.textAlign = 'center'; c.fillText(label, 128, 80);
      });
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshToonMaterial({ map: lt }));
      lab.position.set(0.11, 0.18, D / 2 + 0.002); lab.rotation.z = 0.04; body.add(lab);
      const paper = toon(C.creamLight);
      for (let i = 0; i < 6; i++) P(new THREE.IcosahedronGeometry(0.06 + rnd() * 0.03, 1), paper, { x: (rnd() - .5) * 0.38, y: H - 0.115 + rnd() * 0.02, z: (rnd() - .5) * 0.26, outline: 0.004, wob: 0.015, wobF: 40 });
      const flaps = [];
      const mk = (px, pz, geo, off, axis, ang, y) => {
        const pv = new THREE.Group(); pv.position.set(px, y, pz); body.add(pv);
        const f = part(geo, cb, { outline: 0.005, wob: 0.002, add: pv }); f.position.copy(off);
        flaps.push({ pv, axis, ang }); return f;
      };
      mk(W / 2 - t / 2, 0, RB(0.2, t * 0.8, D - 0.03, 0.004), V(-0.1, 0, 0), 'z', -2.15, H);
      mk(-W / 2 + t / 2, 0, RB(0.2, t * 0.8, D - 0.03, 0.004), V(0.1, 0, 0), 'z', 2.15, H);
      const f1 = mk(0, D / 2 - t / 2, RB(W - 0.01, t * 0.8, D / 2, 0.004), V(0, 0, -D / 4), 'x', 2.05, H + t);
      const f2 = mk(0, -D / 2 + t / 2, RB(W - 0.01, t * 0.8, D / 2, 0.004), V(0, 0, D / 4), 'x', -2.05, H + t);
      for (const f of [f1, f2]) part(new THREE.BoxGeometry(0.08, 0.003, D / 2), tape, { y: t * 0.4 + 0.0015, outline: 0, add: f });
      e.parts = { body, flaps, openT: 0, wob: 0, goneT: 0 };
    },
  };
}

/* ================= entidades ================= */
const ents = {};
const ghostMat = new THREE.MeshBasicMaterial({ color: 0xfff6e6, transparent: true, opacity: 0.4, depthWrite: false });
function makeEnt(id, def) {
  const e = { id, def, pos: V(0, 0, 0), rot: 0, rotT: 0, placed: false, inBox: null, fromBox: null, sid: null, wall: null,
    drawer: null, dBase: null, state: {}, anim: null, shake: 0, parts: null };
  e.outlineMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  setOutline(e.outlineMat);
  e.root = new THREE.Group(); e.vis = new THREE.Group(); e.model = new THREE.Group();
  e.root.add(e.vis); e.vis.add(e.model);
  def.build(e.model, e);
  setOutline(null);
  // fantasma (prévia)
  const gh = e.model.clone(true), kill = [];
  gh.traverse(o => {
    if (o.isSprite || o.userData.noGhost || o.isLight) kill.push(o);
    else if (o.isMesh) { if (o.userData.hull) o.visible = false; else { o.material = ghostMat; o.castShadow = false; o.raycast = () => {}; } }
  });
  kill.forEach(o => o.parent && o.parent.remove(o));
  e.ghost = new THREE.Group(); e.ghost.add(gh); e.ghost.visible = false; scene.add(e.ghost);
  e.meshes = [];
  e.model.traverse(o => { if (o.isMesh && !o.userData.hull) { o.userData.owner = e; e.meshes.push(o); } });
  e.root.visible = false; scene.add(e.root);
  if (def.lightDef || e.lightDef) {
    const L = e.lightDef; e.light = new THREE.PointLight(L.color, 0, L.distance, L.decay); scene.add(e.light);
  }
  ents[id] = e; return e;
}
for (const b of BOXES) {
  const be = makeEnt(b.id, boxDef(b.label));
  be.contents = [...b.items]; be.opened = false; be.gone = false;
  be.pos.set(b.x, 0.014, b.z); be.rot = be.rotT = b.rot; be.placed = true; be.sid = 'floor';
  be.root.position.copy(be.pos); be.root.rotation.y = be.rot; be.root.visible = true;
  for (const id of b.items) { const it = makeEnt(id, DEFS[id]); it.inBox = b.id; }
}
const ORDER = Object.keys(ents);
const placed = () => ORDER.map(i => ents[i]).filter(e => e.placed);

/* ================= colisão / encaixe ================= */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(9, 9);
const DOWN = V(0, -1, 0);
const RIGID = 0.0015, SOFT = 0.006;

function entOB(e) {
  const d = e.def, tol = d.soft ? SOFT : RIGID;
  if (d.wall) {
    if (e.wall === 'back') return { x: e.pos.x, z: ROOM.wallZ + d.d / 2, hw: d.w / 2, hd: d.d / 2, rot: 0, y0: e.pos.y - d.h / 2, y1: e.pos.y + d.h / 2, tol, ent: e };
    return { x: ROOM.wallX + d.d / 2, z: e.pos.z, hw: d.w / 2, hd: d.d / 2, rot: Math.PI / 2, y0: e.pos.y - d.h / 2, y1: e.pos.y + d.h / 2, tol, ent: e };
  }
  return { x: e.pos.x, z: e.pos.z, hw: d.w / 2, hd: d.d / 2, rot: e.rot, y0: e.pos.y, y1: e.pos.y + d.h, tol, ent: e };
}
const axes = r => [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]];
function sat(a, b) {
  const A = axes(a.rot), B = axes(b.rot), dx = b.x - a.x, dz = b.z - a.z;
  let best = Infinity, bx = 0, bz = 0;
  for (const ax of [...A, ...B]) {
    const d = dx * ax[0] + dz * ax[1];
    const ra = a.hw * Math.abs(A[0][0] * ax[0] + A[0][1] * ax[1]) + a.hd * Math.abs(A[1][0] * ax[0] + A[1][1] * ax[1]);
    const rb = b.hw * Math.abs(B[0][0] * ax[0] + B[0][1] * ax[1]) + b.hd * Math.abs(B[1][0] * ax[0] + B[1][1] * ax[1]);
    const ov = ra + rb - Math.abs(d);
    if (ov <= 0) return null;
    if (ov < best) { best = ov; const s = d > 0 ? -1 : 1; bx = ax[0] * s * ov; bz = ax[1] * s * ov; }
  }
  return [bx, bz];
}
const shrunk = (o, t) => ({ x: o.x, z: o.z, rot: o.rot, hw: Math.max(0.003, o.hw - t), hd: Math.max(0.003, o.hd - t) });
const vOverlap = (c, o) => c.y < o.y1 - 0.003 && c.y + c.h > o.y0 + 0.003;
const extents = c => { const cs = Math.abs(Math.cos(c.rot)), sn = Math.abs(Math.sin(c.rot)); return [cs * c.hw + sn * c.hd, sn * c.hw + cs * c.hd]; };
function clampRoom(c) {
  const [ex, ez] = extents(c);
  c.x = Math.min(ROOM.maxX - ex, Math.max(ROOM.minX + ex, c.x));
  c.z = Math.min(ROOM.maxZ - ez, Math.max(ROOM.minZ + ez, c.z));
  if (c.x - ex - ROOM.minX < 0.05) c.x = ROOM.minX + ex + 0.002;   // ímã leve nas paredes
  if (c.z - ez - ROOM.minZ < 0.05) c.z = ROOM.minZ + ez + 0.002;
}
function clampRect(c, r) {
  const [ex, ez] = extents(c);
  if (r.x1 - r.x0 < 2 * ex || r.z1 - r.z0 < 2 * ez) return false;
  c.x = Math.min(r.x1 - ex, Math.max(r.x0 + ex, c.x)); c.z = Math.min(r.z1 - ez, Math.max(r.z0 + ez, c.z)); return true;
}
function resolve(c, obs) {
  let moved = false;
  for (const o of obs) {
    if (!vOverlap(c, o)) continue;
    const m = sat(shrunk(c, c.tol), shrunk(o, o.tol ?? RIGID));
    if (m) { c.x += m[0] * 1.03; c.z += m[1] * 1.03; moved = true; }
  }
  return moved;
}
const anyOverlap = (c, obs) => obs.some(o => vOverlap(c, o) && sat(shrunk(c, c.tol), shrunk(o, o.tol ?? RIGID)));
function neighborSnap(c, obs) {
  const q = r => { const k = ((r % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); return k < 0.01 || k > Math.PI / 2 - 0.01; };
  if (!q(c.rot)) return;
  const [ex, ez] = extents(c);
  for (const o of obs) {
    if (!o.ent || !q(o.rot) || !vOverlap(c, o)) continue;
    const [ox, oz] = extents(o);
    const zOver = Math.abs(c.z - o.z) < ez + oz - 0.02, xOver = Math.abs(c.x - o.x) < ex + ox - 0.02;
    const gx = Math.abs(c.x - o.x) - ex - ox, gz = Math.abs(c.z - o.z) - ez - oz;
    if (zOver && gx > 0.004 && gx < 0.03) c.x += Math.sign(o.x - c.x) * (gx - 0.004);
    else if (xOver && gz > 0.004 && gz < 0.03) c.z += Math.sign(o.z - c.z) * (gz - 0.004);
  }
}
function surfaceOwnerOf(o) {
  if (o.userData.sid) return o.userData.sid;
  const e = o.userData.owner;
  if (e && e.def && e.def.stackTop && e.placed) return 'ent:' + e.id;
  return null;
}
function rootSid(sid) { let s = sid, n = 0; while (s && s.startsWith('ent:') && n++ < 10) s = ents[s.slice(4)].sid; return s; }
const drawerOf = sid => { const r = rootSid(sid); return r && r.startsWith('drawer:') ? drawers[r.slice(7)] : null; };

function supportAt(x, z, fromY, exclude, noStack = false) {
  const list = surfaces.slice();
  if (!noStack) for (const e of placed()) if (e !== exclude && e.def.stackTop) list.push(...e.meshes);
  raycaster.set(V(x, fromY, z), DOWN); raycaster.far = 4;
  const hits = raycaster.intersectObjects(list, false);
  raycaster.far = Infinity;
  for (const h of hits) {
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
    if (n.y > 0.5) return { y: h.point.y, sid: surfaceOwnerOf(h.object) };
  }
  return null;
}
function obstaclesFor(e, supSid) {
  const dr = drawerOf(supSid), list = [];
  for (const o of OB) if (!(dr && o.furn === dr.furn)) list.push(o);
  for (const d of Object.values(drawers)) if (d.offset > 0.004 && d !== dr) list.push(d.box());
  for (const p of placed()) if (p !== e) list.push(entOB(p));
  return list;
}
const floorPlane = new THREE.Plane(V(0, 1, 0), 0);
function castFrom() {
  raycaster.setFromCamera(pointer, camera);
}
function computePlacement(e, noStack = false) {
  const def = e.def;
  if (def.wall) return wallPlacement(e);
  castFrom();
  const list = colliders.slice();
  for (const p of placed()) if (p !== e) list.push(...p.meshes);
  const hits = raycaster.intersectObjects(list, false);
  let sx, sz, sy;
  if (hits.length) {
    const h = hits[0], n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
    sx = h.point.x; sz = h.point.z;
    sy = (surfaceOwnerOf(h.object) && n.y > 0.6) ? h.point.y : h.point.y + 0.02;
  } else {
    const p = V(0, 0, 0); if (!raycaster.ray.intersectPlane(floorPlane, p)) return null;
    sx = p.x; sz = p.z; sy = 0;
  }
  const c = { x: sx, z: sz, y: 0, rot: e.rotT, hw: def.w / 2, hd: def.d / 2, h: def.h, tol: def.soft ? SOFT : RIGID };
  clampRoom(c);
  let fromY = sy + 0.1;
  let s0 = supportAt(c.x, c.z, fromY, e, noStack || def.floorOnly);
  if (def.floorOnly && (!s0 || s0.sid !== 'floor')) {
    const p = V(0, 0, 0); raycaster.ray.intersectPlane(floorPlane, p); c.x = p.x; c.z = p.z; clampRoom(c);
    fromY = 0.08; s0 = supportAt(c.x, c.z, fromY, e, true);
  }
  if (!s0) return null;
  c.y = s0.y;
  const dr = drawerOf(s0.sid);
  let valid = true;
  if (dr && !clampRect(c, dr.rect())) valid = false;
  const obs = obstaclesFor(e, s0.sid);
  for (let i = 0; i < 10; i++) { const mv = resolve(c, obs); clampRoom(c); if (dr) clampRect(c, dr.rect()); if (!mv) break; }
  neighborSnap(c, obs);
  if (anyOverlap(c, obs)) valid = false;
  const s1 = supportAt(c.x, c.z, fromY, e, noStack || def.floorOnly);
  if (!s1 || s1.sid !== s0.sid) valid = false; else c.y = s1.y;
  if (def.floorOnly && s0.sid !== 'floor') valid = false;
  if (dr && (dr.offset < dr.open * 0.9 || def.h > dr.innerH)) valid = false;
  const sink = def.soft && softSurfaces.has(rootSid(s0.sid)) ? 0.012 : 0;
  if (!valid && !noStack && s0.sid.startsWith('ent:')) { const alt = computePlacement(e, true); if (alt && alt.valid) return alt; }
  return { c, valid, sid: s0.sid, pos: V(c.x, c.y - sink, c.z), rot: c.rot };
}

/* parede: plano da parede, retângulos proibidos e coisas encostadas nela */
function wallObstacleRects(wall, e, d) {
  const rects = wallRects[wall].slice();
  const add = (ob) => {
    if (ob.ent && ob.ent.def.wall && ob.ent.wall === wall) {
      const o = ob.ent, u = wall === 'back' ? o.pos.x : o.pos.z;
      rects.push({ u0: u - o.def.w / 2, u1: u + o.def.w / 2, v0: o.pos.y - o.def.h / 2, v1: o.pos.y + o.def.h / 2 }); return;
    }
    const [ex, ez] = extents(ob);
    if (wall === 'back' && ob.z - ez < ROOM.wallZ + d + 0.002) rects.push({ u0: ob.x - ex, u1: ob.x + ex, v0: ob.y0, v1: ob.y1 });
    if (wall === 'left' && ob.x - ex < ROOM.wallX + d + 0.002) rects.push({ u0: ob.z - ez, u1: ob.z + ez, v0: ob.y0, v1: ob.y1 });
  };
  for (const o of OB) add(o);
  for (const dr of Object.values(drawers)) if (dr.offset > 0.004) add(dr.box());
  for (const p of placed()) if (p !== e) add(entOB(p));
  return rects;
}
function wallPlacement(e) {
  const def = e.def; castFrom();
  const r = raycaster.ray; let best = null;
  const tryPlane = (wall, n, k) => {
    const denom = r.direction.dot(n); if (denom > -1e-4) return;
    const t = (k - r.origin.dot(n)) / denom; if (t < 0) return;
    const p = r.origin.clone().addScaledVector(r.direction, t);
    const inside = wall === 'back' ? (p.x > ROOM.wallX - 0.05 && p.x < ROOM.maxX + 0.05) : (p.z > ROOM.wallZ - 0.05 && p.z < ROOM.maxZ + 0.05);
    if (inside && p.y > -0.1 && p.y < ROOM.H + 0.2 && (!best || t < best.t)) best = { wall, p, t };
  };
  tryPlane('back', V(0, 0, 1), ROOM.wallZ); tryPlane('left', V(1, 0, 0), ROOM.wallX);
  if (!best) return null;
  const wall = best.wall, hw = def.w / 2, hh = def.h / 2;
  const c = { u: wall === 'back' ? best.p.x : best.p.z, v: best.p.y };
  const [u0, u1] = wall === 'back' ? [ROOM.wallX, ROOM.maxX] : [ROOM.wallZ, ROOM.maxZ];
  const rects = wallObstacleRects(wall, e, def.d);
  const clamp = () => { c.u = Math.min(u1 - hw - 0.01, Math.max(u0 + hw + 0.01, c.u)); c.v = Math.min(ROOM.H - hh, Math.max(hh, c.v)); };
  const t = 0.0015, hit = R => c.u - hw + t < R.u1 && c.u + hw - t > R.u0 && c.v - hh + t < R.v1 && c.v + hh - t > R.v0;
  for (let i = 0; i < 12; i++) {
    clamp(); let moved = false;
    for (const R of rects) {
      if (!hit(R)) continue;
      const opts = [[R.u0 - (c.u + hw), 0], [R.u1 - (c.u - hw), 0], [0, R.v0 - (c.v + hh)], [0, R.v1 - (c.v - hh)]];
      opts.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
      c.u += opts[0][0] * 1.02; c.v += opts[0][1] * 1.02; moved = true;
    }
    if (!moved) break;
  }
  // ímã leve: alinhar centro/topo com vizinhos da mesma parede
  for (const o of placed()) if (o !== e && o.def.wall && o.wall === wall) {
    if (Math.abs(c.v - o.pos.y) < 0.025) c.v = o.pos.y;
    else if (Math.abs((c.v + hh) - (o.pos.y + o.def.h / 2)) < 0.02) c.v = o.pos.y + o.def.h / 2 - hh;
  }
  clamp();
  const valid = !rects.some(hit);
  const pos = wall === 'back' ? V(c.u, c.v, ROOM.wallZ) : V(ROOM.wallX, c.v, c.u);
  return { valid, sid: 'wall:' + wall, wall, pos, rot: wall === 'back' ? 0 : Math.PI / 2 };
}

/* ================= estado e interação ================= */
const state = { held: null, mode: 'click', place: null, hover: null, photo: false, lastTarget: null };
const tip = document.getElementById('tip');

function pickTarget() {
  const list = colliders.slice();
  for (const p of placed()) list.push(...p.meshes);
  const base = pointer.clone(), px = 2 / innerWidth, py = 2 / innerHeight;
  const offs = [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]];
  let fallback = null;
  for (const [ox, oy] of offs) {   // raio de tolerância: facilita pegar itens pequenos
    raycaster.setFromCamera(new THREE.Vector2(base.x + ox * px, base.y + oy * py), camera);
    const h = raycaster.intersectObjects(list, false)[0];
    if (!h) continue;
    const o = h.object;
    if (o.userData.owner && o.userData.owner !== 'static') return o.userData.owner;
    if (ox === 0 && oy === 0) fallback = o.userData.drawer ? { drawer: o.userData.drawer } : 'none';
  }
  return fallback === 'none' ? null : fallback;
}
function boxTop(be) { return be.root.localToWorld(V(0, 0.42, 0)); }
function spawnFromBox(be) {
  if (!be.contents.length || state.held) return;
  const e = ents[be.contents.shift()];
  e.inBox = null; e.fromBox = be.id; e.prev = null; e.root.visible = true; e.rot = e.rotT = 0;
  e.root.position.copy(boxTop(be)); e.root.rotation.y = 0;
  e.anim = { type: 'pop', t: 0, from: boxTop(be) };
  state.held = e; state.mode = 'click'; be.parts.wob = 1; SFX.pop(); save(); updateCounter();
}
function clickBox(be) {
  if (!be.opened) { be.opened = true; be.parts.wob = 1; SFX.boxOpen(); save(); return; }
  if (be.parts.openT > 0.7) spawnFromBox(be);
}
function pickUp(e, mode) {
  e.prev = { pos: e.pos.clone(), rot: e.rot, sid: e.sid, wall: e.wall, drawer: e.drawer, dBase: e.dBase && e.dBase.clone() };
  e.placed = false; e.anim = null; e.drawer = null;
  state.held = e; state.mode = mode; e.rotT = e.rot;
  SFX.pick(); settleChildren(e); setHover(null);
}
function setDrawerLink(e) {
  const d = drawerOf(e.sid);
  if (d) { e.drawer = d.id; e.dBase = e.pos.clone().addScaledVector(d.dirV, -d.offset); } else { e.drawer = null; e.dBase = null; }
}
function settleChildren(base, dyIfMoved = null) {
  for (const o of placed()) {
    if (o.sid !== 'ent:' + base.id) continue;
    let dy;
    if (dyIfMoved !== null) { dy = dyIfMoved; o.pos.y += dy; }
    else {
      const s = supportAt(o.pos.x, o.pos.z, o.pos.y + 0.02, o);
      if (!s) continue;
      dy = s.y - o.pos.y; o.pos.y = s.y; o.sid = s.sid;
    }
    setDrawerLink(o);
    o.anim = { type: 'drop', t: 0, from: o.root.position.clone() };
    settleChildren(o, dy);
  }
}
function tryPlace() {
  const e = state.held, p = state.place;
  if (!e || (e.anim?.type === 'pop' && e.anim.t < 0.6)) return;
  if (!p || !p.valid) { SFX.deny(); e.shake = 1; state.mode = 'click'; return; }
  e.pos.copy(p.pos); e.rot = e.rotT = p.rot; e.sid = p.sid; e.wall = p.wall || null;
  e.placed = true; setDrawerLink(e);
  e.anim = { type: 'drop', t: 0, from: e.root.position.clone() };
  e.ghost.visible = false; state.held = null; state.place = null;
  save(); updateCounter();
}
function returnHeld() {
  const e = state.held; if (!e) return;
  e.ghost.visible = false;
  if (e.prev) {
    Object.assign(e, { sid: e.prev.sid, wall: e.prev.wall }); e.pos.copy(e.prev.pos); e.rot = e.rotT = e.prev.rot; e.placed = true; setDrawerLink(e);
    e.anim = { type: 'drop', t: 0, from: e.root.position.clone() };
  } else {
    const be = ents[e.fromBox];
    if (!be || be.gone) { SFX.deny(); return; }
    be.contents.unshift(e.id); e.inBox = be.id; e.root.visible = false; be.parts.wob = 0.6; SFX.box();
  }
  state.held = null; save(); updateCounter();
}
function toggleDrawer(id) {
  const d = drawers[id];
  const opening = d.target === 0;
  if (opening) {
    const vol = d.box(d.open);
    for (const p of placed()) {
      if (drawerOf(p.sid) === d) continue;
      const o = entOB(p), c = { ...vol, y: vol.y0, h: vol.y1 - vol.y0, tol: RIGID };
      if (vOverlap(c, o) && sat(shrunk(c, RIGID), shrunk(o, o.tol))) { SFX.deny(); d.shake = 1; p.shake = 1; return; }
    }
  }
  d.target = opening ? d.open : 0; SFX.drawer(opening); save();
}
function setHover(t) {
  if (state.hover && state.hover.outlineMat) state.hover.outlineMat.color.set(C.ink);
  state.hover = t;
  if (t && t.outlineMat) t.outlineMat.color.set(0xb8642e);
  canvas.style.cursor = state.held ? 'grabbing' : t ? (t.def ? 'grab' : 'pointer') : 'default';
  let text = '';
  if (t && t.def) {
    if (t.def.box) text = !t.opened ? 'abrir caixa · arraste: mover' : t.contents.length ? `tirar item (${t.contents.length}) · arraste: mover` : 'caixa vazia';
    else text = t.def.hint ? `${t.def.name} — ${t.def.hint}` : t.def.name;
  } else if (t && t.drawer) text = drawers[t.drawer].target ? 'fechar gaveta' : 'abrir gaveta';
  tip.textContent = text; tip.style.opacity = text ? 1 : 0;
}
function updateCounter() {
  const out = ORDER.filter(id => !ents[id].def.box && (ents[id].placed || ents[id] === state.held)).length;
  document.getElementById('count').textContent = `${out} / ${ITEM_COUNT} itens`;
}

/* poeirinha */
const puffs = [];
const puffMat = new THREE.SpriteMaterial({ map: glowTex(), color: 0xf6e7cf, transparent: true, depthWrite: false, opacity: 0.8 });
function puff(p, n = 7, soft = false) {
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(puffMat.clone()), a = i / n * Math.PI * 2 + Math.random();
    s.position.copy(p).add(V(Math.cos(a) * 0.05, 0.01, Math.sin(a) * 0.05)); s.scale.setScalar(0.04);
    s.userData = { v: V(Math.cos(a) * (soft ? .25 : .45), 0.25 + Math.random() * 0.2, Math.sin(a) * (soft ? .25 : .45)), t: 0 };
    scene.add(s); puffs.push(s);
  }
}

/* ================= entrada (mouse + toque) ================= */
let down = null, orbit = null, wheelAcc = 0, gesture = null;
const touches = new Map();          // dedos na tela
const TOUCH_LIFT = 70;              // no toque, o item fica um pouco acima do dedo
let lastType = 'mouse';
const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';
function setPointer(e) {
  const lift = isTouch(e) && state.held ? TOUCH_LIFT : 0;
  pointer.set(e.clientX / innerWidth * 2 - 1, -((e.clientY - lift) / innerHeight) * 2 + 1);
  if (!isTouch(e)) { tip.style.left = e.clientX + 16 + 'px'; tip.style.top = e.clientY + 14 + 'px'; }
}
function toast(text) {   // no toque não existe "passar o mouse": mostra o nome rapidinho
  if (!text) return;
  tip.textContent = text; tip.style.left = '50%'; tip.style.top = '74px'; tip.style.transform = 'translateX(-50%)'; tip.style.opacity = 1;
  clearTimeout(toast.t); toast.t = setTimeout(() => { tip.style.opacity = 0; tip.style.transform = ''; }, 1400);
}
function zoomAt(factor, cx, cy) {
  const z0 = cam.tZoom, z1 = Math.min(4, Math.max(0.8, z0 * factor));
  if (z1 === z0) return;
  const nx = cx / innerWidth * 2 - 1, ny = -(cy / innerHeight) * 2 + 1, f = 1 / z0 - 1 / z1;
  const right = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 1);
  cam.tTarget.addScaledVector(right, nx * camera.right * f).addScaledVector(up, ny * camera.top * f);
  clampTarget();
  if (z1 < 1.0) cam.tTarget.lerp(CAM_HOME, 0.5);
  cam.tZoom = z1;
}
function clampTarget() {
  cam.tTarget.x = Math.min(2.2, Math.max(-2.2, cam.tTarget.x)); cam.tTarget.y = Math.min(2, Math.max(0.2, cam.tTarget.y)); cam.tTarget.z = Math.min(1.8, Math.max(-1.8, cam.tTarget.z));
}
function panBy(dx, dy) {   // arrasta a câmera (dois dedos) em unidades de tela
  const right = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 1);
  const k = 2 * camera.top / camera.zoom / innerHeight;
  cam.tTarget.addScaledVector(right, -dx * k).addScaledVector(up, dy * k); clampTarget();
}
function rotateHeld(dir) { const h = state.held; if (!h || h.def.wall) return; h.rotT += dir * Math.PI / 12; SFX.rot(); }
function activate(t, e) {   // clique/toque "parado" num alvo
  if (t && t.drawer) { toggleDrawer(t.drawer); setHover(t); }
  else if (t && t.def) {
    if (isTouch(e)) toast(t.def.box ? (t.opened ? (t.contents.length ? `caixa: ${t.contents.length} itens` : '') : 'caixa aberta!') : t.def.name);
    if (t.def.box) clickBox(t);
    else if (t.def.interact) { t.def.interact(t); t.anim = { type: 'land', t: 0, amp: 0.05 }; save(); }
    else pickUp(t, isTouch(e) ? 'drag' : 'click');
  }
}
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  audio(); lastType = e.pointerType; document.body.classList.toggle('touch', isTouch(e));
  if (isTouch(e)) {
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (touches.size === 2) {           // começa gesto de dois dedos: zoom (pinça) + girar câmera
      down = null;
      const [a, b] = [...touches.values()];
      gesture = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, ang: Math.atan2(b.y - a.y, b.x - a.x) };
      return;
    }
    if (touches.size > 2) return;
  }
  setPointer(e);
  if (state.photo && e.button === 0 && !isTouch(e)) return;
  if (e.button === 1 || e.button === 2) { orbit = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, target: state.held || state.photo ? null : pickTarget(), heldAtDown: !!state.held, moved: false, touch: isTouch(e) };
});
canvas.addEventListener('pointermove', e => {
  if (isTouch(e) && touches.has(e.pointerId)) {
    touches.get(e.pointerId).x = e.clientX; touches.get(e.pointerId).y = e.clientY;
    if (gesture && touches.size >= 2) {
      const [a, b] = [...touches.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x);
      if (gesture.d > 10) zoomAt(d / gesture.d, cx, cy);
      let da = ang - gesture.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      cam.tTheta = Math.min(1.42, Math.max(0.15, cam.tTheta - da * 1.2));       // torcer os dedos gira a câmera
      if (cam.tZoom > 1.05) panBy(cx - gesture.cx, cy - gesture.cy);            // com zoom, arrastar move a vista
      else cam.tPhi = Math.min(1.15, Math.max(0.28, cam.tPhi + (cy - gesture.cy) * 0.004)); // sem zoom, inclina
      Object.assign(gesture, { d, cx, cy, ang });
      return;
    }
    if (gesture) return;
  }
  setPointer(e);
  if (orbit) {
    cam.tTheta = Math.min(1.42, Math.max(0.15, cam.tTheta - (e.clientX - orbit.x) * 0.006));
    cam.tPhi = Math.min(1.15, Math.max(0.28, cam.tPhi + (e.clientY - orbit.y) * 0.004));
    orbit.x = e.clientX; orbit.y = e.clientY; return;
  }
  if (down && !down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (down.touch ? 10 : 6)) {
    down.moved = true;
    const t = down.target;
    if (!state.held && t && t.def) {
      // arrastar uma caixa aberta puxa o próximo item direto para a mão; caixa fechada (ou vazia) se move
      if (t.def.box && t.opened && t.contents.length && t.parts.openT > 0.7) { spawnFromBox(t); state.mode = 'drag'; }
      else pickUp(t, 'drag');
      setPointer(e);
    }
  }
  if (!state.held && !state.photo && !isTouch(e)) { const t = pickTarget(); if (t !== state.hover && !(t && state.hover && t.drawer && t.drawer === state.hover.drawer)) setHover(t); }
});
function endTouch(e) {
  touches.delete(e.pointerId);
  if (gesture) { if (touches.size === 0) gesture = null; return true; }
  return false;
}
canvas.addEventListener('pointercancel', e => { if (isTouch(e)) { touches.delete(e.pointerId); if (!touches.size) gesture = null; down = null; } });
canvas.addEventListener('pointerup', e => {
  if (isTouch(e) && endTouch(e)) { down = null; return; }
  if (orbit && (e.button === 1 || e.button === 2)) { orbit = null; return; }
  if (!down || e.button !== 0) return;
  if (state.held) {
    if (down.touch) { if (down.heldAtDown || state.mode === 'drag') { state.place = computePlacement(state.held); tryPlace(); } }
    else if (down.heldAtDown || state.mode === 'drag') tryPlace();
  } else if (!down.moved) activate(down.target, e);
  down = null;
  canvas.style.cursor = state.held ? 'grabbing' : 'default';
});
addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey || !state.held || state.held.def.wall) { zoomAt(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); return; }
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) >= 40) { rotateHeld(Math.sign(wheelAcc)); wheelAcc = 0; }
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (state.photo) setPhoto(false); else returnHeld(); }
  if (e.key === 'q' || e.key === 'Q') cam.tTheta = Math.min(1.42, cam.tTheta + 0.3);
  if (e.key === 'e' || e.key === 'E') cam.tTheta = Math.max(0.15, cam.tTheta - 0.3);
  if (e.key === 'r' || e.key === 'R') rotateHeld(1);
  if (e.key === 'f' || e.key === 'F') recenter();
});
function recenter() { cam.tZoom = 0.93; cam.tTarget.copy(CAM_HOME); cam.tTheta = 0.72; cam.tPhi = 0.6; }
// barra que aparece enquanto segura um item (essencial no celular, útil no PC)
const holdBar = document.getElementById('holdbar');
document.getElementById('btnRotL').onclick = () => rotateHeld(-1);
document.getElementById('btnRotR').onclick = () => rotateHeld(1);
document.getElementById('btnBack').onclick = () => returnHeld();
document.getElementById('btnCenter').onclick = () => recenter();
function updateHoldBar() {
  const h = state.held, show = !!h && !state.photo;
  holdBar.classList.toggle('show', show); document.body.classList.toggle('holding', show);
  if (show) { holdBar.classList.toggle('wall', !!h.def.wall); document.getElementById('holdName').textContent = h.def.name; }
}

/* modo foto */
function setPhoto(on) { if (on && state.held) returnHeld(); state.photo = on; document.body.classList.toggle('photo', on); setHover(null); }
document.getElementById('btnPhoto').onclick = () => setPhoto(true);
document.getElementById('btnExit').onclick = () => setPhoto(false);
document.getElementById('btnShot').onclick = () => {
  SFX.shutter();
  const fl = document.getElementById('flash'); fl.style.transition = 'none'; fl.style.opacity = 0.9;
  requestAnimationFrame(() => { fl.style.transition = 'opacity .5s'; fl.style.opacity = 0; });
  renderer.render(scene, camera);
  const a = document.createElement('a'); a.download = 'meu-cantinho.png'; a.href = canvas.toDataURL('image/png'); a.click();
};
document.getElementById('btnReset').onclick = () => { if (confirm('Recomeçar o quarto do zero?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } };

/* ================= salvar / carregar ================= */
const SAVE_KEY = 'cantinho-quarto-v1';
function save() {
  const d = { ents: {}, drawers: {} };
  for (const id of ORDER) {
    const e = ents[id];
    let s = e.placed ? { p: e.pos.toArray(), r: e.rot, sid: e.sid, wall: e.wall } : null;
    if (e === state.held && e.prev) s = { p: e.prev.pos.toArray(), r: e.prev.rot, sid: e.prev.sid, wall: e.prev.wall };
    if (s) s.dBase = (e === state.held ? e.prev?.dBase : e.dBase)?.toArray() || null;
    const rec = { s, st: e.state };
    if (e.def.box) Object.assign(rec, { contents: e.contents.slice(), opened: e.opened, gone: e.gone });
    d.ents[id] = rec;
  }
  if (state.held && !state.held.prev) d.ents[state.held.fromBox].contents.unshift(state.held.id);
  for (const [id, dr] of Object.entries(drawers)) d.drawers[id] = dr.target > 0;
  localStorage.setItem(SAVE_KEY, JSON.stringify(d));
}
const NO_RESTORE = new Set(['radio', 'toca', 'bolha', 'celular', 'despertador', 'camera', 'globo']);
function load() {
  let d; try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { }
  if (!d) return;
  for (const [id, open] of Object.entries(d.drawers || {})) { const dr = drawers[id]; if (dr && open) { dr.target = dr.offset = dr.open; dr.grp.position.copy(dr.closed).addScaledVector(dr.dirV, dr.offset); } }
  for (const [id, rec] of Object.entries(d.ents || {})) {
    const e = ents[id]; if (!e) continue;
    if (e.def.box) { e.contents = rec.contents || []; e.opened = !!rec.opened; e.gone = !!rec.gone; if (e.opened) e.parts.openT = 1; }
    if (rec.s) {
      e.placed = true; e.inBox = null; e.pos.fromArray(rec.s.p); e.rot = e.rotT = rec.s.r; e.sid = rec.s.sid; e.wall = rec.s.wall;
      if (rec.s.dBase) { const dr = drawerOf(e.sid); e.dBase = V(...rec.s.dBase); if (dr) { e.drawer = dr.id; e.pos.copy(e.dBase).addScaledVector(dr.dirV, dr.offset); } }
      e.root.visible = true; e.root.position.copy(e.pos); e.root.rotation.y = e.rot;
    } else if (!e.def.box) { e.placed = false; e.root.visible = false; }
    if (e.def.box && (e.gone || !rec.s)) { e.placed = false; e.root.visible = false; e.gone = true; }
    if (rec.st && !NO_RESTORE.has(id) && rec.st.on && e.def.interact) { setMuted(true); e.def.interact(e); setMuted(false); }
  }
  // itens que estavam numa caixa voltam para o rótulo certo
  for (const b of BOXES) for (const id of ents[b.id].contents) { ents[id].inBox = b.id; ents[id].placed = false; ents[id].root.visible = false; }
}
load();
updateCounter();

/* ================= loop ================= */
const clock = new THREE.Clock();
const easeOutBack = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const lerpAng = (a, b, k) => a + (b - a) * k;
let time = 0;
const vel = V(0, 0, 0), lastPos = V(0, 0, 0);
function landItem(e) {
  const d = e.def, onSoft = softSurfaces.has(rootSid(e.sid));
  if (onSoft && d.sound !== 'fabric') { SFX.fabric(0.7); SFX[d.sound](0.35); } else SFX[d.sound](1);
  e.anim = { type: 'land', t: 0, amp: d.soft ? 0.2 : onSoft ? 0.15 : 0.11 };
  if (!d.wall) puff(e.pos, d.soft || onSoft ? 5 : 7, d.soft || onSoft);
}
function frame(dt) {
  time += dt;
  updateCamera(dt);

  updateHoldBar();
  // gavetas
  for (const d of Object.values(drawers)) {
    const prev = d.offset;
    d.offset += (d.target - d.offset) * (1 - Math.exp(-dt * 10));
    if (Math.abs(d.target - d.offset) < 0.0005) d.offset = d.target;
    d.shake = Math.max(0, (d.shake || 0) - dt * 3);
    d.grp.position.copy(d.closed).addScaledVector(d.dirV, d.offset + Math.sin(time * 50) * 0.004 * d.shake);
    if (prev !== d.offset) for (const e of placed()) if (e.drawer === d.id && e.dBase) {
      e.pos.copy(e.dBase).addScaledVector(d.dirV, d.offset);
      if (!e.anim || e.anim.type === 'land') e.root.position.copy(e.pos);
    }
  }

  // item na mão
  const h = state.held;
  if (h) {
    const p = state.place = computePlacement(h);
    let target;
    if (p) {
      const lift = 0.2 + Math.sin(time * 4) * 0.012;
      target = h.def.wall ? p.pos.clone().add(p.wall === 'back' ? V(0, 0, 0.14) : V(0.14, 0, 0)) : p.pos.clone().add(V(0, lift, 0));
      h.ghost.visible = true; h.ghost.position.copy(p.pos); h.ghost.rotation.y = p.rot;
      ghostMat.color.set(p.valid ? 0xfff6e6 : 0xd9735a); ghostMat.opacity = p.valid ? 0.42 : 0.35;
      if (h.def.wall) h.rotT = p.rot;
      state.lastTarget = target;
    } else { h.ghost.visible = false; target = state.lastTarget || h.root.position.clone(); }
    if (h.anim && h.anim.type === 'pop') {
      h.anim.t += dt / 0.42;
      const t = Math.min(1, h.anim.t), ee = 1 - Math.pow(1 - t, 3);
      h.root.position.lerpVectors(h.anim.from, target, ee); h.root.position.y += Math.sin(Math.PI * t) * 0.35;
      h.vis.scale.setScalar(0.35 + 0.65 * easeOutBack(t)); h.vis.rotation.y = (1 - ee) * 2.2;
      if (t >= 1) { h.anim = null; h.vis.scale.setScalar(1); h.vis.rotation.y = 0; }
    } else h.root.position.lerp(target, 1 - Math.exp(-dt * 16));
    h.root.rotation.y = lerpAng(h.root.rotation.y, h.rotT, 1 - Math.exp(-dt * 14));
    vel.copy(h.root.position).sub(lastPos).divideScalar(Math.max(dt, 1e-3)); lastPos.copy(h.root.position);
    const lv = V(vel.x, 0, vel.z).applyAxisAngle(V(0, 1, 0), -h.root.rotation.y);
    h.vis.rotation.z = THREE.MathUtils.lerp(h.vis.rotation.z, THREE.MathUtils.clamp(-lv.x * 0.12, -0.35, 0.35), 0.2);
    h.vis.rotation.x = THREE.MathUtils.lerp(h.vis.rotation.x, THREE.MathUtils.clamp(lv.z * 0.12, -0.35, 0.35), 0.2);
    canvas.style.cursor = 'grabbing';
  }

  // itens pousados, caixas, ticks
  for (const id of ORDER) {
    const e = ents[id];
    if (e.shake > 0) { e.shake = Math.max(0, e.shake - dt * 3); e.vis.position.x = Math.sin(time * 60) * 0.015 * e.shake; } else e.vis.position.x = 0;
    if (e !== h) {
      if (e.anim?.type === 'drop') {
        e.anim.t += dt / 0.13; const t = Math.min(1, e.anim.t);
        e.root.position.lerpVectors(e.anim.from, e.pos, t * t);
        e.root.rotation.y = lerpAng(e.root.rotation.y, e.rot, 0.5);
        e.vis.rotation.x *= 0.7; e.vis.rotation.z *= 0.7;
        if (t >= 1) { e.root.position.copy(e.pos); e.root.rotation.y = e.rot; e.vis.rotation.set(0, 0, 0); landItem(e); }
      } else if (e.anim?.type === 'land') {
        e.anim.t += dt; const t = e.anim.t, A = e.anim.amp * Math.exp(-t * 9) * Math.cos(t * 26);
        e.vis.scale.set(1 + A * 0.5, 1 - A, 1 + A * 0.5);
        if (t > 0.8) { e.vis.scale.set(1, 1, 1); e.anim = null; }
      }
    }
    if (e.def.box && !e.gone) tickBox(e, dt);
    if (e.def.tick && e.root.visible) e.def.tick(e, dt, time);
    if (e.light) {
      e.lightDef.anchor.getWorldPosition(e.light.position);
      e.light.intensity = e.root.visible ? e.lightDef.intensity * (e.lightK || 0) : 0;
    }
  }

  for (let i = puffs.length - 1; i >= 0; i--) {
    const s = puffs[i], u = s.userData; u.t += dt;
    s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(0.9);
    s.scale.setScalar(0.04 + u.t * 0.12); s.material.opacity = Math.max(0, 0.7 - u.t * 1.6);
    if (u.t > 0.45) { scene.remove(s); s.material.dispose(); puffs.splice(i, 1); }
  }
  renderer.render(scene, camera);
}
function tickBox(be, dt) {
  const P = be.parts;
  P.openT = Math.min(1, P.openT + (be.opened ? dt / 0.55 : 0));
  P.flaps.forEach((f, i) => {
    const tt = Math.min(1, Math.max(0, (P.openT - i * 0.08) / 0.75)), ee = tt < 1 ? easeOutBack(tt) : 1;
    const a = f.ang * ee * (1 + Math.sin(time * 1.6 + i) * 0.012 * tt);
    if (f.axis === 'x') f.pv.rotation.x = a; else f.pv.rotation.z = a;
  });
  P.wob = Math.max(0, P.wob - dt * 2.5);
  const w = P.wob * Math.sin(time * 30) * 0.06;
  let sy = 1 - w, sxz = 1 + w * 0.5;
  // caixa vazia some depois que o último item foi pousado
  const busy = state.held && state.held.fromBox === be.id && !state.held.prev;
  if (be.opened && !be.contents.length && !busy && be.placed && state.held !== be) {
    P.goneT += dt / 0.6;
    if (P.goneT > 0.4) { const g = Math.min(1, (P.goneT - 0.4) / 0.6); sy *= Math.max(0.001, 1 - g); sxz *= 1 + g * 0.15; }
    if (P.goneT >= 1) { be.gone = true; be.placed = false; be.root.visible = false; SFX.box(0.7); puff(be.pos, 10, true); save(); }
  } else P.goneT = 0;
  P.body.scale.set(sxz, sy, sxz);
}
function tick() { frame(Math.min(0.05, clock.getDelta())); requestAnimationFrame(tick); }
tick();

window.__cantinho = { ents, drawers, state, cam, camera, pointer, THREE, computePlacement, tryPlace, pickUp, spawnFromBox, clickBox, toggleDrawer, returnHeld, save,
  audit() {   // lista de sobreposições reais entre itens e com móveis
    const out = [], P = placed(), T = RIGID;
    for (let i = 0; i < P.length; i++) {
      const a = entOB(P[i]), ca = { ...a, y: a.y0, h: a.y1 - a.y0, tol: 0 };
      for (let j = i + 1; j < P.length; j++) { const b = entOB(P[j]); if (vOverlap(ca, b) && sat(shrunk(ca, P[i].def.soft ? SOFT : T), shrunk(b, P[j].def.soft ? SOFT : T))) out.push(P[i].id + ' x ' + P[j].id); }
      const dr = drawerOf(P[i].sid);
      for (const o of OB) if (!(dr && o.furn === dr.furn) && vOverlap(ca, o) && sat(shrunk(ca, T), shrunk(o, T))) out.push(P[i].id + ' x movel(' + (o.furn || 'parede') + ')');
    }
    return out;
  },
  step(n = 30, dt = 1 / 60) { for (let i = 0; i < n; i++) frame(dt); } };

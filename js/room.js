// O quarto: diorama com duas paredes, móveis, gavetas que abrem e o registro de superfícies/obstáculos
import { THREE, C, scene, toon, part, RB, rod, rnd, hex, canvasTex, V, flat } from './core.js';

export const ROOM = { minX: -2.185, maxX: 2.2, minZ: -1.785, maxZ: 1.8, H: 2.6, wallX: -2.2, wallZ: -1.8 };
export const colliders = [];   // tudo que o raio de posicionamento "enxerga"
export const surfaces = [];    // onde dá para apoiar coisas (meshes com sid)
export const OB = [];          // obstáculos estáticos (caixas orientadas)
export const wallRects = { back: [], left: [] }; // áreas de parede proibidas (janela, porta...)
export const drawers = {};     // gavetas por id
export const softSurfaces = new Set(['bed', 'pufe']);

const room = new THREE.Group(); scene.add(room);

function reg(obj, { sid = null, collide = true, drawer = null } = {}) {
  obj.updateMatrixWorld(true);
  obj.traverse(o => {
    if (!o.isMesh || o.userData.hull) return;
    o.userData.owner = 'static';
    if (sid) o.userData.sid = sid;
    if (drawer) o.userData.drawer = drawer;
    if (collide) colliders.push(o);
    if (sid) surfaces.push(o);
  });
}
function obstacle(x0, x1, z0, z1, y0, y1, furn = null) {
  const o = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, rot: 0, y0, y1, furn, tol: 0.001 };
  OB.push(o); return o;
}
const wallRect = (wall, u0, u1, v0, v1) => wallRects[wall].push({ u0, u1, v0, v1 });

/* ================= piso ================= */
function plankPattern(g, S) {
  const rows = 20, rh = S / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * S * 0.3;
    while (x < S) {
      const w = S * (0.18 + rnd() * 0.22);
      const col = new THREE.Color(C.wood).offsetHSL((rnd() - .5) * 0.02, (rnd() - .5) * 0.06, (rnd() - .5) * 0.07);
      g.fillStyle = col.getStyle(); g.fillRect(x, r * rh, w, rh);
      g.strokeStyle = 'rgba(110,70,45,.18)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const yy = r * rh + rh * (0.2 + rnd() * 0.6);
        g.beginPath(); g.moveTo(x + 4, yy); g.bezierCurveTo(x + w * .3, yy + (rnd() - .5) * 4, x + w * .7, yy + (rnd() - .5) * 4, x + w - 4, yy); g.stroke();
      }
      if (rnd() < 0.25) { g.fillStyle = 'rgba(110,70,45,.25)'; g.beginPath(); g.ellipse(x + w * rnd(), r * rh + rh / 2, 4, 2, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(95,58,38,.55)'; g.fillRect(x, r * rh, 2, rh);
      x += w;
    }
    g.fillStyle = 'rgba(95,58,38,.5)'; g.fillRect(0, r * rh, S, 2);
  }
}
{
  const top = toon(C.wood, { tex: { size: 1024, pattern: plankPattern, strokes: 600, angle: 0, len: 2, vary: 0.05 } });
  const side = toon(0x8b5a3e, { tex: { strokes: 200, angle: 0, len: 2 } });
  const slab = part(new THREE.BoxGeometry(4.52, 0.16, 3.72), [side, side, top, side, side, side], { x: -0.06, y: -0.08, z: -0.06, outline: 0.014 });
  room.add(slab); reg(slab, { sid: 'floor' });
}

/* ================= paredes ================= */
function wallTex(wMeters) {
  const H = 2.76, px = 240, W = Math.round(wMeters * px), Hp = Math.round(H * px);
  return canvasTex(W, Hp, (g) => {
    const yWain = Hp - (0.9 + 0.16) * px;
    // papel de parede
    g.fillStyle = hex(C.plaster); g.fillRect(0, 0, W, yWain);
    const sw = 0.14 * px;
    for (let x = 0; x < W; x += sw) { g.fillStyle = 'rgba(214,182,150,.22)'; g.fillRect(x, 0, sw / 2, yWain); }
    for (let i = 0; i < W / sw; i++) for (let j = 0; j < yWain / (0.3 * px); j++) {
      const x = i * sw + sw * 0.75, y = j * 0.3 * px + (i % 2) * 0.15 * px + 20;
      g.fillStyle = 'rgba(200,120,95,.32)';
      g.beginPath(); g.ellipse(x, y, 3, 5, 0.4, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 5, y + 4, 3, 5, -0.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(120,150,110,.35)'; g.beginPath(); g.ellipse(x + 1, y + 10, 1.5, 4, 0, 0, 7); g.fill();
    }
    // lambri pintado de sálvia com ranhuras
    g.fillStyle = hex(0x9db08c); g.fillRect(0, yWain, W, Hp - yWain);
    const pw = 0.11 * px;
    for (let x = 0; x < W; x += pw) {
      g.fillStyle = 'rgba(70,90,60,.28)'; g.fillRect(x, yWain, 2, Hp - yWain);
      g.fillStyle = 'rgba(255,255,240,.12)'; g.fillRect(x + 3, yWain, 3, Hp - yWain);
    }
    // pinceladas
    for (let i = 0; i < W * Hp / 900; i++) {
      const x = rnd() * W, y = rnd() * Hp;
      g.globalAlpha = 0.07 + rnd() * 0.08; g.fillStyle = rnd() < .5 ? '#fff6e8' : '#b99273';
      g.beginPath(); g.ellipse(x, y, 6 + rnd() * 18, 2 + rnd() * 3, rnd() * 3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  });
}
{
  const cap = toon(0x9c6b4f, { tex: { strokes: 120 } });
  const backMat = toon(0, { map: wallTex(4.52) }), leftMat = toon(0, { map: wallTex(3.6) });
  const back = part(new THREE.BoxGeometry(4.52, ROOM.H + 0.16, 0.12), [cap, cap, cap, cap, backMat, cap], { x: -0.06, y: ROOM.H / 2 - 0.08, z: -1.86, outline: 0.014 });
  const left = part(new THREE.BoxGeometry(0.12, ROOM.H + 0.16, 3.6), [leftMat, cap, cap, cap, cap, cap], { x: -2.26, y: ROOM.H / 2 - 0.08, z: 0, outline: 0.014 });
  room.add(back, left); reg(back); reg(left);
  const trim = toon(C.creamLight), base = toon(C.walnut);
  // rodapé, moldura do lambri e sanca
  room.add(part(RB(4.4, 0.09, 0.016, 0.004), base, { y: 0.045, z: -1.792, outline: 0.004 }));
  room.add(part(RB(0.016, 0.09, 3.6, 0.004), base, { x: -2.192, y: 0.045, outline: 0.004 }));
  room.add(part(RB(4.4, 0.03, 0.02, 0.006), trim, { y: 0.9, z: -1.79, outline: 0.004 }));
  room.add(part(RB(0.02, 0.03, 3.6, 0.006), trim, { x: -2.19, y: 0.9, outline: 0.004 }));
  room.add(part(RB(4.4, 0.06, 0.04, 0.01), trim, { y: ROOM.H - 0.03, z: -1.78, outline: 0.005 }));
  room.add(part(RB(0.04, 0.06, 3.6, 0.01), trim, { x: -2.18, y: ROOM.H - 0.03, outline: 0.005 }));
  for (const w of ['back', 'left']) { wallRect(w, -9, 9, 0.88, 0.92); wallRect(w, -9, 9, ROOM.H - 0.07, 9); wallRect(w, -9, 9, -9, 0.1); }
}

/* ================= porta (parede esquerda) ================= */
{
  const z0 = 0.95, z1 = 1.75, h = 2.05, x = ROOM.wallX;
  const doorM = toon(0xf0e2c9), cas = toon(C.creamLight), knob = toon(C.mustard);
  const g = new THREE.Group(); room.add(g);
  g.add(part(RB(0.035, h - 0.02, z1 - z0 - 0.02, 0.008), doorM, { x: x + 0.018, y: h / 2, z: (z0 + z1) / 2, outline: 0.006 }));
  for (const [py, ph] of [[1.45, 0.75], [0.55, 0.75]])
    for (const pz of [-0.17, 0.17]) g.add(part(RB(0.012, ph, 0.28, 0.01), doorM, { x: x + 0.04, y: py, z: (z0 + z1) / 2 + pz, outline: 0.003 }));
  g.add(part(RB(0.05, 0.07, z1 - z0 + 0.16, 0.01), cas, { x: x + 0.025, y: h + 0.035, z: (z0 + z1) / 2, outline: 0.005 }));
  for (const zz of [z0 - 0.04, z1 + 0.04]) g.add(part(RB(0.05, h, 0.08, 0.01), cas, { x: x + 0.025, y: h / 2, z: zz, outline: 0.005 }));
  g.add(part(new THREE.SphereGeometry(0.028, 14, 10), knob, { x: x + 0.07, y: 1.0, z: z0 + 0.08, outline: 0.004 }));
  g.add(part(RB(0.02, 0.1, 0.05, 0.01), knob, { x: x + 0.045, y: 1.0, z: z0 + 0.08, outline: 0.003 }));
  reg(g);
  wallRect('left', z0 - 0.09, z1 + 0.09, -9, h + 0.08);
  obstacle(x, x + 0.08, z0 - 0.08, z1 + 0.08, 0, h + 0.07);
  // interruptor
  const sw = part(RB(0.012, 0.11, 0.07, 0.008), cas, { x: x + 0.006, y: 1.15, z: z0 - 0.2, outline: 0.003 });
  sw.add(part(RB(0.01, 0.035, 0.02, 0.004), toon(0xe9dcc4), { x: 0.008, outline: 0.002 }));
  room.add(sw); wallRect('left', z0 - 0.25, z0 - 0.15, 1.08, 1.22);
}

/* ================= janela ================= */
function skyTex() {
  return canvasTex(256, 256, g => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#9dbfcc'); gr.addColorStop(0.6, '#d7dccb'); gr.addColorStop(1, '#f2d7b5');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,250,240,.8)';
    for (const [x, y, s] of [[60, 60, 1], [180, 40, .8], [140, 95, .6]])
      for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * 14 * s, y + Math.abs(k - 2) * 3, 20 * s, 12 * s, 0, 0, 7); g.fill(); }
    g.fillStyle = '#9fb38e'; g.beginPath(); g.moveTo(0, 210); g.bezierCurveTo(70, 170, 150, 200, 256, 175); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
    g.fillStyle = '#7f9a78'; g.beginPath(); g.moveTo(0, 235); g.bezierCurveTo(90, 205, 170, 240, 256, 220); g.lineTo(256, 256); g.lineTo(0, 256); g.fill();
    g.fillStyle = '#c98a6a'; g.fillRect(40, 205, 16, 12); g.fillStyle = '#9c5a45'; g.beginPath(); g.moveTo(36, 206); g.lineTo(48, 196); g.lineTo(60, 206); g.fill();
    g.fillStyle = '#5f7f5b';
    for (const [x, y, r] of [[200, 175, 26], [222, 160, 20], [186, 160, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#6b4a35'; g.fillRect(201, 185, 6, 30);
  });
}
{
  const wx = -0.25, wy = 1.62, ww = 1.0, wh = 1.0, z = ROOM.wallZ;
  const frame = toon(C.creamLight), sill = toon(C.woodLight);
  const g = new THREE.Group(); room.add(g);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: skyTex() }));
  sky.position.set(wx, wy, z + 0.004); g.add(sky);
  const fT = 0.06;
  for (const [w, h, x, y] of [[ww + fT * 2, fT, 0, wh / 2 + fT / 2], [ww + fT * 2, fT, 0, -wh / 2 - fT / 2], [fT, wh, -ww / 2 - fT / 2, 0], [fT, wh, ww / 2 + fT / 2, 0], [0.025, wh, 0, 0], [ww, 0.025, 0, 0.08]])
    g.add(part(RB(w, h, 0.05, 0.008), frame, { x: wx + x, y: wy + y, z: z + 0.025, outline: 0.005 }));
  const sy = wy - wh / 2 - fT;
  const s = part(RB(ww + 0.26, 0.04, 0.16, 0.01), sill, { x: wx, y: sy - 0.02, z: z + 0.08, outline: 0.006 });
  g.add(s); reg(s, { sid: 'sill' });
  obstacle(wx - (ww + 0.26) / 2, wx + (ww + 0.26) / 2, z, z + 0.16, sy - 0.04, sy - 0.002);
  g.add(rod(V(wx - 0.74, wy + wh / 2 + 0.17, z + 0.09), V(wx + 0.74, wy + wh / 2 + 0.17, z + 0.09), 0.012, toon(C.walnut)));
  for (const s2 of [-1, 1]) g.add(part(new THREE.SphereGeometry(0.022, 12, 8), toon(C.walnut), { x: wx + s2 * 0.75, y: wy + wh / 2 + 0.17, z: z + 0.09, outline: 0.003 }));
  const curtainMat = toon(C.sage, { side: THREE.DoubleSide, tex: { angle: Math.PI / 2, len: 2, strokes: 300 } });
  for (const side of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.3, 1.25, 18, 8), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = (0.625 - y) / 1.25;
      p.setZ(i, Math.sin(x * 48) * 0.022 * (0.5 + t * 0.6));
      p.setX(i, x * (0.75 + 0.35 * t) + side * t * 0.03);
    }
    geo.computeVertexNormals();
    g.add(part(geo, curtainMat, { x: wx + side * (ww / 2 + 0.18), y: wy + wh / 2 + 0.16 - 0.625, z: z + 0.11, outline: 0 }));
    obstacle(wx + side * (ww / 2 + 0.18) - 0.2, wx + side * (ww / 2 + 0.18) + 0.2, z, z + 0.15, 0.94, 2.3);
  }
  reg(g, { collide: false }); colliders.push(s);
  wallRect('back', wx - ww / 2 - 0.42, wx + ww / 2 + 0.42, sy - 0.06, wy + wh / 2 + 0.24);
}

/* ================= gavetas ================= */
/** gaveta genérica: frente em z=0 local, caixa até z=-depth; dir 'z' (abre para +z) ou 'x' (abre para +x) */
function makeDrawer({ id, furn, x, y, z, w, h, depth, dir = 'z', front, body, open = 0.24, knob }) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); if (dir === 'x') grp.rotation.y = Math.PI / 2;
  room.add(grp);
  const t = 0.012, ih = h - 0.035;
  const bottom = part(RB(w - 0.03, t, depth - 0.02, 0.003), body, { y: -h / 2 + 0.02, z: -depth / 2, outline: 0.003 });
  grp.add(bottom);
  grp.add(part(RB(t, ih, depth - 0.02, 0.003), body, { x: -w / 2 + 0.015 + t / 2, y: -h / 2 + 0.02 + ih / 2, z: -depth / 2, outline: 0.003 }));
  grp.add(part(RB(t, ih, depth - 0.02, 0.003), body, { x: w / 2 - 0.015 - t / 2, y: -h / 2 + 0.02 + ih / 2, z: -depth / 2, outline: 0.003 }));
  grp.add(part(RB(w - 0.03, ih, t, 0.003), body, { y: -h / 2 + 0.02 + ih / 2, z: -depth + 0.01, outline: 0.003 }));
  const fr = part(RB(w, h, 0.022, 0.008), front, { z: -0.011 + 0.011, outline: 0.005, wob: 0.0015 });
  grp.add(fr);
  if (knob === 'bar') grp.add(part(RB(w * 0.35, 0.018, 0.018, 0.008), toon(C.charcoal), { y: h * 0.12, z: 0.022, outline: 0.003 }));
  else grp.add(part(new THREE.SphereGeometry(0.018, 12, 8), toon(knob ?? C.walnut), { z: 0.022, outline: 0.003 }));
  // interior (a parte que recebe itens)
  const floorY = -h / 2 + 0.02 + t / 2;
  const d = {
    id, furn, grp, dir, open, offset: 0, target: 0, w, h, depth,
    closed: grp.position.clone(), dirV: dir === 'x' ? V(1, 0, 0) : V(0, 0, 1),
    innerH: ih - 0.006, sid: 'drawer:' + id,
    inner: { x0: -w / 2 + 0.03, x1: w / 2 - 0.03, z0: -depth + 0.022, z1: -0.02, y: floorY },
  };
  grp.traverse(o => { if (o.isMesh && !o.userData.hull) o.userData.drawer = id; });
  bottom.userData.sid = d.sid;
  grp.updateMatrixWorld(true);
  grp.traverse(o => { if (o.isMesh && !o.userData.hull) { o.userData.owner = 'static'; colliders.push(o); } });
  surfaces.push(bottom);
  d.rect = () => {   // retângulo interno no mundo (eixos alinhados)
    grp.updateMatrixWorld(true);
    const a = grp.localToWorld(V(d.inner.x0, d.inner.y, d.inner.z0)), b = grp.localToWorld(V(d.inner.x1, d.inner.y, d.inner.z1));
    return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), y: a.y };
  };
  d.box = (off = d.offset) => {   // volume externo da gaveta com abertura "off"
    const c = d.closed.clone().addScaledVector(d.dirV, off - depth / 2);
    const hwX = dir === 'x' ? depth / 2 : w / 2, hdZ = dir === 'x' ? w / 2 : depth / 2;
    return { x: c.x, z: c.z, hw: hwX, hd: hdZ, rot: 0, y0: y - h / 2, y1: y + h / 2, furn: 'drawer:' + id, tol: 0.001 };
  };
  drawers[id] = d;
  return d;
}

/* ================= cama ================= */
function quiltPattern(g, S) {
  g.strokeStyle = 'rgba(150,80,70,.35)'; g.lineWidth = 2;
  for (let i = -S; i < S * 2; i += S / 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke();
    g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke();
  }
  g.fillStyle = 'rgba(255,240,225,.5)';
  for (let x = 0; x < S; x += S / 6) for (let y = 0; y < S; y += S / 6) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
}
{
  const bx0 = ROOM.minX, bx1 = -1.0, bz0 = ROOM.minZ, bz1 = 0.25, cx = (bx0 + bx1) / 2, w = bx1 - bx0, L = bz1 - bz0, cz = (bz0 + bz1) / 2;
  const wd = toon(C.walnut);
  const bed = new THREE.Group(); room.add(bed);
  bed.add(part(RB(w, 0.2, L, 0.03), wd, { x: cx, y: 0.16, z: cz, outline: 0.01, wob: 0.003 }));
  for (const [x, z] of [[bx0 + 0.06, bz1 - 0.06], [bx1 - 0.06, bz1 - 0.06]]) bed.add(part(RB(0.08, 0.1, 0.08, 0.015), wd, { x, y: 0.05, z, outline: 0.006 }));
  // cabeceira com almofadado
  bed.add(part(RB(w + 0.02, 1.0, 0.07, 0.035), wd, { x: cx, y: 0.5, z: bz0 + 0.035, outline: 0.01, wob: 0.004 }));
  for (let i = 0; i < 3; i++) bed.add(part(RB((w - 0.12) / 3 - 0.02, 0.36, 0.05, 0.04), toon(C.dusty), { x: bx0 + 0.06 + (i + 0.5) * (w - 0.12) / 3, y: 0.76, z: bz0 + 0.085, outline: 0.006, wob: 0.006 }));
  bed.add(part(RB(w - 0.04, 0.17, L - 0.1, 0.05), toon(C.creamLight), { x: cx, y: 0.34, z: cz + 0.03, outline: 0.008, wob: 0.004 }));
  const blanket = part(RB(w + 0.03, 0.2, L * 0.64, 0.07, 4), toon(C.rose, { tex: { pattern: quiltPattern, strokes: 260 } }), { x: cx, y: 0.345, z: bz1 - L * 0.32 + 0.02, outline: 0.009, wob: 0.01, wobF: 4 });
  const fold = part(RB(w + 0.05, 0.05, 0.16, 0.025), toon(C.cream), { x: cx, y: 0.435, z: bz1 - L * 0.64 + 0.08, outline: 0.006, wob: 0.006 });
  const pillowM = toon(C.creamLight);
  const p1 = part(new THREE.SphereGeometry(0.5, 24, 14).scale(0.44, 0.12, 0.3), pillowM, { x: cx - 0.27, y: 0.46, z: bz0 + 0.27, outline: 0.008, wob: 0.008, wobF: 5 });
  const p2 = part(new THREE.SphereGeometry(0.5, 24, 14).scale(0.44, 0.12, 0.3), pillowM, { x: cx + 0.27, y: 0.46, z: bz0 + 0.27, ry: 0.08, outline: 0.008, wob: 0.008, wobF: 5 });
  bed.add(blanket, fold, p1, p2);
  reg(bed, { sid: 'bed' });
  obstacle(bx0, bx1, bz0, bz1, 0, 0.38, 'bed');
  obstacle(bx0, bx1, bz0, bz0 + 0.12, 0, 1.0, 'bed');
}

/* ================= criado-mudo ================= */
{
  const x0 = -0.95, x1 = -0.5, z0 = ROOM.minZ, z1 = -1.4, H = 0.56, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const m = toon(C.woodLight), dk = toon(C.wood);
  const g = new THREE.Group(); room.add(g);
  const top = part(RB(w + 0.02, 0.035, d + 0.01, 0.01), m, { x: cx, y: H - 0.0175, z: cz, outline: 0.006, wob: 0.002 });
  g.add(top);
  for (const s of [-1, 1]) g.add(part(RB(0.025, H - 0.1, d, 0.006), m, { x: cx + s * (w / 2 - 0.0125), y: 0.06 + (H - 0.1) / 2, z: cz, outline: 0.005 }));
  g.add(part(RB(w, 0.02, d, 0.005), m, { x: cx, y: 0.08, z: cz, outline: 0.004 }));
  g.add(part(RB(w - 0.05, 0.02, d - 0.03, 0.005), m, { x: cx, y: 0.3, z: cz - 0.01, outline: 0.004 }));
  g.add(part(RB(w - 0.04, H - 0.1, 0.015, 0.004), dk, { x: cx, y: 0.06 + (H - 0.1) / 2, z: z0 + 0.01, outline: 0.004 }));
  for (const [x, z] of [[x0 + 0.03, z1 - 0.03], [x1 - 0.03, z1 - 0.03], [x0 + 0.03, z0 + 0.03], [x1 - 0.03, z0 + 0.03]])
    g.add(rod(V(x, 0.07, z), V(x + (x < cx ? -0.01 : 0.01), 0, z + 0.01), 0.012, dk, { outline: 0.003 }));
  reg(top, { sid: 'nightstand' }); reg(g);
  obstacle(x0 - 0.01, x1 + 0.01, z0, z1 + 0.005, 0.3, H - 0.003, 'nightstand');
  obstacle(x0, x1, z0, z1, 0, 0.09, 'nightstand');
  obstacle(x0, x0 + 0.03, z0, z1, 0, H, 'nightstand'); obstacle(x1 - 0.03, x1, z0, z1, 0, H, 'nightstand');
  // prateleira de baixo também é superfície
  const low = g.children[3]; low.userData.sid = 'nightstand-low'; surfaces.push(low);
  makeDrawer({ id: 'criado', furn: 'nightstand', x: cx, y: 0.42, z: z1, w: w - 0.06, h: 0.2, depth: d - 0.06, front: toon(C.sage), body: m, open: 0.24, knob: C.mustard });
}

/* ================= escrivaninha + cadeira ================= */
{
  const x0 = 0.5, x1 = 2.1, z0 = ROOM.minZ, z1 = -1.1, top = 0.76;
  const wd = toon(C.woodLight), dk = toon(C.wood), wh = toon(C.creamLight);
  const desk = new THREE.Group(); room.add(desk);
  const tp = part(RB(x1 - x0, 0.04, z1 - z0, 0.012), wd, { x: (x0 + x1) / 2, y: top - 0.02, z: (z0 + z1) / 2, outline: 0.008, wob: 0.002 });
  desk.add(tp);
  for (const z of [z0 + 0.04, z1 - 0.04]) desk.add(part(RB(0.05, top - 0.04, 0.05, 0.01), dk, { x: x0 + 0.05, y: (top - 0.04) / 2, z, outline: 0.006 }));
  desk.add(part(RB(0.03, 0.03, z1 - z0 - 0.1, 0.008), dk, { x: x0 + 0.05, y: 0.12, z: (z0 + z1) / 2, outline: 0.004 }));
  // gaveteiro
  const px0 = 1.66, px1 = 2.08;
  desk.add(part(RB(px1 - px0, top - 0.04, z1 - z0 - 0.02, 0.01), wh, { x: (px0 + px1) / 2, y: (top - 0.04) / 2, z: (z0 + z1) / 2 - 0.01, outline: 0.007, wob: 0.002 }));
  reg(tp, { sid: 'desk' }); reg(desk);
  obstacle(x0, x1, z0, z1, top - 0.045, top - 0.003, 'desk');
  obstacle(px0, px1, z0, z1, 0, top - 0.04, 'desk');
  obstacle(x0 + 0.02, x0 + 0.08, z0, z1, 0, top, 'desk');
  makeDrawer({ id: 'mesa1', furn: 'desk', x: (px0 + px1) / 2, y: 0.6, z: z1 + 0.012, w: px1 - px0 - 0.04, h: 0.19, depth: 0.55, front: toon(C.mustard), body: wd, open: 0.3, knob: 'bar' });
  makeDrawer({ id: 'mesa2', furn: 'desk', x: (px0 + px1) / 2, y: 0.385, z: z1 + 0.012, w: px1 - px0 - 0.04, h: 0.2, depth: 0.55, front: toon(C.mustard), body: wd, open: 0.3, knob: 'bar' });
  desk.add(part(RB(px1 - px0 - 0.04, 0.2, 0.02, 0.008), toon(0xe9d9bf), { x: (px0 + px1) / 2, y: 0.15, z: z1 + 0.012, outline: 0.004 }));
  // tomada
  room.add(part(RB(0.07, 0.1, 0.01, 0.006), wh, { x: 1.25, y: 0.3, z: ROOM.wallZ + 0.005, outline: 0.003 }));
  wallRect('back', 1.2, 1.3, 0.24, 0.36);

  // cadeira de escritório
  const ch = new THREE.Group(); ch.position.set(1.12, 0, -0.72); room.add(ch);
  const seatM = toon(C.terracotta, { tex: { strokes: 300 } }), metal = toon(C.charcoal), cush = toon(C.terracotta);
  const seat = part(RB(0.46, 0.08, 0.44, 0.04), seatM, { y: 0.465, outline: 0.007, wob: 0.006 });
  ch.add(seat);
  ch.add(part(RB(0.44, 0.48, 0.07, 0.05), cush, { y: 0.83, z: 0.21, rx: -0.12, outline: 0.007, wob: 0.006 }));
  ch.add(rod(V(0, 0.55, 0.2), V(0, 0.42, 0.17), 0.018, metal, { outline: 0.003 }));
  ch.add(rod(V(0, 0.42, 0.17), V(0, 0.42, 0.0), 0.018, metal, { outline: 0.003 }));
  ch.add(rod(V(0, 0.42, 0), V(0, 0.1, 0), 0.025, metal, { outline: 0.004 }));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + 0.3, ex = Math.cos(a) * 0.26, ez = Math.sin(a) * 0.26;
    ch.add(rod(V(0, 0.1, 0), V(ex, 0.05, ez), 0.016, metal, { outline: 0.003 }));
    ch.add(part(new THREE.SphereGeometry(0.025, 10, 8), metal, { x: ex, y: 0.026, z: ez, outline: 0.003 }));
  }
  for (const s of [-1, 1]) {
    ch.add(rod(V(s * 0.23, 0.48, 0.05), V(s * 0.23, 0.62, 0.05), 0.012, metal, { outline: 0.003 }));
    ch.add(part(RB(0.05, 0.03, 0.24, 0.012), metal, { x: s * 0.23, y: 0.635, z: 0.0, outline: 0.004 }));
  }
  reg(seat, { sid: 'chair' }); reg(ch);
  obstacle(1.12 - 0.28, 1.12 + 0.28, -0.72 - 0.28, -0.72 + 0.28, 0, 0.505, 'chair');
  obstacle(1.12 - 0.26, 1.12 + 0.26, -0.72 + 0.12, -0.72 + 0.27, 0.505, 1.08, 'chair');
  obstacle(1.12 - 0.27, 1.12 - 0.19, -0.72 - 0.13, -0.72 + 0.13, 0.505, 0.655, 'chair');
  obstacle(1.12 + 0.19, 1.12 + 0.27, -0.72 - 0.13, -0.72 + 0.13, 0.505, 0.655, 'chair');

  // prateleira sobre a mesa
  const sx0 = 0.85, sx1 = 1.95, sd = 0.24;
  for (const yb of [1.32, 1.7]) {
    const b = part(RB(sx1 - sx0, 0.035, sd, 0.008), wd, { x: (sx0 + sx1) / 2, y: yb - 0.0175, z: ROOM.wallZ + sd / 2, outline: 0.006, wob: 0.002 });
    room.add(b); reg(b, { sid: 'shelfD' + yb });
    obstacle(sx0, sx1, ROOM.wallZ, ROOM.wallZ + sd, yb - 0.035, yb - 0.002);
    for (const x of [sx0 + 0.12, sx1 - 0.12]) bracket(x, yb - 0.035, 'back');
  }
}
function bracket(u, y, wall) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.17, 0); sh.quadraticCurveTo(0.03, -0.03, 0, -0.15); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false });
  const br = part(g, toon(C.walnut), { outline: 0.003 });
  if (wall === 'back') { br.rotation.y = -Math.PI / 2; br.position.set(u - 0.009, y, ROOM.wallZ); }
  else br.position.set(ROOM.wallX, y, u - 0.009);
  room.add(br);
}

/* ================= estante (parede esquerda) ================= */
{
  const x0 = ROOM.minX, x1 = -1.86, z0 = 0.3, z1 = 0.86, H = 1.72, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = x1 - x0, t = 0.025;
  const m = toon(C.walnut, { tex: { strokes: 260, angle: Math.PI / 2 } }), back = toon(0xe9cfae);
  const g = new THREE.Group(); room.add(g);
  for (const zz of [z0 + t / 2, z1 - t / 2]) g.add(part(RB(d, H, t, 0.006), m, { x: cx, y: H / 2, z: zz, outline: 0.006, wob: 0.002 }));
  g.add(part(RB(0.012, H - 0.02, z1 - z0 - 0.02, 0.003), back, { x: x0 + 0.008, y: H / 2, z: cz, outline: 0 }));
  const levels = [0.46, 0.88, 1.3, H];
  for (const yb of levels) {
    const b = part(RB(d, t, z1 - z0 - (yb === H ? -0.02 : 2 * t), 0.005), m, { x: cx, y: yb - t / 2, z: cz, outline: 0.005 });
    g.add(b); b.userData.sid = 'bk' + yb; surfaces.push(b);
    obstacle(x0, x1, z0, z1, yb - t, yb - 0.002, 'bookcase');
  }
  g.add(part(RB(d, 0.05, z1 - z0, 0.006), m, { x: cx, y: 0.025, z: cz, outline: 0.004 }));
  reg(g);
  obstacle(x0, x1, z0, z0 + t, 0, H, 'bookcase'); obstacle(x0, x1, z1 - t, z1, 0, H, 'bookcase');
  obstacle(x0, x1, z0, z1, 0, 0.05, 'bookcase');
  obstacle(x0, x1, z0, z1, 0.05, levels[0] - t, 'bookcase-low');
  makeDrawer({ id: 'estante', furn: 'bookcase-low', x: x1 + 0.0, y: 0.25, z: cz, dir: 'x', w: z1 - z0 - 2 * t - 0.01, h: 0.36, depth: d - 0.03, front: toon(C.dusty), body: toon(C.woodLight), open: 0.24, knob: C.mustard });
}

/* ================= prateleira sobre a cama ================= */
{
  const z0 = -1.15, z1 = -0.35, d = 0.22, yb = 1.48;
  const b = part(RB(d, 0.035, z1 - z0, 0.008), toon(C.woodLight), { x: ROOM.wallX + d / 2, y: yb - 0.0175, z: (z0 + z1) / 2, outline: 0.006, wob: 0.002 });
  room.add(b); reg(b, { sid: 'shelfB' });
  obstacle(ROOM.wallX, ROOM.wallX + d, z0, z1, yb - 0.035, yb - 0.002);
  for (const z of [z0 + 0.1, z1 - 0.1]) bracket(z, yb - 0.035, 'left');
}

/* ================= pufe ================= */
{
  const g = new THREE.SphereGeometry(0.5, 28, 18); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.1) p.setY(i, -0.1 + (y + 0.1) * 0.25); }
  g.scale(0.62, 0.48, 0.6); g.computeVertexNormals();
  const puf = part(g, toon(C.mustard, { tex: { strokes: 300, vary: 0.08 } }), { x: 1.55, y: 0.105, z: 0.95, outline: 0.009, wob: 0.012, wobF: 4 });
  room.add(puf); reg(puf, { sid: 'pufe' });
  obstacle(1.55 - 0.3, 1.55 + 0.3, 0.95 - 0.29, 0.95 + 0.29, 0, 0.31, 'pufe');
}

/* ================= tapete ================= */
function rugPattern(g, S) {
  g.fillStyle = '#efe0c4'; g.fillRect(10, 10, S - 20, S - 20);
  g.fillStyle = hex(C.terracotta); g.fillRect(22, 22, S - 44, S - 44);
  g.strokeStyle = '#efe0c4'; g.lineWidth = 3;
  for (let i = 0; i < 3; i++) g.strokeRect(36 + i * 20, 36 + i * 20, S - 72 - i * 40, S - 72 - i * 40);
  g.fillStyle = hex(C.mustard);
  for (const [x, y] of [[S / 2, S / 2], [S / 2 - 50, S / 2], [S / 2 + 50, S / 2]]) {
    g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 20, y); g.lineTo(x, y + 20); g.lineTo(x - 20, y); g.fill();
  }
}
{
  const rug = part(RB(2.1, 0.014, 1.45, 0.006), toon(C.terracotta, { tex: { pattern: rugPattern, strokes: 400, vary: 0.05 } }), { x: 0.2, y: 0.007, z: 0.45, outline: 0.004, cast: false });
  room.add(rug); reg(rug, { sid: 'floor' });
  const fr = toon(0xefe0c4);
  for (const s of [-1, 1]) for (let i = 0; i < 22; i++) room.add(part(new THREE.BoxGeometry(0.05, 0.004, 0.01), fr, { x: 0.2 + s * 1.07, y: 0.004, z: 0.45 - 0.68 + i * 0.065, ry: (rnd() - .5) * 0.25, outline: 0, cast: false }));
}
export { room };

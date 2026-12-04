// Itens — decoração, essenciais e aconchego
import { THREE, C, toon, aero, flat, part, RB, rod, lathe, tube, shine, V, canvasTex, hex, rnd, gradTex, glowSprite } from './core.js';
import { SFX } from './audio.js';

/* ---------- helpers ---------- */
function leafGeo(L, W) {
  const N = 9, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = t * L, hw = W / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.6) * (1 - 0.2 * t);
    for (const s of [-1, 0, 1]) { const x = s * hw; pos.push(x, y, Math.abs(x) * 0.25 - t * t * L * 0.3); uv.push(0.5 + x / W, t); }
  }
  for (let i = 0; i < N; i++) { const a = i * 3, b = (i + 1) * 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const leafTexCache = {};
function leafMat(c) {
  if (leafTexCache[c]) return leafTexCache[c];
  const t = canvasTex(128, 256, g => {
    g.fillStyle = hex(c); g.fillRect(0, 0, 128, 256);
    const lg = g.createLinearGradient(0, 0, 128, 0); lg.addColorStop(0, 'rgba(40,60,35,.35)'); lg.addColorStop(.5, 'rgba(255,255,220,.18)'); lg.addColorStop(1, 'rgba(40,60,35,.35)');
    g.fillStyle = lg; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = 'rgba(235,240,200,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 250); g.stroke();
    g.lineWidth = 1.6; for (let i = 1; i < 7; i++) { const y = i * 32; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(90, y + 4, 118, y + 26); g.stroke(); g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(38, y + 4, 10, y + 26); g.stroke(); }
    g.strokeStyle = 'rgba(45,55,35,.75)'; g.lineWidth = 3.5; g.beginPath();
    const hw = t => 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.6) * (1 - 0.2 * t);
    for (let i = 0; i <= 40; i++) { const t = i / 40; i ? g.lineTo(64 + hw(t) * 128, t * 256) : g.moveTo(64, 0); }
    for (let i = 40; i >= 0; i--) { const t = i / 40; g.lineTo(64 - hw(t) * 128, t * 256); }
    g.stroke();
  });
  return (leafTexCache[c] = new THREE.MeshToonMaterial({ map: t, gradientMap: gradTex, side: THREE.DoubleSide }));
}
function pagesPattern(g, S) { g.strokeStyle = 'rgba(150,120,90,.35)'; g.lineWidth = 1; for (let y = 4; y < S; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + (rnd() - .5)); g.stroke(); } }
function furPattern(g, S) {
  for (let i = 0; i < 1600; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(255,235,205,.18)' : 'rgba(110,65,35,.16)'; g.lineWidth = 1.2; const x = rnd() * S, y = rnd() * S, a = rnd() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); g.stroke(); }
}
function book(color, W, D, H, band = C.mustard) {
  return {
    name: 'Livro', sound: 'paper', w: W, d: D, h: H, stackTop: true,
    build(g) {
      const cov = toon(color, { tex: { strokes: 200 } }), t = 0.008;
      part(RB(W, t, D, 0.004), cov, { y: t / 2, outline: 0.0045, wob: 0.001, add: g });
      part(RB(W, t, D, 0.004), cov, { y: H - t / 2, outline: 0.0045, wob: 0.001, add: g });
      part(RB(0.014, H, D, 0.006), cov, { x: -W / 2 + 0.007, y: H / 2, outline: 0.0045, add: g });
      part(new THREE.BoxGeometry(W - 0.018, H - 0.014, D - 0.014), toon(C.creamLight, { tex: { pattern: pagesPattern, strokes: 40 } }), { x: 0.002, y: H / 2, outline: 0.003, add: g });
      for (const z of [-D * 0.32, D * 0.32]) part(new THREE.BoxGeometry(0.016, H * 0.8, 0.012), toon(band), { x: -W / 2 + 0.006, y: H / 2, z, outline: 0, add: g });
      part(RB(W * 0.5, 0.003, D * 0.25, 0.0012), toon(C.cream), { x: 0.01, y: H + 0.0005, z: -D * 0.1, outline: 0.002, add: g });
    },
  };
}
function cushion(color, pattern) {
  return {
    name: 'Almofada', sound: 'fabric', w: 0.32, d: 0.32, h: 0.12, soft: true, stackTop: true,
    build(g) {
      const geo = RB(0.3, 0.11, 0.3, 0.05, 5), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r2 = (x * x + z * z) / 0.0225;
        p.setY(i, y * (1 - 0.35 * Math.exp(-r2 * 3)) * (0.75 + 0.25 * (1 - Math.min(1, r2 * 0.5))));
        const edge = Math.max(Math.abs(x), Math.abs(z)) / 0.15; p.setX(i, x * (1 - 0.08 * (1 - Math.abs(z) / 0.15) * edge)); p.setZ(i, z * (1 - 0.08 * (1 - Math.abs(x) / 0.15) * edge));
      }
      part(geo, toon(color, { tex: { pattern, strokes: 220 } }), { y: 0.055, outline: 0.006, wob: 0.006, wobF: 9, add: g });
      part(new THREE.SphereGeometry(0.012, 10, 8).scale(1, 0.5, 1), toon(C.cream), { y: 0.093, outline: 0.002, add: g });
    },
  };
}
const stripes = (g, S) => { g.fillStyle = 'rgba(255,245,225,.6)'; for (let x = 0; x < S; x += 40) g.fillRect(x, 0, 14, S); };
const dots = (g, S) => { g.fillStyle = 'rgba(255,245,225,.65)'; for (let x = 10; x < S; x += 32) for (let y = 10; y < S; y += 32) { g.beginPath(); g.arc(x + (y % 64 ? 16 : 0), y, 5, 0, 7); g.fill(); } };
const plaid = (g, S) => { g.fillStyle = 'rgba(80,50,40,.22)'; for (let x = 0; x < S; x += 48) { g.fillRect(x, 0, 16, S); g.fillRect(0, x, S, 16); } g.fillStyle = 'rgba(255,240,220,.35)'; for (let x = 24; x < S; x += 48) { g.fillRect(x, 0, 3, S); g.fillRect(0, x, S, 3); } };

function posterArt(kind) {
  if (kind === 'serra') return canvasTex(256, 360, c => {
    c.fillStyle = '#f4e3c7'; c.fillRect(0, 0, 256, 360);
    c.fillStyle = '#e9a27f'; c.beginPath(); c.arc(128, 150, 70, 0, 7); c.fill();
    c.fillStyle = '#c8674a'; c.beginPath(); c.moveTo(0, 270); c.lineTo(70, 160); c.lineTo(130, 240); c.lineTo(190, 140); c.lineTo(256, 250); c.lineTo(256, 300); c.lineTo(0, 300); c.fill();
    c.fillStyle = '#7d4b5e'; c.beginPath(); c.moveTo(0, 300); c.lineTo(60, 230); c.lineTo(120, 290); c.lineTo(200, 210); c.lineTo(256, 280); c.lineTo(256, 320); c.lineTo(0, 320); c.fill();
    c.fillStyle = '#4a3428'; c.font = '40px "Patrick Hand", cursive'; c.textAlign = 'center'; c.fillText('SERRA', 128, 350);
    c.font = '16px "Patrick Hand", cursive'; c.fillText('verão · 2026', 128, 60);
  });
  if (kind === 'formas') return canvasTex(256, 340, c => {
    c.fillStyle = '#f1e6d2'; c.fillRect(0, 0, 256, 340);
    c.fillStyle = hex(C.mustard); c.beginPath(); c.arc(90, 120, 60, 0, 7); c.fill();
    c.fillStyle = hex(C.sage); c.fillRect(120, 150, 100, 120);
    c.fillStyle = hex(C.terracotta); c.beginPath(); c.arc(170, 150, 50, Math.PI, 0); c.fill();
    c.strokeStyle = hex(C.navy); c.lineWidth = 6; c.beginPath(); c.arc(70, 260, 40, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.fillStyle = hex(C.rose); c.beginPath(); c.arc(200, 60, 18, 0, 7); c.fill();
  });
  if (kind === 'natureza') return canvasTex(256, 200, c => {
    c.fillStyle = '#e8dcc3'; c.fillRect(0, 0, 256, 200);
    c.fillStyle = '#6f8fa6'; c.beginPath(); c.moveTo(90, 170); c.quadraticCurveTo(70, 110, 105, 70); c.lineTo(140, 70); c.quadraticCurveTo(170, 110, 150, 170); c.fill();
    c.fillStyle = '#dba745'; for (const [x, y] of [[60, 160], [190, 150], [175, 170]]) { c.beginPath(); c.ellipse(x, y, 20, 15, 0.3, 0, 7); c.fill(); }
    c.strokeStyle = '#4f7352'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(122, 75); c.quadraticCurveTo(100 + i * 12, 40, 90 + i * 18, 25); c.stroke(); }
    c.fillStyle = '#c8674a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(90 + i * 18, 25, 7, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(120,80,60,.15)'; c.fillRect(0, 175, 256, 25);
  });
  // fotos (polaroids / porta-retrato)
  const pal = { praia: ['#9fc0cc', '#f2d7b5', '#e9a27f'], campo: ['#c9dbc4', '#8fa77f', '#dba745'], pet: ['#f1d9c2', '#c78e5c', '#3e2a20'], cidade: ['#d6c3d6', '#7d4b5e', '#f6e7c8'], bolo: ['#f6e7c8', '#d89a8b', '#c8674a'] }[kind];
  return canvasTex(96, 96, c => {
    const gr = c.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); c.fillStyle = gr; c.fillRect(0, 0, 96, 96);
    c.fillStyle = pal[2];
    if (kind === 'praia') { c.beginPath(); c.arc(64, 40, 14, 0, 7); c.fill(); c.fillStyle = '#6f8fa6'; c.fillRect(0, 60, 96, 14); c.fillStyle = '#3e2a20'; c.fillRect(30, 50, 5, 16); c.fillRect(40, 52, 5, 14); }
    else if (kind === 'campo') { c.beginPath(); c.arc(30, 30, 10, 0, 7); c.fill(); c.fillStyle = '#4f7352'; c.beginPath(); c.arc(70, 55, 18, 0, 7); c.fill(); c.fillRect(68, 60, 4, 30); }
    else if (kind === 'pet') { c.beginPath(); c.ellipse(48, 60, 26, 22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(26, 46); c.lineTo(30, 24); c.lineTo(42, 40); c.fill(); c.beginPath(); c.moveTo(70, 46); c.lineTo(66, 24); c.lineTo(54, 40); c.fill(); c.fillStyle = '#3e2a20'; c.fillRect(38, 54, 5, 5); c.fillRect(54, 54, 5, 5); }
    else if (kind === 'cidade') { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? pal[1] : '#9a7d93'; const h = 25 + (i * 23) % 40; c.fillRect(i * 16, 96 - h, 14, h); } c.fillStyle = pal[2]; c.beginPath(); c.arc(76, 22, 9, 0, 7); c.fill(); }
    else { c.fillRect(24, 50, 48, 30); c.fillStyle = '#fbf3e4'; c.fillRect(24, 46, 48, 8); c.fillStyle = '#dba745'; c.fillRect(46, 30, 4, 16); }
  });
}

/* ================= definições ================= */
export const ITEMS_B = {
  /* ---------- decoração ---------- */
  planta: {
    name: 'Planta', sound: 'ceramic', w: 0.24, d: 0.24, h: 0.4,
    build(g) {
      const pot = toon(C.terracotta, { side: THREE.DoubleSide, tex: { strokes: 260, vary: 0.09 } });
      part(new THREE.CylinderGeometry(0.105, 0.1, 0.018, 28), toon(C.brick), { y: 0.009, outline: 0.004, add: g });
      part(lathe([[0, 0.016], [0.075, 0.016], [0.095, 0.13], [0.108, 0.133], [0.108, 0.16], [0.096, 0.16], [0.09, 0.145], [0, 0.145]]), pot, { outline: 0.005, wob: 0.0015, add: g });
      part(new THREE.CircleGeometry(0.09, 20), toon(0x5b3d2a), { y: 0.148, rx: -Math.PI / 2, outline: 0, add: g });
      const stemM = toon(C.deepGreen), mats = [C.leaf, C.deepGreen, C.sage].map(leafMat), lg = leafGeo(0.11, 0.09), N = 15;
      for (let i = 0; i < N; i++) {
        const a = i * 2.39996 + 0.3, hgt = 0.17 + (N - i) / N * 0.13 + (i % 3 === 0 ? 0.02 : 0), reach = 0.025 + (i / N) * 0.07;
        const tip = V(Math.cos(a) * reach, hgt, Math.sin(a) * reach);
        rod(V(Math.cos(a) * 0.012, 0.15, Math.sin(a) * 0.012), tip, 0.004, stemM, { outline: 0, add: g });
        const leaf = new THREE.Mesh(lg, mats[i % 3]); leaf.castShadow = leaf.receiveShadow = true; leaf.position.copy(tip);
        leaf.rotation.order = 'YXZ'; leaf.rotation.set(0.35 + (i / N) * 1.05, -a + Math.PI / 2, ((i * 7) % 5 - 2) * 0.12);
        leaf.scale.setScalar(0.8 + ((i * 5) % 4) * 0.1); g.add(leaf);
      }
    },
  },
  cacto: {
    name: 'Cacto', sound: 'ceramic', w: 0.12, d: 0.12, h: 0.2,
    build(g) {
      const pt = toon(C.cream, { side: THREE.DoubleSide, tex: { over: (c, S) => { c.fillStyle = hex(C.terracotta); c.fillRect(0, S * 0.55, S, S * 0.12); } } });
      part(lathe([[0, 0], [0.042, 0], [0.05, 0.075], [0.055, 0.078], [0.055, 0.088], [0.048, 0.088], [0, 0.082]], 24), pt, { outline: 0.004, add: g });
      part(new THREE.CircleGeometry(0.047, 18), toon(0x5b3d2a), { y: 0.085, rx: -Math.PI / 2, outline: 0, add: g });
      const cm = toon(0x6f9a64, { tex: { pattern: (c, S) => { c.fillStyle = 'rgba(40,70,40,.35)'; for (let x = 0; x < S; x += 22) c.fillRect(x, 0, 4, S); c.fillStyle = 'rgba(255,250,220,.7)'; for (let i = 0; i < 80; i++) c.fillRect(rnd() * S, rnd() * S, 2, 2); }, strokes: 80 } });
      part(new THREE.CapsuleGeometry(0.03, 0.06, 6, 14), cm, { y: 0.135, outline: 0.004, wob: 0.002, add: g });
      part(new THREE.CapsuleGeometry(0.014, 0.025, 4, 10), cm, { x: 0.035, y: 0.13, rz: -0.3, outline: 0.003, add: g });
      part(new THREE.CapsuleGeometry(0.012, 0.018, 4, 10), cm, { x: -0.032, y: 0.115, rz: 0.4, outline: 0.003, add: g });
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; part(new THREE.SphereGeometry(0.008, 8, 6), toon(C.rose), { x: Math.cos(a) * 0.008, y: 0.196, z: Math.sin(a) * 0.008, outline: 0.0012, add: g }); }
      part(new THREE.SphereGeometry(0.006, 8, 6), toon(C.mustard), { y: 0.199, outline: 0, add: g });
    },
  },
  flores: {
    name: 'Vaso de flores', sound: 'ceramic', w: 0.18, d: 0.18, h: 0.34,
    build(g) {
      part(lathe([[0, 0], [0.04, 0], [0.058, 0.04], [0.055, 0.1], [0.03, 0.15], [0.034, 0.16], [0, 0.155]], 28), toon(C.dusty, { side: THREE.DoubleSide, tex: { over: (c, S) => { c.fillStyle = 'rgba(255,245,225,.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(i * S / 6 + 20, S * 0.45, 8, 0, 7); c.fill(); } } } }), { outline: 0.004, add: g });
      const stem = toon(C.deepGreen), cols = [C.creamLight, C.rose, C.blush, C.creamLight, C.mustard];
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.28 + 0.3, top = V(Math.cos(a) * 0.05, 0.27 + (i % 2) * 0.04, Math.sin(a) * 0.05);
        rod(V(Math.cos(a) * 0.01, 0.14, Math.sin(a) * 0.01), top, 0.003, stem, { outline: 0, add: g });
        const fl = new THREE.Group(); fl.position.copy(top); fl.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(fl);
        for (let k = 0; k < 6; k++) { const b = k / 6 * 6.28; part(new THREE.SphereGeometry(0.5, 10, 8).scale(0.024, 0.008, 0.014), toon(cols[i]), { x: Math.cos(b) * 0.014, z: Math.sin(b) * 0.014, ry: -b, outline: 0.0015, add: fl }); }
        part(new THREE.SphereGeometry(0.008, 10, 8), toon(i === 4 ? C.terracotta : C.mustard), { y: 0.004, outline: 0.0015, add: fl });
      }
      for (let i = 0; i < 4; i++) { const lf = new THREE.Mesh(leafGeo(0.07, 0.035), leafMat(C.leaf)); const a = i * 1.7; lf.position.set(Math.cos(a) * 0.02, 0.16, Math.sin(a) * 0.02); lf.rotation.set(0.9, -a + Math.PI / 2, 0, 'YXZ'); lf.castShadow = true; g.add(lf); }
    },
  },
  retrato: {
    name: 'Porta-retrato', sound: 'wood', w: 0.16, d: 0.08, h: 0.2,
    build(g) {
      const o = new THREE.Group(); o.rotation.x = -0.12; o.position.z = 0.012; g.add(o);
      part(RB(0.16, 0.2, 0.018, 0.006), toon(C.woodLight), { y: 0.1, outline: 0.004, add: o });
      part(new THREE.PlaneGeometry(0.12, 0.155), toon(0, { map: posterArt('pet') }), { y: 0.1, z: 0.0095, outline: 0, add: o });
      rod(V(0, 0.12, -0.01), V(0, 0.0, -0.06), 0.006, toon(C.wood), { outline: 0.002, add: g });
    },
  },
  posterSerra: {
    name: 'Pôster', sound: 'paper', wall: true, w: 0.46, h: 0.64, d: 0.008,
    build(g) {
      part(new THREE.BoxGeometry(0.46, 0.64, 0.003), toon(0, { map: posterArt('serra') }), { z: 0.0015, outline: 0.003, add: g });
      for (const [x, y] of [[-0.2, 0.29], [0.2, 0.29], [-0.2, -0.29], [0.2, -0.29]]) part(new THREE.BoxGeometry(0.05, 0.02, 0.002), toon(0xefe3c0, { transparent: true, opacity: 0.8 }), { x, y, z: 0.004, rz: x * y > 0 ? 0.7 : -0.7, outline: 0, add: g });
    },
  },
  posterFormas: {
    name: 'Pôster com moldura', sound: 'paper', wall: true, w: 0.44, h: 0.6, d: 0.02,
    build(g) {
      part(new THREE.BoxGeometry(0.4, 0.53, 0.002), toon(0, { map: posterArt('formas') }), { z: 0.004, outline: 0, add: g });
      const w = toon(C.walnut);
      for (const y of [0.275, -0.275]) part(RB(0.44, 0.03, 0.02, 0.008), w, { y, z: 0.01, outline: 0.003, add: g });
      tube([V(-0.15, 0.29, 0.01), V(0, 0.35, 0.004), V(0.15, 0.29, 0.01)], 0.002, toon(C.ink), { outline: 0, add: g });
    },
  },
  quadro: {
    name: 'Quadro', sound: 'wood', wall: true, w: 0.34, h: 0.27, d: 0.03,
    build(g) {
      const f = toon(C.mustard);
      part(new THREE.PlaneGeometry(0.29, 0.22), toon(0, { map: posterArt('natureza') }), { z: 0.012, outline: 0, add: g });
      part(new THREE.BoxGeometry(0.3, 0.23, 0.01), toon(0xe9dcc4), { z: 0.006, outline: 0, add: g });
      for (const [w, h, x, y] of [[0.34, 0.025, 0, 0.1225], [0.34, 0.025, 0, -0.1225], [0.025, 0.27, 0.1575, 0], [0.025, 0.27, -0.1575, 0]]) part(RB(w, h, 0.03, 0.005), f, { x, y, z: 0.015, outline: 0.003, add: g });
    },
  },
  espelho: {
    name: 'Espelho', sound: 'glass', wall: true, w: 0.42, h: 0.42, d: 0.035,
    build(g) {
      const rattan = toon(C.woodLight, { tex: { pattern: (c, S) => { c.strokeStyle = 'rgba(120,80,40,.35)'; c.lineWidth = 2; for (let i = 0; i < S; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 16, S); c.stroke(); } }, strokes: 100 } });
      part(new THREE.TorusGeometry(0.185, 0.026, 12, 48), rattan, { z: 0.02, outline: 0.004, add: g });
      const mt = canvasTex(128, 128, c => { const gr = c.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#e9eef0'); gr.addColorStop(0.5, '#bfcdd2'); gr.addColorStop(1, '#dfe6e6'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(20, 0); c.lineTo(50, 0); c.lineTo(10, 128); c.lineTo(-20, 128); c.fill(); c.beginPath(); c.moveTo(60, 0); c.lineTo(70, 0); c.lineTo(30, 128); c.lineTo(20, 128); c.fill(); });
      part(new THREE.CircleGeometry(0.17, 40), new THREE.MeshPhongMaterial({ map: mt, shininess: 200, specular: 0xffffff }), { z: 0.012, outline: 0, add: g });
    },
  },
  varal: {
    name: 'Varal de fotos', sound: 'paper', wall: true, w: 0.72, h: 0.3, d: 0.03, hint: 'clique: luzinhas · arraste: mover',
    build(g, e) {
      const pts = [V(-0.34, 0.11, 0.01), V(-0.17, 0.05, 0.012), V(0, 0.03, 0.012), V(0.17, 0.05, 0.012), V(0.34, 0.11, 0.01)];
      tube(pts, 0.0025, toon(0xd8c9a8), { outline: 0, add: g });
      for (const x of [-0.34, 0.34]) part(new THREE.SphereGeometry(0.01, 10, 8), toon(C.terracotta), { x, y: 0.11, z: 0.01, outline: 0.002, add: g });
      const curve = new THREE.CatmullRomCurve3(pts), kinds = ['praia', 'campo', 'pet', 'cidade', 'bolo'];
      for (let i = 0; i < 5; i++) {
        const p = curve.getPoint(0.12 + i * 0.19), pol = new THREE.Group(); pol.position.copy(p); pol.rotation.z = (rnd() - .5) * 0.25; g.add(pol);
        part(RB(0.085, 0.1, 0.003, 0.001), toon(C.white), { y: -0.055, z: 0.004, outline: 0.0018, add: pol });
        part(new THREE.PlaneGeometry(0.07, 0.07), toon(0, { map: posterArt(kinds[i]) }), { y: -0.05, z: 0.0058, outline: 0, add: pol });
        part(RB(0.01, 0.03, 0.008, 0.002), toon(C.woodLight), { y: -0.002, z: 0.008, outline: 0.0015, add: pol });
      }
      const bulbs = [];
      for (let i = 0; i < 9; i++) { const p = curve.getPoint(0.04 + i * 0.115); const b = part(new THREE.SphereGeometry(0.008, 10, 8), toon(0xf6e7c8, { emissive: 0xffc878, emissiveIntensity: 0 }), { x: p.x, y: p.y - 0.012, z: p.z + 0.006, outline: 0.0015, add: g }); bulbs.push(b); }
      e.parts = { bulbs };
    },
    interact(e) { e.state.on = !e.state.on; SFX.switch(); },
    tick(e, dt, t) { for (const [i, b] of e.parts.bulbs.entries()) b.material.emissiveIntensity = e.state.on ? 0.75 + Math.sin(t * 3 + i * 1.3) * 0.25 : 0; },
  },

  /* ---------- essenciais ---------- */
  livro1: book(C.plum, 0.2, 0.28, 0.047),
  livro2: { ...book(C.deepGreen, 0.18, 0.25, 0.06, C.cream), name: 'Livro grosso' },
  livro3: { ...book(C.mustard, 0.15, 0.21, 0.035, C.terracotta), name: 'Livrinho' },
  caneca: {
    name: 'Caneca', sound: 'glass', w: 0.17, d: 0.125, h: 0.135,
    build(g) {
      const m = toon(C.terracotta, { side: THREE.DoubleSide, tex: { strokes: 180 } });
      part(lathe([[0, 0.004], [0.05, 0], [0.059, 0.008], [0.06, 0.124], [0.057, 0.131], [0.052, 0.128], [0.051, 0.02], [0, 0.016]]), m, { x: -0.022, outline: 0.0045, add: g });
      part(new THREE.CylinderGeometry(0.0605, 0.0605, 0.03, 32, 1, true), toon(C.cream, { side: THREE.DoubleSide }), { x: -0.022, y: 0.075, outline: 0, add: g });
      part(new THREE.CircleGeometry(0.05, 24), toon(0x5a3a28), { x: -0.022, y: 0.108, rx: -Math.PI / 2, outline: 0, add: g });
      part(new THREE.TorusGeometry(0.033, 0.0105, 10, 20, Math.PI), m, { x: 0.036, y: 0.07, rz: -Math.PI / 2, outline: 0.004, add: g });
    },
  },
  garrafa: {
    name: 'Garrafa', sound: 'metal', w: 0.08, d: 0.08, h: 0.25,
    build(g) {
      const b = toon(C.sage, { tex: { over: (c, S) => { c.fillStyle = 'rgba(255,245,225,.8)'; c.fillRect(0, S * 0.45, S, S * 0.08); } } });
      part(lathe([[0, 0], [0.032, 0], [0.036, 0.008], [0.036, 0.19], [0.03, 0.205], [0.022, 0.212], [0.022, 0.22], [0, 0.22]], 28), b, { outline: 0.004, add: g });
      part(new THREE.CylinderGeometry(0.025, 0.025, 0.028, 22), toon(C.cream), { y: 0.232, outline: 0.0035, add: g });
      part(new THREE.TorusGeometry(0.012, 0.004, 8, 16), toon(C.cream), { x: 0.0, y: 0.25, outline: 0.0015, add: g });
    },
  },
  caderno: {
    name: 'Caderno', sound: 'paper', w: 0.18, d: 0.23, h: 0.022, stackTop: true,
    build(g) {
      const cv = toon(C.terracotta, { tex: { strokes: 220 } });
      part(RB(0.17, 0.006, 0.23, 0.004), cv, { x: 0.005, y: 0.003, outline: 0.003, add: g });
      part(RB(0.17, 0.006, 0.23, 0.004), cv, { x: 0.005, y: 0.019, outline: 0.003, add: g });
      part(new THREE.BoxGeometry(0.162, 0.011, 0.222), toon(C.creamLight, { tex: { pattern: pagesPattern, strokes: 30 } }), { x: 0.007, y: 0.011, outline: 0.002, add: g });
      const ring = toon(0xb9b2a8);
      for (let i = 0; i < 11; i++) part(new THREE.TorusGeometry(0.009, 0.0016, 6, 12), ring, { x: -0.08, y: 0.011, z: -0.1 + i * 0.02, outline: 0, add: g });
      part(new THREE.BoxGeometry(0.008, 0.024, 0.232), toon(C.mustard), { x: 0.06, y: 0.011, outline: 0.0015, add: g });
    },
  },
  estojo: {
    name: 'Estojo', sound: 'fabric', w: 0.2, d: 0.08, h: 0.065, soft: true,
    build(g) {
      part(RB(0.2, 0.06, 0.08, 0.028, 4), toon(C.dusty, { tex: { strokes: 300, vary: 0.1 } }), { y: 0.031, outline: 0.004, wob: 0.003, wobF: 12, add: g });
      part(new THREE.BoxGeometry(0.17, 0.004, 0.006), toon(C.charcoal), { y: 0.061, outline: 0, add: g });
      part(RB(0.012, 0.004, 0.024, 0.002), toon(C.mustard), { x: 0.07, y: 0.064, z: 0.014, outline: 0.0015, add: g });
      part(new THREE.BoxGeometry(0.04, 0.025, 0.002), toon(C.cream), { x: -0.05, y: 0.03, z: 0.0405, outline: 0, add: g });
    },
  },
  lapis: {
    name: 'Pote de lápis', sound: 'ceramic', w: 0.1, d: 0.1, h: 0.2,
    build(g) {
      part(lathe([[0, 0], [0.04, 0], [0.042, 0.1], [0.037, 0.1], [0.035, 0.008], [0, 0.008]], 26), toon(C.mustard, { side: THREE.DoubleSide }), { outline: 0.004, add: g });
      const cols = [C.terracotta, C.dusty, C.sage, C.plum, C.mustard, C.rose];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.28, tilt = 0.18, base = V(Math.cos(a) * 0.015, 0.012, Math.sin(a) * 0.015);
        const dir = V(Math.cos(a) * tilt, 1, Math.sin(a) * tilt).normalize(), len = 0.14 + (i % 3) * 0.02;
        const top = base.clone().addScaledVector(dir, len);
        rod(base, top, 0.005, toon(cols[i]), { seg: 6, outline: 0.0012, add: g });
        const tip = top.clone().addScaledVector(dir, 0.016);
        rod(top, tip, 0.005, toon(0xe9cfa6), { r2: 0.0012, seg: 6, outline: 0, add: g });
      }
      part(RB(0.02, 0.17, 0.004, 0.002), toon(0xe9dcc4), { x: -0.02, y: 0.09, z: 0.02, rz: 0.15, outline: 0.0015, add: g });
    },
  },
  luminaria: {
    name: 'Luminária', sound: 'metal', w: 0.32, d: 0.16, h: 0.44, hint: 'clique: acender · arraste: mover',
    build(g, e) {
      const o = new THREE.Group(); o.position.x = -0.08; g.add(o);
      const m = toon(C.mustard, { tex: { strokes: 180 } }), dk = toon(C.walnut);
      part(new THREE.CylinderGeometry(0.066, 0.075, 0.026, 28), m, { y: 0.013, outline: 0.005, add: o });
      part(new THREE.CylinderGeometry(0.012, 0.014, 0.012, 12), dk, { x: 0.042, y: 0.03, outline: 0.003, add: o });
      const a = V(-0.02, 0.026, 0), b = V(0.01, 0.29, 0), c = V(0.13, 0.375, 0);
      rod(a, b, 0.009, m, { outline: 0.004, add: o }); rod(b, c, 0.008, m, { outline: 0.004, add: o });
      part(new THREE.SphereGeometry(0.017, 14, 10), dk, { x: b.x, y: b.y, outline: 0.004, add: o });
      part(new THREE.SphereGeometry(0.015, 14, 10), dk, { x: c.x, y: c.y, outline: 0.004, add: o });
      const sg = new THREE.Group(); sg.position.copy(c); sg.rotation.z = 0.6; o.add(sg);
      const sm = toon(C.mustard, { side: THREE.DoubleSide, emissive: 0xffc070 });
      part(lathe([[0.016, 0.1], [0.024, 0.098], [0.08, 0.004], [0.075, 0], [0.071, 0.004], [0.02, 0.09], [0.013, 0.094], [0.016, 0.1]]), sm, { y: -0.1, outline: 0.0045, add: sg });
      const bulbM = new THREE.MeshBasicMaterial({ color: 0xe9dcc4 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), bulbM); bulb.position.y = -0.065; sg.add(bulb);
      const anchor = new THREE.Object3D(); anchor.position.y = -0.16; sg.add(anchor);
      const glow = glowSprite(0xffcf8a, 0.42); glow.position.y = -0.08; sg.add(glow);
      e.parts = { bulbM, glow, sm, k: 0 };
      e.lightDef = { anchor, color: 0xffb866, intensity: 0.9, distance: 1.7, decay: 1.6 };
    },
    interact(e) { e.state.on = !e.state.on; SFX.click(); },
    tick(e, dt) {
      const p = e.parts; p.k += ((e.state.on ? 1 : 0) - p.k) * Math.min(1, dt * 10);
      e.lightK = p.k; p.glow.material.opacity = p.k * 0.55; p.sm.emissiveIntensity = p.k * 0.25;
      p.bulbM.color.setRGB(0.91 + 0.09 * p.k, 0.86 + 0.1 * p.k, 0.77 - 0.05 * p.k);
    },
  },

  /* ---------- aconchego ---------- */
  vela: {
    name: 'Vela aromática', sound: 'glass', w: 0.09, d: 0.09, h: 0.13, hint: 'clique: acender · arraste: mover',
    build(g, e) {
      part(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 26), toon(0xf3e6cf), { y: 0.032, outline: 0, add: g });
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.09, 30, 1, true), aero(0xd99a55, { opacity: 0.45, side: THREE.DoubleSide }));
      jar.position.y = 0.045; jar.castShadow = true; g.add(jar);
      part(new THREE.CylinderGeometry(0.04, 0.04, 0.004, 30), aero(0xd99a55, { opacity: 0.6 }), { y: 0.002, outline: 0.002, add: g });
      part(new THREE.TorusGeometry(0.042, 0.002, 6, 30), aero(0xe8b878), { y: 0.09, rx: Math.PI / 2, outline: 0, add: g });
      part(new THREE.CylinderGeometry(0.0427, 0.0418, 0.03, 30, 1, true), toon(C.cream, { side: THREE.DoubleSide, tex: { over: (c, S) => { c.fillStyle = hex(C.sage); c.font = '40px serif'; c.fillText('✿', S * 0.4, S * 0.65); } } }), { y: 0.04, outline: 0, add: g });
      rod(V(0, 0.062, 0), V(0.001, 0.074, 0), 0.0015, toon(C.ink), { outline: 0, add: g });
      const fg = new THREE.SphereGeometry(0.5, 12, 10); const p = fg.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * 1.6; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
      fg.scale(0.012, 0.03, 0.012);
      const flame = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xffb347 })); flame.position.y = 0.085; flame.visible = false; g.add(flame);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), flat(0xfff6d8)); core.position.y = -0.004; flame.add(core);
      const glow = glowSprite(0xffb060, 0.25); glow.position.y = 0.086; g.add(glow);
      const anchor = new THREE.Object3D(); anchor.position.y = 0.1; g.add(anchor);
      e.parts = { flame, glow, k: 0 };
      e.lightDef = { anchor, color: 0xff9d4a, intensity: 0.5, distance: 1.1, decay: 1.6 };
    },
    interact(e) { e.state.on = !e.state.on; if (e.state.on) SFX.match(); else SFX.fabric(0.3); },
    tick(e, dt, t) {
      const p = e.parts; p.k += ((e.state.on ? 1 : 0) - p.k) * Math.min(1, dt * 6);
      const fl = 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.05;
      p.flame.visible = p.k > 0.05; p.flame.scale.set(1, p.k * fl, 1); p.flame.rotation.z = Math.sin(t * 7) * 0.08;
      p.glow.material.opacity = p.k * 0.6 * fl; e.lightK = p.k * fl;
    },
  },
  globo: {
    name: 'Globo terrestre', sound: 'wood', w: 0.22, d: 0.22, h: 0.33, hint: 'clique: girar · arraste: mover',
    build(g, e) {
      part(lathe([[0, 0], [0.07, 0], [0.072, 0.012], [0.05, 0.022], [0.016, 0.03], [0.012, 0.08], [0, 0.08]], 28), toon(C.walnut), { outline: 0.004, add: g });
      const tilt = new THREE.Group(); tilt.position.y = 0.19; tilt.rotation.z = 0.41; g.add(tilt);
      part(new THREE.TorusGeometry(0.11, 0.005, 8, 40, Math.PI * 1.15), toon(C.mustard), { rz: -Math.PI * 0.575 + Math.PI / 2, ry: Math.PI / 2, outline: 0.002, add: tilt });
      const map = canvasTex(256, 128, c => {
        c.fillStyle = hex(C.dusty); c.fillRect(0, 0, 256, 128);
        const land = [[40, 40, 30, 22], [60, 80, 18, 28], [130, 35, 34, 18], [140, 70, 20, 26], [200, 45, 30, 20], [215, 90, 16, 10], [128, 118, 120, 8]];
        for (const [x, y, rx, ry] of land) { c.fillStyle = (x * y) % 3 ? hex(C.sage) : hex(0xd9c48f); c.beginPath(); c.ellipse(x, y, rx, ry, (x % 5) * 0.3, 0, 7); c.fill(); }
        c.strokeStyle = 'rgba(255,250,240,.35)'; c.lineWidth = 1; for (let y = 16; y < 128; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
      });
      const ball = part(new THREE.SphereGeometry(0.1, 32, 20), toon(0, { map }), { outline: 0.004, add: tilt });
      rod(V(0, -0.115, 0), V(0, 0.115, 0), 0.003, toon(C.mustard), { outline: 0, add: tilt });
      e.parts = { ball, w: 0 };
    },
    interact(e) { e.parts.w = 9; SFX.spin(); },
    tick(e, dt) { const p = e.parts; p.ball.rotation.y += (p.w + 0.15) * dt; p.w *= Math.exp(-dt * 0.9); },
  },
  urso: {
    name: 'Ursinho', sound: 'fabric', w: 0.2, d: 0.17, h: 0.3, soft: true,
    build(g) {
      const fur = toon(C.caramel, { tex: { pattern: furPattern, strokes: 120 } }), lite = toon(C.cream, { tex: { pattern: furPattern, strokes: 60 } });
      const ink = toon(0x2e211b), pink = toon(C.rose);
      const S = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz);
      part(S(0.075, 1, 1.05, 0.88), fur, { y: 0.085, outline: 0.006, wob: 0.003, wobF: 20, add: g });
      part(S(0.045, 1, 1.1, 0.5), lite, { y: 0.08, z: 0.05, outline: 0.003, add: g });
      part(S(0.068), fur, { y: 0.205, outline: 0.006, wob: 0.003, wobF: 20, add: g });
      for (const s of [-1, 1]) {
        part(S(0.026, 1, 1, 0.6), fur, { x: s * 0.05, y: 0.262, z: -0.005, outline: 0.004, add: g });
        part(S(0.014, 1, 1, 0.4), pink, { x: s * 0.05, y: 0.262, z: 0.006, outline: 0, add: g });
        part(S(0.028, 0.85, 1.4, 0.85), fur, { x: s * 0.075, y: 0.1, z: 0.022, rz: s * 0.5, rx: -0.4, outline: 0.004, add: g });
        part(S(0.032, 0.9, 0.8, 1.3), fur, { x: s * 0.045, y: 0.028, z: 0.05, outline: 0.004, add: g });
        part(S(0.017, 1, 1, 0.4), lite, { x: s * 0.045, y: 0.03, z: 0.09, outline: 0, add: g });
        part(S(0.0085), ink, { x: s * 0.027, y: 0.218, z: 0.06, outline: 0, add: g });
      }
      part(S(0.03, 1.1, 0.8, 0.8), lite, { y: 0.19, z: 0.055, outline: 0.003, add: g });
      part(S(0.011, 1.3, 0.8, 0.8), ink, { y: 0.2, z: 0.08, outline: 0, add: g });
      part(new THREE.TorusGeometry(0.05, 0.013, 10, 26), toon(C.sage), { y: 0.148, rx: Math.PI / 2, outline: 0.003, add: g });
      part(RB(0.025, 0.06, 0.012, 0.005), toon(C.sage), { x: 0.03, y: 0.12, z: 0.05, rz: 0.3, outline: 0.003, add: g });
    },
  },
  coelho: {
    name: 'Coelhinho', sound: 'fabric', w: 0.17, d: 0.16, h: 0.31, soft: true,
    build(g) {
      const fur = toon(0xf4ece0, { tex: { pattern: furPattern, strokes: 80 } }), pink = toon(C.blush), ink = toon(0x2e211b);
      const S = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz);
      part(S(0.068, 1, 1.05, 0.9), fur, { y: 0.075, outline: 0.006, wob: 0.003, wobF: 18, add: g });
      part(S(0.06), fur, { y: 0.18, outline: 0.006, wob: 0.003, wobF: 18, add: g });
      for (const s of [-1, 1]) {
        part(new THREE.CapsuleGeometry(0.018, 0.07, 6, 12).scale(1, 1, 0.55), fur, { x: s * 0.025, y: 0.27, rz: -s * 0.18, outline: 0.004, add: g });
        part(new THREE.CapsuleGeometry(0.009, 0.055, 6, 10).scale(1, 1, 0.4), pink, { x: s * 0.026, y: 0.27, z: 0.007, rz: -s * 0.18, outline: 0, add: g });
        part(S(0.026, 0.9, 0.75, 1.4), fur, { x: s * 0.04, y: 0.022, z: 0.05, outline: 0.004, add: g });
        part(S(0.022, 0.8, 1.4, 0.8), fur, { x: s * 0.06, y: 0.09, z: 0.03, rz: s * 0.4, outline: 0.004, add: g });
        part(S(0.0075), ink, { x: s * 0.024, y: 0.19, z: 0.053, outline: 0, add: g });
        part(S(0.011, 1, 0.6, 0.4), pink, { x: s * 0.038, y: 0.17, z: 0.05, outline: 0, add: g });
      }
      part(S(0.008, 1.2, 0.8, 0.8), pink, { y: 0.175, z: 0.06, outline: 0, add: g });
      part(S(0.022), toon(C.creamLight), { y: 0.05, z: -0.065, outline: 0.003, add: g });
      for (const s of [-1, 1]) part(new THREE.ConeGeometry(0.018, 0.035, 10).rotateZ(s * Math.PI / 2), toon(C.terracotta), { x: s * 0.02, y: 0.135, z: 0.05, outline: 0.002, add: g });
      part(S(0.009), toon(C.terracotta), { y: 0.135, z: 0.055, outline: 0.0015, add: g });
    },
  },
  mochila: {
    name: 'Mochila', sound: 'fabric', w: 0.3, d: 0.22, h: 0.42, soft: true,
    build(g) {
      const m = toon(C.sage, { tex: { strokes: 300, vary: 0.09 } }), acc = toon(C.terracotta), strap = toon(0x5d6e52);
      part(RB(0.28, 0.38, 0.16, 0.07, 4), m, { y: 0.19, outline: 0.006, wob: 0.005, wobF: 8, add: g });
      part(RB(0.2, 0.15, 0.05, 0.04, 3), acc, { y: 0.11, z: 0.09, outline: 0.005, wob: 0.003, add: g });
      part(RB(0.26, 0.1, 0.17, 0.05, 3), m, { y: 0.36, z: 0.012, rx: 0.1, outline: 0.005, wob: 0.003, add: g });
      part(new THREE.BoxGeometry(0.16, 0.004, 0.004), toon(C.charcoal), { y: 0.17, z: 0.116, outline: 0, add: g });
      part(RB(0.014, 0.03, 0.006, 0.003), toon(C.mustard), { x: 0.06, y: 0.16, z: 0.118, outline: 0.0012, add: g });
      part(new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), strap, { y: 0.405, outline: 0.002, add: g });
      for (const s of [-1, 1]) tube([V(s * 0.08, 0.36, -0.08), V(s * 0.1, 0.25, -0.11), V(s * 0.09, 0.08, -0.095), V(s * 0.08, 0.04, -0.07)], 0.012, strap, { outline: 0.002, add: g });
    },
  },
  tenis: {
    name: 'Tênis', sound: 'fabric', w: 0.26, d: 0.29, h: 0.1,
    build(g) {
      const sole = toon(C.creamLight), up = toon(C.navy, { tex: { strokes: 200 } }), lace = toon(C.white), acc = toon(C.terracotta);
      for (const s of [-1, 1]) {
        const sh = new THREE.Group(); sh.position.set(s * 0.065, 0, s * 0.012); sh.rotation.y = -s * 0.08; g.add(sh);
        part(RB(0.095, 0.025, 0.27, 0.012), sole, { y: 0.0125, outline: 0.003, add: sh });
        part(RB(0.088, 0.065, 0.19, 0.035), up, { y: 0.055, z: -0.03, outline: 0.004, wob: 0.003, add: sh });
        part(new THREE.SphereGeometry(0.5, 16, 12).scale(0.088, 0.06, 0.12), up, { y: 0.03, z: 0.07, outline: 0.004, add: sh });
        for (let i = 0; i < 4; i++) part(new THREE.BoxGeometry(0.05, 0.005, 0.008), lace, { y: 0.085 - i * 0.008, z: 0.0 + i * 0.022, rx: 0.35, outline: 0.001, add: sh });
        part(RB(0.03, 0.03, 0.012, 0.005), acc, { y: 0.09, z: -0.123, outline: 0.0015, add: sh });
        part(new THREE.CircleGeometry(0.014, 16), acc, { x: s * 0.0445, y: 0.05, z: -0.04, ry: s * Math.PI / 2, outline: 0, add: sh });
      }
    },
  },
  almofada1: { ...cushion(C.mustard, stripes), name: 'Almofada listrada' },
  almofada2: { ...cushion(C.sage, dots), name: 'Almofada de bolinhas' },
  cobertor: {
    name: 'Cobertor dobrado', sound: 'fabric', w: 0.34, d: 0.26, h: 0.1, soft: true, stackTop: true,
    build(g) {
      const m = toon(C.plum, { tex: { pattern: plaid, strokes: 200 } });
      for (let i = 0; i < 3; i++) part(RB(0.34 - i * 0.004, 0.032, 0.26, 0.015, 3), m, { y: 0.016 + i * 0.031, x: (i % 2) * 0.003, outline: 0.004, wob: 0.003, wobF: 10, add: g });
      part(new THREE.CylinderGeometry(0.047, 0.047, 0.258, 18, 1, false, -Math.PI / 2, Math.PI), m, { x: 0.165, y: 0.047, rx: Math.PI / 2, outline: 0.004, add: g });
    },
  },
};

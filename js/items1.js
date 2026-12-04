// Itens — escritório e eletrônicos (inclui alguns no estilo "aero": translúcidos e brilhantes)
import { THREE, C, toon, aero, flat, part, RB, rod, lathe, tube, shine, V, canvasTex, hex, rnd, glowSprite } from './core.js';
import { SFX, setMusic } from './audio.js';

/* ---------- telas ---------- */
function desktopTex() {
  return canvasTex(256, 160, g => {
    const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#f2c9a5'); gr.addColorStop(1, '#9fc0c4');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
    g.fillStyle = '#89a98a'; g.beginPath(); g.moveTo(0, 120); g.bezierCurveTo(80, 90, 160, 125, 256, 100); g.lineTo(256, 160); g.lineTo(0, 160); g.fill();
    g.fillStyle = '#f6e7c8'; g.beginPath(); g.arc(196, 52, 18, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#c8674a', '#dba745', '#6f8fa6', '#8fa77f'][i]; g.fillRect(10, 10 + i * 26, 16, 16); g.fillStyle = '#fff8'; g.fillRect(8, 28 + i * 26, 20, 3); }
    g.fillStyle = '#fbf3e4'; g.fillRect(60, 30, 110, 74); g.fillStyle = '#c8674a'; g.fillRect(60, 30, 110, 10);
    g.fillStyle = '#b9a58f'; for (let i = 0; i < 6; i++) g.fillRect(68, 48 + i * 9, 40 + (i * 37) % 50, 3);
    g.fillStyle = 'rgba(60,40,30,.55)'; g.fillRect(0, 148, 256, 12);
    g.fillStyle = '#f6e7c8'; g.fillRect(4, 150, 8, 8); g.fillRect(232, 151, 20, 6);
  });
}
function offTex() { return canvasTex(64, 40, g => { const gr = g.createLinearGradient(0, 0, 64, 40); gr.addColorStop(0, '#2f3644'); gr.addColorStop(1, '#232733'); g.fillStyle = gr; g.fillRect(0, 0, 64, 40); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(30, 0); g.lineTo(10, 40); g.lineTo(0, 40); g.fill(); }); }
function phoneTex() {
  return canvasTex(80, 160, g => {
    const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#e9a98f'); gr.addColorStop(1, '#6f8fa6');
    g.fillStyle = gr; g.fillRect(0, 0, 80, 160);
    g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('10:24', 40, 42);
    g.font = '9px sans-serif'; g.fillText('sexta-feira', 40, 56);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(8, 70, 64, 22); g.fillStyle = '#c8674a'; g.fillRect(12, 75, 12, 12);
    g.fillStyle = '#7a6658'; g.fillRect(28, 76, 38, 3); g.fillRect(28, 83, 26, 3);
  });
}
const OFF = offTex();
function screenToggle(e, mesh, onTex) { e.state.on = !e.state.on; mesh.material.map = e.state.on ? onTex : OFF; mesh.material.needsUpdate = true; }

/* ---------- textura de teclas ---------- */
function keysTex() {
  return canvasTex(256, 96, g => {
    g.fillStyle = '#7d7781'; g.fillRect(0, 0, 256, 96);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) { g.fillStyle = '#e9e3dc'; g.fillRect(6 + c * 17.5, 6 + r * 18, 14, 14); }
    g.fillStyle = '#e9e3dc'; g.fillRect(70, 78, 110, 12);
  });
}

export const ITEMS_A = {
  /* ================= escritório ================= */
  monitor: {
    name: 'Monitor', sound: 'plastic', w: 0.52, d: 0.2, h: 0.43, hint: 'clique: ligar · arraste: mover',
    build(g, e) {
      const body = toon(0xefe3cc), dk = toon(0xd9cbb2);
      part(RB(0.22, 0.016, 0.16, 0.007), body, { y: 0.008, z: -0.01, add: g });
      part(RB(0.05, 0.19, 0.03, 0.01), dk, { y: 0.105, z: -0.05, rx: 0.08, add: g });
      part(RB(0.52, 0.33, 0.035, 0.016), body, { y: 0.26, z: -0.025, outline: 0.006, add: g });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.29), new THREE.MeshBasicMaterial({ map: OFF }));
      scr.position.set(0, 0.265, -0.0065); g.add(scr);
      part(new THREE.SphereGeometry(0.005, 8, 6), flat(0x9ed86a), { x: 0.23, y: 0.1, z: -0.006, outline: 0, add: g });
      e.parts = { scr, on: desktopTex() };
    },
    interact(e) { screenToggle(e, e.parts.scr, e.parts.on); if (e.state.on) SFX.chime(); else SFX.switch(); },
  },
  teclado: {
    name: 'Teclado', sound: 'plastic', w: 0.42, d: 0.14, h: 0.032,
    build(g) {
      part(RB(0.42, 0.02, 0.14, 0.009), toon(0xefe3cc), { y: 0.01, outline: 0.004, add: g });
      const geo = RB(0.022, 0.011, 0.022, 0.004, 2);
      const im = new THREE.InstancedMesh(geo, toon(0xffffff, { tex: { strokes: 20 } }), 4 * 15 + 1);
      const m = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) {
        m.makeTranslation(-0.182 + c * 0.026 + (r % 2) * 0.006, 0.025, -0.045 + r * 0.026); im.setMatrixAt(k, m);
        const accent = (r === 0 && c === 0) ? C.terracotta : (r === 2 && c === 14) ? C.mustard : (r === 3 && c > 12) ? C.sage : 0xf6eee2;
        im.setColorAt(k++, col.set(accent));
      }
      m.compose(V(0.0, 0.025, 0.058), new THREE.Quaternion(), V(6, 1, 1)); im.setMatrixAt(k, m); im.setColorAt(k, col.set(0xf6eee2));
      im.castShadow = true; im.receiveShadow = true; g.add(im);
    },
  },
  mouse: {
    name: 'Mouse', sound: 'plastic', w: 0.065, d: 0.11, h: 0.04,
    build(g) {
      const geo = new THREE.SphereGeometry(0.5, 22, 14); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.15) p.setY(i, -0.15);
      geo.scale(0.064, 0.09, 0.11); geo.computeVertexNormals();
      part(geo, toon(0xefe3cc), { y: 0.0135, outline: 0.0035, add: g });
      part(new THREE.BoxGeometry(0.0015, 0.004, 0.04), flat(0x9c8f80), { y: 0.0385, z: 0.028, rx: -0.3, outline: 0, add: g });
      part(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 12), toon(C.terracotta), { y: 0.0395, z: 0.022, rz: Math.PI / 2, outline: 0.0015, add: g });
    },
  },
  mousepad: {
    name: 'Mousepad', sound: 'fabric', w: 0.27, d: 0.22, h: 0.005, stackTop: true,
    build(g) {
      const t = canvasTex(256, 208, (c) => {
        c.fillStyle = hex(C.navy); c.fillRect(0, 0, 256, 208);
        c.fillStyle = '#f3e2b8'; c.beginPath(); c.arc(180, 60, 26, 0, 7); c.fill();
        c.fillStyle = hex(C.navy); c.beginPath(); c.arc(192, 52, 22, 0, 7); c.fill();
        c.fillStyle = '#f3e2b8'; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.4 + rnd() * 0.6; c.fillRect(rnd() * 256, rnd() * 208, 2, 2); }
        c.globalAlpha = 1; c.fillStyle = '#6f8fa6'; c.beginPath(); c.moveTo(0, 170); c.bezierCurveTo(80, 140, 170, 190, 256, 160); c.lineTo(256, 208); c.lineTo(0, 208); c.fill();
      });
      part(RB(0.27, 0.005, 0.22, 0.0024), toon(0, { map: t }), { y: 0.0025, outline: 0.002, add: g });
    },
  },
  gabinete: {
    name: 'Gabinete', sound: 'metal', w: 0.2, d: 0.42, h: 0.44, hint: 'PC',
    build(g) {
      const b = toon(0xddd2bf), f = toon(0xcfc2ab);
      part(RB(0.2, 0.43, 0.42, 0.014), b, { y: 0.225, outline: 0.006, wob: 0.0015, add: g });
      part(RB(0.17, 0.4, 0.012, 0.01), f, { y: 0.225, z: 0.212, outline: 0.003, add: g });
      for (let i = 0; i < 7; i++) part(new THREE.BoxGeometry(0.12, 0.006, 0.004), flat(0x9f907b), { y: 0.08 + i * 0.022, z: 0.219, outline: 0, add: g });
      part(RB(0.12, 0.03, 0.006, 0.004), toon(0xb9ab94), { y: 0.36, z: 0.219, outline: 0.002, add: g });
      part(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 16), toon(C.terracotta), { y: 0.405, z: 0.219, rx: Math.PI / 2, outline: 0.002, add: g });
      part(new THREE.SphereGeometry(0.0045, 8, 6), flat(0x9ed86a), { x: 0.05, y: 0.405, z: 0.22, outline: 0, add: g });
      const side = canvasTex(128, 128, c => { c.fillStyle = '#d4c8b3'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#9f907b'; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { c.beginPath(); c.arc(14 + x * 14, 14 + y * 14, 3.5, 0, 7); c.fill(); } });
      part(new THREE.PlaneGeometry(0.2, 0.2), toon(0, { map: side }), { x: 0.1015, y: 0.29, z: -0.05, ry: Math.PI / 2, outline: 0, add: g });
      for (const x of [-0.07, 0.07]) for (const z of [-0.17, 0.17]) part(RB(0.03, 0.012, 0.03, 0.005), toon(C.charcoal), { x, y: 0.006, z, outline: 0.002, add: g });
    },
  },
  fones: {
    name: 'Fones de ouvido', sound: 'plastic', w: 0.21, d: 0.09, h: 0.15,
    build(g) {
      const band = toon(C.sage), cup = toon(0xefe3cc), pad = toon(C.charcoal, { tex: { strokes: 300 } });
      part(new THREE.TorusGeometry(0.085, 0.011, 10, 28, Math.PI), band, { y: 0.045, outline: 0.0035, add: g });
      part(new THREE.TorusGeometry(0.08, 0.013, 10, 24, Math.PI * 0.6), pad, { y: 0.045, rz: Math.PI * 0.2, outline: 0.003, add: g });
      for (const s of [-1, 1]) {
        part(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 22), cup, { x: s * 0.088, y: 0.045, rz: Math.PI / 2, outline: 0.004, add: g });
        part(new THREE.TorusGeometry(0.03, 0.012, 10, 20), pad, { x: s * 0.07, y: 0.045, ry: Math.PI / 2, outline: 0.003, add: g });
        part(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 16), toon(C.terracotta), { x: s * 0.104, y: 0.045, rz: Math.PI / 2, outline: 0, add: g });
      }
    },
  },
  caixinha: {
    name: 'Caixinha de som', sound: 'wood', w: 0.13, d: 0.13, h: 0.19,
    build(g) {
      part(RB(0.13, 0.19, 0.13, 0.012), toon(C.walnut, { tex: { angle: Math.PI / 2, strokes: 300 } }), { y: 0.095, outline: 0.005, wob: 0.0015, add: g });
      part(RB(0.11, 0.17, 0.006, 0.006), toon(0x3e3a3a), { y: 0.095, z: 0.065, outline: 0.002, add: g });
      for (const [y, r] of [[0.065, 0.042], [0.15, 0.018]]) {
        part(new THREE.CylinderGeometry(r, r, 0.006, 24), toon(0x5a5250), { y, z: 0.069, rx: Math.PI / 2, outline: 0.002, add: g });
        part(new THREE.SphereGeometry(r * 0.4, 12, 8).scale(1, 1, 0.5), toon(0x8a817b), { y, z: 0.072, outline: 0, add: g });
      }
    },
  },
  notebook: {
    name: 'Notebook', sound: 'plastic', w: 0.32, d: 0.28, h: 0.215, hint: 'clique: ligar · arraste: mover',
    build(g, e) {
      const al = toon(0xb9b1bd), o = new THREE.Group(); o.position.z = 0.025; g.add(o);
      part(RB(0.32, 0.016, 0.22, 0.008), al, { y: 0.008, outline: 0.004, add: o });
      part(new THREE.PlaneGeometry(0.28, 0.105), toon(0, { map: keysTex() }), { y: 0.0165, z: -0.03, rx: -Math.PI / 2, outline: 0, add: o });
      part(RB(0.09, 0.001, 0.055, 0.0005), toon(0xa59eaa), { y: 0.0165, z: 0.065, outline: 0, add: o });
      const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.108); lid.rotation.x = -0.24; o.add(lid);
      part(RB(0.32, 0.21, 0.01, 0.008), al, { y: 0.105, outline: 0.004, add: lid });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.18), new THREE.MeshBasicMaterial({ map: OFF }));
      scr.position.set(0, 0.108, 0.0055); lid.add(scr);
      e.parts = { scr, on: desktopTex() };
    },
    interact(e) { screenToggle(e, e.parts.scr, e.parts.on); if (e.state.on) SFX.chime(); else SFX.switch(); },
  },
  controle: {
    name: 'Controle', sound: 'plastic', w: 0.15, d: 0.1, h: 0.045,
    build(g) {
      const b = toon(0xb7c7a6);
      part(RB(0.09, 0.03, 0.06, 0.014), b, { y: 0.02, outline: 0.004, add: g });
      for (const s of [-1, 1]) part(new THREE.SphereGeometry(0.5, 16, 12).scale(0.05, 0.034, 0.075), b, { x: s * 0.048, y: 0.019, z: 0.018, ry: s * 0.25, outline: 0.004, add: g });
      const dk = toon(C.charcoal);
      part(new THREE.BoxGeometry(0.024, 0.006, 0.008), dk, { x: -0.042, y: 0.036, z: -0.005, outline: 0.0015, add: g });
      part(new THREE.BoxGeometry(0.008, 0.006, 0.024), dk, { x: -0.042, y: 0.036, z: -0.005, outline: 0.0015, add: g });
      [[0, -0.012, C.terracotta], [0, 0.002, C.dusty], [-0.007, -0.005, C.mustard], [0.007, -0.005, C.deepGreen]].forEach(([dx, dz, c]) =>
        part(new THREE.SphereGeometry(0.0045, 10, 8), toon(c), { x: 0.042 + dx, y: 0.036, z: dz, outline: 0.0012, add: g }));
      for (const x of [-0.018, 0.018]) part(new THREE.CylinderGeometry(0.008, 0.009, 0.01, 14), dk, { x, y: 0.037, z: 0.015, outline: 0.0015, add: g });
    },
  },

  /* ================= eletrônicos ================= */
  celular: {
    name: 'Celular', sound: 'glass', w: 0.075, d: 0.15, h: 0.011, hint: 'clique: ver tela · arraste: mover',
    build(g, e) {
      part(RB(0.075, 0.009, 0.15, 0.008), toon(C.navy), { y: 0.0045, outline: 0.003, add: g });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: OFF }));
      scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0093; g.add(scr);
      e.parts = { scr, on: phoneTex(), t: 0 };
    },
    interact(e) { screenToggle(e, e.parts.scr, e.parts.on); e.parts.t = 0; if (e.state.on) SFX.ding(); },
    tick(e, dt) { if (e.state.on && (e.parts.t += dt) > 6) { screenToggle(e, e.parts.scr, e.parts.on); } },
  },
  mp3: {
    name: 'MP3 player', sound: 'plastic', w: 0.07, d: 0.11, h: 0.015,
    build(g) {
      part(RB(0.062, 0.013, 0.105, 0.012), aero(C.aqua, { opacity: 0.82 }), { y: 0.0065, outline: 0.0025, add: g });
      part(RB(0.05, 0.004, 0.088, 0.004), aero(0xe8fbff, { opacity: 0.9, glow: 0.3 }), { y: 0.007, outline: 0, add: g });
      const scr = canvasTex(64, 48, c => { const gr = c.createLinearGradient(0, 0, 0, 48); gr.addColorStop(0, '#bff3ff'); gr.addColorStop(1, '#3fa9c9'); c.fillStyle = gr; c.fillRect(0, 0, 64, 48); c.fillStyle = '#fff'; c.fillRect(6, 30, 52, 4); c.fillStyle = '#9ed86a'; c.fillRect(6, 30, 30, 4); c.fillRect(8, 8, 16, 16); });
      part(new THREE.PlaneGeometry(0.044, 0.032), flat(0xffffff, { map: scr }), { y: 0.0135, z: -0.025, rx: -Math.PI / 2, outline: 0, add: g });
      part(new THREE.CylinderGeometry(0.019, 0.019, 0.003, 28), aero(0xffffff, { glow: 0.25 }), { y: 0.0135, z: 0.022, outline: 0.0015, add: g });
      part(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 20), aero(C.aqua, { glow: 0.3 }), { y: 0.0145, z: 0.022, outline: 0.001, add: g });
      g.add(shine(0.03, { y: 0.004, z: -0.02, rx: -0.2, opacity: 0.3 }));
      const cord = toon(0xffffff);
      tube([V(0, 0.006, -0.053), V(0.01, 0.004, -0.07), V(0.03, 0.004, -0.06), V(0.032, 0.004, -0.02), V(0.03, 0.006, 0.03)], 0.0018, cord, { outline: 0, add: g });
      for (const z of [0.03, 0.045]) part(new THREE.SphereGeometry(0.008, 12, 8), aero(0xffffff), { x: 0.032, y: 0.008, z, outline: 0.0015, add: g });
    },
  },
  bolha: {
    name: 'Caixa de som bolha', sound: 'glass', w: 0.17, d: 0.17, h: 0.19, hint: 'clique: tocar · arraste: mover',
    build(g, e) {
      part(new THREE.CylinderGeometry(0.06, 0.07, 0.026, 32), aero(0xd9e6ea, { shininess: 200 }), { y: 0.013, outline: 0.003, add: g });
      part(new THREE.TorusGeometry(0.06, 0.006, 8, 32), aero(C.lime, { glow: 0.35 }), { y: 0.027, rx: Math.PI / 2, outline: 0, add: g });
      const inner = part(lathe([[0.005, 0], [0.045, 0.02], [0.05, 0.025], [0.008, 0.008]]), aero(C.aquaDeep, { glow: 0.2, side: THREE.DoubleSide }), { y: 0.06, outline: 0, add: g });
      part(new THREE.SphereGeometry(0.014, 14, 10), aero(0xffffff), { y: 0.075, outline: 0, add: g });
      const bubbles = [];
      for (let i = 0; i < 9; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.006 + rnd() * 0.006, 10, 8), aero(0xffffff, { opacity: 0.6, glow: 0.4 }));
        b.position.set((rnd() - .5) * 0.07, 0.07 + rnd() * 0.08, (rnd() - .5) * 0.07); b.userData.noGhost = true; g.add(b); bubbles.push(b);
      }
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.078, 32, 22), aero(C.aqua, { opacity: 0.35, glow: 0.18 }));
      shell.position.y = 0.105; shell.castShadow = true; g.add(shell);
      g.add(shine(0.074, { y: 0.108, opacity: 0.5 }));
      e.parts = { bubbles, inner };
    },
    interact(e) { e.state.on = !e.state.on; setMusic(e.id, 'aero', e.state.on); SFX.bubble(); },
    tick(e, dt, t) {
      const on = e.state.on;
      for (const [i, b] of e.parts.bubbles.entries()) {
        if (on) { b.position.y += dt * (0.03 + i * 0.004); if (b.position.y > 0.17) b.position.y = 0.06; }
        b.position.x += Math.sin(t * 2 + i) * dt * 0.005;
      }
      e.parts.inner.scale.setScalar(on ? 1 + Math.sin(t * 20) * 0.04 : 1);
    },
  },
  aquario: {
    name: 'Aquário', sound: 'glass', w: 0.22, d: 0.22, h: 0.2,
    build(g, e) {
      const glass = aero(0xcfeff3, { opacity: 0.28, glow: 0.1, side: THREE.DoubleSide });
      const water = aero(C.aqua, { opacity: 0.4, glow: 0.15 });
      const shellG = new THREE.SphereGeometry(0.105, 32, 20, 0, Math.PI * 2, 0.55, Math.PI - 0.55);
      const bowl = new THREE.Mesh(shellG, glass); bowl.position.y = 0.1; bowl.scale.y = 0.95; bowl.castShadow = true; g.add(bowl);
      part(new THREE.TorusGeometry(0.0545, 0.004, 8, 32), aero(0xe8fbff), { y: 0.1 + 0.105 * Math.cos(0.55) * 0.95, rx: Math.PI / 2, outline: 0.0015, add: g });
      const wG = new THREE.SphereGeometry(0.099, 30, 16, 0, Math.PI * 2, 1.15, Math.PI - 1.15);
      const w = new THREE.Mesh(wG, water); w.position.y = 0.1; w.scale.y = 0.95; g.add(w);
      const topR = 0.099 * Math.sin(1.15);
      const surf = new THREE.Mesh(new THREE.CircleGeometry(topR, 30), aero(0xbff3ff, { opacity: 0.5, glow: 0.3 }));
      surf.rotation.x = -Math.PI / 2; surf.position.y = 0.1 + 0.099 * Math.cos(1.15) * 0.95; g.add(surf);
      for (let i = 0; i < 18; i++) part(new THREE.SphereGeometry(0.008 + rnd() * 0.005, 8, 6), toon([C.cream, C.terracotta, C.sage, C.grey][i % 4]), { x: (rnd() - .5) * 0.09, y: 0.012, z: (rnd() - .5) * 0.09, outline: 0, add: g });
      for (let i = 0; i < 3; i++) tube([V(-0.03 + i * 0.012, 0.01, -0.02), V(-0.035 + i * 0.015, 0.05, -0.025), V(-0.025 + i * 0.01, 0.1, -0.02)], 0.004, toon(C.leaf), { outline: 0, add: g });
      const fish = new THREE.Group(); g.add(fish);
      const fm = toon(0xf08a3c);
      part(new THREE.SphereGeometry(0.5, 14, 10).scale(0.035, 0.022, 0.016), fm, { outline: 0.0015, add: fish });
      const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(-0.022, 0.012); tail.lineTo(-0.018, 0); tail.lineTo(-0.022, -0.012); tail.lineTo(0, 0);
      part(new THREE.ShapeGeometry(tail), new THREE.MeshToonMaterial({ color: 0xf6b46a, side: THREE.DoubleSide }), { x: -0.014, outline: 0, add: fish });
      part(new THREE.SphereGeometry(0.003, 6, 6), flat(0x222222), { x: 0.011, y: 0.004, z: 0.007, outline: 0, add: fish });
      g.add(shine(0.1, { y: 0.1, opacity: 0.4 }));
      e.parts = { fish };
    },
    tick(e, dt, t) {
      const f = e.parts.fish, a = t * 0.7;
      f.position.set(Math.cos(a) * 0.04, 0.075 + Math.sin(t * 1.3) * 0.01, Math.sin(a) * 0.04);
      f.rotation.y = -a - Math.PI / 2 + Math.sin(t * 8) * 0.15;
    },
  },
  radio: {
    name: 'Rádio', sound: 'wood', w: 0.27, d: 0.11, h: 0.2, hint: 'clique: tocar · arraste: mover',
    build(g, e) {
      part(RB(0.26, 0.15, 0.1, 0.022), toon(C.terracotta), { y: 0.075, outline: 0.005, wob: 0.0015, add: g });
      const gr = canvasTex(160, 100, c => { c.fillStyle = '#efe0c4'; c.fillRect(0, 0, 160, 100); c.fillStyle = '#b89c7c'; for (let y = 8; y < 100; y += 9) c.fillRect(6, y, 148, 3); });
      part(RB(0.14, 0.11, 0.005, 0.01), toon(0, { map: gr }), { x: -0.05, y: 0.075, z: 0.051, outline: 0.002, add: g });
      const dial = canvasTex(64, 64, c => { c.fillStyle = '#f6ead2'; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.strokeStyle = '#7a5a45'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; c.beginPath(); c.moveTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22); c.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); c.stroke(); } c.strokeStyle = '#c8674a'; c.beginPath(); c.moveTo(32, 32); c.lineTo(50, 18); c.stroke(); });
      part(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 24), toon(0, { map: dial }), { x: 0.07, y: 0.09, z: 0.052, rx: Math.PI / 2, outline: 0.002, add: g });
      for (const x of [0.045, 0.095]) part(new THREE.CylinderGeometry(0.011, 0.012, 0.014, 14), toon(C.cream), { x, y: 0.035, z: 0.056, rx: Math.PI / 2, outline: 0.002, add: g });
      part(new THREE.TorusGeometry(0.08, 0.008, 8, 24, Math.PI), toon(0xd9cfc0), { y: 0.15, outline: 0.003, add: g });
      const led = part(new THREE.SphereGeometry(0.005, 8, 6), flat(0x5a3a2a), { x: 0.115, y: 0.128, z: 0.052, outline: 0, add: g });
      e.parts = { led };
    },
    interact(e) { e.state.on = !e.state.on; setMusic(e.id, 'radio', e.state.on); SFX.switch(); e.parts.led.material.color.set(e.state.on ? 0xffb35a : 0x5a3a2a); },
  },
  camera: {
    name: 'Câmera', sound: 'metal', w: 0.13, d: 0.09, h: 0.095, hint: 'clique: foto! · arraste: mover',
    build(g, e) {
      const lea = toon(0x4a3f3c, { tex: { strokes: 500, vary: 0.12 } }), sil = toon(0xd6d0c6);
      part(RB(0.13, 0.07, 0.05, 0.008), lea, { y: 0.035, outline: 0.004, add: g });
      part(RB(0.13, 0.016, 0.05, 0.005), sil, { y: 0.072, outline: 0.003, add: g });
      part(RB(0.034, 0.02, 0.03, 0.004), sil, { y: 0.088, outline: 0.003, add: g });
      part(new THREE.CylinderGeometry(0.028, 0.03, 0.03, 24), sil, { y: 0.035, z: 0.038, rx: Math.PI / 2, outline: 0.003, add: g });
      part(new THREE.CylinderGeometry(0.022, 0.024, 0.02, 24), toon(0x2e2a2a), { y: 0.035, z: 0.058, rx: Math.PI / 2, outline: 0.003, add: g });
      part(new THREE.CircleGeometry(0.016, 20), aero(0x5b7f9c, { shininess: 220 }), { y: 0.035, z: 0.0685, outline: 0, add: g });
      part(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 12), toon(C.terracotta), { x: 0.045, y: 0.084, outline: 0.0015, add: g });
      part(RB(0.022, 0.012, 0.004, 0.003), aero(0xffffff, { glow: 0.3 }), { x: -0.04, y: 0.058, z: 0.026, outline: 0.0015, add: g });
      const flash = glowSprite(0xffffff, 0.5, 0); flash.position.set(-0.04, 0.06, 0.05); g.add(flash);
      e.parts = { flash, f: 0 };
    },
    interact(e) { e.parts.f = 1; SFX.shutter(); },
    tick(e, dt) { if (e.parts.f > 0) { e.parts.f = Math.max(0, e.parts.f - dt * 4); e.parts.flash.material.opacity = e.parts.f; } },
  },
  toca: {
    name: 'Toca-discos', sound: 'wood', w: 0.36, d: 0.3, h: 0.11, hint: 'clique: tocar · arraste: mover',
    build(g, e) {
      part(RB(0.36, 0.07, 0.3, 0.012), toon(C.walnut, { tex: { angle: 0, strokes: 300 } }), { y: 0.035, outline: 0.005, add: g });
      part(RB(0.34, 0.008, 0.28, 0.006), toon(0xefe3cc), { y: 0.074, outline: 0.002, add: g });
      part(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 40), toon(0x8a817b), { x: -0.04, y: 0.083, outline: 0.003, add: g });
      const vinylT = canvasTex(256, 256, c => {
        c.fillStyle = '#26211f'; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.07)'; for (let r = 50; r < 124; r += 4) { c.lineWidth = 1.5; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 124, -0.6, -0.3); c.fill();
        c.fillStyle = hex(C.terracotta); c.beginPath(); c.arc(128, 128, 40, 0, 7); c.fill();
        c.fillStyle = '#f6ead2'; c.fillRect(104, 118, 48, 6); c.fillStyle = '#26211f'; c.beginPath(); c.arc(128, 128, 4, 0, 7); c.fill();
      });
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.004, 48), [toon(0x26211f), new THREE.MeshToonMaterial({ map: vinylT, gradientMap: undefined }), toon(0x26211f)]);
      disc.position.set(-0.04, 0.09, 0); disc.castShadow = true; g.add(disc);
      const arm = toon(0xd6d0c6);
      part(new THREE.CylinderGeometry(0.018, 0.02, 0.02, 16), arm, { x: 0.13, y: 0.088, z: -0.09, outline: 0.002, add: g });
      rod(V(0.13, 0.1, -0.09), V(0.11, 0.1, 0.06), 0.004, arm, { outline: 0.0015, add: g });
      rod(V(0.11, 0.1, 0.06), V(0.07, 0.097, 0.085), 0.004, arm, { outline: 0.0015, add: g });
      part(RB(0.02, 0.01, 0.028, 0.003), toon(C.charcoal), { x: 0.065, y: 0.095, z: 0.088, ry: 0.5, outline: 0.0015, add: g });
      part(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 14), toon(C.mustard), { x: 0.14, y: 0.083, z: 0.11, outline: 0.0015, add: g });
      e.parts = { disc, spin: 0 };
    },
    interact(e) { e.state.on = !e.state.on; setMusic(e.id, 'record', e.state.on); SFX.spin(); },
    tick(e, dt) { const p = e.parts; p.spin += ((e.state.on ? 1 : 0) - p.spin) * Math.min(1, dt * 2); p.disc.rotation.y -= p.spin * dt * 3.5; },
  },
  despertador: {
    name: 'Despertador', sound: 'metal', w: 0.12, d: 0.07, h: 0.14, hint: 'clique: tocar · arraste: mover',
    build(g, e) {
      const body = toon(C.sage), brass = toon(C.mustard);
      part(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 30), body, { y: 0.066, rx: Math.PI / 2, outline: 0.004, add: g });
      const face = canvasTex(128, 128, c => { c.fillStyle = '#fbf3e4'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#5b4436'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; c.beginPath(); c.arc(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50, i % 3 ? 2.5 : 4.5, 0, 7); c.fill(); } });
      part(new THREE.CircleGeometry(0.043, 30), toon(0, { map: face }), { y: 0.066, z: 0.0205, outline: 0, add: g });
      part(new THREE.TorusGeometry(0.046, 0.004, 8, 30), brass, { y: 0.066, z: 0.02, outline: 0.0015, add: g });
      const hands = new THREE.Group(); hands.position.set(0, 0.066, 0.022); g.add(hands);
      const hh = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.024, 0.002), flat(0x3e2a20)); hh.geometry.translate(0, 0.01, 0); hands.add(hh);
      const mh = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.034, 0.002), flat(0x3e2a20)); mh.geometry.translate(0, 0.015, 0.001); hands.add(mh);
      for (const s of [-1, 1]) {
        part(new THREE.SphereGeometry(0.022, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass, { x: s * 0.03, y: 0.112, rz: -s * 0.5, outline: 0.0025, add: g });
        rod(V(s * 0.03, 0.03, 0), V(s * 0.045, 0.0, 0), 0.005, brass, { outline: 0.0015, add: g });
      }
      rod(V(0, 0.115, 0), V(0, 0.13, 0), 0.003, brass, { outline: 0.001, add: g });
      e.parts = { hh, mh, ring: 0 };
    },
    interact(e) { e.parts.ring = 1.6; SFX.ring(); },
    tick(e, dt) {
      const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, h = (d.getHours() % 12) + m / 60;
      e.parts.mh.rotation.z = -m / 60 * Math.PI * 2; e.parts.hh.rotation.z = -h / 12 * Math.PI * 2;
      if (e.parts.ring > 0) { e.parts.ring -= dt; e.model.rotation.z = Math.sin(e.parts.ring * 70) * 0.06; e.model.position.y = Math.abs(Math.sin(e.parts.ring * 35)) * 0.004; }
      else { e.model.rotation.z = 0; e.model.position.y = 0; }
    },
  },
  relogio: {
    name: 'Relógio de parede', sound: 'wood', wall: true, w: 0.3, h: 0.3, d: 0.045,
    build(g, e) {
      part(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 40), toon(C.walnut), { z: 0.02, rx: Math.PI / 2, outline: 0.005, add: g });
      const face = canvasTex(256, 256, c => {
        c.fillStyle = '#fbf3e4'; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill();
        c.fillStyle = '#4a3428'; c.font = '28px "Patrick Hand", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.28 - Math.PI / 2; c.fillText(i, 128 + Math.cos(a) * 98, 130 + Math.sin(a) * 98); }
        for (let i = 0; i < 60; i++) { const a = i / 60 * 6.28; c.fillRect(128 + Math.cos(a) * 116 - 1, 128 + Math.sin(a) * 116 - 1, 2, 2); }
      });
      part(new THREE.CircleGeometry(0.133, 40), toon(0, { map: face }), { z: 0.0405, outline: 0, add: g });
      const mk = (len, w, c, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.002), flat(c)); m.geometry.translate(0, len / 2 - 0.012, 0); m.position.z = z; g.add(m); return m; };
      const hh = mk(0.075, 0.008, 0x3e2a20, 0.043), mh = mk(0.11, 0.005, 0x3e2a20, 0.045), sh = mk(0.12, 0.002, 0xc8674a, 0.047);
      part(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12), toon(C.mustard), { z: 0.048, rx: Math.PI / 2, outline: 0, add: g });
      e.parts = { hh, mh, sh };
    },
    tick(e) {
      const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
      e.parts.sh.rotation.z = -s / 60 * Math.PI * 2; e.parts.mh.rotation.z = -m / 60 * Math.PI * 2; e.parts.hh.rotation.z = -h / 12 * Math.PI * 2;
    },
  },
};

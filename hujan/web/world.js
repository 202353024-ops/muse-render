// world.js — gang kota basah + Warung Bu Sari untuk "Persiapan Dimas Kalah Sama Hujan".
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { jalan, kota, kendaraan, perabotJalan, latarDepan } from './world-sets.js';
import { bubut, tabung } from './smooth-tools.js';
export { muatTekstur };

export function bangun(scene) {
  const A = alat(scene);
  jalan(A); kota(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  warungHujan(A); termosHD(A); nampanHD(A); plastikHanyut(A); ember(A); hujan(A);
  return A.selesai();
}

function label(A, teks, warna = '#2f7a4a') {
  return new THREE.MeshStandardMaterial({ roughness: 0.55, map: A.cv(384, 192, (g) => {
    g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 384, 192);
    g.fillStyle = warna; g.fillRect(0, 0, 384, 58); g.fillRect(0, 160, 384, 32);
    g.fillStyle = '#33241c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '74px Lilita'; g.fillText(teks, 192, 108);
  }) });
}

function toples(A, g, x, y, z, teks, isi, warna) {
  const { S, add, cy, pl, krom } = A;
  add(cy(0.105, 0.115, 0.27), S('', isi, 0.42, { env: 0.8 }), x, y + 0.135, z, g);
  add(cy(0.115, 0.115, 0.045), S('', warna, 0.38, { env: 0.9 }), x, y + 0.292, z, g);
  add(cy(0.118, 0.118, 0.018), krom, x, y + 0.018, z, g);
  const l = add(pl(0.16, 0.08), label(A, teks, warna), x, y + 0.14, z + 0.117, g); l.castShadow = false;
}

function warungHujan(A) {
  const { THREE, S, add, bx, cy, sp, pl, papan, pr, tiap, krom, hitam } = A;
  const g = pr('warungHujan');
  const dinding = S('plester', '#f2dfba', 0.9, { ns: 0.9 }), kayu = S('kayu', '#b87a4e', 0.72), kayuTua = S('kayu', '#8a5a3c', 0.8);
  const hijau = S('', '#2f7a4a', 0.55, { env: 0.7 }), seng = S('seng', '#7fa6a0', 0.5, { m: 0.25, ns: 1.2 });
  add(bx(3.4, 2.75, 0.14, 2.2, 0.02), dinding, 0, 1.375, -0.82, g);
  for (const s of [-1, 1]) add(bx(0.14, 2.55, 1.75, 2.2, 0.02), dinding, s * 1.68, 1.275, 0, g);
  add(bx(3.55, 0.1, 2.15, 1.1, 0.02), S('paving', '#e8d8c2', 0.55), 0, 0.05, 0.12, g);
  for (const s of [-1, 1]) add(cy(0.055, 0.065, 2.55), kayuTua, s * 1.62, 1.275, 1.02, g);
  add(bx(3.95, 0.09, 2.55, 1.5, 0.025), S('genteng', '#ffffff', 0.82, { ns: 1.25 }), 0, 2.78, 0.08, g, [0.18, 0, 0]);
  add(bx(3.85, 0.07, 1.35, 1.2, 0.02), seng, 0, 2.42, 1.18, g, [0.28, 0, 0]);
  for (let i = 0; i < 9; i++) add(bx(0.035, 0.035, 1.28, 1, 0.008), S('', '#5f8580', 0.45, { m: 0.3 }), -1.72 + i * 0.43, 2.455, 1.18, g, [0.28, 0, 0]);
  add(bx(3.25, 0.58, 0.09, 1.4, 0.025), hijau, 0, 2.18, 1.06, g);
  const papanNama = add(pl(3.12, 0.5), papan('WARUNG BU SARI', 1400, 230, '#2f7a4a', '#fff3d6', 150, { tepi: '#fff3d6' }), 0, 2.18, 1.115, g);
  papanNama.castShadow = false;
  add(bx(2.25, 0.78, 0.62, 1.2, 0.025), kayu, 0.42, 0.49, 0.58, g);
  add(bx(2.35, 0.07, 0.72, 1.2, 0.02), S('kayu', '#e0aa72', 0.55), 0.42, 0.915, 0.58, g);
  const kaca = add(bx(2.08, 0.48, 0.035, 1, 0.008), S('', '#bfe0ea', 0.08, { tr: 0.28, env: 1.8 }), 0.42, 1.18, 0.91, g);
  kaca.castShadow = false; kaca.userData.ndSkip = true;
  for (const s of [-1, 1]) add(bx(0.05, 0.52, 0.05, 1, 0.01), krom, 0.42 + s * 1.06, 1.18, 0.91, g);
  add(bx(2.16, 0.05, 0.05, 1, 0.01), krom, 0.42, 1.44, 0.91, g);
  for (const y of [1.18, 1.58, 1.94]) add(bx(2.85, 0.055, 0.34, 1.2, 0.012), kayu, 0, y, -0.58, g);
  const barang = [['KOPI', '#4a2c1c', '#2f7a4a'], ['GULA', '#fff6e6', '#d94f70'], ['TEH', '#7a4a22', '#2f6fc4'], ['SUSU', '#f4ead2', '#e0912f'], ['MIE', '#f0c23a', '#d93a32'], ['BISKUIT', '#c98a5a', '#8a4a8a']];
  barang.forEach(([t, isi, warna], i) => toples(A, g, -1.18 + (i % 3) * 0.52, 1.21 + Math.floor(i / 3) * 0.4, -0.55, t, isi, warna));
  for (let i = 0; i < 7; i++) {
    const x = 0.48 + i * 0.17, warna = ['#d93a32', '#f0c23a', '#2f9e57', '#2f6fc4'][i % 4];
    add(bx(0.13, 0.24, 0.035, 1, 0.012), S('', warna, 0.48, { env: 0.65 }), x, 1.76, -0.48, g, [0, 0, (i % 2 ? -1 : 1) * 0.04]);
    add(bx(0.105, 0.07, 0.04, 1, 0.008), S('', '#fff6e6', 0.55), x, 1.79, -0.455, g);
  }
  for (let i = 0; i < 5; i++) add(cy(0.075, 0.085, 0.19), S('', ['#e8edf2', '#f0c23a', '#d94f70', '#2f9e57', '#2f6fc4'][i], 0.35, { env: 0.9 }), -1.15 + i * 0.28, 2.065, -0.55, g);
  add(bx(1.05, 0.06, 0.55, 1.2, 0.015), kayu, -1.18, 0.78, 0.62, g);
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(bx(0.055, 0.75, 0.055, 1, 0.01), kayuTua, -1.18 + a * 0.45, 0.375, 0.62 + b * 0.21, g);
  for (const x of [-1.48, -0.88]) { add(cy(0.19, 0.16, 0.07), S('', '#2f6fc4', 0.5), x, 0.47, 1.18, g); add(cy(0.035, 0.045, 0.44), hitam, x, 0.22, 1.18, g); }
  add(bubut([[0, 0], [0.16, 0], [0.18, 0.08], [0.18, 0.34], [0.12, 0.46], [0.055, 0.5], [0.055, 0.56]]), S('', '#8fc8e8', 0.12, { tr: 0.55, env: 1.4 }), 1.38, 0.1, 0.34, g);
  add(bx(0.58, 0.34, 0.42, 1.2, 0.025), S('', '#2f6fc4', 0.55), 1.34, 0.27, 1.05, g);
  for (let i = 0; i < 6; i++) add(cy(0.045, 0.05, 0.24), S('', i % 2 ? '#7a4a22' : '#3f7fcf', 0.22, { env: 1.1 }), 1.16 + (i % 3) * 0.18, 0.53, 0.96 + Math.floor(i / 3) * 0.18, g);
  add(bubut([[0, 0], [0.17, 0], [0.2, 0.05], [0.23, 0.34], [0.24, 0.38]]), S('', '#d94f70', 0.45), -1.52, 0.1, 1.22, g);
  add(cy(0.018, 0.024, 1.25), kayuTua, 1.58, 0.72, 0.86, g, [0, 0, -0.22]);
  add(bx(0.2, 0.34, 0.08, 1, 0.025), S('', '#d8b878', 0.9), 1.72, 0.24, 0.86, g, [0, 0, -0.22]);
  const lampuM = new THREE.MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffb060', emissiveIntensity: 0.25, roughness: 0.25 });
  for (const x of [-1.05, 0, 1.05]) {
    add(cy(0.012, 0.012, 0.28), hitam, x, 2.28, 0.92, g);
    const bola = add(sp(0.085), lampuM, x, 2.1, 0.92, g); bola.castShadow = false;
    add(cy(0.035, 0.11, 0.09), hijau, x, 2.2, 0.92, g);
  }
  tiap((s) => { lampuM.emissiveIntensity = 0.25 + (s.malam || 0) * 2.6; });
}

function termosHD(A) {
  const { S, add, cy, pl, pr, krom } = A, g = pr('termosHD');
  add(bubut([[0, 0], [0.105, 0], [0.12, 0.025], [0.12, 0.34], [0.105, 0.43], [0.07, 0.48]]), S('', '#d8dee6', 0.16, { m: 0.82, env: 1.7 }), 0, 0, 0, g);
  add(cy(0.082, 0.09, 0.11), S('', '#d93a32', 0.34, { env: 0.9 }), 0, 0.525, 0, g);
  add(cy(0.122, 0.122, 0.035), krom, 0, 0.055, 0, g);
  const l = add(pl(0.17, 0.13), label(A, 'KOPI'), 0, 0.24, 0.122, g); l.castShadow = false;
  add(tabung([[0.11, 0.42, 0], [0.19, 0.34, 0], [0.19, 0.18, 0], [0.11, 0.1, 0]], 0.018, 0.018, 36, 16), S('', '#5a6a76', 0.35, { m: 0.55 }), 0, 0, 0, g);
}

function nampanHD(A) {
  const { S, add, bx, cy, pl, pr } = A, g = pr('nampanHD');
  add(bx(0.56, 0.035, 0.38, 1.2, 0.018), S('kayu', '#a87048', 0.55), 0, 0.018, 0, g);
  add(bubut([[0, 0], [0.075, 0], [0.085, 0.02], [0.085, 0.25], [0.065, 0.32], [0.045, 0.35]]), S('', '#d8dee6', 0.16, { m: 0.82, env: 1.7 }), -0.15, 0.04, 0, g);
  add(cy(0.055, 0.06, 0.075), S('', '#d93a32', 0.34), -0.15, 0.425, 0, g);
  const l = add(pl(0.12, 0.09), label(A, 'KOPI'), -0.15, 0.2, 0.087, g); l.castShadow = false;
  add(bubut([[0, 0], [0.055, 0], [0.07, 0.015], [0.082, 0.11], [0.088, 0.14]]), S('', '#fff6e6', 0.32, { env: 0.9 }), 0.14, 0.04, 0.02, g);
  add(cy(0.078, 0.078, 0.012), S('', '#4a2c1c', 0.18, { env: 1.2 }), 0.14, 0.176, 0.02, g);
  add(tabung([[0.225, 0.15, 0.02], [0.285, 0.12, 0.02], [0.225, 0.065, 0.02]], 0.013, 0.013, 28, 14), S('', '#fff6e6', 0.32), 0, 0, 0, g);
}

function plastikHanyut(A) {
  const { S, add, bx, tor, pr } = A, g = pr('plastikHanyut');
  const kantong = add(bubut([[0, 0], [0.13, 0.01], [0.17, 0.09], [0.15, 0.24], [0.07, 0.34], [0.045, 0.4]]), S('', '#bfe4f4', 0.12, { tr: 0.48, env: 1.5, ds: 1 }), 0, 0, 0, g);
  kantong.castShadow = false; kantong.userData.ndSkip = true;
  add(bx(0.22, 0.035, 0.09, 1, 0.018), S('', '#fff6e6', 0.55), 0, 0.07, 0, g, [0, 0.35, 0.08]);
  add(bx(0.2, 0.025, 0.025, 1, 0.01), S('', '#2fa35a', 0.5), 0, 0.105, 0, g, [0, 0.35, 0.08]);
  add(tor(0.055, 0.014), S('', '#57a8cf', 0.45), 0, 0.39, 0, g, [Math.PI / 2, 0, 0]);
}

function ember(A) {
  const { S, add, tor, pr } = A, g = pr('emberHujan');
  add(bubut([[0, 0], [0.19, 0], [0.22, 0.05], [0.26, 0.38], [0.27, 0.42]]), S('', '#2f6fc4', 0.42, { env: 0.8 }), 0, 0, 0, g);
  add(tor(0.27, 0.018), S('', '#1d4f8a', 0.4), 0, 0.42, 0, g, [Math.PI / 2, 0, 0]);
  add(tabung([[-0.26, 0.4, 0], [-0.2, 0.66, 0], [0.2, 0.66, 0], [0.26, 0.4, 0]], 0.014, 0.014, 40, 14), S('', '#5a6a76', 0.35, { m: 0.55 }), 0, 0, 0, g);
}

function hujan(A) {
  const { W, tiap, rnd, aspM, pavM } = A, n = 1250;
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.007, 0.55, 0.007), new THREE.MeshBasicMaterial({ color: '#e6eef8', transparent: true, opacity: 0.5, depthWrite: false }), n);
  const M = new THREE.Matrix4();
  m.material.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('void main() {', 'void main() { if (gl_FragCoord.w > 0.5) discard;'); };
  m.userData.ndSkip = true; m.frustumCulled = false; m.renderOrder = 8; W.add(m);
  const cincin = [];
  for (let i = 0; i < 42; i++) {
    const q = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 40), new THREE.MeshBasicMaterial({ color: '#dff2ff', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
    q.rotation.x = -Math.PI / 2; q.userData.ndSkip = true; q.renderOrder = 7; W.add(q); cincin.push(q);
  }
  tiap((s) => {
    const k = s.hujan || 0, t = s.t || 0, c = s.pusat || [0, 0, -7];
    m.visible = k > 0.02; m.count = Math.round(n * k);
    aspM.roughness = 0.88 - 0.6 * k; pavM.roughness = 0.9 - 0.5 * k;
    if (m.visible) {
      for (let i = 0; i < m.count; i++) {
        const y = 9 - ((t * (11 + 2 * rnd(i, 4)) + rnd(i, 1) * 9) % 9);
        M.makeRotationZ(0.1); M.setPosition(c[0] + (rnd(i, 2) - 0.5) * 12 - 0.1 * y, c[1] + y, c[2] + (rnd(i, 3) - 0.5) * 14);
        m.setMatrixAt(i, M);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    cincin.forEach((q, i) => {
      const u = (t * (0.75 + rnd(i, 8) * 0.5) + rnd(i, 9)) % 1;
      q.visible = k > 0.08;
      q.position.set(c[0] + (rnd(i, 5) - 0.5) * 6.5, 0.135, c[2] + (rnd(i, 6) - 0.5) * 6);
      q.scale.setScalar(0.45 + u * 1.7);
      q.material.opacity = 0.5 * k * (1 - u);
    });
  });
}

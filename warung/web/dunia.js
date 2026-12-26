// dunia.js — gang kampung + warung Bu Sari (properti orisinal film ini).
import { alat, muatTekstur } from './dunia-alat.js';
import { kampung, kendaraan, perabotJalan, latarDepan } from './dunia-set.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  kampung(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  warung(A, 'warungBuka', 2, false);
  warung(A, 'warungSepi', 1, false);
  warung(A, 'warungKosong', 0, true);
  papanTutup(A); bukuBesar(A); celenganBesar(A); bangkuK(A);
  return A.selesai();
}
/** Warung menghadap +z. isi: 2 penuh, 1 menipis, 0 kosong/gelap. */
function warung(A, nama, isi, gelap) {
  const { S, add, bx, cy, sp, gab, pr, papan, pl } = A, g = pr(nama);
  const kayu = S('kayu', '#c98a5a', 0.75), kayuTua = S('kayu', '#9a6a44', 0.85);
  const dinding = S('plester', gelap ? '#8a7a68' : '#f0dfb8', 0.92);
  // lantai semen + dinding belakang/samping
  add(bx(3.1, 0.12, 2.2, 1.4, 0.02), S('beton', '#e8dcc8', 0.9), 0, 0.06, 0, g);
  add(bx(3.1, 2.5, 0.12, 2.4), dinding, 0, 1.37, -1.02, g);
  for (const s of [-1, 1]) add(bx(0.12, 2.5, 2.1, 2.2), dinding, s * 1.49, 1.37, 0, g);
  if (gelap) add(pl(2.85, 1.55), S('', '#241a20', 1), 0, 1.55, -0.94, g);
  // tiang depan + atap seng miring + lisplang
  for (const s of [-1, 1]) add(bx(0.13, 2.55, 0.13, 1, 0.02), kayuTua, s * 1.42, 1.32, 1.0, g);
  add(bx(3.55, 0.09, 2.75, 1.5), S('seng', gelap ? '#a86a52' : '#c87a5a', 0.6, { m: 0.2 }), 0, 2.78, 0.12, g, [0.16, 0, 0]);
  add(bx(3.55, 0.16, 0.08, 1.4), kayu, 0, 2.56, 1.42, g);
  // Meja etalase depan sengaja rendah (permukaan ±0,68 m) agar badan,
  // celemek, dan buku utang Bu Sari terbaca dari belakang etalase.
  add(bx(2.85, 0.5, 0.72, 1.6, 0.02), S('kayu', '#e0b088', 0.7), 0, 0.37, 0.62, g);
  add(bx(3.0, 0.07, 0.86, 1.4, 0.015), S('kayu', '#f0d0a8', 0.6), 0, 0.655, 0.62, g);
  add(bx(2.5, 0.3, 0.04, 1.6), S('', '#bfe3f2', 0.08, { m: 0.3, env: 1.6 }), 0, 0.4, 0.99, g); // kaca etalase
  // rak belakang tiga tingkat
  for (const y of [1.05, 1.48, 1.91]) add(bx(2.65, 0.06, 0.42, 1.4, 0.01), kayu, 0, y, -0.72, g);
  for (const s of [-1, 1]) add(bx(0.07, 1.25, 0.42, 1), kayuTua, s * 1.3, 1.48, -0.72, g);
  const warna = ['#e2473f', '#f0c23a', '#3f8fcf', '#4fa35a', '#ef7f5a', '#8a5cf0', '#f2efe6', '#2fbf9a'];
  if (isi > 0) {
    const n = isi === 2 ? 9 : 4;
    for (let tingkat = 0; tingkat < 3; tingkat++) for (let i = 0; i < n; i++) {
      if (isi === 1 && (i + tingkat) % 2) continue;
      const x = -1.12 + i * (2.24 / Math.max(1, n - 1)), y = [1.05, 1.48, 1.91][tingkat];
      if ((i + tingkat) % 3 === 0) add(cy(0.085, 0.085, 0.24, 16), S('', warna[(i + tingkat * 3) % 8], 0.35), x, y + 0.15, -0.72, g);
      else add(bx(0.17, 0.27, 0.16, 1, 0.015), S('plester', warna[(i + tingkat * 2) % 8], 0.8), x, y + 0.165, -0.72, g, [0, (i % 3 - 1) * 0.08, 0]);
    }
    // gorengan di etalase + toples kerupuk + gelas kopi
    for (let i = 0; i < (isi === 2 ? 10 : 3); i++) add(sp(0.075, 12), S('', i % 2 ? '#d98a3a' : '#c9742a', 0.75), -0.95 + (i % 5) * 0.22, 0.745 + Math.floor(i / 5) * 0.09, 0.62 + (i % 2) * 0.12, g);
    add(cy(0.17, 0.15, 0.42, 20), S('', '#f2efe6', 0.25, { env: 1.2 }), 1.08, 0.9, 0.58, g);
    add(cy(0.18, 0.18, 0.05, 20), S('', '#e2473f', 0.45), 1.08, 1.13, 0.58, g);
    for (let i = 0; i < 4; i++) add(cy(0.045, 0.036, 0.11, 14), S('', i % 2 ? '#5a3420' : '#f4efe4', 0.3), 0.45 + i * 0.14, 0.745, 0.82, g);
    // rentengan sachet menggantung
    for (let i = 0; i < (isi === 2 ? 7 : 3); i++) add(bx(0.16, 0.24, 0.02, 1), S('plester', warna[i % 8], 0.85), -1.05 + i * 0.35, 2.22, 0.92, g, [0, 0, (i % 3 - 1) * 0.07]);
  } else {
    // satu toples kosong terbalik + nampan kosong: rak benar-benar habis
    add(cy(0.15, 0.17, 0.4, 18), S('', '#d8d2c4', 0.3), -0.95, 1.28, -0.72, g, [0, 0, 1.45]);
    add(bx(0.85, 0.04, 0.5, 1, 0.01), S('', '#b9bec8', 0.35, { m: 0.6 }), -0.55, 0.71, 0.62, g);
    add(cy(0.045, 0.036, 0.11, 14), S('', '#f4efe4', 0.3), 0.72, 0.74, 0.78, g, [0, 0, 1.5]);
  }
  // galon + kardus + pot di sisi warung
  add(cy(0.16, 0.19, 0.48, 18), S('', '#7fc4e8', 0.25, { env: 1.1 }), -1.72, 0.24, 0.72, g);
  add(bx(0.52, 0.42, 0.52, 1.2, 0.02), S('plester', '#d8a468', 0.9), 1.78, 0.21, 0.55, g, [0, 0.3, 0]);
  add(cy(0.17, 0.12, 0.28, 16), S('plester', '#c96a44', 0.85), -1.78, 0.14, 1.18, g);
  gab(g);
  add(pl(2.3, 0.46), papan('WARUNG\nBU SARI', 900, 360, gelap ? '#6a4a3a' : '#2f7a4a', '#fff3d6', 118, { tepi: '#fff3d6' }), 0, 2.3, 1.47, g);
}
function papanTutup(A) {
  const { S, add, bx, gab, pr, papan, pl } = A, g = pr('papanTutup');
  add(bx(1.35, 0.92, 0.05, 1.2, 0.015), S('kayu', '#8a5a34', 0.85), 0, 0, 0, g);
  gab(g);
  add(pl(1.28, 0.86), papan('TUTUP\nCAPEK NAGIH', 900, 620, '#fff6e2', '#7a2a1c', 155, { tepi: '#7a2a1c', px2: 118 }), 0, 0, 0.035, g);
}
function bukuBesar(A) {
  const { S, add, bx, gab, pr, papan, pl } = A, g = pr('bukuBesar');
  add(bx(0.62, 0.16, 0.46, 1.2, 0.02), S('', '#7a2a1c', 0.7), 0, 0.08, 0, g);
  add(bx(0.56, 0.11, 0.41, 1.2, 0.01), S('plester', '#fff6e2', 0.9), 0.02, 0.1, 0, g);
  for (let i = 0; i < 5; i++) add(bx(0.42 - i * 0.04, 0.012, 0.025), S('', i % 2 ? '#b9c2d6' : '#e0705a', 0.8), -0.02, 0.16, -0.14 + i * 0.07, g);
  gab(g);
  add(pl(0.5, 0.16), papan('BUKU UTANG', 800, 260, '#7a2a1c', '#fff3d6', 120), 0, 0.2, 0.24, g);
}
function celenganBesar(A) {
  const { S, add, cy, sp, gab, pr } = A, g = pr('celenganBesar');
  const badan = add(sp(0.34, 28), S('', '#f2a03a', 0.55), 0, 0.36, 0, g); badan.scale.set(1.15, 0.92, 0.9);
  add(sp(0.17, 22), S('', '#f2a03a', 0.55), 0.36, 0.52, 0, g);
  add(cy(0.02, 0.09, 0.18, 14), S('', '#e2473f', 0.6), 0.55, 0.5, 0, g, [0, 0, -1.35]);
  for (const a of [-0.16, 0.16]) add(sp(0.07, 14), S('', '#e2473f', 0.6), 0.36 + a * 0.4, 0.72, a, g);
  for (const a of [-0.2, 0.2]) for (const b of [-0.14, 0.14]) add(cy(0.045, 0.05, 0.18, 12), S('', '#c9742a', 0.7), a, 0.09, b, g);
  gab(g);
}
function bangkuK(A) {
  const { S, add, bx, gab, pr } = A, g = pr('bangkuK');
  add(bx(1.5, 0.09, 0.44, 1.2, 0.02), S('kayu', '#d8a878', 0.75), 0, 0.46, 0, g);
  for (const s of [-1, 1]) add(bx(0.14, 0.44, 0.38, 1, 0.015), S('kayu', '#b88858', 0.8), s * 0.58, 0.22, 0, g);
  gab(g);
}

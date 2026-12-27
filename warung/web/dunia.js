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
  papanTutup(A); bukuBesar(A); celenganBesar(A); celenganPecah(A); belahanCelengan(A,'celenganKiri',true); belahanCelengan(A,'celenganKanan',false);
  serpihanCelengan(A,'serpihA',0); serpihanCelengan(A,'serpihB',1); serpihanCelengan(A,'serpihC',2);
  lembarUang(A,'lembarA',0); lembarUang(A,'lembarB',1); lembarUang(A,'lembarC',2); koinCelengan(A,'koinA'); koinCelengan(A,'koinB');
  tumpukanUang(A); bangkuK(A); kamarDimas(A);
  return A.selesai();
}
/** Warung menghadap +z. isi: 2 penuh, 1 menipis, 0 kosong/gelap.
 * Revisi 3: properti berbentuk barang sungguhan (kemasan berlabel generik,
 * segel, tutup, leher botol, isi toples, bahan mengilap) — bukan balok warna. */
function warung(A, nama, isi, gelap) {
  const { S, add, bx, cy, sp, tor, gab, pr, papan, pl, G } = A, g = pr(nama);
  const kayu = S('kayu', '#c98a5a', 0.75), kayuTua = S('kayu', '#8a5a34', 0.85);
  const dinding = S('plester', gelap ? '#8a7a68' : '#eed9ae', 0.92);
  const putih = S('plester', '#fff6e2', 0.85), logam = S('', '#b9bec8', 0.3, { m: 0.65, env: 1.2 });
  const kacaJar = S('', '#d8eef4', 0.08, { env: 1.7, tr: 0.3 });
  const plastik = (c) => S('', c, 0.34, { env: 1.15 });
  const label = (t, bg, fg, px = 92) => papan(t, 300, 300, bg, fg, px, { tepi: fg });
  const lab = (t, bg, fg, w, h, x, y, z, p = g, px = 92, ry = 0) =>
    add(pl(w, h), label(t, bg, fg, px), x, y, z, p, [0, ry, 0]);

  // ---- pembuat barang ----
  // Sachet kemasan: badan plastik mengilap, segel atas/bawah bergerigi,
  // label terbaca, kilap diagonal. Menggantung dari tali.
  const sachet = (x, y, z, t, bg, fg, miring = 0, skala = 1) => {
    const h = G(x, y, z, g); h.rotation.z = miring; h.scale.setScalar(skala);
    add(bx(0.155, 0.215, 0.026, 1, 0.008), plastik(bg), 0, 0, 0, h);
    for (const sy of [-0.105, 0.105]) {
      add(bx(0.16, 0.026, 0.03, 1, 0.004), plastik(fg), 0, sy, 0, h);
      for (let i = 0; i < 7; i++) add(bx(0.012, 0.03, 0.032), plastik(bg), -0.066 + i * 0.022, sy, 0, h);
    }
    lab(t, '#fff6e2', fg, 0.125, 0.125, 0, 0.005, 0.022, h, t.length > 5 ? 64 : 88);
    add(pl(0.032, 0.17), S('', '#ffffff', 0.15, { tr: 0.16, env: 1.6 }), -0.045, 0, 0.016, h, [0, 0, 0.28]);
    return h;
  };
  // Botol: badan, bahu, leher, tutup bergerigi, label melingkar depan.
  const botol = (x, y, z, t, warna, tutupW, tinggi = 0.3) => {
    const h = G(x, y, z, g), r = 0.052;
    add(cy(r, r * 1.04, tinggi * 0.62, 18), S('', warna, 0.16, { env: 1.5 }), 0, tinggi * 0.31, 0, h);
    add(cy(0.02, r, tinggi * 0.2, 18), S('', warna, 0.16, { env: 1.5 }), 0, tinggi * 0.72, 0, h);
    add(cy(0.02, 0.02, tinggi * 0.14, 14), S('', warna, 0.16, { env: 1.5 }), 0, tinggi * 0.88, 0, h);
    add(cy(0.026, 0.026, 0.035, 14), plastik(tutupW), 0, tinggi * 0.97, 0, h);
    lab(t, '#fff6e2', tutupW, 0.085, 0.11, 0, tinggi * 0.32, r + 0.009, h, 72);
    add(pl(0.018, tinggi * 0.5), S('', '#ffffff', 0.1, { tr: 0.22, env: 1.8 }), -r * 0.55, tinggi * 0.34, r * 0.82, h, [0, -0.5, 0.06]);
    return h;
  };
  // Kaleng: badan logam, label kertas, bibir atas/bawah.
  const kaleng = (x, y, z, t, bg, fg, r = 0.058, tinggi = 0.14) => {
    const h = G(x, y, z, g);
    add(cy(r, r, tinggi, 20), logam, 0, tinggi / 2, 0, h);
    add(cy(r * 1.01, r * 1.01, tinggi * 0.62, 20), S('plester', bg, 0.7), 0, tinggi / 2, 0, h);
    add(tor(r * 0.96, 0.008, Math.PI * 2, 24), logam, 0, tinggi - 0.004, 0, h, [Math.PI / 2, 0, 0]);
    add(tor(r * 0.96, 0.008, Math.PI * 2, 24), logam, 0, 0.006, 0, h, [Math.PI / 2, 0, 0]);
    lab(t, '#fff6e2', fg, r * 1.5, tinggi * 0.5, 0, tinggi / 2, r + 0.009, h, 76);
    return h;
  };
  // Kotak kemasan (teh/susu/mi/roti): label depan + garis lipatan atas.
  const kotak = (x, y, z, t, bg, fg, w = 0.17, hgt = 0.24, d = 0.07, ry = 0) => {
    const h = G(x, y, z, g); h.rotation.y = ry;
    add(bx(w, hgt, d, 1, 0.01), S('plester', bg, 0.72), 0, hgt / 2, 0, h);
    add(bx(w * 1.01, 0.022, d * 1.01, 1, 0.004), plastik(fg), 0, hgt - 0.012, 0, h);
    lab(t, '#fff6e2', fg, w * 0.82, hgt * 0.58, 0, hgt * 0.48, d / 2 + 0.008, h, t.length > 4 ? 66 : 92);
    return h;
  };
  // Toples kaca berisi kerupuk/permen, tutup berulir.
  const toples = (x, y, z, r, tutupW, isiJenis) => {
    const h = G(x, y, z, g), tinggi = 0.36;
    if (isiJenis === 'kerupuk') for (let i = 0; i < 9; i++) {
      const a = i * 2.4, o = add(cy(r * 0.52, r * 0.52, 0.016, 16), S('', i % 2 ? '#eec27a' : '#dfa856', 0.85),
        Math.cos(a) * r * 0.34, 0.07 + (i % 4) * 0.065, Math.sin(a) * r * 0.34, h, [0.5 + (i % 3) * 0.4, a, 0.3]);
      o.castShadow = false;
    }
    if (isiJenis === 'permen') for (let i = 0; i < 12; i++) {
      const a = i * 2.1, px = Math.cos(a) * r * 0.5, pz = Math.sin(a) * r * 0.5, py = 0.06 + (i % 4) * 0.06;
      add(sp(0.032, 12), plastik(['#e2473f', '#f0c23a', '#3f8fcf', '#4fa35a'][i % 4]), px, py, pz, h);
      add(cy(0.004, 0.02, 0.035, 8), putih, px + 0.04, py, pz, h, [0, 0, -1.2]);
      add(cy(0.02, 0.004, 0.035, 8), putih, px - 0.04, py, pz, h, [0, 0, -1.2]);
    }
    const badan = add(cy(r, r * 0.94, tinggi, 22), kacaJar, 0, tinggi / 2, 0, h); badan.castShadow = false;
    add(tor(r * 0.99, 0.012, Math.PI * 2, 26), kacaJar, 0, 0.02, 0, h, [Math.PI / 2, 0, 0]);
    add(cy(r * 1.05, r * 1.05, 0.055, 22), plastik(tutupW), 0, tinggi + 0.026, 0, h);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
      add(bx(0.012, 0.05, 0.012), plastik(tutupW), Math.cos(a) * r * 1.05, tinggi + 0.026, Math.sin(a) * r * 1.05, h); }
    return h;
  };
  // Gelas kopi kaca: dinding tembus, kopi di dalam, tatakan, sendok.
  const gelasKopi = (x, y, z, penuh = true) => {
    const h = G(x, y, z, g);
    add(cy(0.062, 0.062, 0.014, 18), putih, 0, 0.008, 0, h);
    if (penuh) add(cy(0.04, 0.033, 0.085, 16), S('', '#3a2012', 0.25, { env: 1.2 }), 0, 0.058, 0, h);
    const dindingG = add(cy(0.046, 0.037, 0.11, 18), kacaJar, 0, 0.07, 0, h); dindingG.castShadow = false;
    add(tor(0.046, 0.005, Math.PI * 2, 20), kacaJar, 0, 0.125, 0, h, [Math.PI / 2, 0, 0]);
    add(bx(0.014, 0.004, 0.11, 1, 0.002), logam, 0.055, 0.018, 0.03, h, [0, 0.5, 0]);
    return h;
  };

  // ---- bangunan warung ----
  add(bx(3.1, 0.12, 2.2, 1.4, 0.02), S('beton', '#e2d4ba', 0.9), 0, 0.06, 0, g);
  add(bx(3.1, 2.5, 0.12, 2.4), dinding, 0, 1.37, -1.02, g);
  for (const s of [-1, 1]) add(bx(0.12, 2.5, 2.1, 2.2), dinding, s * 1.49, 1.37, 0, g);
  // noda lembap + retak dinding belakang supaya tidak polos
  for (const [x, y, w, h] of [[-1.1, 0.5, 0.7, 0.9], [1.15, 0.42, 0.6, 0.75], [0.2, 2.25, 1.4, 0.35]])
    add(pl(w, h), S('plester', gelap ? '#6a5a4a' : '#d8c096', 0.98), x, y, -0.955, g);
  if (gelap) add(pl(2.85, 1.55), S('', '#241a20', 1), 0, 1.55, -0.94, g);
  for (const s of [-1, 1]) add(bx(0.13, 2.55, 0.13, 1, 0.02), kayuTua, s * 1.42, 1.32, 1.0, g);
  add(bx(3.55, 0.09, 2.75, 1.5), S('seng', gelap ? '#a86a52' : '#c87a5a', 0.6, { m: 0.2 }), 0, 2.78, 0.12, g, [0.16, 0, 0]);
  add(bx(3.55, 0.16, 0.08, 1.4), kayu, 0, 2.56, 1.42, g);
  // meja etalase rendah (permukaan ±0,68 m) + kaca depan berbingkai kayu
  add(bx(2.85, 0.5, 0.72, 1.6, 0.02), S('kayu', '#d8a878', 0.72), 0, 0.37, 0.62, g);
  add(bx(3.0, 0.07, 0.86, 1.4, 0.015), S('kayu', '#eac49a', 0.58), 0, 0.655, 0.62, g);
  for (const sx of [-1.28, -0.43, 0.43, 1.28]) add(bx(0.055, 0.34, 0.045, 1, 0.008), kayuTua, sx, 0.42, 0.99, g);
  add(bx(2.62, 0.05, 0.045, 1.2, 0.008), kayuTua, 0, 0.6, 0.99, g);
  add(bx(2.62, 0.05, 0.045, 1.2, 0.008), kayuTua, 0, 0.25, 0.99, g);
  const kacaEt = add(bx(2.5, 0.3, 0.02, 1.6), S('', '#cfe8f2', 0.08, { env: 1.6, tr: 0.22 }), 0, 0.42, 0.985, g);
  kacaEt.castShadow = false;
  // rak belakang tiga tingkat + penopang diagonal
  for (const y of [1.02, 1.45, 1.88]) add(bx(2.65, 0.055, 0.4, 1.4, 0.01), kayu, 0, y, -0.72, g);
  for (const s of [-1, 1]) { add(bx(0.07, 1.3, 0.4, 1), kayuTua, s * 1.3, 1.45, -0.72, g);
    add(bx(0.05, 0.5, 0.05, 1, 0.008), kayuTua, s * 1.24, 0.82, -0.6, g, [0.6, 0, 0]); }

  // ---- isi rak belakang (penuh / menipis / kosong) ----
  const ada = (i) => isi === 2 || (isi === 1 && i % 2 === 0);
  if (isi > 0) {
    // tingkat atas: botol kecap/sirup/minyak + kaleng susu
    const botolAtas = [['KECAP', '#3a2012', '#c9342c'], ['SIRUP', '#c9342c', '#f0b02a'], ['MINYAK', '#e8b02a', '#2f8f5a'],
                       ['KECAP', '#3a2012', '#f0b02a'], ['SIRUP', '#2f8f5a', '#c9342c'], ['SAUS', '#e2473f', '#fff6e2']];
    botolAtas.forEach(([t, w, tw], i) => { if (ada(i)) botol(-1.18 + i * 0.17, 1.91, -0.72, t, w, tw, 0.32); });
    [['SUSU', '#f2efe6', '#2f6f9f'], ['SUSU', '#f0c23a', '#c9342c'], ['KOPI', '#5a3420', '#f0b02a'], ['TEH', '#2f8f5a', '#fff6e2']]
      .forEach(([t, bg, fg], i) => { if (ada(i + 1)) kaleng(0.28 + i * 0.24, 1.91, -0.72, t, bg, fg, 0.075, 0.19); });
    // tingkat tengah: kotak teh/susu/kopi + toples kecil + bungkus mi bertumpuk
    [['TEH', '#2f8f5a', '#fff6e2'], ['SUSU', '#3f8fcf', '#ffffff'], ['KOPI', '#5a3420', '#f0b02a'],
     ['GULA', '#f2efe6', '#c9342c'], ['TEH', '#c9342c', '#f0b02a']]
      .forEach(([t, bg, fg], i) => { if (ada(i)) kotak(-1.16 + i * 0.24, 1.48, -0.74, t, bg, fg, 0.19, 0.27, 0.09, (i % 3 - 1) * 0.05); });
    if (isi === 2) toples(0.32, 1.48, -0.72, 0.11, '#c9342c', 'permen');
    for (let i = 0; i < (isi === 2 ? 6 : 2); i++)
      kotak(0.72 + (i % 2) * 0.24, 1.48 + Math.floor(i / 2) * 0.055, -0.72, 'MI', i % 2 ? '#f0b02a' : '#e2473f', '#5a3420', 0.2, 0.05, 0.15, (i % 3 - 1) * 0.07);
    // tingkat bawah: roti bungkus, telur, kaleng, botol air
    for (let i = 0; i < (isi === 2 ? 4 : 1); i++)
      kotak(-1.12, 1.05 + i * 0.105, -0.72, 'ROTI', i % 2 ? '#f2c94c' : '#ef7f5a', '#7a3a1c', 0.26, 0.1, 0.16, (i % 3 - 1) * 0.05);
    add(bx(0.44, 0.04, 0.3, 1.2, 0.01), S('plester', '#c9a06a', 0.92), -0.42, 1.07, -0.72, g);
    for (let i = 0; i < (isi === 2 ? 8 : 3); i++) {
      const o = add(sp(0.045, 14), S('', '#f2d8b0', 0.55, { env: 0.8 }), -0.58 + (i % 4) * 0.105, 1.145, -0.79 + Math.floor(i / 4) * 0.14, g);
      o.scale.set(0.85, 1.15, 0.85);
    }
    [['SARDEN', '#c9342c', '#fff6e2'], ['SUSU', '#f2efe6', '#2f6f9f'], ['KOPI', '#5a3420', '#f0b02a']]
      .forEach(([t, bg, fg], i) => { if (ada(i)) kaleng(0.08 + i * 0.2, 1.05, -0.72, t, bg, fg, 0.065, 0.15); });
    for (let i = 0; i < (isi === 2 ? 3 : 1); i++) botol(0.78 + i * 0.19, 1.05, -0.72, 'AIR', '#bfe3f2', '#2f6f9f', 0.3);
  } else {
    // rak kosong: garis debu bekas barang + satu kaleng roboh
    for (const y of [1.052, 1.482, 1.912]) for (let i = 0; i < 5; i++)
      add(pl(0.32, 0.26), S('plester', '#b8a888', 1), -1.05 + i * 0.52, y, -0.72, g, [-Math.PI / 2, 0, 0]);
    const roboh = kaleng(-0.7, 1.12, -0.7, 'SUSU', '#f2efe6', '#2f6f9f', 0.065, 0.15); roboh.rotation.z = 1.5;
  }

  // ---- etalase: rak rokok/permen, gorengan, toples, gelas ----
  add(bx(0.58, 0.045, 0.34, 1.2, 0.01), kayuTua, -1.08, 0.72, 0.48, g);
  add(bx(0.58, 0.045, 0.3, 1.2, 0.01), kayuTua, -1.08, 0.96, 0.42, g);
  for (const sx of [-1.35, -0.81]) add(bx(0.045, 0.46, 0.32, 1, 0.01), kayuTua, sx, 0.92, 0.45, g);
  if (isi > 0) {
    const pak = [['KRETEK', '#c9342c', '#f0b02a'], ['KRETEK', '#2f6f9f', '#ffffff'], ['FILTER', '#f2efe6', '#c9342c'],
                 ['PERMEN', '#ef7f5a', '#7a2a1c'], ['PERMEN', '#2fbf9a', '#14503a'], ['KOPI', '#5a3420', '#f0b02a']];
    pak.forEach(([t, bg, fg], i) => { if (ada(i)) kotak(-1.3 + i * 0.09, 0.745, 0.58, t, bg, fg, 0.075, 0.17, 0.03, (i % 3 - 1) * 0.04); });
    pak.slice().reverse().forEach(([t, bg, fg], i) => { if (ada(i + 1)) kotak(-1.3 + i * 0.09, 0.985, 0.52, t, bg, fg, 0.075, 0.17, 0.03, (i % 3 - 1) * 0.04); });
  }
  // nampan gorengan dua lapis: bakwan, tempe, tahu, pisang goreng + penjepit
  for (let lapis = 0; lapis < 2; lapis++) {
    add(bx(0.8, 0.03, 0.44, 1.2, 0.01), logam, -0.08, 0.705 + lapis * 0.19, 0.58, g);
    for (const sx of [-0.44, 0.28]) add(bx(0.04, 0.18, 0.38, 1, 0.008), logam, sx, 0.79 + lapis * 0.19, 0.58, g);
    if (isi > 0) for (let i = 0; i < (isi === 2 ? 8 : 3); i++) {
      const x = -0.38 + (i % 4) * 0.2, z = 0.48 + Math.floor(i / 4) * 0.2, y = 0.755 + lapis * 0.19, jenis = (i + lapis) % 4;
      if (jenis === 0) { const o = add(sp(0.075, 14), S('', '#c9742a', 0.85), x, y, z, g); o.scale.set(1.3, 0.5, 0.95); o.rotation.y = i; }
      else if (jenis === 1) { add(bx(0.16, 0.04, 0.11, 1, 0.012), S('', '#d8a85a', 0.85), x, y, z, g, [0, (i % 3 - 1) * 0.2, 0]);
        for (let dI = 0; dI < 4; dI++) add(sp(0.012, 8), S('', '#8a5a2a', 0.9), x - 0.05 + dI * 0.033, y + 0.022, z + (dI % 2 ? 0.025 : -0.025), g); }
      else if (jenis === 2) add(bx(0.1, 0.085, 0.1, 1, 0.018), S('', '#e0aa54', 0.82), x, y + 0.02, z, g, [0, i * 0.4, 0]);
      else { const o = add(sp(0.07, 14), S('', '#e8b96a', 0.82), x, y, z, g); o.scale.set(1.55, 0.55, 0.7); o.rotation.y = (i % 3 - 1) * 0.3; }
    }
  }
  if (isi > 0) { // penjepit gorengan + kertas minyak
    add(bx(0.02, 0.008, 0.24, 1, 0.003), logam, 0.3, 0.93, 0.62, g, [0, 0.4, 0]);
    add(bx(0.02, 0.008, 0.24, 1, 0.003), logam, 0.34, 0.93, 0.58, g, [0, 0.25, 0]);
    add(pl(0.3, 0.24), S('plester', '#e8d8b8', 0.95), 0.42, 0.695, 0.78, g, [-Math.PI / 2, 0, 0.2]);
  }
  // toples besar di etalase kanan
  if (isi > 0) { toples(0.72, 0.69, 0.5, 0.16, '#c9342c', 'kerupuk'); toples(1.12, 0.69, 0.66, 0.13, '#2f6f9f', 'permen'); }
  else toples(0.85, 0.69, 0.55, 0.15, '#8a7a68', 'kosong');
  // gelas kopi berjejer + wadah sendok
  for (let i = 0; i < (isi === 2 ? 4 : isi === 1 ? 2 : 0); i++) gelasKopi(0.34 + i * 0.15, 0.69, 0.88, i % 2 === 0);
  if (isi === 0) { const jatuh = gelasKopi(0.55, 0.72, 0.82, false); jatuh.rotation.z = 1.45; }
  add(cy(0.07, 0.06, 0.16, 16), plastik('#2f6f9f'), 0.22, 0.77, 0.84, g);
  for (let i = 0; i < 4; i++) add(bx(0.016, 0.2, 0.016, 1, 0.004), logam, 0.19 + i * 0.025, 0.9, 0.84, g, [0, 0, (i - 1.5) * 0.13]);

  // ---- dapur kecil kiri belakang: kompor, ketel, panci, termos ----
  add(bx(0.52, 0.3, 0.44, 1.2, 0.02), S('', '#3a3f4a', 0.5, { m: 0.35 }), -1.08, 0.62, -0.3, g);
  add(cy(0.16, 0.18, 0.035, 20), S('', '#24262e', 0.6), -1.08, 0.79, -0.3, g);
  if (isi > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    add(cy(0.004, 0.016, 0.05, 8), S('', '#3f8fcf', 0.4, { em: '#2f6fff', ei: 0.7 }), -1.08 + Math.cos(a) * 0.09, 0.83, -0.3 + Math.sin(a) * 0.09, g); }
  for (let i = 0; i < 2; i++) add(cy(0.032, 0.032, 0.03, 12), S('', '#1c1b20', 0.6), -1.2 + i * 0.24, 0.62, -0.065, g, [Math.PI / 2, 0, 0]);
  { // ketel aluminium: badan, cerat, gagang, tutup
    const h = G(-1.08, 0.8, -0.3, g);
    add(cy(0.13, 0.16, 0.2, 20), logam, 0, 0.1, 0, h);
    add(cy(0.05, 0.1, 0.07, 18), logam, 0, 0.23, 0, h);
    add(sp(0.035, 12), S('', '#1c1b20', 0.6), 0, 0.29, 0, h);
    add(cy(0.022, 0.045, 0.2, 12), logam, 0.17, 0.16, 0, h, [0, 0, -0.85]);
    add(tor(0.11, 0.014, Math.PI, 20), S('', '#1c1b20', 0.6), 0, 0.24, 0, h, [0, 0, 0]);
  }
  { // panci bertutup di samping kompor
    const h = G(-0.52, 0.69, -0.34, g);
    add(cy(0.16, 0.14, 0.17, 20), logam, 0, 0.085, 0, h);
    add(cy(0.165, 0.15, 0.04, 20), logam, 0, 0.19, 0, h);
    add(sp(0.035, 12), S('', '#1c1b20', 0.6), 0, 0.235, 0, h);
    for (const sx of [-1, 1]) add(tor(0.045, 0.011, Math.PI, 14), logam, sx * 0.16, 0.13, 0, h, [0, 0, sx * 1.57]);
  }
  if (isi > 0) { // termos merah berlabel + cangkir tutupnya
    const h = G(1.32, 0.69, 0.32, g);
    add(cy(0.125, 0.14, 0.44, 20), plastik('#c9342c'), 0, 0.22, 0, h);
    add(cy(0.128, 0.128, 0.07, 20), putih, 0, 0.2, 0, h);
    lab('PANAS', '#fff6e2', '#c9342c', 0.16, 0.06, 0, 0.2, 0.13, h, 84);
    add(cy(0.09, 0.11, 0.11, 18), putih, 0, 0.495, 0, h);
    add(tor(0.09, 0.013, Math.PI, 18), plastik('#c9342c'), 0.13, 0.3, 0, h, [0, 0, -1.57]);
  }

  // ---- rentengan sachet: dua baris melintang + strip vertikal di tiang ----
  const jenisSachet = [['KOPI', '#5a3420', '#f0b02a'], ['SUSU', '#3f8fcf', '#ffffff'], ['TEH', '#2f8f5a', '#fff6e2'],
                       ['SAMPO', '#8a5cf0', '#ffffff'], ['SABUN', '#ef7f5a', '#7a2a1c'], ['KOPI', '#c9342c', '#f0b02a'],
                       ['SUSU', '#f0c23a', '#7a3a1c'], ['TEH', '#c9342c', '#fff6e2']];
  if (isi > 0) {
    add(cy(0.008, 0.008, 2.5, 8), S('', '#5a4632', 0.8), 0, 2.06, 1.14, g, [0, 0, Math.PI / 2]);
    jenisSachet.forEach(([t, bg, fg], i) => { if (ada(i)) sachet(-1.08 + i * 0.31, 1.93, 1.14, t, bg, fg, (i % 3 - 1) * 0.045); });
    add(cy(0.008, 0.008, 2.1, 8), S('', '#5a4632', 0.8), 0, 1.78, 1.2, g, [0, 0, Math.PI / 2]);
    jenisSachet.slice().reverse().forEach(([t, bg, fg], i) => { if (ada(i + 1)) sachet(-0.93 + i * 0.27, 1.66, 1.2, t, bg, fg, (i % 3 - 1) * 0.05, 0.88); });
  }
  for (const sx of [-1.34, 1.34]) {
    add(cy(0.007, 0.007, 0.95, 8), S('', '#5a4632', 0.8), sx, 1.95, 1.1, g);
    const n = isi === 2 ? 4 : isi === 1 ? 2 : 1;
    for (let i = 0; i < n; i++) { const [t, bg, fg] = jenisSachet[(i + (sx > 0 ? 3 : 0)) % 8];
      sachet(sx, 2.3 - i * 0.24, 1.1, t, bg, fg, (i % 3 - 1) * 0.04, 0.92); }
  }

  // ---- perabot depan/samping: galon, ember, karung, kardus, meja, bangku ----
  const galon = (x, z) => { const h = G(x, 0, z, g);
    add(cy(0.155, 0.185, 0.46, 20), S('', '#7fc4e8', 0.18, { env: 1.3, tr: 0.55 }), 0, 0.23, 0, h);
    add(cy(0.06, 0.13, 0.1, 18), S('', '#7fc4e8', 0.18, { env: 1.3, tr: 0.55 }), 0, 0.51, 0, h);
    add(cy(0.045, 0.045, 0.05, 14), plastik('#2f6f9f'), 0, 0.575, 0, h);
    for (const y of [0.14, 0.3]) add(tor(0.175, 0.014, Math.PI * 2, 24), S('', '#5aa8d8', 0.25, { tr: 0.6 }), 0, y, 0, h, [Math.PI / 2, 0, 0]);
  };
  galon(-1.78, 0.55); galon(-1.82, 0.05);
  add(cy(0.18, 0.13, 0.3, 18), plastik('#3f8fcf'), 1.78, 0.15, 1.12, g);
  add(tor(0.17, 0.012, Math.PI, 20), logam, 1.78, 0.3, 1.12, g);
  const karung = add(sp(0.3, 20), S('plester', '#d8c8a8', 0.95), 1.84, 0.34, -0.3, g); karung.scale.set(0.9, 1.12, 0.82);
  lab('BERAS', '#e8dcc0', '#7a5a34', 0.34, 0.2, 1.84, 0.38, -0.04, g, 92);
  add(bx(0.52, 0.42, 0.52, 1.2, 0.02), S('plester', '#d8a468', 0.92), 1.8, 0.21, 0.5, g, [0, 0.3, 0]);
  add(bx(0.48, 0.38, 0.48, 1.2, 0.02), S('plester', '#c9965c', 0.92), 1.82, 0.61, 0.48, g, [0, -0.15, 0]);
  lab('MI\nINSTAN', '#d8a468', '#7a3a1c', 0.36, 0.3, 1.8, 0.24, 0.77, g, 92);
  add(cy(0.17, 0.12, 0.28, 16), S('plester', '#c96a44', 0.85), -1.84, 0.14, 1.25, g);
  // meja kecil + bangku plastik bersandaran berlubang
  add(bx(0.74, 0.055, 0.56, 1.3, 0.015), kayu, -1.85, 0.58, 1.3, g);
  for (const sx of [-2.12, -1.58]) for (const sz of [1.1, 1.5]) add(bx(0.06, 0.56, 0.06, 1, 0.01), kayuTua, sx, 0.29, sz, g);
  const bangkuPlastik = (x, z, warna, ry) => { const h = G(x, 0, z, g); h.rotation.y = ry; const m = plastik(warna);
    add(bx(0.4, 0.05, 0.4, 1.2, 0.02), m, 0, 0.44, 0, h);
    for (const sx of [-0.12, 0, 0.12]) add(bx(0.07, 0.012, 0.3, 1, 0.004), S('', '#2a2230', 0.8), sx, 0.468, 0, h);
    add(bx(0.4, 0.42, 0.045, 1.2, 0.02), m, 0, 0.68, -0.2, h, [-0.1, 0, 0]);
    for (const sy of [0.6, 0.72, 0.84]) add(bx(0.3, 0.045, 0.012, 1, 0.004), S('', '#2a2230', 0.8), 0, sy, -0.225 - (sy - 0.6) * 0.1, h);
    for (const sx of [-0.16, 0.16]) for (const sz of [-0.16, 0.16]) add(bx(0.055, 0.44, 0.055, 1, 0.01), m, sx, 0.22, sz, h, [sz * 0.35, 0, -sx * 0.35]);
  };
  bangkuPlastik(-2.18, 1.78, '#d94f4f', 0.5); bangkuPlastik(-1.42, 1.82, '#3f8fcf', -0.4); bangkuPlastik(2.0, 1.62, '#d94f4f', -0.7);
  if (isi > 0) { gelasKopi(-1.98, 0.61, 1.3, true);
    add(cy(0.15, 0.11, 0.035, 18), putih, -1.68, 0.63, 1.38, g);
    const o = add(sp(0.07, 14), S('', '#c9742a', 0.85), -1.68, 0.67, 1.38, g); o.scale.set(1.3, 0.5, 0.95); }
  // lampu gantung berkabel melengkung + saklar dinding
  for (let i = 0; i < 5; i++) add(cy(0.009, 0.009, 0.16, 8), S('', '#2a2230', 0.7),
    Math.sin(i / 4 * Math.PI) * 0.05, 2.58 - i * 0.09, 0.35, g, [0, 0, Math.cos(i / 4 * Math.PI) * 0.35]);
  add(cy(0.17, 0.07, 0.14, 20), plastik('#2f8f5a'), 0, 2.12, 0.35, g);
  add(sp(0.055, 16), S('', gelap ? '#8a7a68' : '#ffe9a8', 0.35, gelap ? {} : { em: '#ffca6a', ei: 0.55 }), 0, 2.03, 0.35, g);
  gab(g);

  // papan harga di tiang kiri depan (terbaca, tidak tertutup tokoh tengah),
  // kalender/poster dinding samping, papan nama warung
  add(pl(0.48, 0.62), papan('KOPI 5RB\nTEH 4RB\nGORENGAN 1RB', 520, 680, '#fff6e2', '#5a3420', 74, { tepi: '#c9342c' }), -1.16, 1.5, 1.18, g, [0, 0.1, 0]);
  add(pl(0.46, 0.58), papan('2026\nDESEMBER', 460, 580, '#ffffff', '#c9342c', 92, { tepi: '#2f6f9f' }), 1.408, 1.78, 0.18, g, [0, -Math.PI / 2, 0]);
  add(pl(0.58, 0.42), papan('NGOPI\nDULU', 580, 420, '#f0b02a', '#5a3420', 104, { tepi: '#fff6e2' }), -1.408, 1.86, -0.25, g, [0, Math.PI / 2, 0]);
  // Nama warung satu identitas di semua keadaan: selalu hijau, termasuk
  // kosong/tutup. Keadaan gelap ditunjukkan interior/lampu, bukan ganti warna.
  add(pl(2.12, 0.44), papan('WARUNG\nBU SARI', 900, 360, '#2f7a4a', '#fff3d6', 118, { tepi: '#fff3d6' }), -0.05, 2.3, 1.54, g);
}

/** Kamar Dimas: interior berbeda jelas dari gang/warung. Menghadap +z. */
function kamarDimas(A) {
  const { S, add, bx, cy, sp, gab, pr, papan, pl } = A, g = pr('kamarDimas');
  const dinding = S('plester', '#b8d8c8', .94), dinding2 = S('plester', '#f0dfb8', .94);
  const kayu = S('kayu', '#b88858', .78), kayuTua = S('kayu', '#8a5a34', .85);
  // lantai ubin + karpet, dinding belakang/samping, balok langit-langit
  add(bx(4.7,.10,3.5,1.5,.01), S('beton','#e8e2d2',.9), 0,.02,0,g);
  for (let i=-2;i<=2;i++) add(bx(.035,.012,3.3), S('', '#b8b0a0',.9), i*.92,.078,0,g);
  add(bx(1.7,.025,1.15,1.2,.01), S('plester','#c94f5a',.95), -.25,.09,.55,g);
  add(bx(4.7,3.0,.12,2.4), dinding, 0,1.55,-1.55,g);
  for (const sx of [-1,1]) add(bx(.12,3.0,3.5,2.4), dinding2, sx*2.3,1.55,0,g);
  add(bx(4.7,.16,.18,1.6), kayuTua, 0,2.92,-1.35,g);
  add(bx(4.7,.14,.14,1.6), kayuTua, 0,2.88,.75,g);
  add(bx(4.7,.10,3.5,2.2), S('plester','#f6efe0',.95), 0,3.02,0,g);
  // jendela kiri belakang: cahaya siang, kusen, tirai
  add(pl(1.05,1.25), S('', '#cfeeff',.25), -1.35,1.82,-1.48,g);
  for (const sx of [-1.9,-.8]) add(bx(.09,1.38,.09,1,.01), kayu, sx,1.82,-1.43,g);
  for (const y of [1.16,2.48]) add(bx(1.18,.09,.09,1,.01), kayu, -1.35,y,-1.43,g);
  add(bx(.055,1.25,.055,1), kayu, -1.35,1.82,-1.42,g);
  add(bx(1.05,.055,.055,1), kayu, -1.35,1.82,-1.42,g);
  for (const sx of [-1.82,-.88]) add(bx(.24,1.42,.05,1.2,.015), S('plester','#f2a03a',.92), sx,1.80,-1.38,g);
  // kasur kiri: rangka, matras, selimut, bantal
  add(bx(1.25,.28,2.05,1.4,.03), kayuTua, -1.45,.28,-.25,g);
  add(bx(1.16,.22,1.95,1.4,.045), S('plester','#f4efe4',.95), -1.45,.52,-.25,g);
  add(bx(1.18,.10,1.25,1.3,.04), S('plester','#2f8f6a',.95), -1.45,.66,.08,g);
  add(bx(.78,.16,.42,1.2,.06), S('plester','#fff6e2',.95), -1.45,.70,-1.02,g);
  add(bx(1.25,.72,.10,1.3,.02), kayu, -1.45,.72,-1.32,g);
  // lemari kanan belakang + pintu dan gagang
  add(bx(1.05,2.15,.55,1.5,.025), kayu, 1.68,1.12,-1.18,g);
  for (const sx of [1.42,1.94]) add(bx(.46,1.92,.035,1.3,.012), S('kayu','#c9965c',.8), sx,1.14,-.885,g);
  for (const sx of [1.62,1.74]) add(sp(.035,12), S('', '#5a3420',.5), sx,1.12,-.84,g);
  add(bx(.72,.28,.42,1.2,.02), S('plester','#d8a468',.9), 1.68,2.34,-1.18,g);
  // meja belajar tengah-kanan: celengan diletakkan di atasnya oleh story.js
  add(bx(1.25,.07,.62,1.4,.015), kayu, .62,.78,-1.05,g);
  for (const sx of [.08,1.16]) for (const sz of [-1.28,-.82]) add(bx(.07,.76,.07,1,.01), kayuTua, sx,.39,sz,g);
  add(bx(.48,.07,.44,1.2,.02), S('', '#3f8fcf',.55), .48,.46,-.48,g);
  for (const sx of [.30,.66]) for (const sz of [-.64,-.32]) add(bx(.05,.44,.05,1,.01), S('', '#2f6f9f',.55), sx,.22,sz,g);
  // buku, lampu meja, gelas, radio kecil di meja (celengan di sisi kanan meja)
  for (let i=0;i<3;i++) add(bx(.30,.045,.22,1.1,.01), S('plester',['#c9342c','#2f6f9f','#f0b02a'][i],.85), .22,.84+i*.048,-1.12,g,[0,(i-1)*.08,0]);
  add(cy(.09,.11,.035,16), S('', '#2a2230',.6), 1.08,.835,-1.24,g);
  add(cy(.018,.018,.34,10), S('', '#2a2230',.6), 1.08,1.0,-1.24,g,[0,0,.25]);
  add(cy(.13,.07,.16,18), S('', '#f0b02a',.55), 1.16,1.20,-1.24,g,[0,0,.25]);
  add(cy(.04,.032,.10,14), S('', '#5a3420',.3), .48,.865,-.86,g);
  // rak dinding, jam, poster, kalender, foto keluarga generik
  add(bx(1.0,.05,.24,1.2,.01), kayu, .15,2.18,-1.38,g);
  for (let i=0;i<5;i++) { add(bx(.11,.30,.16,1.1,.01), S('plester',['#c9342c','#f0b02a','#2f8f6a','#3f8fcf','#8a5cf0'][i],.85), -.22+i*.16,2.36,-1.38,g);
    add(bx(.07,.05,.012), S('plester','#fff6e2',.85), -.22+i*.16,2.42,-1.295,g);
    add(bx(.07,.025,.012), S('plester','#fff6e2',.85), -.22+i*.16,2.30,-1.295,g); }
  add(cy(.20,.20,.045,24), S('plester','#fff6e2',.8), .92,2.38,-1.46,g,[Math.PI/2,0,0]);
  add(bx(.025,.15,.02), S('', '#2a2230',.6), .92,2.45,-1.42,g,[0,0,-.5]);
  add(bx(.02,.11,.02), S('', '#2a2230',.6), .97,2.36,-1.42,g,[0,0,1.1]);
  // keranjang cucian, sandal, tas, kipas berdiri
  add(cy(.28,.22,.42,18), S('plester','#7fc4e8',.9), -1.95,.28,.95,g);
  const baju=add(sp(.24,16), S('plester','#ef7f5a',.95), -1.95,.52,.95,g); baju.scale.set(1,.55,1);
  for (const sx of [-.18,.08]) { add(bx(.11,.03,.30,1.1,.02), S('', '#2f8f6a',.7), sx,.095,1.05,g,[0,sx,0]);
    add(cy(.012,.012,.16,8), S('', '#1f6a48',.7), sx-.035,.14,1.0,g,[.7,0,.5]);
    add(cy(.012,.012,.16,8), S('', '#1f6a48',.7), sx+.035,.14,1.0,g,[.7,0,-.5]); }
  add(bx(.42,.55,.22,1.2,.04), S('plester','#3f5f8f',.9), 1.95,.34,.72,g,[0,-.25,0]);
  add(cy(.20,.24,.06,18), S('', '#4a4450',.6), 2.0,.10,-.15,g);
  add(cy(.025,.025,.85,10), S('', '#4a4450',.6), 2.0,.55,-.15,g);
  add(cy(.34,.34,.07,24), S('', '#d8dee8',.45,{m:.25}), 2.0,1.12,-.15,g,[Math.PI/2,0,0]);
  gab(g);
  add(pl(.78,1.0), papan('SEMANGAT!\nPAGI INI', 620, 800, '#2f6f9f', '#fff6e2', 104, { tepi:'#f0b02a' }), .18,1.72,-1.455,g);
  add(pl(.48,.62), papan('2026\nDESEMBER', 480, 620, '#ffffff', '#c9342c', 96, { tepi:'#2f6f9f' }), 1.02,1.72,-1.455,g);
  add(pl(.62,.44), papan('KELUARGA', 620, 440, '#f0dfb8', '#5a3420', 92, { tepi:'#8a5a34' }), -2.205,1.85,-.25,g,[0,Math.PI/2,0]);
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
/** Satu aset celengan ayam bergaris tinta untuk semua keadaan: di meja,
 *  dipegang Dimas (HOOK.celengan di pemeran.js), dan pecahannya. Model 3D
 *  kecil sebelumnya terbaca bergumpal pada ukuran shot, jadi keadaan meja
 *  memakai kartu yang sama persis dengan gambar di tangan, diberi bayangan
 *  kontak di permukaan meja. Bentuk sengaja bersih: detail besar saja. */
function bahanCelengan(A, pecah = false) {
  const { THREE, cv } = A;
  const gambarAyam = (g) => {
    const tinta = '#241726', badanW = '#c47a2c', gelap = '#965a24', merah = '#e2473f';
    g.lineJoin = g.lineCap = 'round';
    const bentuk = (isi, garis = 22) => { g.fillStyle = isi; g.fill(); if (garis) { g.strokeStyle = tinta; g.lineWidth = garis; g.stroke(); } };
    const elips = (x, y, rx, ry, isi, garis = 20, putar = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, putar, 0, Math.PI * 2); bentuk(isi, garis); };
    const poligon = (titik, isi, garis = 18) => { g.beginPath(); titik.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); bentuk(isi, garis); };
    // ekor tiga bulu besar di belakang badan
    for (const [y, ujung] of [[218, 118], [268, 92], [318, 150]])
      poligon([[196, y], [58, ujung], [190, y + 58]], gelap, 18);
    // kaki dan jari kaki di bawah badan
    g.strokeStyle = gelap; g.lineWidth = 25;
    for (const x of [282, 448]) { g.beginPath(); g.moveTo(x, 432); g.lineTo(x, 492); g.stroke();
      g.lineWidth = 17; for (const dx of [-34, 0, 34]) { g.beginPath(); g.moveTo(x, 492); g.lineTo(x + dx, 522); g.stroke(); } g.lineWidth = 25; }
    // badan tanah liat mulus bergradasi, sama dengan yang dipegang
    const grad = g.createLinearGradient(190, 130, 540, 460);
    grad.addColorStop(0, '#d89438'); grad.addColorStop(0.55, badanW); grad.addColorStop(1, '#8a5020');
    elips(365, 292, 190, 150, grad, 24);
    // sayap bersih satu bidang + dua garis bulu besar
    elips(348, 302, 108, 72, gelap, 18, -0.22);
    g.strokeStyle = 'rgba(255,240,208,.92)'; g.lineWidth = 13;
    for (const [x, y] of [[300, 292], [366, 306]]) { g.beginPath(); g.arc(x, y, 42, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
    // kepala, paruh, jengger, pial, mata
    elips(548, 196, 72, 64, badanW, 22);
    poligon([[606, 184], [682, 214], [606, 246]], merah, 18);
    for (const [x, y] of [[512, 128], [550, 112], [588, 130]]) elips(x, y, 27, 38, merah, 16);
    elips(590, 278, 23, 36, merah, 16);
    g.fillStyle = tinta; g.beginPath(); g.arc(562, 190, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(567, 185, 4, 0, Math.PI * 2); g.fill();
    // celah koin besar di punggung
    g.strokeStyle = tinta; g.lineWidth = 20; g.beginPath(); g.moveTo(302, 178); g.lineTo(414, 178); g.stroke();
  };
  const tekstur = cv(720, 560, (g) => {
    g.clearRect(0, 0, 720, 560);
    if (!pecah) { gambarAyam(g); return; }
    // Pecahan digambar sebagai dua cangkang terbuka yang terpisah jauh:
    // kiri ekor+badan, kanan kepala+badan, rongga gelap dan bibir patahan
    // zigzag menghadap kamera. Bukan siluet ayam utuh.
    const tinta = '#241726', badanW = '#c47a2c', gelap = '#965a24', merah = '#e2473f';
    const bentukPecah = (isi, garis = 22) => { g.fillStyle = isi; g.fill(); if (garis) { g.strokeStyle = '#241726'; g.lineWidth = garis; g.stroke(); } };
    const elipsPecah = (x, y, rx, ry, isi, garis = 20, putar = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, putar, 0, Math.PI * 2); bentukPecah(isi, garis); };
    const poligonPecah = (titik, isi, garis = 18) => { g.beginPath(); titik.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = isi; g.fill(); g.strokeStyle = '#241726'; g.lineWidth = garis; g.stroke(); };
    const cangkang = (kiri) => {
      g.save(); g.translate(kiri ? 238 : 482, 330); g.rotate(kiri ? -0.18 : 0.2);
      g.lineJoin = g.lineCap = 'round';
      if (kiri) for (const [y, ujung] of [[-92, -190], [-38, -218], [18, -176]])
        poligonPecah([[-92, y], [ujung, y - 58], [-86, y + 48]], gelap, 18);
      const grad = g.createLinearGradient(-150, -130, 150, 140);
      grad.addColorStop(0, '#d89438'); grad.addColorStop(.55, badanW); grad.addColorStop(1, '#8a5020');
      g.beginPath();
      if (kiri) {
        g.moveTo(92, -128); g.lineTo(48, -62); g.lineTo(104, -8); g.lineTo(44, 58); g.lineTo(96, 128);
        g.quadraticCurveTo(-40, 178, -132, 92); g.quadraticCurveTo(-188, 0, -132, -92);
        g.quadraticCurveTo(-40, -168, 92, -128);
      } else {
        g.moveTo(-92, -128); g.lineTo(-48, -62); g.lineTo(-104, -8); g.lineTo(-44, 58); g.lineTo(-96, 128);
        g.quadraticCurveTo(40, 178, 132, 92); g.quadraticCurveTo(188, 0, 132, -92);
        g.quadraticCurveTo(40, -168, -92, -128);
      }
      g.closePath(); bentukPecah(grad, 24);
      // rongga dalam + bibir patahan terang
      g.beginPath(); g.ellipse(kiri ? 58 : -58, 0, 42, 104, kiri ? -0.12 : 0.12, 0, Math.PI * 2);
      g.fillStyle = '#2a1810'; g.fill(); g.strokeStyle = '#f2d8a8'; g.lineWidth = 14; g.stroke();
      elipsPecah(kiri ? -42 : 34, 8, 82, 54, gelap, 16, kiri ? -0.2 : 0.2);
      g.strokeStyle = 'rgba(255,240,208,.92)'; g.lineWidth = 12;
      g.beginPath(); g.arc(kiri ? -52 : 24, 8, 38, Math.PI * .15, Math.PI * .85); g.stroke();
      if (!kiri) {
        elipsPecah(118, -104, 62, 56, badanW, 20);
        poligonPecah([[168, -116], [238, -88], [168, -58]], merah, 16);
        for (const [x, y] of [[88, -164], [122, -178], [156, -162]]) elipsPecah(x, y, 24, 34, merah, 15);
        elipsPecah(156, -28, 20, 32, merah, 15);
        g.fillStyle = tinta; g.beginPath(); g.arc(132, -110, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(137, -115, 4, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    };
    cangkang(true); cangkang(false);
    // serpihan tanah liat bersih di kaki belahan
    g.lineJoin = 'round';
    for (const [x, y, s, c] of [[168, 516, 42, '#c47a2c'], [258, 536, 32, '#965a24'], [360, 522, 38, '#d89438'], [462, 538, 30, '#965a24'], [556, 518, 40, '#c47a2c'], [318, 492, 24, '#8a5020'], [420, 492, 22, '#c47a2c']]) {
      g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 0.72); g.lineTo(x + s, y); g.closePath();
      g.fillStyle = c; g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 13; g.stroke();
    }
  });
  return new THREE.MeshStandardMaterial({ map: tekstur, transparent: true, alphaTest: 0.35,
    roughness: 0.62, side: THREE.DoubleSide });
}
function kartuCelengan(A, g, pecah = false) {
  const { S, add, sp, pl } = A;
  const bayang = add(sp(0.31, 24), S('', '#241726', 1, { tr: 0.3 }), 0, 0.012, -0.025, g);
  bayang.scale.set(1.18, 0.035, 0.42); bayang.castShadow = false; bayang.userData.lepas = 1;
  const kartu = add(pl(0.78, 0.61), bahanCelengan(A, pecah), 0, 0.305, 0, g);
  kartu.castShadow = false; kartu.receiveShadow = false; kartu.userData.lepas = 1;
  return kartu;
}
function celenganBesar(A) {
  const { pr } = A, g = pr('celenganBesar');
  kartuCelengan(A, g, false);
}
function bangkuK(A) {
  const { S, add, bx, gab, pr } = A, g = pr('bangkuK');
  add(bx(1.5, 0.09, 0.44, 1.2, 0.02), S('kayu', '#d8a878', 0.75), 0, 0.46, 0, g);
  for (const s of [-1, 1]) add(bx(0.14, 0.44, 0.38, 1, 0.015), S('kayu', '#b88858', 0.8), s * 0.58, 0.22, 0, g);
  gab(g);
}

/** Celengan ayam sesudah dibuka: dua belahan + serpihan, padat di atas meja.
 *  Batas lokal dijaga sempit (x -0,42..0,42, z -0,2..0,24) agar tidak
 *  menyeberang tepi meja atau menembus tokoh di depan meja. */
function celenganPecah(A) {
  const { pr } = A, g = pr('celenganPecah');
  kartuCelengan(A, g, true);
}

/** Satu belahan celengan sebagai kartu sendiri agar bisa terbang, berputar,
 *  memantul, dan reda terpisah dari belahan lain (revisi naturalitas pecah).
 *  Kiri = ekor+badan, kanan = kepala+badan; rongga gelap + bibir zigzag. */
function belahanCelengan(A, nama, kiri) {
  const { pr, add, pl, sp, S, THREE, cv } = A, g = pr(nama);
  const tinta = '#241726', badanW = '#c47a2c', gelap = '#965a24', merah = '#e2473f';
  const tekstur = cv(520, 460, (c) => {
    c.clearRect(0, 0, 520, 460); c.lineJoin = c.lineCap = 'round';
    const bentuk = (isi, garis = 20) => { c.fillStyle = isi; c.fill(); if (garis) { c.strokeStyle = tinta; c.lineWidth = garis; c.stroke(); } };
    const elips = (x, y, rx, ry, isi, garis = 18, putar = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, putar, 0, Math.PI * 2); bentuk(isi, garis); };
    const poligon = (titik, isi, garis = 16) => { c.beginPath(); titik.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); bentuk(isi, garis); };
    c.save(); c.translate(260, 238);
    if (kiri) for (const [y, ujung] of [[-78, -218], [-24, -242], [30, -196]])
      poligon([[-104, y], [ujung, y - 52], [-98, y + 44]], gelap, 17);
    const grad = c.createLinearGradient(-160, -140, 160, 150);
    grad.addColorStop(0, '#d89438'); grad.addColorStop(.55, badanW); grad.addColorStop(1, '#8a5020');
    c.beginPath();
    if (kiri) {
      c.moveTo(118, -132); c.lineTo(66, -66); c.lineTo(126, -10); c.lineTo(62, 56); c.lineTo(118, 132);
      c.quadraticCurveTo(-30, 188, -138, 96); c.quadraticCurveTo(-198, 0, -138, -96);
      c.quadraticCurveTo(-30, -176, 118, -132);
    } else {
      c.moveTo(-118, -132); c.lineTo(-66, -66); c.lineTo(-126, -10); c.lineTo(-62, 56); c.lineTo(-118, 132);
      c.quadraticCurveTo(30, 188, 138, 96); c.quadraticCurveTo(198, 0, 138, -96);
      c.quadraticCurveTo(30, -176, -118, -132);
    }
    c.closePath(); bentuk(grad, 23);
    // rongga dalam menghadap belahan lain + bibir patahan terang
    c.beginPath(); c.ellipse(kiri ? 74 : -74, 0, 40, 108, kiri ? -0.1 : 0.1, 0, Math.PI * 2);
    c.fillStyle = '#2a1810'; c.fill(); c.strokeStyle = '#f2d8a8'; c.lineWidth = 13; c.stroke();
    // sayap bersih + garis bulu
    elips(kiri ? -44 : 30, 14, 84, 56, gelap, 16, kiri ? -0.2 : 0.18);
    c.strokeStyle = 'rgba(255,240,208,.92)'; c.lineWidth = 12;
    c.beginPath(); c.arc(kiri ? -54 : 20, 14, 40, Math.PI * .15, Math.PI * .85); c.stroke();
    if (!kiri) {
      elips(126, -108, 64, 58, badanW, 20);
      poligon([[178, -120], [250, -90], [178, -60]], merah, 16);
      for (const [x, y] of [[96, -168], [130, -184], [164, -168]]) elips(x, y, 25, 35, merah, 15);
      elips(166, -30, 21, 33, merah, 15);
      c.fillStyle = tinta; c.beginPath(); c.arc(140, -114, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(145, -119, 4, 0, Math.PI * 2); c.fill();
      // sisa celah koin di punggung belahan kepala
      c.strokeStyle = tinta; c.lineWidth = 16; c.beginPath(); c.moveTo(-30, -142); c.lineTo(58, -150); c.stroke();
    } else {
      c.strokeStyle = tinta; c.lineWidth = 16; c.beginPath(); c.moveTo(-58, -150); c.lineTo(30, -142); c.stroke();
    }
    c.restore();
  });
  const bayang = add(sp(0.2, 24), S('', '#241726', 1, { tr: 0.28 }), 0, 0.01, -0.02, g);
  bayang.scale.set(1.25, 0.035, 0.45); bayang.castShadow = false; bayang.userData.lepas = 1;
  const kartu = add(pl(0.56, 0.5), new THREE.MeshStandardMaterial({ map: tekstur, transparent: true,
    alphaTest: 0.35, roughness: 0.62, side: THREE.DoubleSide }), 0, 0.25, 0, g);
  kartu.castShadow = false; kartu.receiveShadow = false; kartu.userData.lepas = 1;
}
/** Serpihan tanah liat kecil yang beterbangan lalu diam di meja. */
function serpihanCelengan(A, nama, varian) {
  const { pr, add, pl, THREE, cv } = A, g = pr(nama);
  const warna = ['#c47a2c', '#965a24', '#d89438'][varian % 3];
  const tekstur = cv(160, 140, (c) => {
    c.clearRect(0, 0, 160, 140); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(18, 116); c.lineTo(74, 18); c.lineTo(142, 96); c.lineTo(96, 126); c.closePath();
    c.fillStyle = warna; c.fill(); c.strokeStyle = '#241726'; c.lineWidth = 13; c.stroke();
    c.beginPath(); c.moveTo(74, 18); c.lineTo(88, 84); c.strokeStyle = '#f2d8a8'; c.lineWidth = 9; c.stroke();
  });
  const kartu = add(pl(0.13, 0.115), new THREE.MeshStandardMaterial({ map: tekstur, transparent: true,
    alphaTest: 0.35, roughness: 0.65, side: THREE.DoubleSide }), 0, 0.055, 0, g);
  kartu.castShadow = false; kartu.userData.lepas = 1;
}
/** Selembar uang yang meluncur keluar dari celengan pecah. */
function lembarUang(A, nama, varian) {
  const { pr, add, pl, papan } = A, g = pr(nama);
  const kartu = add(pl(0.3, 0.17), papan('Rp', 340, 190, ['#7fcf86', '#a8e0a0', '#5fb877'][varian % 3],
    '#2f7a48', 104, { tepi: '#2f7a48' }), 0, 0.085, 0, g);
  kartu.castShadow = false; kartu.userData.lepas = 1;
}
/** Koin emas yang menggelinding/bertumpuk di meja. */
function koinCelengan(A, nama) {
  const { pr, add, cy, S, gab } = A, g = pr(nama);
  add(cy(0.04, 0.04, 0.012, 20), S('', '#f2c94c', 0.28, { m: 0.75, env: 1.4 }), 0, 0.04, 0, g, [Math.PI / 2, 0, 0]);
  gab(g);
}
/** Uang kertas + koin yang keluar dari celengan, bertumpuk DI ATAS meja.
 *  Bidang uang dijaga di dalam tapak meja (x -0,24..0,24, z -0,17..0,17);
 *  koin mengelompok bertumpuk, bukan berderet melayang ke depan meja. */
function tumpukanUang(A) {
  const { S, add, cy, gab, pr, papan, pl } = A, g = pr('tumpukanUang');
  const lembar = [[0, 0, 0.06], [-0.035, 0.02, -0.14], [0.04, -0.015, 0.2], [-0.015, -0.035, -0.3], [0.025, 0.035, 0.38]];
  lembar.forEach(([x, z, rot], i) =>
    add(pl(0.3, 0.16), papan('Rp', 340, 190, ['#7fcf86', '#a8e0a0', '#5fb877'][i % 3], '#2f7a48', 104, { tepi: '#2f7a48' }),
      x, 0.012 + i * 0.009, z, g, [-Math.PI / 2, 0, rot]));
  const koin = [[-0.17, 0.11], [-0.12, 0.14], [-0.15, 0.07], [0.15, 0.12], [0.19, 0.08], [0.12, 0.15],
    [-0.19, -0.1], [0.18, -0.11], [0.13, -0.14], [-0.13, -0.14]];
  koin.forEach(([x, z], i) => add(cy(0.036, 0.036, 0.011, 16), S('', '#f2c94c', 0.3, { m: 0.7, env: 1.3 }),
    x, 0.008 + (i % 3) * 0.011, z, g));
  gab(g);
}

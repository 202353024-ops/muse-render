// world.js — gang kota + tiga warung ayam geprek berlabel + stasiun geprek HD
// untuk "Di Gang Ini Ayam Geprek Digeprek Pakai Pantat".
// Semua benda lengkung/makanan dibuat halus (smooth-tools), bukan tumpukan kotak:
// ayam geprek, sambal, nasi, cobek, gelas es teh, toples. Papan nama dan menu
// terbaca: WARUNG BU SARI / WARUNG MBAK YU / WARUNG PAK DE, AYAM GEPREK, SAMBAL,
// ES TEH. world.geprek = [k1, k2, k3] 0..1 menekan ayam di stasiun 1/2/3
// (ayam memipih dan melebar, sambal menyebar) mengikuti aksi duduk tokoh.
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { jalan, kota, kendaraan, perabotJalan, latarDepan } from './world-sets.js';
import { halus, telur, ruas, bubut, tabung, rgb, derau } from './smooth-tools.js';
export { muatTekstur };

export function bangun(scene) {
  const A = alat(scene);
  jalan(A); kota(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  warung(A, 'warungSari', 'WARUNG BU SARI', '#2f7a4a', '#f2dfba');
  warung(A, 'warungYu', 'WARUNG MBAK YU', '#c9342c', '#f6e3d3');
  warung(A, 'warungDe', 'WARUNG PAK DE', '#2f6fc4', '#e6ecd8');
  for (let i = 1; i <= 3; i++) { stasiun(A, i); ayamGeprek(A, i); }
  papanMenu(A); bangkuPanjang(A); piringAyam(A); esTeh(A); ulekan(A); taliAntre(A);
  return A.selesai();
}

function label(A, teks, warna = '#2f7a4a') {
  return new THREE.MeshStandardMaterial({ roughness: 0.55, map: A.cv(384, 192, (g) => {
    g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 384, 192);
    g.fillStyle = warna; g.fillRect(0, 0, 384, 58); g.fillRect(0, 160, 384, 32);
    g.fillStyle = '#33241c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '72px Lilita'; g.fillText(teks, 192, 108);
  }) });
}

function toples(A, g, x, y, z, teks, isi, warna) {
  const { S, add, cy, pl, krom } = A;
  add(cy(0.105, 0.115, 0.27), S('', isi, 0.42, { env: 0.8 }), x, y + 0.135, z, g);
  add(cy(0.115, 0.115, 0.045), S('', warna, 0.38, { env: 0.9 }), x, y + 0.292, z, g);
  add(cy(0.118, 0.118, 0.018), krom, x, y + 0.018, z, g);
  const l = add(pl(0.16, 0.08), label(A, teks, warna), x, y + 0.14, z + 0.117, g); l.castShadow = false;
}

/** Ayam goreng kecil untuk etalase/piring: satu kulit halus, bukan bola tumpuk. */
function ayamKecil(A, g, x, y, z, s = 1, ry = 0) {
  const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.scale.setScalar(s); g.add(h);
  halus(A, h, [
    telur([0, 0.075, 0], [0.14, 0.075, 0.105], 0, 0.035),
    ruas([0.1, 0.07, 0.05], [0.19, 0.13, 0.09], 0.045, 0.02, 0, 0.03),
    telur([-0.02, 0.1, -0.085], [0.1, 0.045, 0.04], 0, 0.025),
    telur([0.02, 0.115, 0.02], [0.09, 0.04, 0.07], 1, 0.02),
  ], { warna: ['#c97a2e', '#d93a32'], kasar: 0.42, kilap: 0.55 });
  return h;
}

/** Warung gang berlabel: banner nama, etalase kaca isi ayam, rak toples berlabel,
 *  papan menu AYAM GEPREK/SAMBAL/ES TEH, lampu gantung (menyala lewat world.malam). */
function warung(A, nama, teks, warna, dindingC) {
  const { THREE, S, add, bx, cy, sp, pl, papan, pr, tiap, krom, hitam } = A;
  const g = pr(nama);
  const dinding = S('plester', dindingC, 0.9, { ns: 0.9 }), kayu = S('kayu', '#b87a4e', 0.72), kayuTua = S('kayu', '#8a5a3c', 0.8);
  const aksen = S('', warna, 0.55, { env: 0.7 }), seng = S('seng', '#7fa6a0', 0.5, { m: 0.25, ns: 1.2 });
  add(bx(3.4, 2.75, 0.14, 2.2, 0.02), dinding, 0, 1.375, -0.82, g);
  for (const s of [-1, 1]) add(bx(0.14, 2.55, 1.75, 2.2, 0.02), dinding, s * 1.68, 1.275, 0, g);
  add(bx(3.55, 0.1, 2.15, 1.1, 0.02), S('paving', '#e8d8c2', 0.55), 0, 0.05, 0.12, g);
  for (const s of [-1, 1]) add(cy(0.055, 0.065, 2.55), kayuTua, s * 1.62, 1.275, 1.02, g);
  add(bx(3.95, 0.09, 2.55, 1.5, 0.025), S('genteng', '#ffffff', 0.82, { ns: 1.25 }), 0, 2.78, 0.08, g, [0.18, 0, 0]);
  add(bx(3.85, 0.07, 1.35, 1.2, 0.02), seng, 0, 2.42, 1.18, g, [0.28, 0, 0]);
  for (let i = 0; i < 9; i++) add(bx(0.035, 0.035, 1.28, 1, 0.008), S('', '#5f8580', 0.45, { m: 0.3 }), -1.72 + i * 0.43, 2.455, 1.18, g, [0.28, 0, 0]);
  add(bx(3.25, 0.58, 0.09, 1.4, 0.025), aksen, 0, 2.18, 1.06, g);
  const papanNama = add(pl(3.12, 0.5), papan(teks, 1400, 230, warna, '#fff3d6', 150, { tepi: '#fff3d6' }), 0, 2.18, 1.115, g);
  papanNama.castShadow = false;
  // counter + etalase kaca isi ayam goreng dan sambal
  add(bx(2.25, 0.78, 0.62, 1.2, 0.025), kayu, 0.42, 0.49, 0.58, g);
  add(bx(2.35, 0.07, 0.72, 1.2, 0.02), S('kayu', '#e0aa72', 0.55), 0.42, 0.915, 0.58, g);
  for (let i = 0; i < 4; i++) ayamKecil(A, g, -0.28 + i * 0.46, 0.95, 0.52, 0.92, i * 0.7);
  for (let i = 0; i < 3; i++) {
    add(bubut([[0, 0], [0.11, 0], [0.14, 0.04], [0.15, 0.1]]), S('', '#fff6e6', 0.32, { env: 0.9 }), -0.05 + i * 0.48, 0.95, 0.82, g);
    add(cy(0.125, 0.135, 0.035), S('', '#d93a32', 0.3, { env: 1.1 }), -0.05 + i * 0.48, 1.045, 0.82, g);
  }
  const kaca = add(bx(2.08, 0.52, 0.035, 1, 0.008), S('', '#bfe0ea', 0.08, { tr: 0.24, env: 1.8 }), 0.42, 1.2, 0.94, g);
  kaca.castShadow = false; kaca.userData.ndSkip = true;
  for (const s of [-1, 1]) add(bx(0.05, 0.56, 0.05, 1, 0.01), krom, 0.42 + s * 1.06, 1.2, 0.94, g);
  add(bx(2.16, 0.05, 0.05, 1, 0.01), krom, 0.42, 1.48, 0.94, g);
  const menu = add(pl(1.15, 0.3), papan('SAMBAL • ES TEH', 1150, 300, '#33241c', '#ffd23a', 104, { tepi: '#ffd23a' }), 0.72, 1.8, 0.96, g);
  menu.castShadow = false;
  // rak belakang: toples berlabel + sachet + kaleng
  for (const y of [1.18, 1.58, 1.94]) add(bx(2.85, 0.055, 0.34, 1.2, 0.012), kayu, 0, y, -0.58, g);
  const barang = [['SAMBAL', '#d93a32', '#c9342c'], ['ES TEH', '#7a4a22', '#2f6fc4'], ['KOPI', '#4a2c1c', '#2f7a4a'], ['GULA', '#fff6e6', '#d94f70'], ['TEH', '#7a4a22', '#e0912f'], ['MIE', '#f0c23a', '#8a4a8a']];
  barang.forEach(([t, isi, w], i) => toples(A, g, -1.18 + (i % 3) * 0.52, 1.21 + Math.floor(i / 3) * 0.4, -0.55, t, isi, w));
  for (let i = 0; i < 7; i++) {
    const x = 0.48 + i * 0.17, w = ['#d93a32', '#f0c23a', '#2f9e57', '#2f6fc4'][i % 4];
    add(bx(0.13, 0.24, 0.035, 1, 0.012), S('', w, 0.48, { env: 0.65 }), x, 1.76, -0.48, g, [0, 0, (i % 2 ? -1 : 1) * 0.04]);
    add(bx(0.105, 0.07, 0.04, 1, 0.008), S('', '#fff6e6', 0.55), x, 1.79, -0.455, g);
  }
  for (let i = 0; i < 5; i++) add(cy(0.075, 0.085, 0.19), S('', ['#e8edf2', '#f0c23a', '#d94f70', '#2f9e57', '#2f6fc4'][i], 0.35, { env: 0.9 }), -1.15 + i * 0.28, 2.065, -0.55, g);
  // meja samping + bangku plastik + galon + krat botol + ember + sapu
  add(bx(1.05, 0.06, 0.55, 1.2, 0.015), kayu, -1.18, 0.78, 0.62, g);
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(bx(0.055, 0.75, 0.055, 1, 0.01), kayuTua, -1.18 + a * 0.45, 0.375, 0.62 + b * 0.21, g);
  for (const x of [-1.48, -0.88]) { add(cy(0.19, 0.16, 0.07), S('', '#2f6fc4', 0.5), x, 0.47, 1.18, g); add(cy(0.035, 0.045, 0.44), hitam, x, 0.22, 1.18, g); }
  add(bubut([[0, 0], [0.16, 0], [0.18, 0.08], [0.18, 0.34], [0.12, 0.46], [0.055, 0.5], [0.055, 0.56]]), S('', '#8fc8e8', 0.12, { tr: 0.55, env: 1.4 }), 1.38, 0.1, 0.34, g);
  add(bx(0.58, 0.34, 0.42, 1.2, 0.025), S('', '#2f6fc4', 0.55), 1.34, 0.27, 1.05, g);
  for (let i = 0; i < 6; i++) add(cy(0.045, 0.05, 0.24), S('', i % 2 ? '#7a4a22' : '#3f7fcf', 0.22, { env: 1.1 }), 1.16 + (i % 3) * 0.18, 0.53, 0.96 + Math.floor(i / 3) * 0.18, g);
  add(bubut([[0, 0], [0.17, 0], [0.2, 0.05], [0.23, 0.34], [0.24, 0.38]]), S('', warna, 0.45), -1.52, 0.1, 1.22, g);
  add(cy(0.018, 0.024, 1.25), kayuTua, 1.58, 0.72, 0.86, g, [0, 0, -0.22]);
  add(bx(0.2, 0.34, 0.08, 1, 0.025), S('', '#d8b878', 0.9), 1.72, 0.24, 0.86, g, [0, 0, -0.22]);
  const lampuM = new THREE.MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffb060', emissiveIntensity: 0.25, roughness: 0.25 });
  for (const x of [-1.05, 0, 1.05]) {
    add(cy(0.012, 0.012, 0.28), hitam, x, 2.28, 0.92, g);
    const bola = add(sp(0.085), lampuM, x, 2.1, 0.92, g); bola.castShadow = false;
    add(cy(0.035, 0.11, 0.09), aksen, x, 2.2, 0.92, g);
  }
  tiap((s) => { lampuM.emissiveIntensity = 0.25 + (s.malam || 0) * 3.2; });
}

/** Stasiun geprek revisi: meja sempit rangka terbuka (lebar 0,64) supaya betis
 *  tokoh duduk mengapit meja di kiri-kanan, tidak menembus daun meja/label;
 *  cobek batu besar di tepi depan, bibir y lokal 0,35 (dunia 0,47). Ayam +
 *  daun pisang di prop ayam terpisah, di depan kartu tokoh, supaya utuh
 *  terlihat sebelum/saat/sesudah duduk. */
function stasiun(A, i) {
  const { S, add, bx, cy, pl, papan, pr } = A, g = pr('stasiun' + i);
  const kayu = S('kayu', '#a87048', 0.62), kayuTua = S('kayu', '#7a4e2e', 0.78);
  // Dudukan rendah presisi (prop y0,12 s0,85): kaki napak paving, papan atas
  // dunia y0,360, bibir cobek y0,401. Ayam/daun di story.js y0,405 tepat di
  // atas bibir cobek; pantat duduk y±0,481 menekan ayam gepeng y±0,475.
  add(bx(0.35, 0.045, 0.34, 1.2, 0.02), S('kayu', '#b57a4a', 0.72), 0, 0.19, 0.02, g); // papan cukup lebar menopang cobek, ayam terbaca berat menempel, bukan melayang
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(bx(0.045, 0.26, 0.045, 1, 0.012), kayuTua, a * 0.105, 0.06, 0.02 + b * 0.115, g); // kaki dudukan dipendekkan, telapak tetap napak paving
  for (const a of [-1, 1]) add(bx(0.032, 0.032, 0.23, 1, 0.01), kayu, a * 0.105, 0.02, 0.02, g);
  add(bubut([[0, 0], [0.15, 0], [0.205, 0.012], [0.238, 0.045], [0.232, 0.052], [0.2, 0.04], [0.13, 0.032], [0, 0.032]]),
    S('beton', '#57504c', 0.96, { ns: 1.6 }), 0, 0.215, 0.05, g); // cobek batu tebal bertepi jelas menopang ayam
  add(cy(0.242, 0.252, 0.02), S('', '#403a36', 0.92), 0, 0.221, 0.05, g); // alas cobek di atas papan, tidak di bawahnya
  // label di muka dudukan, di antara kedua betis tokoh duduk
  const lab = add(pl(0.135, 0.115), papan('AYAM\nGEPREK', 520, 440, '#c9342c', '#fff3d6', 205, { tepi: '#fff3d6' }), 0, 0.082, 0.215, g); // tulisan label diperbesar saja, ukuran tempat dudukan tetap; digeser kiri supaya tidak menempel di antara kaki tokoh berdiri
  lab.castShadow = false;
  // mangkuk sambal + timun di belakang cobek, tidak di jalur kaki
  add(bubut([[0, 0], [0.06, 0], [0.085, 0.025], [0.095, 0.06]]), S('', '#fff6e6', 0.32, { env: 0.9 }), -0.16, 0.215, -0.14, g);
  add(cy(0.075, 0.085, 0.025), S('', '#d93a32', 0.28, { env: 1.15 }), -0.16, 0.27, -0.14, g);
  add(cy(0.03, 0.03, 0.15), S('', '#57b364', 0.4, { env: 0.8 }), 0.17, 0.247, -0.13, g, [Math.PI / 2, 0, 0.5]);
  add(cy(0.026, 0.026, 0.13), S('', '#7cc47f', 0.4, { env: 0.8 }), 0.19, 0.245, -0.03, g, [Math.PI / 2, 0, 0.9]);
}

/** Ayam geprek utuh di atas daun pisang di cobek, di depan panggul tokoh.
 *  Bentuk terbaca: badan ayam goreng keemasan tebal, paha dengan tulang putih
 *  menonjol ke depan-kanan, potongan kedua di kiri, sambal chunky merah di
 *  atas/depan, daun pisang menjulur kiri-kanan. world.geprek[i-1] k 0..1
 *  SIKLUS: k=0 ayam utuh (tokoh berdiri), k=1 ayam gepeng (tokoh duduk
 *  menggeprek), kembali utuh saat tokoh berdiri lagi, berulang. */
function ayamGeprek(A, i) {
  const { S, add, cy, sp, bx, pr, tiap } = A, g = pr('ayam' + i); g.scale.set(0.94, 0.72, 0.72); // ayam dilebarkan menyamping: pusat di bawah pantat, sisi/paha/tulang menyembul di celah kaki supaya utuh/gepeng tetap terbaca
  // daun pisang: lembaran elips + lipatan menjulur kiri-kanan + urat tengah
  const daun = new THREE.Group(); g.add(daun);
  const lembar = add(cy(0.19, 0.205, 0.016, 64), S('', '#247a43', 0.62, { env: 0.45 }), 0, 0.004, 0, daun);
  const bayangKontak = add(cy(0.19, 0.2, 0.006, 64), S('', '#2b1c10', 0.95), 0, 0.014, 0.015, daun); bayangKontak.scale.z = 0.78; bayangKontak.castShadow = false; // bayangan kontak pekat: ayam berat menempel daun/cobek, tidak mengambang
  lembar.scale.z = 0.8;
  for (const s of [-1, 1]) add(bx(0.07, 0.012, 0.11, 1, 0.02), S('', '#37b364', 0.5), s * 0.18, 0.004, 0.02, daun, [0, s * 0.22, s * -0.08]); // lipatan daun tetap di atas bibir cobek
  add(bx(0.28, 0.008, 0.03, 1, 0.004), S('', '#57c47f', 0.5), 0, 0.013, 0.1, daun, [0, 0.12, 0]);
  // badan ayam: satu kulit halus, bagian 0 emas, 1 sambal, 2 tulang, 3 kulit gelap renyah
  const badan = new THREE.Group(); g.add(badan);
  halus(A, badan, [
    telur([0, 0.09, -0.02], [0.175, 0.105, 0.145], 0, 0.05),
    telur([-0.13, 0.075, 0.045], [0.1, 0.082, 0.095], 3, 0.04),
    ruas([0.08, 0.07, 0.04], [0.2, 0.105, 0.14], 0.075, 0.05, 0, 0.04),
    telur([0.165, 0.085, 0.12], [0.088, 0.078, 0.085], 0, 0.035),
    telur([0.04, 0.155, -0.06], [0.105, 0.05, 0.085], 3, 0.035),
    telur([-0.08, 0.14, 0.06], [0.08, 0.048, 0.07], 0, 0.03),
    telur([0.12, 0.13, -0.09], [0.07, 0.045, 0.065], 3, 0.03),
    telur([-0.17, 0.11, -0.04], [0.055, 0.045, 0.06], 3, 0.025),
    telur([0.02, 0.19, 0.02], [0.07, 0.035, 0.06], 3, 0.025),
  ], { warna: (x, y, z) => { const n = derau(x * 26, y * 26, z * 26), m = derau(x * 70 + 9, y * 70, z * 70);
      const a = rgb('#e09a3a'), b = rgb('#9c4f16'), c = rgb('#f2bc62'), k = Math.max(0, Math.min(1, (n - 0.32) * 1.9));
      return [0, 1, 2].map((j) => (a[j] + (b[j] - a[j]) * k) * (0.82 + 0.36 * m) + (m > 0.78 ? (c[j] - a[j]) * 0.35 : 0)); },
    kasar: 0.82, kilap: 0.16, h: 0.006 }); // kulit goreng kering renyah, bukan karet mengilap
  // remah kulit renyah: tonjolan kecil deterministik di permukaan ayam
  const remah=[]; for(let n=0;n<72;n++){const a=n*2.399, r=0.035+(n%9)*0.018; remah.push(telur([Math.cos(a)*r*1.3,0.075+((n*37)%12)*0.009,Math.sin(a)*r*0.9+0.025],[0.012+(n%4)*0.005,0.008+(n%3)*0.004,0.011+(n%5)*0.003],n%4?0:3,0.008));}
  halus(A,badan,remah,{warna:['#c97a2c','#6e3410'],kasar:0.9,kilap:0.08,h:0.0045}); // remah tepung/kerak renyah kasar tidak rata
  // serat daging pucat yang terbuka saat ayam gepeng
  const daging=new THREE.Group(); g.add(daging);
  halus(A,daging,[telur([-0.1,0.1,0.1],[0.075,0.035,0.05],0,0.02),telur([0.08,0.1,0.12],[0.07,0.033,0.048],1,0.02),telur([0,0.12,0.05],[0.08,0.036,0.055],0,0.02),telur([-0.16,0.085,0.03],[0.05,0.03,0.045],1,0.018),telur([0.16,0.085,0.04],[0.05,0.03,0.045],0,0.018)],{warna:['#f3d9ae','#e8c491'],kasar:0.85,kilap:0.1,h:0.006});
  // serat daging + serpih kulit terbuka saat digeprek, menyebar menempel daun seperti ayam geprek nyata
  const serat=new THREE.Group(); g.add(serat); const seratB=[];
  for(let n=0;n<34;n++){const a=n*2.399+0.4, r=0.07+(n%8)*0.02; seratB.push(telur([Math.cos(a)*r*1.15,0.04+((n*29)%7)*0.007,Math.sin(a)*r*0.75+0.04],[0.022+(n%4)*0.008,0.011,0.014],n%3?0:1,0.01));}
  halus(A,serat,seratB,{warna:['#e3bd82','#9c551f'],kasar:0.88,kilap:0.08,h:0.005});
  // tulang paha terpisah supaya bisa menekuk saat ditekan
  const tulang = new THREE.Group(); tulang.position.set(0.2, 0.105, 0.14); g.add(tulang);
  halus(A, tulang, [
    ruas([-0.03, -0.02, -0.03], [0.07, 0.055, 0.065], 0.032, 0.027, 0, 0.02),
    telur([0.09, 0.075, 0.08], [0.047, 0.042, 0.044], 0, 0.02),
    telur([0.065, 0.045, 0.095], [0.038, 0.034, 0.037], 0, 0.018),
  ], { warna: ['#eed9b8'], kasar: 0.38, kilap: 0.6, h: 0.0065 });
  // sambal chunky: gumpalan di atas/depan ayam + genangan di daun
  const sambal = new THREE.Group(); g.add(sambal);
  halus(A, sambal, [
    telur([0.0, 0.17, 0.02], [0.085, 0.045, 0.07], 0, 0.03),
    telur([-0.09, 0.145, 0.08], [0.058, 0.04, 0.052], 0, 0.026),
    telur([0.1, 0.14, 0.07], [0.052, 0.038, 0.048], 1, 0.026),
    telur([-0.02, 0.12, 0.13], [0.068, 0.04, 0.045], 0, 0.026),
    telur([0.05, 0.195, -0.03], [0.045, 0.032, 0.042], 1, 0.022),
    telur([-0.14, 0.11, 0.02], [0.042, 0.032, 0.04], 1, 0.022),
    telur([0.15, 0.105, -0.02], [0.04, 0.03, 0.038], 0, 0.02),
  ], { warna: (x,y,z)=>{const n=derau(x*55,y*55,z*55);const a=rgb('#b91f18'),b=rgb('#e8542e');return [0,1,2].map(j=>a[j]+(b[j]-a[j])*n);}, kasar: 0.48, kilap: 0.42, h: 0.0055 }); // sambal ulek kasar berminyak tipis, bukan saus karet mengilap
  const genang = add(bubut([[0, 0], [0.13, 0], [0.175, 0.005], [0.19, 0.014], [0.165, 0.021], [0, 0.023]], 96), S('', '#8f1d14', 0.5, { env: 0.65 }), 0, 0.006, 0.03, sambal); // olesan sambal menempel daun, tidak cakram lebar
  genang.scale.z = 0.82;
  for (const [x, y, z, c] of [[-0.05,0.2,0.05,'#ffd9a0'],[0.06,0.19,0.09,'#57b364'],[0.0,0.15,0.16,'#ffd9a0'],[-0.12,0.16,0.1,'#e0472e'],[0.12,0.155,0.1,'#ffd9a0'],[0.03,0.22,-0.02,'#57b364']]) {
    const biji = add(sp(0.009), S('', c, 0.35, { env: 0.9 }), x, y, z, sambal); biji.scale.set(1.5, 0.45, 0.8); // biji cabai pipih kecil, bukan bola permen
  }
  // cipratan sambal di daun: bercak pipih kecil, muncul sesudah tekanan lalu menetap
  const ciprat = [];
  for (const [x, z, r] of [[-0.2, 0.1, 0.024], [0.21, 0.08, 0.027], [-0.17, -0.08, 0.021], [0.18, -0.09, 0.023], [0.04, 0.17, 0.025], [-0.09, 0.16, 0.019]]) {
    const c = add(sp(r), S('', '#c92a22', 0.24, { env: 1.2 }), x, 0.022, z, g); c.scale.y = 0.22; ciprat.push(c);
  }
  // serpihan cabai/sambal kecil memanjang, hanya beterbangan rendah di sekitar
  // cobek/ayam saat hentak — tidak naik ke apron/badan, tidak seperti permen
  const partikel = [];
  for (let n = 0; n < 18; n++) { const ang = n / 18 * Math.PI * 2 + (n % 3) * 0.35;
    const c = add(sp(0.01 + (n % 3) * 0.003), S('', ['#c92a22','#e0472e','#a81f18','#d95f2e'][n % 4], 0.3, { env: 1.0 }), 0, 0.03, 0, g);
    c.rotation.z = ang;
    partikel.push({ c, ang, jauh: 0.13 + (n % 5) * 0.018, tinggi: 0.025 + (n % 4) * 0.011 }); }
  tiap((s) => {
    const k = Math.max(0, Math.min(1.15, (s.geprek || [])[i - 1] || 0));
    const ledak = Math.sin(Math.PI * Math.min(1, Math.max(0, k))); // serpihan beterbangan rendah saat hentak
    for (const p of partikel) { const u = ledak; p.c.position.set(Math.cos(p.ang) * p.jauh * u, 0.03 + p.tinggi * u, Math.sin(p.ang) * p.jauh * 0.55 * u + 0.02 * u);
      const sk = Math.max(0.001, u); p.c.scale.set(2.2 * sk, 0.55 * sk, 0.8 * sk); }
    badan.scale.set(1 + 0.06 * k, 1 - 0.22 * k, 1 + 0.06 * k); daging.scale.set(0.55+0.45*k,Math.max(0.001,k),0.55+0.4*k); daging.position.y=-0.032*k; serat.scale.set(0.25+0.55*k,Math.max(0.001,k),0.25+0.45*k); serat.position.y=-0.01*k; // daging hancur menyebar menempel daun, tetap berketebalan, tidak melayang/pizza
    badan.position.y = -0.02 * k; // berat pantat menekan ayam turun menempel cobek/daun
    tulang.rotation.set(0.35 * k, 0, -0.3 * k);
    tulang.scale.setScalar(0.78); tulang.position.set(0.13 + 0.018 * k, 0.08 - 0.026 * k, 0.095 + 0.015 * k); // tulang tetap menempel sisi ayam, tidak melayang lepas
    sambal.scale.set(1 + 0.12 * k, 1 - 0.38 * k, 1 + 0.1 * k); // sambal teroles menyebar di permukaan cobek
    sambal.position.y = -0.012 * k; // genangan sambal tetap di permukaan daun/cobek saat gepeng, tidak turun menembus cobek/papan/dudukan
    daun.scale.set(1 + 0.08 * k, 1, 1 + 0.06 * k);
    for (const c of ciprat) { const u = Math.max(0.001, Math.min(1, k * 1.6 - 0.25)); c.scale.set(u, 0.22 * u, u); }
  });
}

/** Papan menu berdiri di trotoar. */
function papanMenu(A) {
  const { S, add, bx, pl, papan, pr } = A, g = pr('papanMenu');
  const kayu = S('kayu', '#7a4e2e', 0.78);
  for (const s of [-1, 1]) add(bx(0.06, 1.05, 0.06, 1, 0.012), kayu, s * 0.34, 0.52, 0, g, [0.16, 0, 0]);
  add(bx(0.86, 0.78, 0.05, 1.2, 0.02), S('kayu', '#a87048', 0.62), 0, 0.72, 0.06, g, [0.16, 0, 0]);
  const muka = add(pl(0.78, 0.7), papan('AYAM\nGEPREK\nSAMBAL • ES TEH', 800, 720, '#2f7a4a', '#fff3d6', 170, { tepi: '#ffd23a' }), 0, 0.72, 0.095, g, [0.16, 0, 0]);
  muka.castShadow = false;
}

function bangkuPanjang(A) {
  const { S, add, bx, pr } = A, g = pr('bangkuPanjang');
  add(bx(1.7, 0.07, 0.42, 1.2, 0.02), S('kayu', '#c98a5a', 0.58), 0, 0.44, 0, g);
  for (const s of [-1, 1]) add(bx(0.09, 0.42, 0.36, 1, 0.015), S('kayu', '#7a4e2e', 0.78), s * 0.68, 0.21, 0, g);
  add(bx(1.3, 0.05, 0.05, 1, 0.01), S('kayu', '#a87048', 0.65), 0, 0.14, 0, g);
}

/** Piring nasi ayam geprek + sambal + timun, untuk meja makan warga. */
function piringAyam(A) {
  const { S, add, cy, pr } = A, g = pr('piringAyam');
  add(bubut([[0, 0], [0.13, 0], [0.19, 0.02], [0.21, 0.045]]), S('', '#fff6e6', 0.3, { env: 0.95 }), 0, 0, 0, g);
  halus(A, g, [telur([-0.07, 0.07, -0.03], [0.09, 0.06, 0.085], 0, 0.03)], { warna: '#fffaf0', kasar: 0.55 });
  ayamKecil(A, g, 0.08, 0.03, 0.04, 0.78, 0.6);
  add(cy(0.05, 0.06, 0.025), S('', '#d93a32', 0.28, { env: 1.15 }), -0.12, 0.05, 0.1, g);
  add(cy(0.028, 0.028, 0.1), S('', '#57b364', 0.4), 0.02, 0.055, -0.13, g, [Math.PI / 2, 0, 0.4]);
}

/** Gelas es teh berlabel dengan sedotan. */
function esTeh(A) {
  const { S, add, cy, pl, pr } = A, g = pr('esTeh');
  add(bubut([[0, 0], [0.055, 0], [0.07, 0.02], [0.082, 0.2], [0.088, 0.24]]), S('', '#a85a1e', 0.14, { tr: 0.32, env: 1.5 }), 0, 0, 0, g);
  add(cy(0.08, 0.078, 0.02), S('', '#7a3c12', 0.18, { env: 1.3 }), 0, 0.225, 0, g);
  add(cy(0.011, 0.011, 0.3), S('', '#d94f70', 0.4), 0.035, 0.3, 0, g, [0, 0, -0.22]);
  const l = add(pl(0.11, 0.055), label(A, 'ES TEH', '#2f6fc4'), 0, 0.12, 0.084, g); l.castShadow = false;
}

/** Ulekan batu tergeletak di tanah/meja — sudah pensiun, tidak dipakai lagi. */
function ulekan(A) {
  const { S, add, pr } = A, g = pr('ulekan');
  const batu = S('beton', '#6a625e', 0.92, { ns: 1.3 });
  add(tabung([[0, 0.045, 0], [0.1, 0.05, 0.02], [0.2, 0.04, 0.03]], 0.042, 0.03, 32, 18), batu, 0, 0, 0, g);
  add(bubut([[0, 0], [0.045, 0], [0.055, 0.03], [0.04, 0.06], [0, 0.065]]), batu, 0.24, 0, 0.05, g);
}

/** Tali antrean: dua tiang + tali merah melengkung di depan warung. */
function taliAntre(A) {
  const { S, add, cy, sp, pr, krom } = A, g = pr('taliAntre');
  for (const s of [-1, 1]) {
    add(cy(0.16, 0.19, 0.04), krom, s * 1.05, 0.02, 0, g);
    add(cy(0.022, 0.022, 0.92), krom, s * 1.05, 0.48, 0, g);
    add(sp(0.045), krom, s * 1.05, 0.96, 0, g);
  }
  add(tabung([[-1.05, 0.92, 0], [-0.4, 0.72, 0], [0.4, 0.72, 0], [1.05, 0.92, 0]], 0.028, 0.028, 48, 14), S('', '#c9342c', 0.6), 0, 0, 0, g);
}

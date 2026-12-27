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
  papanTutup(A); bukuBesar(A); celenganBesar(A); bangkuK(A); kamarDimas(A);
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

  // --- Revisi 2: detail warung kopi nyata, konsisten antar-keadaan ---
  // Perabot/alat tetap ada di semua keadaan; yang berubah jumlah barangnya.
  const merah = S('', '#c9342c', .55), biru = S('', '#2f6f9f', .55),
        hijau = S('', '#2f8f5a', .55), kuning = S('', '#f0b02a', .55),
        putih = S('plester', '#fff6e2', .85), logam = S('', '#b9bec8', .32, { m:.65 }),
        gelasM = S('', '#cfe8f2', .12, { env:1.4, tr:.38 }), plastikMerah = S('', '#d94f4f', .5),
        plastikBiru = S('', '#3f8fcf', .5);
  // rak rokok/permen bertingkat di ujung kiri etalase (tanpa merek)
  add(bx(.58,.05,.34,1.2,.01), kayuTua, -1.08,.72,.48,g);
  add(bx(.58,.05,.30,1.2,.01), kayuTua, -1.08,.94,.42,g);
  for (const sx of [-1.34,-.82]) add(bx(.045,.42,.32,1,.01), kayuTua, sx,.91,.45,g);
  if (isi>0) for (let r=0;r<2;r++) for (let i=0;i<(isi===2?6:3);i++)
    add(bx(.065,.16,.035,1,.006), S('plester',warna[(i+r*3)%8],.75), -1.29+i*.085, .83+r*.22, .61-r*.06, g, [0,(i%3-1)*.06,0]);
  // toples kerupuk/permen: isi terlihat di keadaan penuh/menipis
  const toples=[[-.48,.58,.20],[.98,.38,.17],[1.28,.72,.15]];
  toples.forEach(([x,z,r],j)=>{
    if (isi===0 && j===2) return;
    add(cy(r,r*.92,.38,18), gelasM, x,.89,z,g);
    add(cy(r*1.04,r*1.04,.055,18), j%2?merah:biru, x,1.105,z,g);
    if (isi>0) for (let i=0;i<(isi===2?7:3);i++) {
      const a=i*2.4+j, rr=r*.48;
      add(sp(r*.34,10), S('', i%2?'#e8b96a':'#d98a3a',.8), x+Math.cos(a)*rr, .80+(i%3)*.09, z+Math.sin(a)*rr, g);
    }
  });
  // nampan gorengan dua lapis di etalase
  for (let lapis=0;lapis<2;lapis++) {
    add(bx(.78,.035,.42,1.2,.01), logam, -.02,.715+lapis*.17,.58,g);
    for (const sx of [-.36,.32]) add(bx(.04,.16,.36,1,.008), logam, sx,.79+lapis*.17,.58,g);
    if (isi>0) for (let i=0;i<(isi===2?8:3);i++) {
      const x=-.31+(i%4)*.19, z=.49+Math.floor(i/4)*.18, y=.775+lapis*.17;
      if ((i+lapis)%3===0) add(bx(.15,.045,.11,1,.012), S('', '#d8a85a',.8), x,y,z,g,[0,(i%3-1)*.18,0]);
      else { const o=add(sp(.07,12), S('', i%2?'#c9742a':'#e0a04a',.78), x,y,z,g); o.scale.set(1.35,.62,.8); }
    }
  }
  // termos, ketel di kompor, panci, gelas/cangkir dan wadah sendok
  if (isi>0) { add(cy(.13,.15,.46,18), merah, 1.34,.92,.30,g); add(cy(.09,.11,.10,16), putih, 1.34,1.19,.30,g); }
  add(bx(.48,.28,.42,1.2,.02), S('', '#3a3f4a',.55,{m:.35}), -1.13,.82,-.28,g);
  add(cy(.17,.15,.20,18), logam, -1.13,1.06,-.28,g);
  add(cy(.035,.07,.16,12), logam, -.94,1.10,-.28,g,[0,0,-.8]);
  add(cy(.15,.13,.18,18), logam, -.62,.78,-.34,g);
  add(cy(.16,.16,.035,18), kayuTua, -.62,.885,-.34,g);
  for (let i=0;i<(isi===2?6:isi===1?3:1);i++) {
    const x=.38+i*.13;
    add(cy(.052,.052,.018,14), putih, x,.70,.88,g);
    add(cy(.043,.034,.105,14), i%2?putih:S('', '#5a3420',.3), x,.76,.88,g);
  }
  add(cy(.07,.06,.16,14), biru, .28,.77,.82,g);
  for (let i=0;i<4;i++) add(bx(.018,.20,.018), logam, .25+i*.025,.90,.82,g,[0,0,(i-1.5)*.12]);
  // rentengan kopi/sampo vertikal di tiang dan tepi atap
  const renteng = isi===2 ? [-1.34,-1.02,1.02,1.34] : isi===1 ? [-1.34,1.34] : [-1.34];
  for (const x of renteng) for (let i=0;i<(isi===0?2:4);i++)
    add(bx(.15,.19,.018,1,.006), S('plester',warna[(i+Math.round(x*10)+20)%8],.85), x, 2.18-i*.20, 1.08, g, [0,0,(i%3-1)*.05]);
  if (isi>0) for (let i=0;i<(isi===2?7:4);i++)
    add(bx(.15,.20,.018,1,.006), S('plester',warna[(i+3)%8],.85), -.96+i*.32, 2.02, 1.16, g, [0,0,(i%3-1)*.05]);
  // label garis pada kemasan rak agar tidak terbaca balok polos
  if (isi>0) for (let tingkat=0;tingkat<3;tingkat++) for (let i=0;i<(isi===2?9:4);i++) {
    if (isi===1 && (i+tingkat)%2) continue;
    const x=-1.12+i*(2.24/Math.max(1,(isi===2?9:4)-1)), y=[1.05,1.48,1.91][tingkat];
    add(bx(.12,.055,.012), putih, x,y+.20,-.625,g);
  }
  // barang rak yang lebih beragam: botol, kaleng susu, mi bungkus, telur, roti
  if (isi>0) {
    const botol = isi===2?7:3;
    for (let i=0;i<botol;i++) {
      const x=-1.18+i*.16, y=1.91;
      add(cy(.045,.05,.24,12), S('', warna[(i+2)%8],.28,{env:1.1}), x,y+.15,-.55,g);
      add(cy(.025,.035,.08,10), S('', warna[(i+2)%8],.28), x,y+.31,-.55,g);
    }
    for (let i=0;i<(isi===2?5:2);i++) add(cy(.06,.06,.13,14), logam, .48+i*.15,1.565,-.55,g);
    for (let i=0;i<(isi===2?6:2);i++) add(bx(.17,.035,.13,1,.008), S('plester',warna[(i+5)%8],.8), -.95+(i%3)*.19,1.10+Math.floor(i/3)*.04,-.50,g,[0,(i%3-1)*.08,0]);
    add(bx(.42,.045,.30,1.2,.01), S('plester','#c9a06a',.9), .72,1.075,-.70,g);
    for (let i=0;i<(isi===2?8:3);i++) { const o=add(sp(.045,12), S('', '#f2d8b0',.65), .58+(i%4)*.095,1.14,-.76+Math.floor(i/4)*.12,g); o.scale.set(.85,1.12,.85); }
    for (let i=0;i<(isi===2?4:1);i++) add(bx(.20,.09,.13,1,.018), S('plester', i%2?'#f2c94c':'#ef7f5a',.8), 1.02,1.13+i*.095,-.68,g,[0,(i%3-1)*.06,0]);
  }
  // lampu gantung + kabel, galon cadangan, ember, karung, kardus bertumpuk
  add(cy(.012,.012,.42,8), S('', '#2a2230',.7), 0,2.42,.35,g);
  add(cy(.16,.07,.13,18), hijau, 0,2.17,.35,g);
  add(sp(.055,14), S('', gelap?'#8a7a68':'#ffe9a8',.35), 0,2.08,.35,g);
  add(cy(.15,.18,.46,18), S('', '#7fc4e8',.25,{env:1.1}), -1.74,.23,.18,g);
  add(cy(.17,.13,.28,16), plastikBiru, 1.76,.14,1.08,g);
  const karung=add(sp(.30,18), S('plester','#d8c8a8',.95), 1.82,.34,-.28,g); karung.scale.set(.9,1.12,.82);
  add(bx(.48,.38,.48,1.2,.02), S('plester','#c9965c',.92), 1.80,.61,.52,g,[0,-.18,0]);
  // meja kecil + bangku plastik di depan sisi warung
  add(bx(.72,.06,.55,1.3,.015), kayu, -1.78,.58,1.18,g);
  for (const sx of [-2.04,-1.52]) for (const sz of [.98,1.38]) add(bx(.06,.56,.06,1,.01), kayuTua, sx,.29,sz,g);
  for (const [x,z,m] of [[-2.05,1.62,plastikMerah],[-1.42,1.66,plastikBiru],[1.92,1.55,plastikMerah]]) {
    add(bx(.38,.07,.38,1.2,.025), m, x,.42,z,g);
    for (const sx of [-.14,.14]) for (const sz of [-.14,.14]) add(bx(.055,.40,.055,1,.01), m, x+sx,.20,z+sz,g);
  }
  if (isi>0) { add(cy(.043,.034,.105,14), S('', '#5a3420',.3), -1.88,.665,1.18,g);
               add(cy(.14,.12,.035,16), putih, -1.64,.63,1.24,g); }
  gab(g);

  // papan harga + kalender/poster generik (tanpa merek/logo nyata)
  add(pl(.52,.68), papan('KOPI 5RB\nTEH 4RB\nGORENGAN 1RB', 520, 680, '#fff6e2', '#5a3420', 72, { tepi:'#c9342c' }), -0.98,1.58,1.10,g);
  add(pl(.46,.58), papan('2026\nDESEMBER', 460, 580, '#ffffff', '#c9342c', 92, { tepi:'#2f6f9f' }), 1.43,1.78,.18,g,[0,-Math.PI/2,0]);
  add(pl(.58,.42), papan('NGOPI\nDULU', 580, 420, '#f0b02a', '#5a3420', 104, { tepi:'#fff6e2' }), -1.43,1.86,-.25,g,[0,Math.PI/2,0]);
  add(pl(2.3, 0.46), papan('WARUNG\nBU SARI', 900, 360, gelap ? '#6a4a3a' : '#2f7a4a', '#fff3d6', 118, { tepi: '#fff3d6' }), 0, 2.3, 1.47, g);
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
  for (let i=0;i<5;i++) add(bx(.11,.30,.16,1.1,.01), S('plester',['#c9342c','#f0b02a','#2f8f6a','#3f8fcf','#8a5cf0'][i],.85), -.22+i*.16,2.36,-1.38,g);
  add(cy(.20,.20,.045,24), S('plester','#fff6e2',.8), .92,2.38,-1.46,g,[Math.PI/2,0,0]);
  add(bx(.025,.15,.02), S('', '#2a2230',.6), .92,2.45,-1.42,g,[0,0,-.5]);
  add(bx(.02,.11,.02), S('', '#2a2230',.6), .97,2.36,-1.42,g,[0,0,1.1]);
  // keranjang cucian, sandal, tas, kipas berdiri
  add(cy(.28,.22,.42,18), S('plester','#7fc4e8',.9), -1.95,.28,.95,g);
  const baju=add(sp(.24,16), S('plester','#ef7f5a',.95), -1.95,.52,.95,g); baju.scale.set(1,.55,1);
  for (const sx of [-.18,.08]) add(bx(.11,.035,.30,1.1,.015), S('', '#2f8f6a',.7), sx,.10,1.05,g,[0,sx,0]);
  add(bx(.42,.55,.22,1.2,.04), S('plester','#3f5f8f',.9), 1.95,.34,.72,g,[0,-.25,0]);
  add(cy(.20,.24,.06,18), S('', '#4a4450',.6), 2.0,.10,-.15,g);
  add(cy(.025,.025,.85,10), S('', '#4a4450',.6), 2.0,.55,-.15,g);
  add(cy(.34,.34,.07,24), S('', '#d8dee8',.45,{m:.25}), 2.0,1.12,-.15,g,[Math.PI/2,0,0]);
  gab(g);
  add(pl(.78,1.0), papan('SEMANGAT!\nPAGI INI', 620, 800, '#2f6f9f', '#fff6e2', 104, { tepi:'#f0b02a' }), .18,1.72,-1.48,g);
  add(pl(.48,.62), papan('2026\nDESEMBER', 480, 620, '#ffffff', '#c9342c', 96, { tepi:'#2f6f9f' }), 1.02,1.72,-1.48,g);
  add(pl(.62,.44), papan('KELUARGA', 620, 440, '#f0dfb8', '#5a3420', 92, { tepi:'#8a5a34' }), -2.23,1.85,-.25,g,[0,Math.PI/2,0]);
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

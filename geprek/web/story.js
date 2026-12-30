// story.js — "Di Gang Ini Ayam Geprek Digeprek Pakai Pantat" (VO 53,786063 dtk,
// TOTAL 1615 frame, 18 shot). Naskah Versi A dari NASKAH-AYAM-GEPREK.md.
//
// Timing kata faster-whisper lokal (timing.json): ST mengikuti onset frasa
// VO persis, jeda datar sebelum kedua "Pantat." terjaga. Semua kunci pose/
// kamera relatif terhadap a('Sxx') = detik mulai shot dari ST.
//
// Aksi duduk: rig duduk-berdiri (o.duduk 0..1 + o.py), pakaian lengkap, duduk
// di atas cobek beralas daun pisang di tepi depan meja stasiun geprek; ayam
// memipih lewat world.geprek. Kontak: bibir cobek y dunia 0,47, daun 0,46,
// ayam geprek ±0,50, dasar badan tokoh duduk (py 54) ±0,49 — menempel di atas
// ayam/daun, kartu di depan muka meja jadi lutut menekuk ke depan, betis turun
// di depan rangka meja terbuka, sandal/sepatu napak lantai, tidak menembus.
import { clamp, lerp, sin, abs, mixL, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, balon, TX, bunga, potret, film, rig, pz, kv } from './director.js';
import { SIANG, PAGI, SORE, lampuMuka } from './lighting.js';

export const TOTAL = 1615;
const ST = [["S01",0],["S02",125],["S03",166],["S04",207],["S05",344],["S06",489],["S07",580],["S08",646],["S09",768],["S10",882],["S11",937],["S12",1080],["S13",1162],["S14",1239],["S15",1323],["S16",1421],["S17",1521],["S18",1585]];
const TR = { S02:['W',1,0], S03:['W',1,0], S04:['W',-1,0], S05:['Z'], S06:['W',-1,0], S07:['W',1,0.2], S08:['W',-1,0], S09:['W',0,-1], S10:['Z'], S11:['Z'], S12:['W',1,0], S13:['W',-1,0], S14:['W',1,0], S15:['Z'], S16:['W',0,-1], S17:['Z'], S18:['W',0,-1] };
const AWAL = {}; ST.forEach(([id, f]) => AWAL[id] = f / 30);
const a = (id) => AWAL[id];

// ---------- tokoh: satu objek per orang, sama di semua shot ----------
const DIMAS = { cloth:'#2e9e57', pant:'#8a5a34', mid:'celanaDimas', skin:'#d99a6c', hat:'none', h1:'rambut', hb:'rambutB', rb:'B', bx:'mDaun', ks:['#2fa35a','#fff6e6','#ffffff'], shoe:'#2fa35a', seed:11 };
const SARI = { cloth:'#8a4a8a', pant:'#5a3a5a', skin:'#e2a878', hat:'hijab', scarf:'#d94f70', bx:'daster', apron:'#fff3d6', ks:['#7a4a2c','#fff6e6','#ffffff'], shoe:'#7a4a2c', seed:6 };
// Laras, pacar/crush Dimas, tokoh baru: bob sebahu + bando kuning, kaos bunga
// merah muda, celana panjang jeans, sepatu kets merah muda. Jangan diubah antarshot.
const LARAS = { cloth:'#ef5a8a', pant:'#3b5a8a', skin:'#e8b488', hat:'none', h0:'bobB', h1:'bando', hb:'rambutB', bando:'#ffd23a', rb:'H', hair:'#2a1c22', bx:'mBunga', mid:'panjangKets', ks:['#ef5a8a','#fff6e6','#ffffff'], shoe:'#ef5a8a', seed:17 };
const YU = { cloth:'#2f8f6a', pant:'#4a4460', skin:'#d8a078', hat:'hijab', scarf:'#3f8fcf', apron:'#fff3d6', ks:['#7a4a2c','#fff6e6','#ffffff'], shoe:'#7a4a2c', seed:21 };
const DE = { cloth:'#e0912f', pant:'#6a4a34', skin:'#c98a5e', hat:'none', h1:'peci', hb:'peci', peci:'#33241c', mid:'panjangKets', ks:['#f7f4ee','#ffffff','#2f6fc4'], stache:'#e8e4da', shoe:'#f7f4ee', seed:3 };
const WARGA = [
  { cloth:'#ef7f5a', pant:'#4a4460', skin:'#e2a878', hat:'none', h1:'rambut', hb:'rambutB', rb:'A', hair:'#5a3b2a', seed:7 },
  { cloth:'#6f8fe0', pant:'#3b3f5e', skin:'#d99a6c', hat:'none', h1:'rambut', hb:'rambutB', rb:'E', hair:'#2a2230', specs:1, seed:4 },
  { cloth:'#e2473f', pant:'#4a4460', skin:'#c98a5e', hat:'none', h1:'topiBis', hb:'topiBisB', topi:'#2f8f86', hair:'#241c22', seed:9 },
  { cloth:'#8a5cf0', pant:'#3b3f5e', skin:'#e8b488', hat:'hijab', scarf:'#57b364', seed:12 },
  { cloth:'#f7f4ea', pant:'#c98a5e', skin:'#c98a5e', hat:'bald', hair:'#e8e4da', bx:'singlet', mid:'sarung', stache:'#e8e4da', seed:5 },
  { cloth:'#2fbf9a', pant:'#4a4460', skin:'#d8a078', hat:'none', h0:'cepol', h1:'rambut', hb:'rambutB', rb:'I', hair:'#2a2230', ikat:'#ffd23a', seed:14 },
];

// ---------- lokasi ----------
const ST_X = [-0.07, 0.75, 1.57], ST_Z = -8.7;              // tiga stasiun geprek rapat, muat frame vertikal
const stasiun = (i) => ({ ['stasiun' + i]: { p:[ST_X[i-1], 0.21, ST_Z + 0.12], s:0.85 }, ['ayam' + i]: { p:[ST_X[i-1], 0.42, ST_Z + 0.18], s:0.80 } }); // REVISI20 gabungan r13 bersih + r19 realistis: ayam ukuran tengah, tidak selebar pizza r19, tetap terbaca. DI BAWAH PANTAT: seluruh stasiun/cobek/ayam di bidang tokoh (kartu z+0,30, pusat cobek z+0,06, tepi depan cobek/papan z<+0,25 di belakang bidang kaki), tokoh duduk di atasnya, kaki mengapit, ayam terlihat di celah kaki. Dudukan direndahkan (kaki dipendekkan di world.js): kontak y papan atas 0,391, bibir cobek 0,431, daun 0,435, ayam gepeng atas ±0,499 menempel bawah apron/celana/pantat duduk (py duduk 87). Tidak ada ayam/sambal/daun di bawah cobek/papan.
const STASIUN = { ...stasiun(1), ...stasiun(2), ...stasiun(3) };
const WARUNG = { warungSari:{ p:[0.75,0.12,-11.15], r:[0,-0.06,0], s:0.86 } };   // banner di tengah bertiga
// motor ukuran NORMAL (tanpa skala), profil kiri-depan utuh; yang kecil hanya stasiun/ayam geprek
const PARKIR = { motorA:{ p:[-0.66,0.12,-8.22], r:[0,0.7,0] }, mobilB:{ p:[-5.0,0,-14] }, mobilG:{ p:[-8.45,0,-6], r:[0,Math.PI,0] }, angkot:{ p:[-8.4,0,-17], r:[0,Math.PI,0] } };
const PERABOT = { papanMenu:{ p:[2.5,0.12,-8.3], r:[0,-0.32,0] }, bangkuPanjang:{ p:[-1.72,0.12,-8.0], r:[0,0.4,0] },
  piringAyam:{ p:[-1.88,0.6,-8.12], r:[0,0.4,0] }, esTeh:{ p:[-1.48,0.6,-7.86] }, ulekan:{ p:[2.18,0.12,-8.15], r:[0,0.7,0] },
  taliAntre:{ p:[-1.24,0.12,-8.95], r:[0,1.35,0] }, kardusG:{ p:[2.62,0.12,-10.6], r:[0,0.5,0] } };
const LOK = { ...WARUNG, ...STASIUN, ...PARKIR, ...PERABOT, motorA:undefined }; // motor normal hanya shot lebar, tidak mendominasi shot dekat
const LEBAR = { ...LOK, motorA:PARKIR.motorA, papanMenu:undefined, bangkuPanjang:undefined, piringAyam:undefined, esTeh:undefined, taliAntre:undefined };  // shot lebar bersih tepi
const dudukP = (i) => [ST_X[i-1], 0.12, ST_Z + 0.30];         // kartu tokoh z+0,30 di atas stasiun z+0,02/ayam z+0,05: stasiun tepat di bawah pantat, bukan di depan tokoh
// warga mengapit trio (depan kiri/kanan + belakang offset) supaya keenamnya terlihat di shot lebar;
// warga ke-6 (toska, cepol) di depan kanan, tidak tertutup Laras/badan trio
const WARGA_P = [[-0.42,-8.85],[-0.62,-9.12],[1.86,-9.12],[2.02,-9.02],[1.64,-9.15],[1.98,-8.72]]; // belakang kanan dimajukan menjauhi krat botol/counter warung (temuan tabrak S02-S04/S09)
const WARGA_DEKAT = [[-0.35,-9.45],[0.08,-9.62],[1.42,-9.62],[1.85,-9.45],[-0.62,-9.72],[1.82,-9.3]]; // toska dekat dimajukan menjauhi krat warung (temuan S11) // latar shot dekat S11/S17
const DIMAS_P = [0.66,0.12,-8.18], LARAS_P = [1.92,0.12,-8.18]; // Dimas berdiri sedikit digeser kanan (tidak sampai terpotong frame) + label stasiun digeser kiri, supaya label tidak tepat di antara kedua kakinya

const adegan = (s, look, act, world, o = {}) => ({
  cam: o.keys ? K(s, o.keys.map(([t,p,l,f,r,e]) => [t, cam(p, l || look, f ?? o.fov ?? 46, r ?? 0), e || 'io']))
    : cam(o.camP || [0.1,1.55,-4.2], look, o.fov ?? 46, o.roll ?? 0),
  foc: o.foc || look, ap: o.ap ?? 0.0012, sh: o.sh || [0.55,0,-8.6], hand: o.hand ?? 1,
  ...(o.light ? { light:o.light } : {}), ...(o.shake ? { shake:o.shake } : {}),
  world: { p: world, t:s, malam:o.malam ?? 0.25, geprek:o.geprek || [0,0,0] },
  act,
});
const P = (s,t,d=0.22) => q(clamp(pop(s,t,d,1.5),0,1),3);
const kepala = (s,t) => q(5*ring(s,t,1.8,3.5));
/** satu tekanan geprek di detik t: ancang angkat lalu tekan; k = besar tekanan 0..1 */
const tekan = (s,t) => clamp(dip(s,t,4.6),0,1);
// SIKLUS GEPREK (koreksi pemilik film 2026-12-30): berdiri mengambil posisi =
// ayam UTUH (k=0); turun duduk menggeprek dengan pantat = ayam GEPENG (k=1);
// berdiri lagi = ayam UTUH lagi; turun duduk lagi = GEPENG lagi. Berulang.
// ts = detik kontak tiap tekanan. Ayam mulai memipih hanya saat pantat hampir
// menyentuh (t-0,06) dan kembali utuh mengikuti pinggul yang terangkat.
const siklus = (s, ts, opsi = {}) => {
  const naikA = opsi.naikA ?? 0.34, naikB = opsi.naikB ?? 0.78;
  let duduk = 0, k = 0;
  if (opsi.awalDuduk) { const [a, b] = opsi.naikAwal;
    duduk = Math.max(duduk, 1 - E(s, a, b)); k = Math.max(k, 1 - E(s, a + 0.05, b - 0.03)); }
  for (const t of ts) {
    duduk = Math.max(duduk, E(s, t - 0.48, t + 0.02) * (1 - E(s, t + naikA, t + naikB)));
    k = Math.max(k, E(s, t - 0.06, t + 0.16) * (1 - E(s, t + naikA + 0.04, t + naikB - 0.04)));
  }
  const hentak = ts.length ? Math.max(...ts.map(t => clamp(dip(s, t + 0.03, 4.5), 0, 1))) : 0;
  duduk = clamp(duduk, 0, 1);
  // py 87: pinggul turun mengikuti dudukan yang direndahkan, kontak pantat-ayam tetap pas
  return { duduk: q(duduk, 3), py: q(87 * duduk + 13 * hentak), k: q(clamp(k + 0.1 * hentak, 0, 1.12), 3) };
};
// S07 tiga hari: tiap hari berdiri-utuh lalu duduk-gepeng, potongan hari
// berikutnya kembali berdiri-utuh (siklus berulang per hari).
const siklusHari = (s, t) => { const ph = (s - t) % 0.72, duduk = E(ph, 0.04, 0.44);
  return { duduk: q(duduk, 3), py: q(87 * duduk + 8 * clamp(dip(ph, 0.45, 4.5), 0, 1)),
    k: q(clamp(E(ph, 0.36, 0.58) + 0.07 * clamp(dip(ph, 0.45, 4.5), 0, 1), 0, 1.08), 3) }; };
const campurT = (A, B, u) => A.map((v, i) => q(lerp(v, B[i], u), 1));
/** pose tokoh geprek mengikuti siklus: berdiri kaki lebar mengapit meja,
 *  tangan di sisi badan; duduk tangan bertumpu di lutut, kaki tetap lebar. */
const poseSiklus = (expr, look, facing, cyc, extra = {}, s = null) => {
  const o = { expr, duduk: cyc.duduk, py: cyc.py, nd: 7, look, facing,
    tL: campurT([356, 720, 1, 130, 650], [340, 790, 1, 150, 728], cyc.duduk),
    tR: campurT([644, 720, 1, 130, 650], [660, 790, 1, 150, 728], cyc.duduk),
    fL: [-142, 16], fR: [154, -5], ...extra };
  if (s !== null) { o.headTilt = q((o.headTilt || 0) + 2.2 * sin(s * 1.7 + cyc.py * 0.11));
    o.look = q(o.look + 0.05 * sin(s * 0.9 + cyc.py * 0.07)); o.nd = q(o.nd + 1.6 * sin(s * 1.3 + cyc.py * 0.05)); }
  return o;
};
/** tempelkan siklus ke pose dialog pz: duduk/py mengikuti siklus, kaki lebar
 *  mengapit meja, tangan gestur ikut naik bersama badan saat berdiri. */
const denganSiklus = (pose, cyc) => { const geser = 87 - cyc.py;
  const tangan = (T) => T ? [T[0], q(T[1] - geser, 1), T[2], T[3], q(T[4] - geser, 1)] : T;
  return { ...pose, duduk: cyc.duduk, py: cyc.py, fL: [-142, 16], fR: [154, -5],
    ...(pose.tL ? { tL: tangan(pose.tL) } : {}), ...(pose.tR ? { tR: tangan(pose.tR) } : {}) };
};
/** pose duduk di stasiun: tangan di lutut, kaki menekuk napak, mata ke arah look */
const poseDuduk = (expr, look, facing, py, extra = {}, s = null) => { const o = { expr, duduk:1, py, nd:7, look, facing,
  tL:[340,790,1,150,728], tR:[660,790,1,150,728], fL:[-142,14], fR:[154,-3], ...extra };  // tangan bertumpu di lutut
  if (s !== null) { o.headTilt = q((o.headTilt || 0) + 2.2 * sin(s * 1.7 + py * 0.11)); o.look = q(o.look + 0.05 * sin(s * 0.9 + py * 0.07)); o.nd = q(o.nd + 1.6 * sin(s * 1.3 + py * 0.05)); } return o; };
const cahayaSore = (pendar=1.45) => ({ ...SORE, mutu:{ pendar, sinar:0.75, neon:0.85, env:1.12 }, titik:[lampuMuka(0.75,-8.4,0.12,6)] });

function antre(s, t0, mode='antre', pos=WARGA_P) {
  const tepuk = mode === 'tepuk';
  return WARGA.map((w,i) => {
    const [x,z] = pos[i], tiba = P(s,t0+i*0.12,0.3);
    // gerak latar hidup: goyang tumpuan, kepala/mata mengikuti aksi, ekspresi berganti
    // tiap ~1,3 dtk bergiliran (memperbaiki temuan 'diam' QC), tepuk memantul seirama
    const ganti = Math.floor((s + i * 0.43) / 1.3) % 3;
    return m({ ...w, expr: tepuk ? (i%2?'nyengir':'ramah') : (['kepo','nyengir','ramah'][(i+ganti)%3]),
      L: tepuk?'clap':(i%2?'hip':'cross'), R: tepuk?'clap':(i%2?'down':'cross'),
      wa: q((tepuk?13:5)*sin(s*(tepuk?9:2.2)+i*1.7)), wb: q(-(tepuk?13:5)*sin(s*(tepuk?9:2.2)+i*1.7+0.4)),
      facing:q((x<0.7?0.34:-0.34)*tiba + 0.06*sin(s*0.8+i*2.1)), look:q((x<0.7?0.5:-0.5)*tiba + 0.09*sin(s*1.1+i*1.3)),
      headTilt:q(kepala(s,t0+i*0.12) + 2.6*sin(s*1.6+i*2.4)), nd:q(4+3*sin(s*0.9+i)),
      cr:q(4*dip(s,t0+i*0.12,6) + (tepuk?5*abs(sin(s*9+i*1.7)):2.2*sin(s*2.0+i*1.9))) }, [x,0.12,z]);
  });
}
const sariDuduk = (s, ts, expr='datar', look=0.35, facing=0.22, cyc = null) =>
  rig(s, SARI, poseSiklus(expr, look + 0.06 * sin(s * 0.85), facing, cyc || siklus(s, ts), { headTilt:kepala(s,ts[0]) }, s), dudukP(1));

const N = {
  // S01 0,00-3,60 HOOK "Di gang ini, ayam geprek digeprek pakai pantat."
  // Dekat: ayam di cobek beralas daun pisang, Bu Sari duduk menekannya, label AYAM GEPREK terbaca.
  S01:(f,l,s)=>{ const t=a('S01'), ts=[t+1.05,t+2.35]; return adegan(s,[ST_X[0],0.95,ST_Z+0.2],[
    sariDuduk(s,ts,s<t+2.55?'datar':'ramah',0.15,0.1),
    ...TX('GEPREK!', [0.42,1.68,ST_Z+0.4], 0.17, '#ffd23a', s-(t+1.08), 0.7),
    ...TX('GEPREK!', [-0.88,1.28,ST_Z+0.4], 0.25, '#ff6a4a', s-(t+2.38), 0.7),
  ],{...LOK,...bunga(1.45,0.28,-5.7,0.3,0.5)},{geprek:[siklus(s,ts).k,0,0],shake:kick(s,t+1.08,0.01,0.35),keys:[
    [t,[-1.05,1.28,-5.05],[-0.02,0.72,ST_Z+0.25],46,2],[t+1.0,[-1.0,1.3,-5.18],[-0.02,0.74,ST_Z+0.25],46,1,'halus'],
    [t+1.16,[-0.94,1.33,-5.32],[-0.02,0.76,ST_Z+0.25],45,-2,'snap'],[t+3.6,[-0.98,1.36,-5.42],[-0.02,0.78,ST_Z+0.25],45,-1,'lin']]}); },

  // S02 3,60-4,93 MONTASE "Bukan satu warung." Warung Mbak Yu, penjual duduk geprek, antrean terlihat.
  S02:(f,l,s)=>{ const t=a('S02'), ts=[t+0.55]; return adegan(s,[0.75,1.05,ST_Z],[
    rig(s,YU,poseSiklus('ramah',0.3,0.2,siklus(s,ts),{},s),dudukP(2)),
    ...antre(s,t-0.6),
    ...TX('GEPREK!', [1.18,1.02,ST_Z+0.95], 0.2, '#ffd23a', s-(t+0.58), 0.62),
  ],{...LEBAR,warungSari:undefined,warungYu:WARUNG.warungSari},{geprek:[0,siklus(s,ts).k,0],shake:kick(s,t+0.58,0.009,0.3),keys:[
    [t,[-0.05,1.64,-2.5],[0.72,1.05,ST_Z],56,2],[t+1.33,[0.05,1.68,-2.68],[0.72,1.05,ST_Z],56,1,'lin']]}); },

  // S03 4,93-6,27 MONTASE "Semua warung." Warung Pak De, pola yang sama, banner biru.
  S03:(f,l,s)=>{ const t=a('S03'), ts=[t+0.55]; return adegan(s,[0.75,1.05,ST_Z],[
    rig(s,DE,poseSiklus('nyengir',-0.3,-0.2,siklus(s,ts),{},s),dudukP(2)),
    ...antre(s,t-0.6),
    ...TX('GEPREK!', [-0.1,1.32,ST_Z+0.95], 0.28, '#ffd23a', s-(t+0.58), 0.62),
  ],{...LEBAR,warungSari:undefined,warungDe:WARUNG.warungSari},{geprek:[0,siklus(s,ts).k,0],shake:kick(s,t+0.58,0.009,0.3),keys:[
    [t,[1.45,1.64,-2.5],[0.78,1.05,ST_Z],56,-2],[t+1.33,[1.35,1.68,-2.68],[0.78,1.05,ST_Z],56,-1,'lin']]}); },

  // S04 6,27-9,93 "Yang paling ramai justru warung ibuku, Bu Sari." Lebar: semua warga + motor terlihat.
  S04:(f,l,s)=>{ const t=a('S04'), ts=[t+1.3,t+2.7]; return adegan(s,[0.55,1.05,ST_Z],[
    sariDuduk(s,ts,'ramah',0.4,0.25),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'bingung',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.6,facing:-0.4,nd:10,ikut:0.55}],
      [t+1.35,{expr:'panikDimas',tL:[356,640,1,140,600],tR:[650,640,1,156,600],look:-0.85,facing:-0.6,nd:14,headTilt:kepala(s,t+1.38),ikut:0.55},0.3],
      [t+2.75,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.7,facing:-0.5,nd:10,ikut:0.55},0.45]]),[0.42,0.12,-7.9]),
    ...antre(s,t+0.15),
  ],LEBAR,{geprek:[siklus(s,ts).k,0,0],ap:0.0007,keys:[
    [t,[1.55,1.66,-3.95],[0.75,1.05,ST_Z],52,-1],[t+0.4,[0.52,1.82,-2.85],[0.52,0.96,ST_Z],55,1,'snap'],
    [t+3.67,[0.52,1.84,-3.0],[0.52,0.96,ST_Z],55,0,'lin']]}); },

  // S05 9,93-13,27 "Aku tanya, Bu, itu ayam digeprek pakai apa?" Mata Dimas: ayam -> Bu Sari.
  S05:(f,l,s)=>{ const t=a('S05'), ts=[t+2.5]; return adegan(s,[-0.05,1.12,ST_Z+0.25],[
    sariDuduk(s,ts,'datar',0.55,0.38),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'bingung',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.75,facing:-0.55,nd:16,ikut:0.5}],
      [t+1.15,{expr:'talk',open:0.4,tL:[386,690,1,112,632],tR:[350,590,1,52,664],look:-0.9,facing:-0.65,nd:6,ikut:0.5},0.3],
      [t+2.3,{expr:'panikDimas',tL:[356,612,1,140,574],tR:[342,572,1,48,650],look:-0.95,facing:-0.7,nd:2,headTilt:kepala(s,t+2.34),ikut:0.5},0.34]]),[0.42,0.12,-7.9]),
    ...balon('BU, ITU AYAM\nDIGEPREK PAKAI APA?', [0.1,2.14,-8.05], 0.42, s-(t+1.2), {n:1+Math.floor(Math.max(0,s-(t+1.2))/0.24),f:-0.5}),
  ],LOK,{geprek:[siklus(s,ts).k,0,0],keys:[
    [t,[0.62,1.84,-3.0],[0.62,0.96,ST_Z],55,0],[t+0.35,[-0.52,1.48,-4.3],[0.16,1.0,ST_Z+0.4],47,2,'snap'],
    [t+3.33,[-0.57,1.52,-4.5],[0.16,1.0,ST_Z+0.4],47,1,'lin']]}); },

  // S06 13,27-16,13 "Bu Sari jawab datar, Pantat." Jeda, lalu balon satu kata; Dimas melongo.
  S06:(f,l,s)=>{ const t=a('S06'); return adegan(s,[-0.3,1.12,ST_Z+0.25],[
    rig(s,SARI,denganSiklus(pz(s,[
      [t,{expr:'datar',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.7,facing:0.5,nd:3,ikut:0.45}],
      [t+1.55,{expr:'datar',open:0.32,duduk:1,py:62,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.75,facing:0.55,nd:0,headTilt:-3,ikut:0.45},0.24],
      [t+2.25,{expr:'datar',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.7,facing:0.5,nd:5,ikut:0.45},0.4]]),siklus(s,[t+1.6])),dudukP(1)),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.85,facing:-0.6,nd:4,ikut:0.55}],
      [t+1.62,{expr:'melongo',tL:[340,600,1,156,566],tR:[662,600,1,166,566],look:-0.9,facing:-0.65,nd:-2,headTilt:kepala(s,t+1.66),ikut:0.55},0.22],
      [t+2.45,{expr:'panikDimas',tL:[356,640,1,140,600],tR:[650,640,1,156,600],look:-0.85,facing:-0.6,nd:6,ikut:0.55},0.4]]),[0.48,0.12,-7.95]),
    ...balon('PANTAT.', [-0.02,2.12,ST_Z+0.45], 0.48, s-(t+1.58), {n:1,f:0.35}),
    ...TX('...', [0.4,2.14,-7.6], 0.36, '#ffffff', s-(t+0.7), 0.75),
  ],LOK,{geprek:[siklus(s,[t+1.6]).k,0,0],shake:kick(s,t+1.62,0.008,0.3),keys:[
    [t,[-0.52,1.52,-4.25],[0.18,1.0,ST_Z+0.4],47,1],[t+1.55,[-0.62,1.42,-4.65],[0.14,0.98,ST_Z+0.4],46,-1,'halus'],
    [t+2.87,[-0.66,1.45,-4.8],[0.14,0.98,ST_Z+0.4],46,-1,'lin']]}); },

  // S07 16,13-19,47 "Aku protes tiap hari." Tiga hari, Dimas menunjuk makin lemas.
  S07:(f,l,s)=>{ const t=a('S07'), hari=1+Math.min(2,Math.floor((s-t)/0.72)), ts=[t+0.42,t+1.14,t+1.86];
    return adegan(s,[-0.05,1.12,ST_Z+0.25],[
      sariDuduk(s,ts,hari<3?'datar':'ramah',0.5,0.35,siklusHari(s,t)),
      rig(s,DIMAS,pz(s,[
        [t,{expr:'panikDimas',tL:[386,690,1,112,632],tR:[342,572,1,48,650],look:-0.9,facing:-0.65,nd:4,ikut:0.5}],
        [t+0.72,{expr:'bingung',tL:[348,566,1,152,648],tR:[350,590,1,52,664],look:-0.85,facing:-0.6,nd:8,headTilt:6,ikut:0.5},0.24],
        [t+1.44,{expr:'pasrah',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.7,facing:-0.5,nd:16,headTilt:9,ikut:0.5},0.36]]),DIMAS_P),
      ...TX('HARI-' + hari, [0.08,2.14,-8.0], 0.28, '#ffffff', s-(t+(hari-1)*0.72+0.04), 0.62),
      ...TX('GEPREK!', [-0.85,1.42,ST_Z+0.4], 0.24, '#ffd23a', s-(t+0.45), 0.5),
      ...TX('GEPREK!', [0.95,1.42,ST_Z+0.4], 0.24, '#ff6a4a', s-(t+1.17), 0.5),
      ...TX('GEPREK!', [-0.85,1.42,ST_Z+0.4], 0.28, '#ffd23a', s-(t+1.89), 0.55),
    ],LOK,{geprek:[siklusHari(s,t).k,0,0],shake:kick(s,t+1.89,0.008,0.3),keys:[
      [t,[-0.66,1.45,-4.8],[0.14,0.98,ST_Z+0.4],46,-1],[t+0.3,[0.82,1.45,-4.25],[0.08,1.0,ST_Z+0.4],46,2,'snap'],
      [t+0.78,[0.86,1.47,-4.35],[0.08,1.0,ST_Z+0.4],46,-2,'snap'],[t+1.5,[0.9,1.49,-4.45],[0.08,1.0,ST_Z+0.4],46,1,'snap'],
      [t+2.2,[0.92,1.5,-4.5],[0.08,1.0,ST_Z+0.4],46,1,'lin']]}); },

  // S08 19,47-22,47 "Bu Sari tetap duduk. Ayamnya tetap geprek." Dekat cobek, tekanan berirama.
  S08:(f,l,s)=>{ const t=a('S08'), ts=[t+0.75,t+1.85]; return adegan(s,[ST_X[0],0.95,ST_Z+0.2],[
    sariDuduk(s,ts,s<t+1.8?'datar':'ramah',0.2,0.14),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'pasrah',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.7,facing:-0.5,nd:14,ikut:0.5}],
      [t+1.9,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.8,facing:-0.55,nd:8,headTilt:kepala(s,t+1.94),ikut:0.5},0.34]]),DIMAS_P),
    ...TX('GEPREK!', [0.88,1.3,ST_Z+0.4], 0.26, '#ffd23a', s-(t+0.78), 0.66),
    ...TX('GEPREK!', [0.05,1.62,ST_Z+1.3], 0.23, '#ff6a4a', s-(t+1.88), 0.66),
  ],LOK,{geprek:[siklus(s,ts).k,0,0],shake:kick(s,t+1.88,0.01,0.35),keys:[
    [t,[0.92,1.5,-4.5],[0.08,1.0,ST_Z+0.4],46,1],[t+0.32,[-1.02,1.3,-5.0],[0.14,0.76,ST_Z+0.3],46,-2,'snap'],
    [t+3.0,[-1.08,1.34,-5.2],[0.14,0.78,ST_Z+0.3],46,-1,'lin']]}); },

  // S09 22,47-25,80 "Sampai antrean panjang, dan Bu Sari memanggilku." Semua warga terlihat.
  S09:(f,l,s)=>{ const t=a('S09'), ts=[t+1.1,t+2.45]; return adegan(s,[0.55,1.05,ST_Z],[
    sariDuduk(s,ts,'ramah',0.65,0.45),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.8,facing:-0.55,nd:8,ikut:0.55}],
      [t+2.5,{expr:'kepo',tL:[398,712,0,98,640],tR:[604,640,1,140,600],look:-0.9,facing:-0.65,nd:2,headTilt:kepala(s,t+2.54),ikut:0.55},0.28]]),DIMAS_P),
    ...antre(s,t+0.1),
  ],LEBAR,{geprek:[siklus(s,ts).k,0,0],ap:0.0007,keys:[
    [t,[-1.18,1.36,-4.5],[0.14,0.88,ST_Z+0.3],46,-1],[t+0.42,[0.62,1.82,-2.85],[0.62,0.96,ST_Z],55,1,'snap'],
    [t+3.33,[0.62,1.84,-3.0],[0.62,0.96,ST_Z],55,0,'lin']]}); },

  // S10 25,80-27,93 "Mas, bantu Ibu." Bu Sari menunjuk stasiun kosong di tengah.
  S10:(f,l,s)=>{ const t=a('S10'); return adegan(s,[0.1,1.12,ST_Z+0.25],[
    rig(s,SARI,denganSiklus(pz(s,[
      [t,{expr:'ramah',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.75,facing:0.55,nd:2,ikut:0.45}],
      [t+0.28,{expr:'talk',open:0.42,duduk:1,py:58,tL:[366,708,1,126,650],tR:[668,572,1,168,652],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:0,headTilt:-4,ikut:0.45},0.26],
      [t+1.35,{expr:'ramah',duduk:1,py:60,tL:[366,708,1,126,650],tR:[660,596,1,164,668],fL:[-142,16],fR:[154,-5],look:0.8,facing:0.58,nd:4,ikut:0.45},0.42]]),siklus(s,[t+1.65])),dudukP(1)),
    rig(s,DIMAS,pz(s,[
      [t,{expr:'kepo',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.85,facing:-0.6,nd:2,ikut:0.55}],
      [t+0.5,{expr:'panikDimas',tL:[356,612,1,140,574],tR:[650,612,1,156,574],look:0.55,facing:0.4,nd:10,headTilt:kepala(s,t+0.54),ikut:0.55},0.28],
      [t+1.5,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:0.7,facing:0.5,nd:14,ikut:0.55},0.42]]),DIMAS_P),
    ...balon('MAS, BANTU IBU.', [0.06,2.16,ST_Z+0.5], 0.46, s-(t+0.32), {n:1+Math.floor(Math.max(0,s-(t+0.32))/0.26),f:0.3}),
  ],LOK,{geprek:[siklus(s,[t+1.65]).k,0,0],keys:[
    [t,[0.62,1.84,-3.0],[0.62,0.96,ST_Z],55,0],[t+0.34,[-0.5,1.45,-4.6],[0.15,1.0,ST_Z+0.4],46,-2,'snap'],
    [t+2.13,[-0.56,1.5,-4.8],[0.15,1.0,ST_Z+0.4],46,-1,'lin']]}); },

  // S11 27,93-31,60 "Aku duduk. Sekali. Ayamnya langsung geprek."
  // Rig berdiri -> ragu -> duduk sekali di stasiun tengah, ayam langsung memipih.
  S11:(f,l,s)=>{ const t=a('S11'), dudukT=t+2.05, u=E(s,t+1.55,dudukT);
    const px=lerp(DIMAS_P[0],ST_X[1],u), pz2=lerp(DIMAS_P[2],ST_Z+0.30,u), ts=[dudukT+0.12];
    return adegan(s,[0.62,1.05,ST_Z+0.25],[
      sariDuduk(s,[t+2.9],'ramah',0.8,0.6),
      rig(s,DIMAS,pz(s,[
        [t,{expr:'bingung',duduk:0,py:0,tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:0.65,facing:0.45,nd:14,ikut:0.5}],
        [t+1.05,{expr:'panikDimas',duduk:0,py:6,tL:[340,600,1,156,566],tR:[662,600,1,166,566],look:0.5,facing:0.35,nd:18,ikut:0.5},0.34],
        [dudukT,{expr:'melongo',duduk:1,py:44,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0,facing:0,nd:12,ikut:0.6},0.42],
        [t+3.05,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0,facing:0,nd:2,headTilt:kepala(s,t+3.1),ikut:0.75},0.42]]),[q(px,3),0.12,q(pz2,3)]),
      ...antre(s,t-1.2,s>dudukT+0.28?'tepuk':'antre',WARGA_DEKAT),
      ...TX('GEPREK!', [1.28,1.52,ST_Z+0.4], 0.24, '#ffd23a', s-(dudukT+0.14), 0.85),
    ],{...LEBAR,motorA:undefined},{geprek:[siklus(s,[t+2.9]).k,siklus(s,[dudukT+0.12]).k,0],shake:kick(s,dudukT+0.14,0.014,0.4),keys:[
      [t,[-0.56,1.5,-4.8],[0.15,1.0,ST_Z+0.4],46,-1],[t+0.4,[0.1,1.5,-4.4],[0.55,0.98,ST_Z+0.35],47,1,'snap'],
      [dudukT+0.16,[0.18,1.46,-4.45],[0.55,0.95,ST_Z+0.35],47,-2,'snap'],[t+3.67,[0.22,1.5,-4.65],[0.55,0.96,ST_Z+0.35],47,-1,'lin']]}); },

  // S12 31,60-34,27 "Pas banget, Laras datang." Laras masuk dari kanan, Dimas masih duduk.
  S12:(f,l,s)=>{ const t=a('S12'), x=kv(s,[[t,3.35],[t+1.5,2.02,'out'],[t+2.67,1.94,'lin']]), j=JL(s,1.15,1);
    return adegan(s,[1.0,1.02,ST_Z+0.35],[
      sariDuduk(s,[t+1.9],'ramah',0.85,0.65),
      rig(s,DIMAS,denganSiklus(pz(s,[
        [t,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.3,facing:0.22,nd:4,ikut:0.45}],
        [t+0.85,{expr:'melongo',duduk:1,py:62,tL:[348,700,1,140,660],tR:[652,700,1,140,660],fL:[-142,16],fR:[154,-5],look:0.9,facing:0.66,nd:-2,headTilt:kepala(s,t+0.9),ikut:0.45},0.24],
        [t+1.9,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:2,ikut:0.45},0.4]]),siklus(s,[t+1.9],{awalDuduk:1,naikAwal:[t+0.55,t+1.0]})),dudukP(2)),
      rig(s,LARAS,pz(s,[
        [t,{expr:'ramah',tL:[398,712,0,98,640],tR:[604,712,0,98,640],look:-0.55,facing:-0.4,jln:q(s*7.5),ljk:1,lat:-0.75,ikut:0.4}],
        [t+1.55,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.85,facing:-0.6,nd:8,headTilt:kepala(s,t+1.6),ikut:0.4},0.32]]),[q(x,3),0.12,LARAS_P[2]]),
    ] ,{...LOK,papanMenu:undefined,motorA:undefined},{geprek:[siklus(s,[t+1.9]).k,siklus(s,[t+1.9],{awalDuduk:1,naikAwal:[t+0.55,t+1.0]}).k,0],keys:[
      [t,[0.22,1.5,-4.65],[0.55,0.96,ST_Z+0.35],47,-1],[t+0.36,[0.78,1.62,-2.35],[0.98,1.0,ST_Z+0.35],54,2,'snap'],
      [t+2.67,[0.82,1.66,-2.55],[0.98,1.0,ST_Z+0.35],54,1,'lin']]}); },

  // S13 34,27-37,27 "Dia tanya, Kamu geprek ayam pakai apa?" Callback peran bertukar.
  S13:(f,l,s)=>{ const t=a('S13'); return adegan(s,[1.0,1.02,ST_Z+0.35],[
    sariDuduk(s,[t+1.9],'datar',0.85,0.62),
    rig(s,DIMAS,denganSiklus(pz(s,[
      [t,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:2,ikut:0.45}],
      [t+0.9,{expr:'panikDimas',duduk:1,py:60,tL:[348,700,1,140,660],tR:[652,700,1,140,660],fL:[-142,16],fR:[154,-5],look:0.9,facing:0.66,nd:6,headTilt:kepala(s,t+0.95),ikut:0.45},0.28],
      [t+2.2,{expr:'datar',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.88,facing:0.65,nd:5,ikut:0.45},0.4]]),siklus(s,[t+1.9])),dudukP(2)),
    rig(s,LARAS,pz(s,[
      [t,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.85,facing:-0.6,nd:8,ikut:0.45}],
      [t+0.85,{expr:'talk',open:0.4,tL:[350,586,1,52,662],tR:[622,690,1,124,632],look:-0.92,facing:-0.68,nd:4,ikut:0.45},0.3],
      [t+2.15,{expr:'kepo',open:0,tL:[356,640,1,140,600],tR:[650,640,1,156,600],look:-0.9,facing:-0.65,nd:6,headTilt:kepala(s,t+2.2),ikut:0.45},0.36]]),LARAS_P),
    ...balon('KAMU GEPREK AYAM\nPAKAI APA?', [1.42,2.2,-8.0], 0.52, s-(t+0.9), {n:1+Math.floor(Math.max(0,s-(t+0.9))/0.24),f:-0.45}),
  ] ,{...LOK,papanMenu:undefined,motorA:undefined},{geprek:[siklus(s,[t+1.9]).k,siklus(s,[t+1.9]).k,0],keys:[
    [t,[0.82,1.66,-2.55],[0.98,1.0,ST_Z+0.35],54,1],[t+0.34,[0.86,1.62,-2.7],[0.98,1.01,ST_Z+0.35],53,-2,'snap'],
    [t+3.0,[0.88,1.66,-2.9],[0.98,1.01,ST_Z+0.35],53,-1,'lin']]}); },

  // S14 37,27-40,00 "Aku jawab datar, Pantat." Jeda yang sama, Laras melongo.
  S14:(f,l,s)=>{ const t=a('S14'); return adegan(s,[1.0,1.02,ST_Z+0.35],[
    sariDuduk(s,[t+2.3],'datar',0.85,0.62),
    rig(s,DIMAS,denganSiklus(pz(s,[
      [t,{expr:'bingung',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:5,ikut:0.5}],
      [t+1.35,{expr:'datar',open:0.32,duduk:1,py:62,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.88,facing:0.65,nd:0,headTilt:-3,ikut:0.5},0.24],
      [t+2.05,{expr:'datar',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:6,ikut:0.5},0.4]]),siklus(s,[t+2.45],{awalDuduk:1,naikAwal:[t+1.75,t+2.15]})),dudukP(2)),
    rig(s,LARAS,pz(s,[
      [t,{expr:'kepo',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.9,facing:-0.65,nd:6,ikut:0.5}],
      [t+1.42,{expr:'melongo',tL:[340,600,1,156,566],tR:[662,600,1,166,566],look:-0.92,facing:-0.68,nd:-2,headTilt:kepala(s,t+1.46),ikut:0.5},0.22],
      [t+2.3,{expr:'bingung',tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.85,facing:-0.6,nd:10,ikut:0.5},0.4]]),LARAS_P),
    ...balon('PANTAT.', [0.76,2.18,ST_Z+0.45], 0.48, s-(t+1.38), {n:1,f:0.4}),
    ...TX('...', [2.02,2.2,-7.7], 0.36, '#ffffff', s-(t+0.55), 0.7),
  ] ,{...LOK,papanMenu:undefined,motorA:undefined},{geprek:[siklus(s,[t+2.3]).k,siklus(s,[t+2.45],{awalDuduk:1,naikAwal:[t+1.75,t+2.15]}).k,0],shake:kick(s,t+1.42,0.008,0.3),keys:[
    [t,[0.88,1.66,-2.9],[0.98,1.01,ST_Z+0.35],53,-1],[t+1.35,[0.84,1.58,-3.3],[0.97,1.0,ST_Z+0.35],52,1,'halus'],
    [t+2.73,[0.82,1.61,-3.5],[0.97,1.0,ST_Z+0.35],52,1,'lin']]}); },

  // S15 40,00-43,60 "Laras diam. Lalu ikut duduk." Diam, ambil posisi, duduk di stasiun kanan.
  S15:(f,l,s)=>{ const t=a('S15'), dudukT=t+2.85, u=E(s,t+2.15,dudukT);
    const px=lerp(LARAS_P[0],ST_X[2],u), pz2=lerp(LARAS_P[2],ST_Z+0.30,u);
    return adegan(s,[1.02,1.0,ST_Z+0.35],[
      sariDuduk(s,[dudukT+0.12],'ramah',0.85,0.62),
      rig(s,DIMAS,denganSiklus(pz(s,[
        [t,{expr:'datar',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:5,ikut:0.5}],
        [t+1.6,{expr:'kepo',duduk:1,py:58,tL:[348,720,1,136,676],tR:[652,720,1,136,676],fL:[-142,16],fR:[154,-5],look:0.9,facing:0.66,nd:8,ikut:0.5},0.36],
        [dudukT+0.15,{expr:'nyengir',duduk:1,py:62,tL:[344,660,1,152,620],tR:[656,660,1,152,620],fL:[-142,16],fR:[154,-5],look:0.85,facing:0.62,nd:0,headTilt:kepala(s,dudukT+0.2),ikut:0.5},0.26],
        [t+3.35,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0.8,facing:0.6,nd:3,ikut:0.5},0.4]]),siklus(s,[dudukT+0.12],{awalDuduk:1,naikAwal:[t+0.7,t+1.15]})),dudukP(2)),
      rig(s,LARAS,{...pz(s,[
        [t,{expr:'bingung',duduk:0,py:0,tL:[386,690,1,112,632],tR:[622,690,1,124,632],look:-0.85,facing:-0.6,nd:12,ikut:0.45}],
        [t+1.55,{expr:'kepo',duduk:0,py:5,tL:[356,612,1,140,574],tR:[650,612,1,156,574],look:0.35,facing:0.25,nd:16,ikut:0.45},0.36],
        [dudukT,{expr:'melongo',duduk:1,py:44,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:-0.4,facing:-0.3,nd:12,ikut:0.55},0.42],
        [t+3.35,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:-0.55,facing:-0.4,nd:2,headTilt:kepala(s,t+3.4),ikut:0.65},0.4]]),...(u>0.02&&u<0.72?{jln:q(s*7.5,2),lat:-0.55}:{})},[q(px,3),0.12,q(pz2,3)]),
      ...TX('GEPREK!', [1.62,1.54,ST_Z+0.4], 0.25, '#ffd23a', s-(dudukT+0.14), 0.8),
    ] ,{...LOK,papanMenu:undefined,motorA:undefined},{geprek:[siklus(s,[dudukT+0.12]).k,siklus(s,[dudukT+0.12],{awalDuduk:1,naikAwal:[t+0.7,t+1.15]}).k,siklus(s,[dudukT+0.12]).k],shake:kick(s,dudukT+0.14,0.012,0.4),keys:[
      [t,[0.82,1.61,-3.5],[0.97,1.0,ST_Z+0.35],52,1],[t+0.4,[0.88,1.62,-2.85],[0.98,1.0,ST_Z+0.35],53,-1,'snap'],
      [t+3.6,[0.92,1.66,-3.05],[0.98,1.0,ST_Z+0.35],53,-1,'lin']]}); },

  // S16 43,60-47,47 "Sekarang kami bertiga geprek ayam bareng." Serempak, bloom lampu warung sore.
  S16:(f,l,s)=>{ const t=a('S16'), ts=[t+1.15,t+2.55];
    return adegan(s,[0.75,1.0,ST_Z+0.2],[
      rig(s,SARI,poseSiklus('ramah',0.25,0.16,siklus(s,ts),{nd:4},s),dudukP(1)),
      rig(s,DIMAS,poseSiklus('nyengir',0,0,siklus(s,ts),{nd:4,ikut:0.65},s),dudukP(2)),
      rig(s,LARAS,poseSiklus('nyengir',-0.25,-0.16,siklus(s,ts),{nd:4,ikut:0.55},s),dudukP(3)),
      ...antre(s,t-0.8,'tepuk'),
      ...TX('GEPREK!', [0.75,2.32,ST_Z+0.4], 0.42, '#ffd23a', s-(t+1.18), 0.9),
      ...TX('GEPREK!', [0.75,2.32,ST_Z+0.4], 0.42, '#ff6a4a', s-(t+2.58), 0.95),
    ],LEBAR,{geprek:[siklus(s,ts).k,siklus(s,ts).k,siklus(s,ts).k],malam:0.45,light:cahayaSore(0.55),ap:0.0007,
      shake:kick(s,t+2.58,0.012,0.4),keys:[
      [t,[0.92,1.66,-3.05],[0.98,1.0,ST_Z+0.35],53,-1],[t+0.45,[0.52,1.82,-2.85],[0.52,0.96,ST_Z],55,1,'snap'],
      [t+3.87,[0.52,1.84,-3.0],[0.52,0.96,ST_Z],55,0,'lin']]}); },

  // S17 47,47-51,13 "Di gangmu, ayam geprek digeprek pakai apa?" Dimas tatap kamera, eye tracking.
  S17:(f,l,s)=>{ const t=a('S17'), ts=[t+1.75];
    return adegan(s,[0.75,1.18,ST_Z+0.28],[
      rig(s,SARI,poseSiklus('ramah',0.35,0.24,siklus(s,ts),{nd:2,ikut:0.7},s),dudukP(1)),
      rig(s,DIMAS,denganSiklus(pz(s,[
        [t,{expr:'nyengir',duduk:1,py:60,tL:[362,812,1,122,738],tR:[638,812,1,122,738],fL:[-142,16],fR:[154,-5],look:0,facing:0,nd:0,ikut:1}],
        [t+0.35,{expr:'talk',open:0.42,duduk:1,py:60,tL:[340,660,1,140,700],tR:[660,660,1,140,700],fL:[-142,16],fR:[154,-5],look:0,facing:0,nd:-2,headTilt:-4,ikut:1},0.3],
        [t+2.55,{expr:'nyengir',duduk:1,py:60,tL:[344,632,1,156,700],tR:[658,632,1,156,700],fL:[-142,16],fR:[154,-5],look:0,facing:0,nd:0,headTilt:3,ikut:1},0.45]]),siklus(s,ts)),dudukP(2)),
      rig(s,LARAS,poseSiklus('ramah',-0.35,-0.24,siklus(s,ts),{nd:2,ikut:0.7},s),dudukP(3)),
      ...antre(s,t-0.6,'tepuk',WARGA_DEKAT),
    ],{...LEBAR,motorA:undefined},{geprek:[siklus(s,ts).k,siklus(s,ts).k,siklus(s,ts).k],malam:1.0,light:cahayaSore(1.55),keys:[
      [t,[0.62,1.84,-3.0],[0.62,0.96,ST_Z],55,0],[t+0.4,[0.42,1.55,-3.65],[0.74,1.04,ST_Z+0.35],50,2,'snap'],
      [t+3.67,[0.38,1.6,-3.85],[0.74,1.04,ST_Z+0.35],50,1,'lin']]}); },

  // S18 51,13-53,83 Penutup: bertiga serempak sekali lagi, semua tepuk, motor + warung terlihat.
  S18:(f,l,s)=>{ const t=a('S18'), ts=[t+0.85];
    return adegan(s,[0.62,1.05,ST_Z+0.2],[
      rig(s,SARI,poseSiklus('ramah',0.2,0.14,siklus(s,ts),{nd:2,ikut:0.75},s),dudukP(1)),
      rig(s,DIMAS,poseSiklus('nyengir',0,0,siklus(s,ts),{nd:0,ikut:1},s),dudukP(2)),
      rig(s,LARAS,poseSiklus('nyengir',-0.2,-0.14,siklus(s,ts),{nd:2,ikut:0.75},s),dudukP(3)),
      ...antre(s,t-0.7,'tepuk'),
      ...TX('GEPREK!', [0.75,2.34,ST_Z+0.4], 0.46, '#ffd23a', s-(t+0.88), 1.35),
    ],LEBAR,{geprek:[siklus(s,ts).k,siklus(s,ts).k,siklus(s,ts).k],malam:0.6,light:cahayaSore(0.65),ap:0.0007,
      shake:kick(s,t+0.88,0.012,0.4),keys:[
      [t,[0.38,1.6,-3.85],[0.74,1.04,ST_Z+0.35],50,1],[t+0.45,[0.52,1.82,-2.85],[0.52,0.96,ST_Z],55,-1,'snap'],
      [t+2.7,[0.52,1.84,-3.0],[0.52,0.96,ST_Z],55,0,'lin']]}); },
};

const LAIN = {
  THUMB: () => adegan(0,[0.75,1.1,ST_Z+0.3],[
    rig(0,SARI,{...poseDuduk('datar',0.3,0.2,87,{nd:2,hid:0,blink:0}),na:1},dudukP(1)),
    rig(0,DIMAS,{...poseDuduk('nyengir',0,0,87,{nd:0,hid:0,blink:0}),na:1},dudukP(2)),
    rig(0,LARAS,{...poseDuduk('nyengir',-0.3,-0.2,87,{nd:2,hid:0,blink:0}),na:1},dudukP(3)),
    ...antre(0,-1,'tepuk'),
  ],LEBAR,{geprek:[0.85,0.85,0.85],malam:1.0,light:cahayaSore(1.6),ap:0.0008,hand:0,camP:[0.75,1.82,-2.85],fov:52,roll:-2}),
  DIMAS: potret({...DIMAS,expr:'nyengir',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  DIMAS_BELAKANG: potret(Bk({...DIMAS,expr:'sad'}),[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  SARI: potret({...SARI,expr:'datar',L:'down',R:'serve',hl:'lapSari'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  LARAS: potret({...LARAS,expr:'ramah',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  LARAS_BELAKANG: potret(Bk({...LARAS,expr:'ramah'}),[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  YU: potret({...YU,expr:'ramah',L:'down',R:'serve'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  DE: potret({...DE,expr:'nyengir',L:'hip',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA1: potret({...WARGA[0],expr:'ramah',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA2: potret({...WARGA[1],expr:'kepo',L:'hip',R:'down'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA3: potret({...WARGA[2],expr:'nyengir',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA4: potret({...WARGA[3],expr:'ramah',L:'cross',R:'cross'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA5: potret({...WARGA[4],expr:'santai',L:'down',R:'hip'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
  WARGA6: potret({...WARGA[5],expr:'ramah',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,malam:0.35,geprek:[0,0,0]}}),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya:PAGI, lain:LAIN });

// cast.js — gambar khusus "Di Gang Ini Ayam Geprek Digeprek Pakai Pantat".
// Dimas dipertahankan persis dari tokoh-utama.txt (kaos daun hijau, celana pendek
// cokelat, sandal jepit, rambut belah tengah rb 'B'); Bu Sari sama seperti film
// sebelumnya; Laras tokoh baru (bob sebahu + bando kuning, kaos bunga merah muda,
// celana panjang jeans, sepatu kets merah muda) — definisi ini dipakai konsisten
// di semua shot lewat objek LARAS di story.js.
//
// Duduk bersendi: pose rig memakai o.duduk 0..1 (0 berdiri, 1 duduk penuh di
// stasiun geprek) dan o.py (pinggul naik/turun). Hook celana di bawah menekuk
// lutut mengikuti o.duduk dan menaruh sandal/sepatu tepat di lantai kanvas
// (y 978 sesudah translasi py), jadi kaki tidak melayang dan tidak menembus meja.

// Titik telapak Dimas: diam di x+-50, berjalan mengikuti fase jln/step + arah lat.
const telapakDimas = (x, o, s) => {
  const f = (o.jln ?? o.step), lat = o.lat || 0, k = o.ljk ?? 1;
  if (f === undefined) return [x + s * 50, 978];
  const ph = f + (s > 0 ? Math.PI : 0), up = Math.max(0, Math.sin(ph)) * 46 * k;
  return [x + s * 44 * (1 - 0.6 * Math.abs(lat)) + lat * -54 * Math.cos(ph) * k, 978 - up];
};
const sandalDimas = (p, u, v, s, o) => {
  const K = o.skin || "#d99a6c", G = "#2fa35a";
  p.poly(rrect(u - 48, v - 14, u + 48, v + 4, 8), "#fff6e6", 9);
  p.stroke([[u - 42, v + 1], [u + 42, v + 1]], 6, G);
  p.poly([...curve([u - 38, v - 14], [u - 38, v - 52], [u - 14, v - 66], 8), ...curve([u + 14, v - 66], [u + 38, v - 52], [u + 38, v - 14], 8)], K, 10);
  [[-27, 13], [-8, 10], [9, 9.5], [25, 9]].forEach(([a, r]) => p.ell(u + (s > 0 ? a : -a), v - 18, r, r, K, 6));
  const t = u + (s > 0 ? -17 : 17);
  for (const [w, c] of [[19, INK], [10, G]]) {
    p.stroke(curve([t, v - 22], [u - 22, v - 40], [u - 36, v - 40], 7), w, c);
    p.stroke(curve([t, v - 22], [u + 18, v - 44], [u + 36, v - 40], 7), w, c);
  }
};
const campur = (a, b, k) => a + (b - a) * k;

/** Celana pendek cokelat + sandal Dimas. o.duduk 0..1 menekuk lutut saat duduk
 *  di stasiun geprek: paha ke depan-samping, betis turun, sandal tetap napak. */
HOOK.celanaDimas = (p, x, o) => {
  const duduk = Math.max(0, Math.min(1, o.duduk || 0)), lantai = 978 - (o.py || 0);
  for (const s of [-1, 1]) {
    const [u0, v0] = telapakDimas(x, o, s);
    const adaF = (s < 0 ? o.fL : o.fR) ? 1 : 0, b = Math.max(duduk, adaF * 0.78);
    const u = campur(u0, x + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[0] : o.fR[0]) : s * 148), Math.max(duduk, adaF)), v = campur(v0, lantai + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[1] : o.fR[1]) : 0), b);
    const jlnPh = (o.jln ?? o.step), angkat = jlnPh === undefined ? 0 : Math.max(0, Math.sin(jlnPh + (s > 0 ? Math.PI : 0)));
    const lutut = jlnPh !== undefined && duduk < 0.5 ? [(x + s * 44 + u0) / 2 + (o.lat || 0) * 62 * angkat, 852 - 58 * angkat]
      : [campur(x + s * 52, x + (s < 0 ? -116 : 132), b), campur(852, s < 0 ? 798 : 774, b)];
    // betis kulit dari lutut ke punggung kaki di sandal
    p.poly([[lutut[0] - 29, lutut[1]], [lutut[0] + 29, lutut[1]], [u + 25, v - 48], [u - 25, v - 48]], o.skin || "#d99a6c", 9);
    p.ell(lutut[0], lutut[1] + 4, 27, 20, o.skin || "#d99a6c", 8); // tempurung lutut terbaca
    sandalDimas(p, u, v, s, o);
  }
  for (const s of [-1, 1]) {
    const adaF = (s < 0 ? o.fL : o.fR) ? 1 : 0, b = Math.max(duduk, adaF * 0.78), kx = campur(x + s * 90, x + (s < 0 ? -114 : 130), b), ky = campur(852, s < 0 ? 782 : 748, b);
    p.poly([[x, 716], [x + s * 94, 716], [kx, ky], [campur(x + s * 8, x + s * 44, b), ky]], "#8a5a34", 10);
    p.stroke([[kx - s * 8, ky - 18], [campur(x + s * 14, x + s * 52, b), ky - 18]], 7, "#f0d0a8");
    p.stroke([[x + s * 62, 742], [x + s * 62, 792]], 5, "#6e4526"); // saku
  }
};

/** Celana panjang jeans + sepatu kets Laras, dengan tekukan duduk yang sama. */
HOOK.celanaLaras = (p, x, o) => {
  const duduk = Math.max(0, Math.min(1, o.duduk || 0)), lantai = 978 - (o.py || 0);
  const jeans = "#3b5a8a", jeansGelap = "#2c4470";
  for (const s of [-1, 1]) {
    const jalan = (o.jln ?? o.step) !== undefined;
    const ph = (o.jln ?? o.step ?? 0) + (s > 0 ? Math.PI : 0), lat = o.lat || 0;
    const angkat = jalan ? Math.pow(Math.max(0, Math.sin(ph)), 0.65) : 0, up = angkat * 74 * (o.ljk ?? 1);
    const u0 = jalan ? x + s * 58 * (1 - 0.6 * Math.abs(lat)) + lat * -110 * Math.cos(ph) : x + s * 66;
    const adaF = (s < 0 ? o.fL : o.fR) ? 1 : 0, b = Math.max(duduk, adaF * 0.78);
    const u = jalan && duduk < 0.5 ? u0 : campur(u0, x + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[0] : o.fR[0]) : s * 144), Math.max(duduk, adaF)), v = campur(978 - up, lantai + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[1] : o.fR[1]) : 0), b); // jalan: kaki melangkah, fL/fR duduk tidak mengunci telapak
    // jalan: lutut menekuk ke arah jalan saat kaki terangkat; duduk/siap: lutut melebar keluar, betis miring ke telapak
    const lutut = jalan && duduk < 0.5 ? [(x + s * 62 + u0) / 2 + lat * 110 * angkat, 838 - 96 * angkat]
      : [campur(x + s * 50, x + (s < 0 ? -116 : 132), b), campur(848, s < 0 ? 796 : 772, b)];
    // tungkai jeans pinggul -> lutut -> pergelangan
    p.poly([[x + s * 22, 720], [x + s * 78, 720], [lutut[0] + 30, lutut[1]], [lutut[0] - 30, lutut[1]]], jeans, 10);
    p.poly([[lutut[0] - 30, lutut[1] - 6], [lutut[0] + 30, lutut[1] - 6], [u + 26, v - 52], [u - 26, v - 52]], jeans, 10);
    p.ell(lutut[0], lutut[1] + 2, 29, 21, jeans, 8); // lutut jeans terbaca, bukan papan lurus
    p.stroke([[lutut[0] - 26, lutut[1] + 8], [lutut[0] + 26, lutut[1] + 8]], 6, jeansGelap);
    p.stroke([[x + s * 56, 742], [lutut[0] - s * 6, lutut[1] - 16]], 5, "#5a7ab0"); // lipatan paha
    p.poly(rrect(u - 30, v - 66, u + 30, v - 44, 7), jeansGelap, 7); // lipatan bawah
    // sepatu kets merah muda, sol putih
    p.poly([...curve([u - 40, v - 8], [u - 42, v - 44], [u - 16, v - 56], 7), ...curve([u + 16, v - 56], [u + 42, v - 44], [u + 44, v - 8], 7)], "#ef5a8a", 10);
    p.poly(rrect(u - 46, v - 16, u + 48, v + 4, 8), "#fff6e6", 9);
    for (const dy of [-44, -32]) p.stroke([[u - 18, v + dy], [u + 18, v + dy + 6]], 6, "#fff6e6");
  }
  p.poly([[x - 94, 700], [x + 94, 700], [x + 94, 738], [x - 94, 738]], jeansGelap, 9);
  p.stroke([[x, 706], [x, 736]], 5, "#f0d0a8");
};


/** Duduk rok/daster (Bu Sari, Mbak Yu): hem rok di atas lutut, paha menekuk ke
 *  depan-samping, betis turun, sandal napak lantai. o.duduk 0 = berdiri. */
HOOK.dudukRok = (p, x, o) => {
  const duduk = Math.max(0, Math.min(1, o.duduk || 0)), lantai = 978 - (o.py || 0);
  for (const s of [-1, 1]) {
    const adaF = (s < 0 ? o.fL : o.fR) ? 1 : 0, b = Math.max(duduk, adaF * 0.78);
    const u = campur(x + s * 48, x + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[0] : o.fR[0]) : s * 146), Math.max(duduk, adaF)), v = campur(978, lantai + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[1] : o.fR[1]) : 0), b);
    const lutut = [campur(x + s * 50, x + (s < 0 ? -116 : 132), b), campur(852, s < 0 ? 798 : 776, b)];
    p.poly([[lutut[0] - 28, lutut[1] - 8], [lutut[0] + 28, lutut[1] - 8], [u + 24, v - 46], [u - 24, v - 46]], o.skin || "#e2a878", 9);
    p.ell(lutut[0], lutut[1] + 2, 26, 19, o.skin || "#e2a878", 8);
    p.poly(rrect(u - 46, v - 16, u + 46, v + 4, 8), "#fff6e6", 9);
    p.poly([...curve([u - 36, v - 16], [u - 34, v - 48], [u - 12, v - 60], 7), ...curve([u + 12, v - 60], [u + 34, v - 48], [u + 36, v - 16], 7)], o.skin || "#e2a878", 9);
    p.stroke(curve([u - 34, v - 22], [u, v - 44], [u + 34, v - 22], 8), 13, o.shoe || "#7a4a2c");
  }
  const bRok = Math.max(duduk, ((o.fL || o.fR) ? 0.78 : 0)), hemY = campur(872, 746, bRok), hemX = campur(104, 116, bRok);
  p.poly([[x - 92, 706], [x + 92, 706], [x + hemX, hemY], [x - hemX, hemY]], o.cloth, 10);
  p.stroke([[x - hemX + 8, hemY - 16], [x + hemX - 8, hemY - 16]], 7, mul(o.cloth, [0.7, 0.64, 0.78]));
  for (const dx of [-56, 0, 56]) p.stroke(curve([x + dx, 730], [x + dx * 1.35, (730 + hemY) / 2], [x + dx * 1.6, hemY - 8], 8), 5, mul(o.cloth, [0.72, 0.66, 0.8]));
};
/** Duduk celana panjang + kets (Pak De): paha ke depan, betis turun, kets napak. */
HOOK.dudukCelana = (p, x, o) => {
  const duduk = Math.max(0, Math.min(1, o.duduk || 0)), lantai = 978 - (o.py || 0);
  const [c, sol, ak] = o.ks || [o.shoe || "#f7f4ee", "#ffffff", "#2f6fc4"];
  for (const s of [-1, 1]) {
    const adaF = (s < 0 ? o.fL : o.fR) ? 1 : 0, b = Math.max(duduk, adaF * 0.78);
    const u = campur(x + s * 46, x + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[0] : o.fR[0]) : s * 144), Math.max(duduk, adaF)), v = campur(978, lantai + ((s < 0 ? o.fL : o.fR) ? (s < 0 ? o.fL[1] : o.fR[1]) : 0), b);
    const lutut = [campur(x + s * 50, x + (s < 0 ? -116 : 132), b), campur(850, s < 0 ? 796 : 774, b)];
    p.poly([[x + s * 16, 718], [x + s * 92, 718], [lutut[0] + 34, lutut[1]], [lutut[0] - 34, lutut[1]]], o.pant, 10);
    p.poly([[lutut[0] - 30, lutut[1] - 6], [lutut[0] + 30, lutut[1] - 6], [u + 26, v - 52], [u - 26, v - 52]], o.pant, 10);
    p.ell(lutut[0], lutut[1] + 2, 29, 21, o.pant, 8);
    p.poly(rrect(u - 30, v - 66, u + 30, v - 44, 7), mul(o.pant, [0.74, 0.7, 0.8]), 7);
    p.poly([...curve([u - 40, v - 8], [u - 42, v - 44], [u - 16, v - 56], 7), ...curve([u + 16, v - 56], [u + 42, v - 44], [u + 44, v - 8], 7)], c, 10);
    p.poly(rrect(u - 46, v - 16, u + 48, v + 4, 8), sol, 9);
    p.stroke([[u - 18, v - 40], [u + 18, v - 34]], 6, ak);
  }
  p.poly([[x - 94, 700], [x + 94, 700], [x + 94, 738], [x - 94, 738]], mul(o.pant, [0.82, 0.78, 0.86]), 9);
};

/** Kaos bunga Laras: bunga putih-kuning di badan merah muda. */
HOOK.mBunga = (p, x, o) => {
  for (const [a, b, r, c] of [[-62, 556, 17, "#fff6e6"], [38, 542, 14, "#ffd23a"], [-16, 626, 19, "#fff6e6"], [72, 640, 15, "#fff6e6"], [-78, 668, 14, "#ffd23a"], [14, 712, 16, "#ffd23a"], [64, 738, 13, "#fff6e6"], [-44, 752, 13, "#fff6e6"]]) {
    for (let i = 0; i < 5; i++) p.ell(x + a + r * 0.72 * Math.cos(i * 1.257), b + r * 0.72 * Math.sin(i * 1.257), r * 0.52, r * 0.52, c, 0);
    p.ell(x + a, b, r * 0.34, r * 0.34, "#e8762a", 0);
  }
  krah(p, x, o, mul(o.cloth, [0.66, 0.6, 0.76]));
};

/** Celemek warung Bu Sari sudah dari apron bawaan; ini kantong celemek + lap. */
HOOK.lapSari = (p, x, y, s) => withT(p, x, y, -9 * s, 0.9, 0.9, () => {
  const q = [...curve([x - 44, y - 10], [x - 52, y + 74], [x - 20, y + 108], 8), ...curve([x - 20, y + 108], [x + 18, y + 122], [x + 40, y + 84], 8), ...curve([x + 40, y + 84], [x + 50, y + 30], [x + 42, y - 12], 8)];
  p.gradFill(q, "#f4efe2", "#cdbfa4", DEF_LIGHT);
  p.clip(q, () => { for (const dx of [-30, -6, 18]) p.stroke([[x + dx, y - 6], [x + dx + 4, y + 112]], 7, "#d94f70"); });
  p.poly(q, null, 10);
});

FACE.panikDimas = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "wave" };
FACE.panikDimas_ = { ...FACE.panikDimas, mouth: "-" };
FACE.jumawa = { eye: ["lid", "lid"], brow: [-7, -9], mouth: "smirk" };
FACE.jumawa_ = { ...FACE.jumawa, mouth: "-" };
/** Muka datar Bu Sari/Dimas saat menjawab "Pantat." — mata setengah, mulut garis. */
FACE.datar = { eye: ["lid", "lid"], brow: [3, 3], mouth: "dash" };
FACE.datar_ = { ...FACE.datar, mouth: "-" };
FACE.melongo = { eye: ["shock", "shock"], brow: [-8, -8], mouth: "o" };
FACE.melongo_ = { ...FACE.melongo, mouth: "-" };
FACE.ramah = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "smile" };
FACE.ramah_ = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "-" };
FACE.nyengir_ = { eye: ["happy", "happy"], brow: [-5, -5], mouth: "-" };
// Varian mulut-terbuka untuk ekspresi pustaka yang didefinisikan sesudah loop
// FACE[n+"_"] di library (kepo/fokus/dll): tanpa ini transisi pz dari pose
// open ke expr tersebut membuat faceFront membaca FACE[expr+"_"] undefined.
for (const n of ["kepo", "fokus", "kagum", "santai", "bingung", "ngangguk"]) FACE[n + "_"] = { ...FACE[n], mouth: "-" };

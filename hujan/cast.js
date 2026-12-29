// cast.js — gambar khusus "Persiapan Dimas Kalah Sama Hujan".
// Dimas dipertahankan dari tokoh-utama.txt film pertama; keadaan basah/jas hujan hanya lapisan cerita.

// Titik telapak Dimas: diam di x+-50, berjalan mengikuti fase jln/step + arah lat
// (hook mid menggantikan kakiRig, jadi tungkai + sandal wajib digambar di sini,
//  kalau tidak sandal lepas dari kaki dan langkah meluncur).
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
HOOK.celanaDimas = (p, x, o) => {
  for (const s of [-1, 1]) {
    const [u, v] = telapakDimas(x, o, s);
    // tungkai kulit dari bawah celana pendek sampai punggung kaki di sandal
    p.poly([[u - 31, 826], [u + 31, 826], [u + 27, v - 48], [u - 27, v - 48]], o.skin || "#d99a6c", 9);
    sandalDimas(p, u, v, s, o);
  }
  for (const s of [-1, 1]) {
    p.poly([[x, 716], [x + s * 94, 716], [x + s * 90, 852], [x + s * 8, 852]], "#8a5a34", 10);
    p.stroke([[x + s * 80, 834], [x + s * 14, 834]], 7, "#f0d0a8");
  }
};

/** Plastik bening membungkus sandal; o.plastikSatu = hanya kaki kiri yang masih terbungkus. */
HOOK.celanaPlastik = (p, x, o) => {
  HOOK.celanaDimas(p, x, o);
  for (const s of [-1, 1]) {
    if (o.plastikSatu && s > 0) continue;
    const [u, v] = telapakDimas(x, o, s), dy = v - 978;
    const q = [...curve([u - 52, 976 + dy], [u - 56, 916 + dy], [u - 30, 884 + dy], 8), ...curve([u - 30, 884 + dy], [u, 872 + dy], [u + 30, 884 + dy], 8), ...curve([u + 30, 884 + dy], [u + 56, 916 + dy], [u + 52, 976 + dy], 8)];
    p.poly(q, "rgba(215,242,255,.20)", 6);
    p.stroke(curve([u - 38, 902 + dy], [u, 888 + dy], [u + 38, 902 + dy], 8), 6, "rgba(255,255,255,.85)");
    p.stroke(curve([u - 26, 888 + dy], [u - 6, 862 + dy], [u + 16, 886 + dy], 8), 7, "#57a8cf");
    p.ell(u + 3, 884 + dy, 11, 8, "#57a8cf", 6);
  }
};

/** Jas hujan kuning di badan; o.jasSobek membuka robekan zigzag di ketiak kanan layar. */
HOOK.jasHujan = (p, x, o) => {
  p.stroke([[x, 486], [x, 796]], 13, "#8a5a10");
  p.stroke([[x, 486], [x, 796]], 5, "#fff3c4");
  for (const y of [590, 704]) { p.stroke([[x - 128, y], [x + 128, y]], 24, "#e8edf2"); p.stroke([[x - 128, y], [x + 128, y]], 7, "#9fb4c4"); }
  for (const s of [-1, 1]) {
    p.poly(rrect(x + s * 58 - 34, 646, x + s * 58 + 34, 724, 12), "rgba(255,243,196,.35)", 8);
    p.stroke([[x + s * 24, 646], [x + s * 92, 646]], 8, "#8a5a10");
  }
  for (const [a, b] of [[-86, 540], [-34, 626], [72, 548], [96, 760], [-96, 766]]) p.ell(x + a, b, 7, 12, "rgba(255,255,255,.72)", 0);
  if (o.jasSobek) {
    const q = [[x + 58, 542], [x + 104, 560], [x + 78, 584], [x + 116, 610], [x + 76, 634], [x + 102, 672], [x + 58, 650], [x + 72, 612], [x + 48, 588], [x + 72, 566]];
    p.poly(q, "#2e9e57", 9);
    p.poly([[x + 102, 672], [x + 142, 714], [x + 92, 724], [x + 76, 650]], "#f2c230", 9);
    p.stroke(curve([x + 76, 634], [x + 116, 650], [x + 102, 672], 8), 5, "#fff3c4");
  }
  krah(p, x, o, "#c98f16");
};

/** Tudung jas hujan di belakang kepala, rambut Dimas tetap terlihat di depan. */
HOOK.tudungJas = (p, x, hc, o) => {
  const q = [...curve([x - 132, hc + 112], [x - 150, hc - 40], [x - 92, hc - 142], 12), ...curve([x - 92, hc - 142], [x, hc - 188], [x + 92, hc - 142], 12), ...curve([x + 92, hc - 142], [x + 150, hc - 40], [x + 132, hc + 112], 12), ...curve([x + 92, hc + 132], [x, hc + 104], [x - 92, hc + 132], 10)];
  p.gradFill(q, "#ffd23a", "#d99a16", DEF_LIGHT);
  p.clip(q, () => { p.stroke(curve([x, hc - 184], [x - 8, hc - 80], [x, hc + 118], 12), 6, "rgba(138,90,16,.55)"); for (const [a, b] of [[-104, -92], [96, -110], [-122, 24], [118, 42]]) p.ell(x + a, hc + b, 6, 11, "rgba(255,255,255,.75)", 0); });
  p.poly(q, null, 12);
};

/** Kaos daun Dimas versi basah: motif tetap, warna lebih gelap, tetesan di badan. */
HOOK.mDaunBasah = (p, x, o) => {
  HOOK.mDaun(p, x, o);
  for (const [a, b, r] of [[-96, 548, 8], [-38, 610, 6], [54, 574, 9], [96, 668, 7], [-72, 716, 6], [24, 742, 8]]) {
    p.ell(x + a, b, r * 0.62, r, "rgba(190,226,248,.9)", 0);
    p.stroke([[x + a, b + r], [x + a, b + r + 18]], 4, "rgba(190,226,248,.75)");
  }
};

/**
 * Payung Dimas. o.payungBalik 0..1 membalik kubah jadi mangkuk; o.payungRusak menambah jari-jari bengkok.
 * Titik tangan selalu dilewati gagang supaya benar-benar terpegang.
 */
HOOK.payungDimas = (p, x, y, s, o) => withT(p, x, y, (o.payungMiring || 0) - 6 * s, 1, 1, () => {
  const balik = o.payungBalik || 0, Y = y - 430 + balik * 54, C = ["#d93a32", "#fff3df"];
  p.stroke([[x, y + 62], [x, Y - 128]], 23);
  p.stroke([[x, y + 62], [x, Y - 128]], 9, "#c9d3e6");
  p.stroke(curve([x, y + 58], [x - 4, y + 108], [x - 44, y + 94], 8), 25);
  p.stroke(curve([x, y + 58], [x - 4, y + 108], [x - 44, y + 94], 8), 11, "#8a5a34");
  let q;
  if (balik < 0.5) {
    const kubah = ellPts(x, Y + 122, 292, 228, 180, 360), tepi = [];
    for (let i = 5; i >= 0; i--) { const a = x - 292 + i * 97.3; tepi.push(...curve([a + 97.3, Y + 122], [a + 48, Y + 82], [a, Y + 122], 6)); }
    q = [...kubah, ...tepi];
  } else {
    q = [...curve([x - 292, Y - 34], [x - 190, Y + 118], [x, Y + 132], 14), ...curve([x, Y + 132], [x + 190, Y + 118], [x + 292, Y - 34], 14), ...curve([x + 292, Y - 34], [x + 150, Y - 82], [x, Y - 88], 12), ...curve([x, Y - 88], [x - 150, Y - 82], [x - 292, Y - 34], 12)];
  }
  p.gradFill(q, C[0], mul(C[0], [0.62, 0.58, 0.7]), DEF_LIGHT);
  p.clip(q, () => {
    for (const [a, b] of [[-292, -97], [97, 292], [-97, 97]]) {
      if (balik < 0.5) p.poly([[x, Y - 112], [x + a, Y + 132], [x + b, Y + 132]], C[1], 0);
      else p.poly([[x, Y + 126], [x + a, Y - 70], [x + b, Y - 70]], C[1], 0);
    }
    for (let i = -3; i <= 3; i++) {
      const ujung = balik < 0.5 ? [x + i * 97.3, Y + 124] : [x + i * 97.3, Y - 58 - Math.abs(i) * 8];
      const tengah = balik < 0.5 ? [x + i * 78, Y - 18] : [x + i * 74, Y + 54];
      p.stroke(curve([x, balik < 0.5 ? Y - 106 : Y + 124], tengah, ujung, 10), 6, "rgba(36,23,38,.5)");
    }
    for (const [a, b] of [[-210, -54], [-96, -92], [118, -84], [224, -28], [-34, 34], [74, 22]]) p.ell(x + a, Y + b + balik * 86, 6, 11, "rgba(255,255,255,.72)", 0);
  });
  p.poly(q, null, 13);
  p.ell(x, balik < 0.5 ? Y - 116 : Y + 130, 17, 12, "#8a5a34", 8);
  if (o.payungRusak) {
    p.stroke(curve([x + 238, Y - 62], [x + 318, Y - 132], [x + 356, Y - 54], 10), 15);
    p.stroke(curve([x + 238, Y - 62], [x + 318, Y - 132], [x + 356, Y - 54], 10), 6, "#c9d3e6");
    p.poly([[x + 292, Y - 34], [x + 356, Y - 54], [x + 322, Y + 18]], C[1], 9);
  }
});

/** Termos kopi stainless di tangan, label terbaca dari dekat. */
HOOK.termosKopi = (p, x, y, s) => withT(p, x, y, -7 * s, 0.88, 0.88, () => {
  const q = rrect(x - 42, y - 112, x + 42, y + 58, 18);
  p.gradFill(q, "#e8edf2", "#8fa0ae", DEF_LIGHT);
  p.poly(rrect(x - 34, y - 146, x + 34, y - 104, 12), "#d93a32", 10);
  p.poly(rrect(x - 42, y - 66, x + 42, y + 22, 8), "#2f7a4a", 8);
  txt(p, "KOPI", x, y - 22, 34, "#fff6e6", 0, 7);
  p.stroke(curve([x + 42, y - 82], [x + 76, y - 44], [x + 42, y + 4], 10), 17);
  p.stroke(curve([x + 42, y - 82], [x + 76, y - 44], [x + 42, y + 4], 10), 7, "#5a6a76");
  p.poly(q, null, 11);
  p.stroke([[x - 24, y - 96], [x - 24, y + 42]], 7, "rgba(255,255,255,.8)");
});

/** Nampan berisi gelas kopi dan termos kecil; titik tangan di bawah nampan. */
HOOK.nampanKopi = (p, x, y, s) => withT(p, x, y, -3 * s, 0.85, 0.85, () => {
  p.poly(rrect(x - 118, y - 18, x + 118, y + 10, 12), "#8a5a34", 10);
  p.poly(rrect(x - 104, y - 28, x + 104, y - 12, 8), "#c98a5a", 7);
  HOOK.termosKopi(p, x - 58, y - 62, s);
  p.poly([[x + 24, y - 92], [x + 92, y - 92], [x + 84, y - 26], [x + 32, y - 26]], "#fff6e6", 10);
  p.poly([[x + 29, y - 82], [x + 87, y - 82], [x + 84, y - 62], [x + 32, y - 62]], "#5a3018", 0);
  p.stroke(curve([x + 90, y - 76], [x + 122, y - 62], [x + 86, y - 40], 8), 13);
  p.stroke(curve([x + 90, y - 76], [x + 122, y - 62], [x + 86, y - 40], 8), 6, "#fff6e6");
  for (const a of [42, 66]) p.stroke(curve([x + a, y - 104], [x + a - 10, y - 132], [x + a + 4, y - 158], 8), 6, "rgba(255,255,255,.85)");
});

HOOK.bukuUtang = (p, x, y, s) => withT(p, x, y, -8 * s, 1, 1, () => {
  p.poly(rrect(x - 58, y - 78, x + 58, y + 78, 10), "#fff6e6", 10);
  p.poly(rrect(x - 58, y - 78, x + 58, y - 34, 10), "#2f7a4a", 8);
  txt(p, "UTANG", x, y - 56, 30, "#fff6e6", 0, 6);
  for (let i = 0; i < 4; i++) p.stroke([[x - 38, y - 8 + i * 24], [x + 38, y - 8 + i * 24]], 5, "#b8a88e");
});

FACE.panikDimas = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "wave" };
FACE.panikDimas_ = { ...FACE.panikDimas, mouth: "-" };
FACE.jumawa = { eye: ["lid", "lid"], brow: [-7, -9], mouth: "smirk" };
FACE.jumawa_ = { ...FACE.jumawa, mouth: "-" };
FACE.ramah_ = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "-" };
FACE.nyengir_ = { eye: ["happy", "happy"], brow: [-5, -5], mouth: "-" };

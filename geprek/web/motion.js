// motion.js: rumus gerak dasar. Semua menerima waktu 0..1 (di luar itu dijepit) dan mengembalikan kemajuan 0..1.
export const clamp = (x, bawah = 0, atas = 1) => (x < bawah ? bawah : x > atas ? atas : x);
export const lerp = (dari, ke, u) => dari + (ke - dari) * u;
/** lerp untuk larik, misalnya posisi [x, y, z] */
export const lerp3 = (dari, ke, u) => dari.map((v, i) => lerp(v, ke[i], u));
/** 0 sebelum mulai, 1 sesudah selesai, lurus di antaranya */
export const ramp = (x, mulai, selesai) => clamp((x - mulai) / (selesai - mulai));
export const M = {
  /** pelan, cepat, pelan: geser kamera dan jalan */
  smooth(x) { const u = clamp(x); return u * u * u * (u * (u * 6 - 15) + 10); },
  /** melesat lalu mendarat pelan: sentakan */
  easeOut(x) { return 1 - (1 - clamp(x)) ** 3; },
  /** berat di awal: jatuh, ancang-ancang */
  easeIn(x) { return clamp(x) ** 3; },
  /** melewati sasaran lalu kembali; k = seberapa jauh lewatnya */
  back(x, k = 1.7) { const sisa = clamp(x) - 1; return sisa * sisa * ((k + 1) * sisa + k) + 1; },
};

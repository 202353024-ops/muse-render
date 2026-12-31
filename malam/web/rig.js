// rig.js: rangka orang bersendi. Dipakai gambar tokohnya (library/11-rig.js), kartunya (main.js), dan adegannya (director.js, story.js).
const { sin, cos, PI, max, min } = Math;
/** orang menyender: pinggul, dada, dan kepala mundur sejauh ini (meter), telapak kaki tetap di depan, badannya tegak. Dipakai lewat opsi kartu lk */
export const SENDER = [0.2, 0.2, 0.17];
const TG = [0, 0.5, 0.92, 1.28, 2.4];
export const lengkung = (h, lk = SENDER) => { if (h <= 0) return 0; const D = [0, lk[0], lk[1], lk[2], lk[2]]; let i = 0; while (i < 3 && h > TG[i + 1]) i++; const d = TG[i + 1] - TG[i], t = min(1, (h - TG[i]) / d), t2 = t * t, t3 = t2 * t, g = (k) => (k <= 0 ? D[1] / TG[1] : k >= 4 ? 0 : (D[k + 1] - D[k - 1]) / (TG[k + 1] - TG[k - 1])); return (2 * t3 - 3 * t2 + 1) * D[i] + (t3 - 2 * t2 + t) * d * g(i) + (3 * t2 - 2 * t3) * D[i + 1] + (t3 - t2) * d * g(i + 1); };
export const putarT = ([x, y], der, cx, cy) => { const a = der * PI / 180, u = x - cx, v = y - cy; return [cx + u * cos(a) - v * sin(a), cy + u * sin(a) + v * cos(a)]; };
/** sendi: pinggul (500, 742), pinggang (500, 690), leher (500, 520). px, py = geser pinggul; ba = badan; bb = dada; nf = bahu naik; nk = leher maju ke samping */
export const keKanvas = (o, bagian, P) => { let r = P; if (bagian === 'kepala') { r = putarT(r, o.headTilt || 0, 500, 520); r = [r[0] + (o.nk || 0), r[1]]; } if (bagian !== 'pinggul') { r = putarT(r, o.bb || 0, 500, 690); r = [r[0], r[1] - (o.nf || 0)]; } r = putarT(r, o.ba || 0, 500, 742); return [r[0] + (o.px || 0), r[1] + (o.py || 0)]; };
/** titik di kanvas -> titik di kerangka dada (supaya tangan bisa tetap menempel di tempatnya selagi badannya bergerak) */
export const keDada = (o, P) => { let r = [P[0] - (o.px || 0), P[1] - (o.py || 0)]; r = putarT(r, -(o.ba || 0), 500, 742); r = [r[0], r[1] + (o.nf || 0)]; return putarT(r, -(o.bb || 0), 500, 690); };

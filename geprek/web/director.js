// director.js: alat gerak, kamera, pemeran, dan mesin shot. Sama untuk semua film; jangan diubah per film.
// story.js mengimpor dari sini, menulis adegan N, lalu memanggil film({...}). Semua nilai fungsi murni dari nomor frame, jadi hasil render selalu sama.
import { M, clamp, lerp, lerp3, ramp } from './motion.js';
import { SIANG } from './lighting.js';
import { SENDER, lengkung, keKanvas } from './rig.js';
export { SENDER, lengkung, keKanvas };
export { M, clamp, lerp, lerp3, ramp };
export const R = Math.PI / 180;
export const PI = Math.PI;
export const { sin, cos, abs, exp } = Math;
/** 1 unit gambar kartu = U meter (kali skala) */ export const U = 0.00225;
export const sm = M.smooth;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** acak tetap 0..1 dari nomor i dan benih k */ export const rn = (i, k = 1) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------- orang bersendi (manRig) ----------
/** pose dasar: berdiri santai, dua tangan lurus ke bawah. Pose lain ditulis { ...BERDIRI, yangBerubah } */
export const BERDIRI = { tL: [396, 712, 0, 98, 640], tR: [604, 712, 0, 98, 640], px: 0, py: 0, ba: 0, bb: 0, nf: 0, nk: 0, headTilt: 0, nd: 0, gv: 0, look: 0, facing: 0, ikut: 0 };
const KEP = new Set(['headTilt', 'nd', 'look', 'facing', 'gv', 'ikut', 'nk', 'expr', 'blink']), TGN = new Set(['tL', 'tR', 'hr_', 'ra', 'rp', 'hr', 'hl']), hls = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
const cmp = (a, b, k) => (Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => (i === 2 ? (k > 0.4 ? b[2] : v) : v + (b[i] - v) * k)) : typeof a === 'number' && typeof b === 'number' ? a + (b - a) * k : k > 0.5 ? b : a);
/** pindah pose: pz(s, [[0, POSE1], [detik, POSE2, lama], ...]). Kepala duluan, lalu badan, tangan paling akhir */
export const pz = (s, L) => { let P = L[0][1]; for (const [t, Q, d = 0.5] of L.slice(1)) { if (s <= t) continue; const kt = hls((s - t) / (d * 0.85)), kb = hls((s - t - 0.05) / d), kh = hls((s - t - 0.09) / d), r = {}; for (const n of new Set([...Object.keys(P), ...Object.keys(Q)])) r[n] = cmp(P[n], Q[n], KEP.has(n) ? kt : TGN.has(n) ? kh : kb); P = r; } return P; };
const rapi = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) && typeof v[0] === 'number' ? v.map((x) => Math.round(x * 10) / 10) : v]));
/** orang bersendi: rig(s, TOKOH, pose, [x, y, z], skala, opsi kartu). Telapak dan tangan yang bertumpu diam di tempatnya; napas, pinggul, dada, kepala, dan kedip bergerak sendiri. hid: 0 = diam total.
    Opsi kartu: lk: SENDER = menyender ke benda di belakangnya · maju: 0.16 = digambar di depan benda yang disender · ikut di pose = 1: badan diam, matanya mengikuti kamera */
export const rig = (s, tokoh, pose = {}, p = [0, 0, 0], sk = 1, ex = {}) => { const g = pose.hid ?? 1, r = { ...tokoh, blink: ((s + 0.9) % 2.7 + 2.7) % 2.7 < 0.11 ? 1 : 0, ...BERDIRI, ...pose }; r.nf += g * 2.6 * sin(s * 2.1); r.px += g * 4 * sin(s * 0.95 + 0.4); r.ba += g * 0.7 * sin(s * 0.95 + 0.2); r.bb -= g * 1.3 * sin(s * 0.95 + 0.7); r.headTilt += g * 1.7 * sin(s * 1.13); for (const n of ['hid', 'na', 'L', 'R', 'L2', 'R2']) delete r[n]; return A('manRig', rapi(r), p, { s: sk, ...ex }); };
/** letak dunia dari titik (X, Y) di kanvas orang bersendi, untuk menempelkan benda 3D ke tangan atau bibirnya. yaw harus sama dengan opsi kartu yaw. d = maju dari kartu (meter) */
export const titikKartu = (p, yaw, X, Y, d = 0, sk = 1, lk = null) => { const a = (X - 500) * U * sk, b = (975 - Y) * U * sk + 0.03 * sk, D = lk ? lengkung(b, lk) : 0; return [p[0] + a * cos(yaw) + d * sin(yaw), p[1] + b, p[2] - a * sin(yaw) + d * cos(yaw) - D]; };
/** titik bibir di kanvas, ikut menoleh, menunduk, dan miringnya kepala dan badan */
export const bibir = (o) => keKanvas(o, 'kepala', [500 + 28 * (o.facing || 0), 476 + (o.nd || 0)]);
/** badan diam: kartunya cuma ikut 55% arah kamera, sisanya dikerjakan mata dan arah muka */
const siapRig = (a, C) => { if (a.fn !== 'manRig' || !a.o.ikut) return a; const y = Math.atan2(C.pos[0] - a.p[0], C.pos[2] - a.p[2]), b = abs(y) > PI / 2 ? PI * Math.sign(y) : 0, u = sin(y - b), i = a.o.ikut; return { ...a, ex: { ...a.ex, yaw: a.ex.yaw ?? Math.round((b + 0.55 * (y - b)) * 1e4) / 1e4 }, o: a.o.back ? a.o : { ...a.o, look: Math.round(clamp((a.o.look || 0) + 3.4 * i * u, -1.7, 1.7) * 100) / 100, facing: Math.round(clamp((a.o.facing || 0) - 0.5 * i * u, -1, 1) * 100) / 100 } }; };

// ---------- keadaan frame yang sedang dihitung ----------
/** F nomor frame, KI nomor pemeran, SA benih gerak shot, WK detik tambahan untuk ikut()/manggut() saat timelapse */
export const J = { F: 0, KI: 0, SA: 0, WK: 0 };

// ---------- angka dan waktu (s = detik film) ----------
export const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** campur dua preset cahaya, t 0..1 */ export const mixL = (a, b, t) => { const o = {}; for (const k of Object.keys(b)) { const x = a[k], y = b[k]; o[k] = x === undefined ? y : typeof y === 'number' ? lerp(x, y, t) : typeof y === 'string' ? '#' + hx(x).map((v, i) => Math.round(lerp(v, hx(y)[i], t)).toString(16).padStart(2, '0')).join('') : y; } if (a.mutu || b.mutu) { const x = a.mutu || {}, y = b.mutu || {}; o.mutu = { ...x, ...y }; for (const k in o.mutu) if (typeof o.mutu[k] === 'number') o.mutu[k] = lerp(x[k] ?? 0, y[k] ?? 0, t); } return o; };
/** cara bergerak: io halus dua ujung, out mengerem, in menancap, lin rata, snap kelewatan sedikit lalu diam, halus */ export const EZ = { io: M.smooth, out: M.easeOut, in: M.easeIn, lin: (t) => clamp(t), snap: (t) => M.back(t, 1.15), halus: (t) => { t = clamp(t); return t * t * (3 - 2 * t); } };
/** nilai per kunci waktu: kv(s, [[detik, nilai, cara], ...]) */ export const kv = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s <= L[i][0]) return lerp(L[i - 1][1], L[i][1], EZ[L[i][2] || 'io'](ramp(s, L[i - 1][0], L[i][0]))); return L[L.length - 1][1]; };
/** bulatkan supaya kartu tidak digambar ulang tanpa perlu */ export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
/** 0 -> 1 halus antara detik a dan b */ export const E = (s, a, b) => sm(ramp(s, a, b));
/** muncul memantul mulai t0 selama d detik, k = besar pantulan */ export const pop = (s, t0, d = 0.4, k = 1.6) => (s < t0 ? 0 : M.back((s - t0) / d, k));
/** getar yang mereda setelah t0: fr kali per detik, d = cepat reda */ export const ring = (s, t0, fr, d) => (s < t0 ? 0 : sin((s - t0) * fr * 2 * PI) * exp(-(s - t0) * d));
/** getaran pendek untuk hentakan (shake kamera, benda dipukul) */ export const kick = (s, t0, a, n = 0.3) => (s >= t0 && s < t0 + n ? sin((s - t0) * 75) * a * (1 - (s - t0) / n) : 0);
/** turun sekali lalu kembali (jongkok, kaget, mendarat), puncak 1 */ export const dip = (s, t0, d = 6) => (s < t0 ? 0 : (s - t0) * d * exp(1 - (s - t0) * d));
export const md = (a, n) => ((a % n) + n) % n;
export const kedip = (f, k) => { const n = 58 + (k * 17) % 41, h = md(f + k * 13, n); return [0.3, 0.8, 1, 1, 0.7, 0.3][h] || 0; };

// ---------- kamera ----------
/** kamera: posisi, titik yang dilihat, fov tegak (derajat), miring (derajat) */ export const cam = (pos, look, fov = 42, roll = 0) => ({ pos, look, fov, roll });
export const go = (a, b, t) => ({ pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t) });
/** dorong maju sebanyak k dari jaraknya */ export const maju = (c, k, dr = 0) => ({ ...c, pos: lerp3(c.pos, c.look, k), roll: c.roll + dr });
/** kamera per kunci waktu: K(s, [[detik, cam(...), cara], ...]) */ export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s <= L[i][0]) return go(L[i - 1][1], L[i][1], EZ[L[i][2] || 'io'](ramp(s, L[i - 1][0], L[i][0]))); return L[L.length - 1][1]; };

// ---------- kartu ----------
/** satu kartu: fn = nama fungsi gambar di toon.js, o = opsinya, p = [x, y, z] telapak, ex = opsi kartu */ export const A = (fn, o, p, ex = {}) => ({ fn, o, p, ex });
/** tangan mengunci di belakang (tampak belakang) */ export const B = [44, 88, -72, 128, 1];
/** memeluk benda di dada */ export const BW = [40, 96, -30, 92, 1];
/** hidup: napas, tumpuan, kepala telat, kedip. na: 1 = badan dikendalikan shot */ export const hidup = (o0, i) => { const { na, ...o } = o0, t = J.F / 30; if (o.tt === undefined && /^nangis/.test(o.expr || '')) o.tt = q(t, 2); const  P_ = (i * 1.9 + J.SA) * 2.4; if (o.blink === undefined && !o.back) o.blink = kedip(J.F, 3 + (i % 9) + (J.SA % 5)); if (na) return o; const A1 = sin(t * 2.1 + P_), diam = o.back || o.L === 'blk' || o.L2 === 'blk' || o.step !== undefined;
  o.cr = q(6 + 4.6 * A1 + (o.cr || 0)); o.lean = q((o.lean || 0) + 1.1 * sin(t * 1.3 + P_)); o.headTilt = q((o.headTilt || 0) - 0.9 * sin(t * 1.3 + P_ - 0.5) + 1.7 * sin(t * 1.7 + P_)); if (!diam) { o.wa = q((o.wa || 0) + 4 * sin(t * 2.1 + P_ - 0.7)); o.wb = q((o.wb || 0) + 4 * sin(t * 2.1 + P_ - 1.1)); } return o; };
/** orang: m(tokoh, [x, y, z], skala, opsi kartu) */ export const m = (o, p, s = 1, ex = {}) => { const i = J.KI++; return A('man', hidup(o, i), p, { s, ...ex }); };
/** tampak belakang, tangan mengunci */ export const Bk = (o, ex = {}) => ({ ...o, back: true, L: B, R: B, ...ex });
/** tampak depan, tangan di belakang, muka fokus menunduk */ export const Dp = (o, ex = {}) => ({ expr: 'fokus', nd: 18, L: 'blk', R: 'blk', ...o, ...ex });
/** langkah: { ...tokoh, ...JL(s, irama, besar) }. Satu langkah = PI / 6,4 / irama detik */ export const JL = (s, v = 1, k = 1) => { const p = s * 6.4 * v; return { step: q(p), cr: q(9 * abs(sin(p)) * k), wa: q(17 * sin(p) * k), wb: q(-17 * sin(p) * k), lean: q(2.6 * sin(p) * k), headTilt: q(3 * sin(p - 0.6) * k) }; };
/** tangan pindah ke belakang, u 0 -> 1. B = tampak belakang, D = tampak depan */ export const kunciB = (u) => ({ back: true, L: B, R: B, L2: 'down', R2: 'down', lk: q(1 - u, 3), rk: q(1 - u, 3) });
export const kunciD = (u) => ({ L: 'down', R: 'down', L2: 'blk', R2: 'blk', lk: q(clamp(u), 3), rk: q(clamp(u), 3) });
/** badan berputar seperti kertas dari a ke b pada t0: const [d, sx] = balik(s, t0, 1, 0), lalu m(d ? belakang : depan, p, 1, { sx }) */ export const balik = (s, t0, a, b, d = 0.16) => { const u = (s - t0) / d; return u < 0.5 ? [a, u <= 0 ? 1 : Math.max(0.3, 1 - 2 * u)] : [b, u >= 1 ? 1 : Math.max(0.3, 2 * u - 1)]; };
/** gambar datar tanpa cahaya (tulisan, efek). p = titik TENGAH gambar, s = skala */ export const D1 = { datar: 1, blob: false, shadow: false, garis: 0, isi: 0 };
export const X = (fn, o, p, s, ex = {}) => A(fn, o, [p[0], p[1] - 1.07 * s, p[2]], { ...D1, s, px: 1300, order: 6, ...ex });
/** balon ucapan: u = detik sejak muncul, o.n = jumlah kata yang sudah diucapkan (merah), o.f = arah ekor, o.z = ukuran huruf */ export const balon = (t, p, s, u, o = {}, ex = {}) => { const k = u < 0 ? 0 : s * M.back(u / 0.2, 2.2); return k < 0.02 ? [] : [A('balon', { t, ...o }, [p[0], p[1] - 1.2 * k, p[2]], { ...D1, s: k, px: 1300, order: 7, roll: q(0.012 * sin(u * 9), 4), ...ex })]; };
/** tulisan bunyi: TX('TIN!', p, s, warna, u, lama). Warna: #ffd23a, #ffffff, #ff6a4a */ export const TX = (t, p, s, c, u, d = 0.6, ex = {}) => { const z = u < d ? 1 : 1 - (u - d) / 0.1; return u < 0 || z <= 0.02 ? [] : [X('bunyiM', { t, c, u: q(Math.min(u, 0.8), 3) }, [p[0], p[1] + 0.05 * s * sin(u * 26) * exp(-u * 5), p[2]], s * z, { roll: -0.06, order: 7, ...ex })]; };
/** sinyal naluri di atas kepala */ export const NL = (p, s, u, ex = {}) => (u < 0 ? [] : [X('naluri', { k: q(clamp(0.2 + md(u * 1.7, 1.25)), 2) }, p, s * M.back(u / 0.25, 2), { px: 900, ...ex })]);
/** kerikil atau serpihan jatuh dengan gravitasi */ export const jatuh = (s, t0, o, v, k, sz) => { const t = s - t0; return t < 0 || t > 1 ? [] : [X('kerikil', { k }, [o[0] + v[0] * t, o[1] + v[1] * t - 4.9 * t * t, o[2] + v[2] * t], sz, { px: 260, roll: q(t * 5 * (k % 2 ? 1 : -1), 3) })]; };
/** daun kering melayang, untuk suasana sepi */ export const daun = (s, p, v, i, sz, c) => X('daunJ', { c }, [p[0] + v[0] * s + 0.22 * sin(s * 2.3 + i), p[1] + v[1] * s + 0.08 * sin(s * 4.6 + i), p[2] + (v[2] || 0) * s], sz, { px: 300, roll: q(1.2 * sin(s * 2.3 + i + 1), 3) });
/** semak pembingkai di depan kamera, untuk world.p */ export const bunga = (x, y, z, r = 0, s = 1, n = 'daun2') => ({ [n]: { p: [x, y, z], r: [0, r, 0], s } });
/** kepala mengikuti benda yang bergerak; tiap orang telat sedikit */ export const ikut = (i, k = 1) => { const t = J.F / 30 + J.WK - rn(i, 5) * 0.22; return k * (6 * sin(t * 2.0) + 2 * sin(t * 4.0 + 1)); };
/** manggut-manggut */ export const manggut = (i) => { const t = J.F / 30 + J.WK - rn(i, 8) * 0.12; return 9 * Math.max(0, sin(t * 5.2)) ** 2; };

// ---------- kendaraan ----------
export const raih = (T, p, s, side) => { const dx = T[0] - p[0], dy = T[1] - p[1], m2 = side * dx / (U * s) - 82, m3 = 975 - dy / (U * s) - 566; return [q(m2 * 0.5 + 30), q(m3 * 0.5 + 50), q(m2), q(m3), 1]; };
/** pengendara di motor: const a = naik('motorA', tokoh, [x, y, z], arah, nungging, skala, oleng); world.p memakai ...a.p, act memakai a.a, world.kaki = ['motorA'] */ export const naik = (n, o, p, ry = 0, rx = 0, s = 0.92, rz = 0) => { const W = (x, y, z) => { const y1 = y * cos(rx) - z * sin(rx), z1 = y * sin(rx) + z * cos(rx), x1 = x * cos(rz) - y1 * sin(rz), y2 = x * sin(rz) + y1 * cos(rz); return [p[0] + x1 * cos(ry) + z1 * sin(ry), p[1] + y2, p[2] - x1 * sin(ry) + z1 * cos(ry)]; }, Fp = W(0, 0.78 - 0.484 * s, -0.3), g = [W(-0.32, 1.11, 0.24), W(0.32, 1.11, 0.24)].sort((a, b) => a[0] - b[0]); return { p: { [n]: { p, r: [rx, ry, rz] } }, a: m({ tk: 1, na: 1, R: raih(g[1], Fp, s, 1), L: raih(g[0], Fp, s, -1), ...o }, Fp, s, { blob: false }) }; };
/** sebaris kendaraan antre untuk world.ant */ export const lajur = (x, z0, n, r, sd, dz = 4.9) => [...Array(n)].map((_, i) => ({ p: [x + (rn(i, sd) - 0.5) * 0.24, 0, z0 - i * dz - rn(i, sd + 1) * 0.35], r: r + (rn(i, sd + 2) - 0.5) * 0.05 }));
/** kendaraan bergoyang saat klakson: { ...D, ...goyang(D, ['mobilA'], s, [detik klakson], besar) } */ export const goyang = (D, L, s, T_, a = 0.02) => { const o = {}; for (const [i, n] of L.entries()) if (D[n]) { const y = T_.reduce((v, t) => v + kick(s, t + rn(i, 2) * 0.12, a, 0.3), 0); o[n] = { ...D[n], p: [D[n].p[0], abs(y), D[n].p[2]] }; } return o; };
/** salin world.p tanpa properti tertentu */ export const tanpa = (o, ...n) => { const r = { ...o }; n.forEach((k) => delete r[k]); return r; };
/** lengan ekskavator bergerak pelan, untuk world.bm */ export const BM = [0.22, -0.55, 0.75, 0];
export const gali = (s, a = BM, k = 1) => [a[0] + 0.07 * k * sin(s * 1.3), a[1] + 0.16 * k * sin(s * 1.3 + 0.8), a[2] + 0.24 * k * sin(s * 1.9), a[3] + 0.05 * k * sin(s * 0.9)];

// ---------- lembar tokoh ----------
/** adegan potret untuk lembar pemeran: lain: { KAMU: potret(tokoh, [x, y, z]) }. dekat: 1 = kepala saja. p = telapak kaki, latarnya apa pun yang ada di belakangnya (-z) */
export const potret = (o, p = [1.02, 0.12, -15.85], { dekat = 0, world = {}, act = [] } = {}) => () => { const t = (a, b, c) => [p[0] + a, p[1] + b, p[2] + c]; return { cam: dekat ? cam(t(0.02, 1.24, 2.35), t(0, 1.15, -1.15), 31) : cam(t(0.03, 0.93, 3.5), t(-0.02, 0.8, -1.15), 36), foc: t(0, dekat ? 1.2 : 0.9, 0), ap: 0.0016, hand: 0, sh: p, world, act: o ? [m(o, p), ...act] : act }; };

// ---------- mesin film ----------
const putar = (c, yw, pt) => { const d = c.look.map((v, i) => v - c.pos[i]), h = Math.hypot(d[0], d[2]), n = Math.hypot(h, d[1]), a = Math.atan2(d[0], -d[2]) + yw * R, e = Math.atan2(d[1], h) + pt * R; return { ...c, look: [c.pos[0] + n * cos(e) * sin(a), c.pos[1] + n * sin(e), c.pos[2] - n * cos(e) * cos(a)] }; };
const proy = (c, p) => { const nz = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], w = nz(c.look.map((v, i) => v - c.pos[i])), r = nz(cr(w, [0, 1, 0])), u = cr(r, w), d = p.map((v, i) => v - c.pos[i]), z = Math.max(0.2, dt(d, w)), t = Math.tan(c.fov * R / 2); return [dt(d, r) / z / t * 16 / 9 / 2, dt(d, u) / z / t / 2, z * t]; };
/** ketajaman kartu mengikuti ukurannya di layar */ const tajam = (d, fov, s) => { const n = 2.25 * s * 1920 / (2 * Math.tan(fov * R / 2) * Math.max(0.5, d)) * 1.12; return Math.round(clamp(240 * 1.3 ** Math.ceil(Math.log(n / 240) / Math.log(1.3)), 240, 2600)); };
const NO = 4; const NI = 6;
/** Rakit film.
 *  TOTAL  jumlah frame (30 fps)            ST  [["1A", frameMulai], ...]
 *  TR     gerak masuk tiap shot: ['W', x, y] kamera disentak ke arah itu, ['Z'] tembus maju, tanpa entri = potongan langsung atau menyambung
 *  N      { '1A': (f, l, s) => ({ cam, foc, ap, act, world, light, shake, hand, sh }) }   f frame film, l frame dalam shot, s detik film
 *  cahaya preset dasar                     loop  id shot terakhir yang menyambung ke shot pertama (dihitung sebagai shot pertama pada waktu negatif)
 *  benih  { id: angka } bila dua shot harus punya gerak hidup yang menyambung
 *  lain   { NAMA: (f, l, s) => ({...}) } adegan di luar waktu film: thumbnail, lembar pemeran. Dirender dengan --adegan NAMA */
export const film = ({ TOTAL, ST, TR = {}, N, cahaya = SIANG, loop, benih = {}, lain = {} }) => {
  const SHOTS = ST.map(([id, a], i) => ({ id, a, b: (ST[i + 1] ? ST[i + 1][1] : TOTAL) - 1, t: TR[id], nt: ST[i + 1] && TR[ST[i + 1][0]] })), LAIN = Object.keys(lain).map((id, i) => ({ id, a: -1 - i, b: -1 - i, lain: 1 }));
  const shotAt = (f) => (f < 0 ? LAIN[-1 - f] : SHOTS.find((s) => f >= s.a && f <= s.b)), w = (S, f) => (S.id === loop && !S.lain ? f - TOTAL : f);
  const CC = new Map(), get = (f) => { f = f < 0 ? f : clamp(f, 0, TOTAL - 1); if (CC.has(f)) return CC.get(f); const S = shotAt(f), k = { ...J }; J.KI = 0; J.WK = 0; J.F = S.lain ? 0 : w(S, f); J.SA = benih[S.id] ?? (S.id === loop ? 0 : md(S.a, 97));
    const g = S.lain ? lain[S.id](0, 0, 0) : S.id === loop && !N[loop] ? N[ST[0][0]](f - TOTAL, f - TOTAL, (f - TOTAL) / 30) : N[S.id](f, f - S.a, f / 30); g.S = S; Object.assign(J, k); if (CC.size > 8) CC.delete(CC.keys().next().value); CC.set(f, g); return g; };
  const lightFor = (_, f) => { const L = get(f).light || {}; return { ...(L.sky ? L : { ...cahaya, ...L }) }; };
  /** kamera + sentakan antar-shot: keluar makin cepat, masuk mengerem dan sedikit kelewatan */
  const lintas = (f) => { const g = get(f), S = g.S, l = f - S.a, n = S.b - S.a; let c = g.cam; const kO = S.nt && l > n - NO ? ((l - n + NO) / NO) ** 2 : 0, kI = S.t && l < NI ? 1 - M.back((l + 1) / NI, 1.1) : 0; if (kO && S.nt[0] === 'W') c = putar(c, 34 * S.nt[1] * kO, 40 * S.nt[2] * kO); if (kI && S.t[0] === 'W') c = putar(c, -34 * S.t[1] * kI, -40 * S.t[2] * kI); if (kO && S.nt[0] === 'Z') c = { ...c, fov: c.fov * (1 - 0.6 * kO) }; if (kI && S.t[0] === 'Z') c = { ...c, fov: c.fov * (1 + 0.55 * kI) }; return c; };
  const camAt = (f) => { const g = get(f), c = lintas(f), t = w(g.S, f) / 30, h = g.hand ?? 1, k = g.shake || 0, dx = h * (0.006 * sin(t * 1.7) + 0.004 * sin(t * 4.1 + 1)), dy = h * (0.005 * sin(t * 2.2 + 2) + 0.003 * sin(t * 5.3)); let mv, mz;
  { const S = g.S, a = f > S.a ? f - 1 : f, b = a + 1; if (b <= S.b) { const p = proy(lintas(a), get(b).bl ? get(b).foc : get(a).foc), q_ = proy(lintas(b), get(b).foc), vx = (q_[0] - p[0]) * 0.62, vy = (q_[1] - p[1]) * 0.62, n = Math.hypot(vx, vy), z = p[2] / q_[2] - 1; if (n > 0.012) { const e = Math.min(1, 0.3 / n) * clamp((n - 0.012) / 0.012); mv = [vx * e, vy * e]; } if (abs(z) > 0.03) mz = clamp(z * 0.8, -0.32, 0.32) * clamp((abs(z) - 0.03) / 0.03); } }
  return { pos: [c.pos[0] + dx, c.pos[1] + dy + k, c.pos[2]], look: [c.look[0] + dx * 0.4 + k * 0.7, c.look[1] + dy * 0.4 + k * 1.8, c.look[2]], fov: c.fov, roll: c.roll + k * 26 + h * 0.25 * sin(t * 1.3), mv, mz, bay: g.sh }; };
  const dep = (f, p) => { const c = lintas(f), n = dist(c.look, c.pos); return Math.max(0.4, c.pos.reduce((v, x, i) => v + (p[i] - x) * (c.look[i] - x) / n, 0)); };
  const dofAt = (f) => { const g = get(f); return { focus: dep(f, g.foc), aperture: g.ap, maxblur: 0.011 }; };
  const worldAt = (f) => { const g = get(f); return { t: 30 + w(g.S, f) / 30, lk: 0, ...g.world }; };
  const actorsAt = (f, T) => { const g = get(f), C = g.cam, L = lightFor(0, f), dx = C.look[0] - C.pos[0], dz = C.look[2] - C.pos[2], n = Math.hypot(dx, dz) || 1, si = (cos(L.az * R) * -dz + sin(L.az * R) * dx) / n > 0 ? 1 : -1; return g.act.map((a0) => { const a = siapRig(a0, C), px = a.ex.px || tajam(dist(C.pos, [a.p[0], a.p[1] + 1, a.p[2]]), C.fov, a.ex.s || 1); return { sisi: si, ...a.ex, px, key: a.fn + JSON.stringify(a.o) + si + (a.ex.garis ?? '') + (a.ex.isi ?? ''), draw: (q_) => T[a.fn](q_, a.o), x: a.p[0], y: a.p[1], z: a.p[2] }; }); };
  if (typeof window !== 'undefined') Object.assign(window, { SHOTS, ADEGAN: LAIN.map((s) => s.id) });
  return { TOTAL, SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt };
};

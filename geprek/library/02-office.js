// 02-office.js: pemeran "Freekitiew": hero kantoran, OB, satpam, benang, efek gerak
// ===== Cast "Freekitiew" (nyambung ke toonbase.js). Ruang desain 1000x1000, telapak di y=975, tengah x=500 =====
const CIP = "#f0e2bd", CIPS = [0.8, 0.72, 0.72], CUFF = "#e6d2a0", HP = "#343846", HPD = "#1f212b", MAR = "#8c2231", MARH = "#a93143", MAG = "#e0247f", MAGH = "#f4569f",
  LIP = "#33102a", FSK = "#f3c9a0", HSK = "#ffd9b3", SHIRT = "#6fa3dc", TIE = "#df3a3a", HAIR = "#3b2a33", PANT = "#2c3047", HPANT = "#38415f";
const R2 = rad;
/** gambar dengan pivot, rotasi (derajat), skala, geser */
export const withT = (p, cx, cy, deg, sx, sy, fn, dx = 0, dy = 0) => { const g = p.g; g.save(); g.translate(cx + dx, cy + dy); g.rotate(R2(deg)); g.scale(sx, sy); g.translate(-cx, -cy); fn(); g.restore(); };
const limb = (p, a, k, b, w, col, ol = 9) => { p.ol = ol; p.line(k ? curve(a, k, b, 14) : [a, b], col, w); };
const hand = (p, x, y, col, r = 17) => { p.ell(x, y, r, r * 0.95, col, 8); };
const shoe = (p, x, y, dir = 1, rot = 0, col = "#23222e") => withT(p, x, y, rot, 1, 1, () => { p.poly([...ellPts(x + dir * 12, y - 10, 34, 17, 180, 360), [x + dir * 12 + 34, y + 4], [x + dir * 12 - 34, y + 4]], col, 8); p.stroke([[x + dir * 12 - 30, y + 2], [x + dir * 12 + 30, y + 2]], 5, "#d9d5cc"); });
/** pita/kain dari garis tengah, melebar w0 -> w1 */
const ribbon = (p, pts, w0, w1, col, ol = 8) => {
  const L = [], R = [], n = pts.length - 1;
  pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / n) / 2; L.push([q[0] - dy / l * w, q[1] + dx / l * w]); R.push([q[0] + dy / l * w, q[1] - dx / l * w]); });
  p.poly([...L, ...R.reverse()], col, ol);
};
const flow = (x, y, dx, dy, n, amp, ph) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(ph - i * 0.8) * amp * k; o.push([x + dx * k + (dy ? s * Math.abs(dy) / (Math.abs(dx) + Math.abs(dy)) : 0), y + dy * k + s * Math.abs(dx) / (Math.abs(dx) + Math.abs(dy) + 1) + 0.0 * i]); } return o; };

export const yarn2D = (p, x, y, r, col, tail = null) => {
  if (tail) { p.stroke(tail, 15); p.stroke(tail, 7, col); }
  const c = ellPts(x, y, r, r); p.shadedFill(c, col, mul(col, [0.62, 0.5, 0.66]), R2(-120), r);
  p.clip(c, () => { const d = mul(col, [0.66, 0.5, 0.62]);
    for (let i = -3; i <= 3; i++) { p.arc(x - r * 1.1, y + i * r * 0.13 + r * 0.5, r * 1.7, r * 1.2, -80, 10, 2.8, d); }
    for (let i = 0; i < 5; i++) p.arc(x + r * 1.0, y + r * 0.9, r * (0.75 + i * 0.14), r * (0.8 + i * 0.14), 170, 280, 2.8, d); });
  p.poly(c, null, 9);
};

/** bibir gelap kecil, sedikit miring; terbuka = satu gigi nongol */
const lips = (p, x, y, s, open = 0) => withT(p, x, y, -5, 1, 1, () => {
  const d = open * 26;
  if (open) { p.ell(x, y + d * 0.55, 19 * s, 6 + d * 0.62, "#2a0a18", 0); p.poly(rrect(x - 3 * s, y - 1, x + 10 * s, y + 15 * s, 3), "#fffdf2", 4); }
  p.poly([...curve([x - 27 * s, y + 1], [x - 12 * s, y - 8 * s], [x, y - 4 * s], 7), ...curve([x, y - 4 * s], [x + 12 * s, y - 8 * s], [x + 27 * s, y + 1], 7), ...curve([x + 27 * s, y + 1], [x, y + 4 * s], [x - 27 * s, y + 1], 9)], LIP, 2);
  p.poly([...curve([x - 23 * s, y + 3 + d * 0.8], [x, y + 5 * s + d], [x + 23 * s, y + 3 + d * 0.8], 9), ...curve([x + 23 * s, y + 3 + d * 0.8], [x, y + 17 * s + d], [x - 23 * s, y + 3 + d * 0.8], 9)], LIP, 2);
  p.stroke([[x - 9 * s, y + 9.5 * s + d], [x + 3 * s, y + 10.5 * s + d]], 3, "#a06a92");
});
/** alis tipis, naik sebelah */
const thinBrow = (p, x, y, s, up) => p.stroke(curve([x - s * 17, y + 3], [x + s * 3, y - 6 - up], [x + s * 23, y + 3 - up * 0.4], 8), 6);
/** mata Freekitiew: datar (kelopak setengah), melotot, kedip */
const fEye = (p, x, y, expr, blink, look, k = 1) => {
  if (blink >= 1) { p.stroke(curve([x - 19 * k, y + 2], [x, y + 7], [x + 19 * k, y + 2], 7), 7); return; }
  const wide = expr === "melotot", rx = (wide ? 23 : 19) * k, ry = (wide ? 24 : 18) * k, e = ellPts(x, y, rx, ry);
  p.poly(e, "#ffffff", 0); p.clip(e, () => p.dot(x + look * 7, y + (wide ? 0 : 6), wide ? 5 : 7.5));
  const lid = wide ? 0 : blink > 0 ? 0.8 : 0.54;
  if (lid) p.clip(e, () => p.poly([[x - 30, y - 30], [x + 30, y - 30], [x + 30, y - ry + 2 * ry * lid], [x - 30, y - ry + 2 * ry * lid]], "#d9a88a", 0));
  p.poly(e, null, 6); if (lid) p.stroke([[x - rx - 2, y - ry + 2 * ry * lid], [x + rx + 2, y - ry + 2 * ry * lid]], 7);
  p.stroke(curve([x - 13 * k, y + ry + 7], [x, y + ry + 12], [x + 13 * k, y + ry + 7], 6), 3.5, "#c08a6c");
};
const glass = (p, x, y, r, fog, glint) => { const c = ellPts(x, y, r, r); if (fog) p.poly(c, `rgba(236,246,255,${fog})`, 0); else p.poly(c, "rgba(255,255,255,.10)", 0);
  if (glint > 0) p.clip(c, () => p.poly([[x - r + glint * 2.6 * r - 14, y - r], [x - r + glint * 2.6 * r + 8, y - r], [x - r + glint * 2.6 * r - 16, y + r], [x - r + glint * 2.6 * r - 38, y + r]], "rgba(255,255,255,.9)", 0));
  p.poly(c, null, 5.5); };

const HB = (facing) => ({ a: 112, b: 139, nTop: 1.9, nBot: 1.95, egg: -0.07, asym: 0.03 * facing, rot: 0, noise: 0.004, seed: 9 });
const stubble = (p, x, y, w, h) => { for (const k of [1.1, 0.95, 0.8]) p.ell(x, y + 6, w * k, h * k, "rgba(96,104,140,.09)", 0); for (let i = 0; i < 26; i++) p.dot(x + (rnd(5, i) - 0.5) * w * 1.5, y + (rnd(8, i) - 0.4) * h * 1.3, 1.9, "rgba(70,70,100,.55)"); };
const twinkle = (p, x, y, k) => { const s = 44 * Math.sin(Math.PI * k); if (s > 3) p.poly([[x, y - s], [x + s * 0.18, y - s * 0.18], [x + s, y], [x + s * 0.18, y + s * 0.18], [x, y + s], [x - s * 0.18, y + s * 0.18], [x - s, y], [x - s * 0.18, y - s * 0.18]], "#ffffff", 4); };
/** kepala depan / 3-4: lonjong, dagu panjang, topi karet krem bertepi gulung */
export const fkHead = (p, cx, hc, o) => {
  const { facing = 0, expr = "datar", blink = 0, look = 0, light = DEF_LIGHT, sweat = 0, glint = 0, open = 0 } = o, th = thickAngle(light), wide = expr === "melotot", fc = cx + facing * 26, yc = hc - 12;
  const H = HB(facing), hp = blobPts(cx, yc, H); p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.clip(hp, () => stubble(p, fc, hc + 88, 58, 44)); p.inkRing(hp, 13, th);
  const eY = (x) => hc - 84 + 26 * ((x - fc) / 112) ** 2, cap = blobPts(cx, yc, { ...H, a: 118, b: 145 }).filter(([x, y]) => y < eY(x)).sort((a, b) => Math.atan2(a[1] - yc, a[0] - cx) - Math.atan2(b[1] - yc, b[0] - cx)), L = cap[0], Q = cap[cap.length - 1], ed = [];
  for (let i = 0; i <= 16; i++) { const x = Q[0] + (L[0] - Q[0]) * i / 16; ed.push([x, eY(x)]); }
  const cp = [...cap, ...ed]; p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128, 0.35); p.clip(cp, () => { p.stroke(curve([cx - 64, hc - 96], [cx - 40, hc - 122], [cx - 8, hc - 130], 8), 12, "#fffdf0"); p.dot(cx + 14, hc - 129, 6, "#fffdf0"); }); p.poly(cp, null, 9);
  p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf"); // tepi karet gulung
  const ey = hc - 16, ex = 43;
  fEye(p, fc - ex, ey, expr, blink, look, 1.08); fEye(p, fc + ex, ey + 3, expr, blink, look, 0.88);
  thinBrow(p, fc - ex, ey - (wide ? 36 : 28), -1, wide ? 6 : 0); thinBrow(p, fc + ex, ey - (wide ? 38 : 33), 1, wide ? 8 : 9);
  p.stroke([...curve([fc + 3, ey - 6], [fc + 6, hc + 14], [fc + 15, hc + 27], 7), ...curve([fc + 15, hc + 27], [fc + 6, hc + 40], [fc - 9, hc + 32], 7)], 5.5); // hidung panjang
  lips(p, fc + 3, hc + 57, 1, open);
  if (!open) p.stroke(curve([fc - 11, hc + 100], [fc + 1, hc + 95], [fc + 13, hc + 100], 6), 4.5, "#c08a6c");
  if (sweat) for (const [a, b, k] of [[78, -34, 0], [-80, -4, 0.45]]) { const t = (sweat + k) % 1; p.poly([[fc + a, hc + b - 24 + t * 40], ...ellPts(fc + a, hc + b + t * 40, 9, 12, -20, 200)], "#9fdcff", 5); }
  if (o.hp !== false) withT(p, cx, hc, 0, 1, 1, () => {
    p.arc(cx, hc - 6, 128, 154, 190, 350, 46); p.arc(cx, hc - 6, 128, 154, 190, 350, 30, HP); p.arc(cx, hc - 8, 133, 160, 222, 318, 5, "#7d859c");
    for (const s of [-1, 1]) { const kx = cx + s * (128 - s * facing * 12), ky = hc + 6;
      const cu = blobPts(kx - s * 13, ky, { a: 27, b: 63, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.poly(cu, "#4a4f61", 10);
      const sh = blobPts(kx + s * 15, ky, { a: 34, b: 73, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 11);
      p.ell(kx + s * 19, ky, 15, 44, "#4d5468", 5); p.ell(kx + s * 20, ky, 6, 25, "#8f98b3", 0); }
  }, 0, o.hpY || 0);
  if (glint > 0) twinkle(p, cx - 40, hc - 108, glint);
  if (o.stick !== undefined) withT(p, fc + 26 - o.stick * 50, hc + 70, 24, 1, 1, () => { const x = fc + 26 - o.stick * 50, y = hc + 70; p.poly(rrect(x - 7, y - 2, x + 7, y + 26, 3), "#5a1c48", 3); p.poly(rrect(x - 10, y + 22, x + 10, y + 74, 3), "#d8b25a", 4); });
};
/** kepala profil menghadap kanan */
export const fkHeadSide = (p, cx, hc, o) => {
  const { expr = "datar", blink = 0, light = DEF_LIGHT, sweat = 0, open = 0, look = 0.5 } = o, th = thickAngle(light), wide = expr === "melotot", yc = hc - 12, H = { ...HB(1), a: 110, asym: 0.06, rot: R2(-7) }, hp = blobPts(cx, yc, H);
  p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.clip(hp, () => stubble(p, cx + 58, hc + 92, 50, 42)); p.inkRing(hp, 13, th);
  const big = blobPts(cx, yc, { ...H, a: 116, b: 145 }), at = (a) => big.reduce((m, v) => { const d = Math.abs(((Math.atan2(v[1] - yc, v[0] - cx) * 180 / Math.PI + 360) % 360) - a); return d < m[0] ? [d, v] : m; }, [999, null])[1], arc = []; for (let a = 150; a <= 328; a += 6) arc.push(at(a));
  const F_ = arc[arc.length - 1], Bk = arc[0], ed = [...curve(F_, [cx + 34, hc - 62], [cx - 20, hc - 14], 10), ...curve([cx - 20, hc - 14], [cx - 60, hc + 34], Bk, 8)], cp = [...arc, ...ed];
  p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128, 0.35); p.clip(cp, () => p.stroke(curve([cx - 78, hc - 74], [cx - 62, hc - 108], [cx - 34, hc - 128], 8), 12, "#fffdf0")); p.poly(cp, null, 9); p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf");
  const nx = Math.max(...hp.filter(([, y]) => Math.abs(y - hc - 4) < 10).map((v) => v[0]));
  p.poly([[nx - 14, hc - 12], [nx - 2, hc - 10], [nx + 30, hc + 26], [nx + 22, hc + 36], [nx - 14, hc + 34]], FSK, 0); p.stroke([...curve([nx - 1, hc - 10], [nx + 14, hc + 8], [nx + 29, hc + 26], 6), ...curve([nx + 29, hc + 26], [nx + 22, hc + 40], [nx - 4, hc + 33], 6)], 7);
  const ex = cx + 74, ey = hc - 15; fEye(p, ex, ey, expr, blink, look, 1); thinBrow(p, ex, ey - (wide ? 38 : 32), 1, wide ? 8 : 7);
  p.clip(hp, () => lips(p, cx + 92, hc + 58, 0.85, open));
  if (sweat) p.poly([[cx + 30, hc - 30 + sweat * 26], ...ellPts(cx + 30, hc - 6 + sweat * 26, 9, 11, -20, 200)], "#9fdcff", 5);
  const bd = curve([cx - 18, hc - 40], [cx - 24, hc - 126], [cx + 2, hc - 158], 10); p.stroke(bd, 52); p.stroke(bd, 34, HP); p.stroke(curve([cx - 28, hc - 66], [cx - 32, hc - 122], [cx - 8, hc - 157], 8), 5, "#7d859c");
  const kx = cx - 18, ky = hc + 10, sh = blobPts(kx, ky, { a: 58, b: 76, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: R2(4), noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 12);
  p.ell(kx, ky, 37, 51, "#4d5468", 6, 0, 360, 4); p.ell(kx, ky, 21, 31, HP, 5, 0, 360, 4); p.arc(kx, ky, 29, 41, 200, 280, 5, "#9aa3bd");
};
const bow = (p, x, y, s, sq = 1) => { // pita syal: dua simpul + ikatan
  for (const d of [-1, 1]) { const w = 70 * s * sq; p.poly([[x, y], ...curve([x + d * w * 0.35, y - 34 * s], [x + d * w * 1.05, y - 44 * s], [x + d * w * 1.12, y - 4 * s], 8), ...curve([x + d * w * 1.1, y + 6 * s], [x + d * w * 0.95, y + 36 * s], [x + d * w * 0.3, y + 22 * s], 8)], MAGH, 9);
    p.stroke(curve([x + d * 16 * s, y - 3], [x + d * w * 0.5, y - 14 * s], [x + d * w * 0.78, y - 12 * s], 6), 4, "#a81560"); p.stroke(curve([x + d * 16 * s, y + 6], [x + d * w * 0.45, y + 10 * s], [x + d * w * 0.66, y + 12 * s], 6), 4, "#a81560"); }
  p.ell(x, y, 19 * s, 22 * s, MAG, 9); };
const jacket = (p, tp, x, top, bot, light) => { p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.clip(tp, () => { p.band([[x - 140, bot - 12], [x + 140, bot - 12]], "#6d1826", 26, 3); for (let i = -9; i <= 9; i++) p.stroke([[x + i * 11, bot - 24], [x + i * 11, bot + 6]], 2.5, "#4d0f1b"); p.stroke([[x, top], [x, bot - 24]], 7); p.stroke([[x, top], [x, bot - 24]], 2.5, "#d8b25a"); }); };

/** Freekitiew jongkok menghadap depan (6D, 7A) */
export const fkCrouch = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, bob = 0, headTilt = 0 } = o, x = 500, dy = bob * 100;
  for (const s of [-1, 1]) { limb(p, [x + s * 34, 900], [x + s * 170, 792], [x + s * 118, 955], 42, PANT, 10); shoe(p, x + s * 118, 971, s); }
  if (o.hp !== false) { const cord = flow(x + 146, 600 + dy, 34, 380, 9, 14, ph); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076"); }
  withT(p, x, 940, 0, 1, 1, () => {
    const tp = blobPts(x, 812, { a: 92, b: 118, nTop: 2.2, nBot: 2.7, egg: 0.1, asym: 0, rot: 0, noise: 0.005, seed: 3 }); jacket(p, tp, x, 700, 925, light); p.inkRing(tp, 12, thickAngle(light));
    ribbon(p, flow(x - 12, 716, -34, 150, 7, 8, ph), 30, 50, MAG); ribbon(p, flow(x + 14, 716, 30, 172, 7, 8, ph + 1), 30, 50, MAG);
    const late = []; for (const s of [-1, 1]) { let H = [x + s * 58, 912], K = [x + s * 128, 820]; if (o.hands === 'bow') { H = [x + s * (40 + 62 * (o.pull || 0)), 736 - 16 * (o.pull || 0)]; K = [x + s * 150, 830]; } if (o.hands === 'zip' && s > 0) { H = [x + 12, 905 - 150 * o.zip]; K = [x + 136, 850]; }
      const arm = () => { limb(p, [x + s * 74, 752], K, [H[0] + s * 4, H[1] - (o.hands ? -10 : 14)], 32, MARH, 9); hand(p, H[0], H[1], FSK, 19); if (o.hands) for (let i = 0; i < 3; i++) p.stroke([[H[0] - s * 15, H[1] - 8 + i * 8], [H[0] - s * 3, H[1] - 9 + i * 8]], 3.5); }; if (o.hands) late.push(arm); else arm(); }
    if (o.hands === 'zip') { const zy = 905 - 150 * o.zip; p.poly([[x - 4, zy], [x - 40, 716], [x + 40, 716], [x + 4, zy]], "#f7efe2", 7); for (let i = 0; i < 6; i++) { const yy = 728 + i * 26; if (yy < zy - 20) p.stroke([[x - 26 + i * 3, yy], [x + 26 - i * 3, yy]], 3, "#d9cbb4"); } p.poly(rrect(x - 8, zy - 10, x + 8, zy + 22, 4), "#f0cf6a", 5); }
    p.poly(blobPts(x, 704, { a: 96, b: 32, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
    withT(p, x, 700, headTilt, 1, 1, () => fkHead(p, x, 592, o)); bow(p, x, 722, 1.05 * (o.bowS || 1), o.bowSq || 1); late.forEach((f) => f());
  }, 0, dy);
};
/** badan atas Freekitiew tampak depan. arm: hang | lift | wave | throw */
const fkTop = (p, x, o) => {
  const { light = DEF_LIGHT, ph = 0, headTilt = 0, arm = 'hang', k = 0 } = o, front = [];
  if (o.hp !== false) { const cord = flow(x + 146, 440, 30, 330, 9, 12, ph); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076"); }
  const tp = blobPts(x, 628, { a: 96, b: 134, nTop: 2.2, nBot: 2.7, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 3 });
  for (const s of [-1, 1]) { const A = [x + s * 84, 572]; let K = [x + s * 120, 650], H = [x + s * 112, 738];
    if (arm === 'lift') { K = lerp2(K, [x + s * 222, 520], k); H = lerp2(H, [x + s * 196, 318], k); if (k > 0 && k < 1) K = [K[0] + s * 34 * Math.sin(Math.PI * k), K[1]]; }
    if (arm === 'wave' && s > 0) { K = [x + 212, 560]; H = [x + 214 + 30 * k, 352]; }
    if (arm === 'throw') { const t = (k + (s > 0 ? 0.5 : 0)) % 1, w = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65; K = lerp2([x + s * 190, 640], [x + s * 212, 520], w); H = lerp2([x + s * 116, 600], [x + s * 232, 400], w); }
    const arm_ = () => { limb(p, A, K, H, 32, MARH, 9);
    if (o.yarn && (arm === 'lift' || arm === 'throw')) yarn2D(p, H[0], H[1] - 46, o.yr || 50, s < 0 ? "#df3140" : MAG, flow(H[0] + s * 40, H[1] - 30, s * 34, 130, 7, 12, ph + s));
    if (o.claw) for (let i = -2; i <= 2; i++) p.stroke(curve([H[0], H[1]], [H[0] + i * 20, H[1] - 40], [H[0] + i * 24 - s * 24, H[1] - 84], 6), 13);
    hand(p, H[0], H[1] + (arm === 'hang' ? 18 : 0), FSK, 19);
    if (arm === 'wave' && s > 0) for (let i = 0; i < 4; i++) { p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 34]], 16); p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 34]], 8, FSK); } }; if ((arm === 'lift' && k < 0.72 && k > 0.02) || arm === 'throw') front.push(arm_); else arm_(); }
  jacket(p, tp, x, 500, 758, light); p.inkRing(tp, 12, thickAngle(light));
  ribbon(p, flow(x - 12, 540, -34, 160, 7, 8, ph), 30, 50, MAG); ribbon(p, flow(x + 14, 540, 30, 186, 7, 8, ph + 1), 30, 50, MAG);
  p.poly(blobPts(x, 528, { a: 98, b: 32, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
  withT(p, x, 520, headTilt, 1, 1, () => fkHead(p, x, 414, o)); bow(p, x, 546, 1.05); front.forEach((g) => g());
};
/** berdiri menghadap depan. step: fase langkah ke arah kamera */
export const fkStand = (p, o = {}) => {
  const { lean = 0, step } = o, x = 500;
  for (const s of [-1, 1]) { const up = step === undefined ? 0 : Math.max(0, Math.sin(step + (s > 0 ? Math.PI : 0))) * 62; limb(p, [x + s * 32, 730], up ? [x + s * 46, 850 - up * 0.7] : null, [x + s * 38, 950 - up], 42, PANT, 10); shoe(p, x + s * 38, 971 - up, s); }
  withT(p, x, 760, lean, 1, 1, () => fkTop(p, x, o), 0, step === undefined ? 0 : -9 * Math.abs(Math.sin(step)));
};
/** tampak belakang (6G, 6I, 12F): wajah tidak pernah terlihat */
export const fkBack = (p, o = {}) => {
  const { light = DEF_LIGHT, hpY = 0, sq = 1, wave } = o, x = 500, hc = 414;
  const tp = blobPts(x, 648, { a: 104, b: 150, nTop: 2.2, nBot: 2.7, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 3 });
  for (const s of [-1, 1]) { let K = [x + s * 126, 680], H = [x + s * 100, 800]; if (o.hands === 'cap') { K = [x + s * 210, 540]; H = [x + s * (128 - 8 * (o.tug || 0)), 430 + 26 * (o.tug || 0)]; } if (o.hands === 'cups') { K = [x + s * 232, 560]; H = [x + s * 196, 440 + hpY]; } if (wave !== undefined && s > 0) { K = [x + 214, 590]; H = [x + 236 + 30 * wave, 440]; }
    const arm = () => { limb(p, [x + s * 88, 588], K, H, 34, MARH, 9); hand(p, H[0], H[1], FSK, 21); if (wave !== undefined && s > 0) for (let i = 0; i < 4; i++) { p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 36]], 17); p.stroke([[H[0] - 14 + i * 9, H[1] - 8], [H[0] - 18 + i * 12, H[1] - 36]], 9, FSK); } };
    if (o.hands || wave !== undefined && s > 0) (p._late = p._late || []).push(arm); else arm(); }
  p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.clip(tp, () => { p.stroke(curve([x - 90, 600], [x, 628], [x + 90, 600], 10), 5, "#5d1420"); p.band([[x - 140, 786], [x + 140, 786]], "#6d1826", 26, 3); }); p.inkRing(tp, 12, thickAngle(light));
  p.poly(blobPts(x, 530, { a: 104, b: 36, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10); p.stroke(curve([x - 80, 528], [x, 548], [x + 82, 524], 8), 5, "#a81560");
  withT(p, x, 520, o.headTilt || 0, 1 / Math.sqrt(sq), sq, () => {
    const yc = hc - 12, hp = blobPts(x, yc, HB(0)); p.shadedFill(hp, FSK, mul(FSK, [0.86, 0.7, 0.74]), light, 128); p.inkRing(hp, 13, thickAngle(light));
    const eY = (X) => hc + 62 + 12 * (1 - ((X - x) / 112) ** 2), cap = blobPts(x, yc, { ...HB(0), a: 118, b: 145 }).filter(([, y]) => y < hc + 62).sort((a, b) => ((Math.atan2(a[1] - yc, a[0] - x) + 5 * Math.PI) - 0) % (2 * Math.PI) - 0 - ((Math.atan2(b[1] - yc, b[0] - x) + 5 * Math.PI) % (2 * Math.PI)));
    const cs = cap.map(([a, b]) => [((Math.atan2(b - yc, a - x) - Math.PI / 2 + 4 * Math.PI) % (2 * Math.PI)), a, b]).sort((a, b) => a[0] - b[0]).map((v) => [v[1], v[2]]), L = cs[0], Q = cs[cs.length - 1], ed = []; for (let i = 0; i <= 14; i++) { const X = Q[0] + (L[0] - Q[0]) * i / 14; ed.push([X, eY(X)]); }
    const cp = [...cs, ...ed]; p.shadedFill(cp, CIP, mul(CIP, CIPS), light, 128); p.clip(cp, () => { p.stroke(curve([x - 66, hc - 74], [x - 44, hc - 108], [x - 8, hc - 122], 8), 13, "#fffdf0"); p.dot(x + 15, hc - 122, 6.5, "#fffdf0"); p.stroke(curve([x - 70, hc + 34], [x - 30, hc + 44], [x + 6, hc + 36], 6), 3, "#c9b27c"); p.stroke(curve([x + 20, hc + 44], [x + 52, hc + 46], [x + 78, hc + 32], 6), 3, "#c9b27c"); }); p.poly(cp, null, 9); p.stroke(ed, 25); p.stroke(ed, 11, "#fff3cf");
    if (o.hp !== false) withT(p, x, hc, 0, 1, 1, () => { p.arc(x, hc - 6, 128, 154, 190, 350, 48); p.arc(x, hc - 6, 128, 154, 190, 350, 32, HP); p.arc(x, hc - 8, 133, 160, 222, 318, 5, "#7d859c"); for (const s of [-1, 1]) { const kx = x + s * 137, sh = blobPts(kx, hc + 6, { a: 42, b: 74, nTop: 2.3, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 }); p.shadedFill(sh, HP, HPD, light, 74); p.poly(sh, null, 11); p.ell(kx + s * 14, hc + 6, 14, 41, "#4d5468", 5); } }, 0, hpY);
  });
  (p._late || []).forEach((f) => f()); p._late = null;
};
/** ngos-ngosan: membungkuk, tangan di lutut */
export const fkPant = (p, o = {}) => {
  const { light = DEF_LIGHT, br = 0 } = o, x = 500, d = 12 * br;
  for (const s of [-1, 1]) { limb(p, [x + s * 40, 700], [x + s * 74, 800], [x + s * 50, 950], 42, PANT, 10); shoe(p, x + s * 50, 971, s); }
  const cord = flow(x + 150, 690 + d, 24, 240, 9, 10, br); p.stroke(cord, 17); p.stroke(cord, 7, "#5a6076");
  const tp = blobPts(x, 570 + d * 0.6, { a: 128 + 6 * br, b: 112, nTop: 2.2, nBot: 2.4, egg: 0.02, asym: 0, rot: 0, noise: 0.005, seed: 3 }); p.gradFill(tp, MAR, mul(MAR, [0.62, 0.55, 0.7]), light); p.inkRing(tp, 12, thickAngle(light)); p.stroke(curve([x, 466 + d], [x + 5, 510 + d], [x, 540 + d], 6), 5, "#5d1420");
  for (const s of [-1, 1]) { limb(p, [x + s * 108, 590 + d], [x + s * 186, 690 + d * 0.6], [x + s * 82, 796], 34, MARH, 9); hand(p, x + s * 78, 806, FSK, 22); }
  ribbon(p, flow(x - 26, 742 + d, -8, 150, 7, 8, br * 2), 30, 48, MAG); ribbon(p, flow(x + 18, 742 + d, 12, 128, 7, 8, br * 2 + 1), 30, 48, MAG);
  p.poly(blobPts(x, 730 + d, { a: 92, b: 28, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
  fkHead(p, x, 624 + d, { ...o, fog: 0.72, open: 0.5 + 0.5 * br, blink: 0 }); bow(p, x, 744 + d, 0.9);
};
const chairFront = (p, x) => { p.poly(rrect(x - 92, 520, x + 92, 742, 34), "#3d4358", 10); for (const [dx, dy] of [[-112, 0], [-56, 8], [0, 12], [56, 8], [112, 0]]) { limb(p, [x, 890], null, [x + dx, 925 + dy], 17, "#68728c", 9); p.ell(x + dx, 950 + dy, 15, 19, "#2a2c38", 8); } limb(p, [x, 890], null, [x, 780], 24, "#7f8aa6", 9); p.poly(rrect(x - 104, 742, x + 104, 784, 20), "#4a5169", 10); };
/** duduk di kursi, dari depan, melempar benang bergantian */
export const fkChairFront = (p, o = {}) => { const x = 500; chairFront(p, x); withT(p, x, 760, o.lean || 0, 1, o.sqy || 1, () => fkTop(p, x, { ...o, arm: o.arm || 'throw', yarn: !o.arm })); for (const s of [-1, 1]) { limb(p, [x + s * 66, 790], null, [x + s * 74, 890], 40, PANT, 10); p.ell(x + s * 62, 770, 38, 34, PANT, 10); shoe(p, x + s * 74, 912, s); } };
export const chairOnly = (p) => { const x = 500; chairFront(p, x); };
/** Kursi kantor beroda + Freekitiew, melaju ke kanan. spin = rotasi roda (rad), tilt = jungkit, turn: 0 profil, 1 menoleh ke kamera */
export const fkChair = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, spin = 0, tilt = 0, lean = 0, turn = 0, wind = 1, kick = 0, headDy = 0, sq = 1 } = o, x = 470, ax = x - 86;
  withT(p, ax, 957, tilt, 1, 1, () => {
    const hub = [x, 900], cs = [[-92, 957], [-30, 961], [36, 961], [96, 957]];
    limb(p, [x, 890], null, [x, 780], 24, "#7f8aa6", 9); p.stroke([[x - 5, 880], [x - 5, 790]], 5, "#c3cce0");
    for (const [dx, y] of cs) limb(p, hub, null, [x + dx, y - 26], 17, "#68728c", 9);
    for (const [dx, y] of cs) { p.ell(x + dx, y, 19, 19, "#2a2c38", 8); for (let k = 0; k < 3; k++) { const a = spin + k * Math.PI / 1.5; p.stroke([[x + dx, y], [x + dx + 13 * Math.cos(a), y + 13 * Math.sin(a)]], 4, "#aab4cc"); } p.dot(x + dx, y, 5, "#dfe5f2"); }
    limb(p, [x - 84, 762], [x - 128, 748], [x - 118, 650], 18, "#68728c", 8);
    withT(p, x, 975, 0, sq, 1 / sq, () => {
      const hip = [x - 14, 742];
      // kaki jauh
      limb(p, [hip[0] + 8, 742], [x + 116, 716], [x + 128, 868], 36, "#22263a", 9); shoe(p, x + 130, 886, 1, -6);
      // syal + kabel tertiup ke belakang (di balik badan)
      withT(p, hip[0], hip[1], lean, 1, 1, () => {
        const c = flow(x - 24, 500, -250 * wind, 250 - 210 * wind, 12, o.cab || 34, ph); p.stroke(c, 17); p.stroke(c, 7, "#6a718a");
        ribbon(p, flow(x - 26, 548, -190 * wind, 170 - 150 * wind, 9, 26, ph + 1.2), 30, 56, "#b71a66"); });
      p.poly(rrect(x - 146, 566, x - 92, 742, 24), "#3d4358", 10); p.stroke([[x - 128, 590], [x - 128, 716]], 5, "#6b7490");
      p.poly(rrect(x - 104, 742, x + 92, 784, 20), "#4a5169", 10); p.stroke([[x - 84, 755], [x + 72, 755]], 5, "#7a84a3");
      withT(p, hip[0], hip[1], lean, 1, 1, () => {
        const tp = blobPts(x - 16, 648, { a: 80, b: 118, nTop: 2.2, nBot: 2.6, egg: 0.1, asym: 0.05, rot: 0, noise: 0.005, seed: 3 }); 
        limb(p, [x + 20, 590], [x + 74, 660], [x + 104, 640], 28, "#6b1826", 9);
        jacket(p, tp, x + 44, 540, 762, light); p.inkRing(tp, 12, thickAngle(light));
        ribbon(p, flow(x - 10, 556, -175 * wind, 200 - 130 * wind, 9, 24, ph), 32, 58, MAG);
        p.poly(blobPts(x - 8, 540, { a: 82, b: 31, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.004, seed: 2 }), MAG, 10);
        withT(p, x - 8, 536, (o.headTilt || 0), 1, 1, () => (turn > 0.5 ? fkHead(p, x - 4, 426 + headDy, { ...o, facing: turn > 0.8 ? 0.25 : 0.7 }) : fkHeadSide(p, x - 4, 426 + headDy, o)));
        bow(p, x + 22, 556, 0.86, 0.8);
        limb(p, [x - 34, 598], [x - 26, 690], [x + 70, 682], 32, MARH, 9);
        yarn2D(p, x + 100, 664, 38, MAG, flow(x + 74, 684, -120 * wind, 30, 8, 16, ph + 2)); hand(p, x + 78, 686, FSK, 17);
      });
      // kaki dekat: kick 0 = di pijakan, 1 = menolak lantai
      const fx = x + 104 - 128 * kick, fy = 902 + 62 * kick; limb(p, [hip[0] - 4, 752], [x + 98 - 40 * kick, 726 + 40 * kick], [fx, fy - 18], 40, PANT, 10); shoe(p, fx + 4, fy, 1, 8 * kick);
    });
  });
};

// ---------------- HERO ----------------
const heroHair = (p, hp, cx, hc, light, facing, jolt = 0) => {
  const top = hp.filter(([x, y]) => y < hc - 8).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.06]).sort((a, b) => Math.atan2(a[1] - hc, a[0] - cx) - Math.atan2(b[1] - hc, b[0] - cx));
  const L = top[0], Rr = top[top.length - 1], f = facing * 16, up = 34 + jolt * 34;
  const crown = top.slice(2, -2), tuft = []; crown.forEach((q, i) => { tuft.push(q); if (i === Math.floor(crown.length * 0.42)) tuft.push([cx - 34, hc - 118 - up * 0.7], [cx - 14, hc - 118]); if (i === Math.floor(crown.length * 0.5)) tuft.push([cx + 14, hc - 116 - up], [cx + 24, hc - 114]); if (i === Math.floor(crown.length * 0.6)) tuft.push([cx + 66, hc - 100 - up * 0.6], [cx + 58, hc - 98]); });
  const bang = [[Rr[0] - 4, hc + 6], [cx + 88 + f, hc - 46], [cx + 66 + f, hc - 30], [cx + 40 + f, hc - 62], [cx + 14 + f, hc - 34], [cx - 14 + f, hc - 64], [cx - 46 + f, hc - 32], [cx - 72 + f, hc - 54], [L[0] + 4, hc + 6]];
  const pts = [L, ...tuft, Rr, ...bang]; p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 10);
  p.stroke(curve([cx - 62, hc - 84], [cx - 34, hc - 104], [cx - 2, hc - 104], 8), 6, "#7b6070");
};
export const heroHead = (p, cx, hc, o) => {
  const { facing = 0, expr = "neutral", blink = 0, look = 0, light = DEF_LIGHT, bags = false, jolt = 0, sweat = 0, squint = 0 } = o;
  const H = headBlob(5, 118, facing), hp = blobPts(cx, hc, H);
  for (const s of [-1, 1]) if (s !== Math.sign(facing)) p.ell(cx + s * 116, hc + 14, 17, 25, HSK, 9);
  p.shadedFill(hp, HSK, mul(HSK, [0.86, 0.7, 0.76]), light, 118); p.inkRing(hp, 13, thickAngle(light));
  faceFront(p, cx, hc + 10, 236, expr, facing, look, blink, false, HSK);
  if (bags) for (const s of [-1, 1]) p.arc(cx + 16.5 * facing + s * 31, hc + 20, 19, 10, 25, 155, 4.5, "#b98a86");
  heroHair(p, hp, cx, hc, light, facing, jolt);
  if (sweat) for (const [a, b, k] of [[104, -30, 0], [-100, -6, 0.5]]) { const t = (sweat + k) % 1; p.poly([[cx + a, hc + b + t * 60 - 22], ...ellPts(cx + a, hc + b + t * 60, 9, 12, -20, 200)], "#9fdcff", 5); }
};
const shirtBody = (p, x, tp, light, neck, tieLag = 0, tieLen = 150) => {
  p.gradFill(tp, SHIRT, mul(SHIRT, [0.62, 0.64, 0.78]), light); p.inkRing(tp, 12, thickAngle(light));
  p.poly([[x - 10, neck + 14], [x + 10, neck + 14], [x + 15, neck + 34], [x - 15, neck + 34]], TIE, 7);
  p.poly([[x - 11, neck + 34], [x + 11, neck + 34], [x + 23 + tieLag, neck + tieLen - 26], [x + tieLag, neck + tieLen], [x - 23 + tieLag, neck + tieLen - 26]], TIE, 7);
  p.stroke([[x - 14 + tieLag * 0.4, neck + 84], [x + 16 + tieLag * 0.5, neck + 64]], 5, "#a92530");
  for (const s of [-1, 1]) p.poly([[x, neck + 18], [x + s * 54, neck - 8], [x + s * 50, neck + 34]], "#e9f1ff", 7);
};
/** duduk di meja menghadap kamera, pipi ditopang tangan. y meja = 900 */
export const heroDesk = (p, o = {}) => {
  const { light = DEF_LIGHT, nod = 0, breathe = 0 } = o, x = 500;
  const tp = blobPts(x, 830 - breathe, { a: 116, b: 150, nTop: 2.1, nBot: 2.6, egg: 0.14, asym: 0, rot: 0, noise: 0.005, seed: 4 });
  limb(p, [x - 92, 772], [x - 176, 850], [x - 96, 940], 40, SHIRT, 10); hand(p, x - 78, 944, HSK, 22);
  shirtBody(p, x, tp, light, 700, 0, 160);
  if (o.flat) { limb(p, [x + 92, 772], [x + 176, 850], [x + 96, 940], 40, SHIRT, 10); hand(p, x + 78, 944 - (o.type || 0), HSK, 22); withT(p, x, 712, nod, o.hx || 1, o.hy || 1, () => heroHead(p, x, 588, o)); return; }
  limb(p, [x + 96, 776], [x + 210, 850], [x + 196, 946], 40, mix(SHIRT, INK, 0.12), 10);
  withT(p, x, 712, 9 + nod, 1, 1, () => heroHead(p, x + 8, 588 + nod * 1.2, o));
  limb(p, [x + 196, 946], [x + 186, 800], [x + 138, 700 + nod * 1.6], 38, SHIRT, 10); p.poly(blobPts(x + 128, 668 + nod * 1.8, { a: 32, b: 40, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0.5, noise: 0, seed: 2 }), HSK, 9);
  for (let i = 0; i < 3; i++) p.stroke(curve([x + 104 + i * 15, 640 + i * 5 + nod * 1.8], [x + 108 + i * 15, 648 + nod * 1.8], [x + 110 + i * 14, 664 + i * 3 + nod * 1.8], 5), 4.5);
};
/** membeku (12C): bahu naik, tangan mengepal di dada */
export const heroFreeze = (p, o = {}) => {
  const { light = DEF_LIGHT, shake = 0 } = o, x = 500 + shake;
  for (const s of [-1, 1]) { limb(p, [x + s * 30, 740], [x + s * 20, 840], [x + s * 30, 950], 42, HPANT, 10); shoe(p, x + s * 30, 971, s); }
  const tp = blobPts(x, 640, { a: 100, b: 132, nTop: 2.0, nBot: 2.6, egg: 0.06, asym: 0, rot: 0, noise: 0.005, seed: 4 }); shirtBody(p, x, tp, light, 526, shake * 0.8, 170);
  if (o.arms === 'down' || o.wrap) for (const s of [-1, 1]) { limb(p, [x + s * 88, 560], [x + s * 124, 650], [x + s * (o.wrap ? 88 : 116), 742], 38, SHIRT, 10); hand(p, x + s * (o.wrap ? 86 : 116), 756, HSK, 20); }
  if (o.wrap) for (let i = 0; i < 9; i++) { const y = 566 + i * 23, w = 118 - Math.abs(i - 3) * 4; const c = curve([x - w, y + (i % 2 ? 14 : -6)], [x, y + 26], [x + w, y + (i % 2 ? -8 : 12)], 12); p.stroke(c, 19); p.stroke(c, 10, "#ffb0cf"); }
  heroHead(p, x, 418, o);
  if (o.arms === 'down' || o.wrap) return;
  for (const s of [-1, 1]) { limb(p, [x + s * 92, 556], [x + s * 158, 660], [x + s * 66, 612], 38, SHIRT, 10); p.poly(blobPts(x + s * 54, 596, { a: 30, b: 28, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 }), HSK, 9); for (let i = 0; i < 3; i++) p.stroke([[x + s * (42 + i * 11), 578], [x + s * (43 + i * 11), 592]], 4); }
};
export const fxSpark = (p, seed, n = 30) => { for (let i = 0; i < n; i++) { const a = R2(196 + rnd(seed, i) * 64), d = 6 + rnd(seed, i + 40) ** 1.6 * 520, l = 24 + rnd(seed, i + 80) * 80, X = 900 + Math.cos(a) * d, Y = 930 + Math.sin(a) * d * 0.62; p.stroke([[X, Y], [X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.5]], 12, i % 3 ? "#ffb13d" : "#ff7a2e"); p.stroke([[X, Y], [X + Math.cos(a) * l * 0.8, Y + Math.sin(a) * l * 0.4]], 5, "#fff6cf"); } };
export const fxSmoke = (p, t, col = "238,232,245") => { for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1, x = 500 + Math.sin(k * 5 + i) * 60 * (0.4 + k), y = 900 - k * 640; p.stroke(curve([x, y], [x + 40 * Math.sin(k * 7), y - 60], [x + 10, y - 120], 8), 40 * (1 - k) + 14, `rgba(${col},${(0.42 * Math.sin(Math.PI * k)).toFixed(2)})`); } };
export const fxLines = (p, seed) => { for (let i = 0; i < 9; i++) { const y = 60 + rnd(seed, i) * 880, x = rnd(seed, i + 20) * 500, l = 240 + rnd(seed, i + 50) * 420; p.stroke([[x, y], [x + l, y]], 3 + rnd(seed, i + 70) * 6, "rgba(214,228,255,.55)"); } };

/** kepala hero profil menghadap kanan */
export const heroHeadSide = (p, cx, hc, o) => {
  const { expr = "shock", blink = 0, light = DEF_LIGHT, sweat = 0, jolt = 0 } = o, H = { ...headBlob(5, 118, 1), asym: 0.1, rot: R2(3) }, hp = blobPts(cx, hc, H);
  p.shadedFill(hp, HSK, mul(HSK, [0.86, 0.7, 0.76]), light, 118); p.inkRing(hp, 13, thickAngle(light)); faceSide(p, cx, hc + 10, 236, expr, blink, false, HSK);
  const pts = []; for (let a = 150; a <= 338; a += 8) { const k = 1.06; pts.push([cx + 122 * k * Math.cos(R2(a)), hc + 114 * k * Math.sin(R2(a))]); if (a === 214 || a === 238 || a === 262) pts.push([cx + (170 + jolt * 30) * Math.cos(R2(a - 6)), hc + (160 + jolt * 30) * Math.sin(R2(a - 6))]); }
  pts.push([cx + 84, hc - 36], [cx + 66, hc - 62], [cx + 38, hc - 34], [cx + 16, hc - 60], [cx - 4, hc - 26], [cx - 16, hc + 6], [cx - 36, hc - 6], [cx - 56, hc + 44]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 10); p.stroke(curve([cx - 70, hc - 70], [cx - 40, hc - 98], [cx - 6, hc - 100], 8), 6, "#7b6070");
  p.ell(cx - 34, hc + 20, 18, 25, HSK, 9); p.arc(cx - 34, hc + 20, 8, 13, 150, 330, 4);
  if (sweat) for (const [a, b, k] of [[-60, -110, 0], [-110, -70, 0.4], [-130, -10, 0.7]]) { const t = (sweat + k) % 1; p.ell(cx + a - t * 90, hc + b - t * 14, 13 * (1 - t * 0.5), 8, "#9fdcff", 5); }
};
const leg2 = (p, h, th, sh, col, l = 112) => { const k = [h[0] + Math.sin(R2(th)) * l, h[1] + Math.cos(R2(th)) * l], a = [k[0] + Math.sin(R2(sh)) * l, k[1] + Math.cos(R2(sh)) * l]; p.ol = 10; p.line([h, k, a], col, 40); shoe(p, a[0] + 2, a[1] + 16, 1, -sh * 0.8); };
const arm2 = (p, s, a, b, col) => { const e = [s[0] + Math.sin(R2(a)) * 84, s[1] + Math.cos(R2(a)) * 84], h = [e[0] + Math.sin(R2(b)) * 84, e[1] + Math.cos(R2(b)) * 84]; p.ol = 10; p.line([s, e, h], col, 36); hand(p, h[0], h[1], HSK, 20); };
/** hero dari samping, menghadap kanan. mode: run | spin | jump | skid */
export const heroSide = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0, mode = 'run', headTilt = 0 } = o, x = 500, w = ph * Math.PI * 2, bob = mode === 'run' ? -20 * Math.abs(Math.sin(w)) : 0, hy = 742 + bob, lean = o.lean ?? { run: 17, spin: 24, jump: 26, skid: -24 }[mode];
  const L = (q) => { const s = Math.sin(q), c = Math.cos(q); return [12 + 56 * s, 12 + 56 * s - 26 - 62 * Math.max(0, c)]; }, far = "#2a3150", farS = mix(SHIRT, INK, 0.22);
  const S = (d) => { const a = R2(lean), dx = 0, dy = -164; return [x + dx * Math.cos(a) - dy * Math.sin(a) + d, hy + dx * Math.sin(a) + dy * Math.cos(a)]; };
  let f = L(w + Math.PI), n = L(w), aF, aN;
  if (mode === 'run') { aF = [60 * Math.sin(w), 60 * Math.sin(w) + 84]; aN = [-60 * Math.sin(w), -60 * Math.sin(w) + 84]; }
  if (mode === 'jump') { f = [-66, -96]; n = [80, 34]; aF = [150, 176]; aN = [-128, -160]; }
  if (mode === 'skid') { f = [34, 58]; n = [58, 74]; const q = 40 * Math.sin(w); aF = [120 + q, 150 + q]; aN = [-96 - q, -130 - q]; }
  if (mode === 'spin') { aF = [-50, 30]; aN = [70, 150]; }
  arm2(p, S(10), aF[0], aF[1], farS);
  if (mode === 'spin') { for (let i = 0; i < 6; i++) { const a = w + i * Math.PI / 3, X = x + 14 + Math.cos(a) * 104, Y = 868 + Math.sin(a) * 74; p.stroke(curve([x, 742], [x + Math.cos(a) * 80, 800], [X, Y - 10], 8), 30, i % 2 ? "#2a3150" : HPANT); shoe(p, X, Y, 1, Math.sin(a) * 20); } for (let i = 0; i < 3; i++) p.arc(x + 14, 868, 130 + i * 12, 96 + i * 9, ph * 360 + i * 120, ph * 360 + i * 120 + 70, 7, "rgba(255,255,255,.75)"); }
  else { leg2(p, [x + 6, hy], f[0], f[1], far); leg2(p, [x - 6, hy], n[0], n[1], HPANT); }
  withT(p, x, hy, lean, 1, 1, () => {
    const tp = blobPts(x + 4, hy - 92, { a: 82, b: 126, nTop: 2.1, nBot: 2.6, egg: 0.1, asym: 0.06, rot: 0, noise: 0.005, seed: 4 }); p.gradFill(tp, SHIRT, mul(SHIRT, [0.62, 0.64, 0.78]), light); p.inkRing(tp, 12, thickAngle(light));
    ribbon(p, flow(x + 44, hy - 204, -190, mode === 'skid' ? -30 : 30, 8, 30, w * 2 + 1), 18, 40, TIE, 7); p.poly([[x + 6, hy - 214], [x + 74, hy - 224], [x + 60, hy - 184]], "#e9f1ff", 7);
    withT(p, x + 8, hy - 212, headTilt - lean * 0.7, o.hx || 1, 1, () => (o.back ? heroHead(p, x + 6, hy - 322, { ...o, facing: -1, look: -1.2 }) : heroHeadSide(p, x + 6, hy - 322, o)));
  });
  arm2(p, S(-8), aN[0], aN[1], SHIRT);
};
/** hero lari ke arah kamera */
export const heroRunFront = (p, o = {}) => {
  const { light = DEF_LIGHT, ph = 0 } = o, x = 500, w = ph * Math.PI * 2, bob = -24 * Math.abs(Math.sin(w)), lean = 7 * Math.sin(w);
  const legs = [-1, 1].map((s) => ({ s, u: Math.sin(w + (s > 0 ? Math.PI : 0)) })).sort((a, b) => a.u - b.u);
  for (const { s, u } of legs) { const up = Math.max(0, u), H = [x + s * 34, 742 + bob]; if (up > 0.1) { const K = [x + s * (54 + 22 * up), 742 + 60 - 30 * up]; limb(p, H, null, K, 50, HPANT, 10); limb(p, K, null, [x + s * 50, K[1] + 110 - 30 * up], 44, HPANT, 10); withT(p, x + s * 50, K[1] + 120 - 30 * up, 0, 1.25, 1.25, () => p.ell(x + s * 50, K[1] + 122 - 30 * up, 30, 22, "#23222e", 8)); } else { limb(p, H, [x + s * 40, 850], [x + s * 24, 948], 40, "#2f3753", 10); shoe(p, x + s * 24, 970, s); } }
  withT(p, x, 742, lean, 1, 1, () => {
    const tp = blobPts(x, 640, { a: 100, b: 132, nTop: 2.0, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 4 });
    for (const s of [-1, 1]) { const q = Math.sin(w + (s > 0 ? 0 : Math.PI)); limb(p, [x + s * 88, 566], [x + s * 190, 560 - 40 * q], [x + s * (212 + 20 * q), 440 - 90 * q], 38, SHIRT, 10); const Hx = x + s * (212 + 20 * q), Hy = 430 - 90 * q; for (let i = -1; i <= 2; i++) { p.stroke([[Hx, Hy], [Hx + s * i * 13, Hy - 32]], 18); p.stroke([[Hx, Hy], [Hx + s * i * 13, Hy - 32]], 10, HSK); } hand(p, Hx, Hy, HSK, 20); }
    shirtBody(p, x, tp, light, 526, 60 * Math.sin(w * 1 + 1), 140); withT(p, x, 530, -lean * 1.4, 1, 1, () => (o.bh ? backHead(p, x, 418, light) : heroHead(p, x, 418, o)));
  }, 0, bob);
};
const backHead = (p, x, hc, light) => { for (const s of [-1, 1]) p.ell(x + s * 114, hc + 16, 17, 25, HSK, 9); p.poly(rrect(x - 44, hc + 70, x + 44, hc + 124, 10), HSK, 9); const hp = blobPts(x, hc, headBlob(5, 122, 0)), pts = hp.map(([a, b]) => [a, b > hc + 64 ? hc + 64 + (b - hc - 64) * 0.55 + (Math.round(a / 22) % 2 ? 10 : 0) : b]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 12); for (const [a, b] of [[-40, 1], [6, 1.5], [44, 1.1]]) p.poly([[x + a - 16, hc - 106], [x + a, hc - 106 - 40 * b], [x + a + 16, hc - 106]], HAIR, 9); p.poly([[x - 58, hc - 114], [x + 64, hc - 114], [x + 60, hc - 84], [x - 54, hc - 84]], HAIR, 0); p.arc(x + 6, hc - 30, 26, 22, 200, 420, 5, "#7b6070"); };
/** hero tampak belakang, meringkuk (8A) */
export const heroBack = (p, o = {}) => { const { light = DEF_LIGHT, sh = 0 } = o, x = 500 + sh, tp = blobPts(x, 690, { a: 126, b: 170, nTop: 2.1, nBot: 2.6, egg: 0.12, asym: 0, rot: 0, noise: 0.005, seed: 4 }); p.gradFill(tp, SHIRT, mul(SHIRT, [0.6, 0.62, 0.78]), light); p.inkRing(tp, 12, thickAngle(light)); p.stroke(curve([x - 100, 600], [x, 636], [x + 100, 600], 10), 5, "#3f6da8");
  for (const s of [-1, 1]) p.ell(x + s * 114, 452, 17, 25, HSK, 9); const hp = blobPts(x, 436, headBlob(5, 122, 0)), pts = hp.map(([a, b]) => [a, b > 500 ? 500 + (b - 500) * 0.55 + (Math.round(a / 22) % 2 ? 10 : 0) : b]); p.shadedFill(pts, HAIR, mul(HAIR, [0.6, 0.6, 0.72]), light, 124, 0.3); p.poly(pts, null, 12); for (const [a, b] of [[-40, 1], [6, 1.5], [44, 1.1]]) p.poly([[x + a - 16, 330], [x + a, 330 - 40 * b], [x + a + 16, 330]], HAIR, 9); p.poly([[x - 58, 322], [x + 64, 322], [x + 60, 352], [x - 54, 352]], HAIR, 0);
  for (const s of [-1, 1]) { limb(p, [x + s * 108, 600], [x + s * 226, 560], [x + s * 92, 384], 38, SHIRT, 10); hand(p, x + s * 84, 372, HSK, 23); } };
/** gepeng di kaca pintu lift (11C) */
export const heroSquish = (p, o = {}) => { const { light = DEF_LIGHT, k = 1 } = o, x = 500, tp = blobPts(x, 700, { a: 128 + 14 * k, b: 160, nTop: 2.1, nBot: 2.6, egg: 0.1, asym: 0, rot: 0, noise: 0.005, seed: 4 }); shirtBody(p, x, tp, light, 566, 18, 150);
  withT(p, x, 440, 8, 1 + 0.2 * k, 1 - 0.1 * k, () => { heroHead(p, x, 440, { ...o, expr: 'pained', facing: 0 }); p.ell(x - 40, 486, 46 * k, 38 * k, "#ffe9d2", 4); p.ell(x + 58, 492, 34 * k, 30 * k, "#ffe9d2", 4); p.poly([...ellPts(x + 8, 500, 34, 17)], "#7c2236", 7); p.ell(x + 8, 500, 22, 7, "#fff", 0); });
  for (const s of [-1, 1]) { const hx = x + s * 206, hy = 520; limb(p, [x + s * 110, 640], [x + s * 200, 690], [hx, hy + 30], 38, SHIRT, 10); for (let i = -2; i <= 2; i++) { const a = R2(-90 + i * 24); p.stroke([[hx, hy], [hx + Math.cos(a) * 62, hy + Math.sin(a) * 62]], 32); } for (let i = -2; i <= 2; i++) { const a = R2(-90 + i * 24); p.stroke([[hx, hy], [hx + Math.cos(a) * 62, hy + Math.sin(a) * 62]], 21, HSK); p.dot(hx + Math.cos(a) * 60, hy + Math.sin(a) * 60, 9, "#ffeedd"); } p.ell(hx, hy, 34, 32, HSK, 8); p.ell(hx, hy, 24, 22, "#ffeedd", 0); } };

// ---------------- PEMERAN PENDUKUNG & INSERT ----------------
/** OB tidur memeluk pel, dilihat dari atas */
export const obSleep = (p, o = {}) => { const { br = 0, light = DEF_LIGHT } = o, x = 480, SK = "#d99c6c", GR = "#6fbf8f", hc = 300;
  const tp = blobPts(x, 600, { a: 112 + 6 * br, b: 190, nTop: 2.1, nBot: 2.6, egg: 0.08, asym: 0, rot: 0, noise: 0.005, seed: 6 }); p.gradFill(tp, GR, mul(GR, [0.62, 0.68, 0.74]), light); p.inkRing(tp, 12, thickAngle(light)); p.poly(rrect(x - 74, 500, x - 22, 548, 6), "#5aa87a", 6);
  withT(p, x, 420, -10, 1, 1, () => { const hp = blobPts(x, hc, headBlob(3, 118, 0.6)); p.ell(x - 116, hc + 14, 17, 25, SK, 9); p.shadedFill(hp, SK, mul(SK, [0.86, 0.72, 0.74]), light, 118); p.inkRing(hp, 13, thickAngle(light));
    for (const s of [-1, 1]) { p.arc(x + 14 + s * 34, hc - 2, 19, 12, 20, 160, 8); taper(p, [x + 14 + s * 18, hc - 38], [x + 14 + s * 52, hc - 34], 10, 5); } p.poly(ellPts(x + 20, hc + 58, 20 + 8 * br, 14 + 20 * br), MOUTH, 8); p.ell(x + 20, hc + 66 + 12 * br, 11, 6 + 4 * br, TONGUE, 0); p.stroke(curve([x + 36, hc + 72], [x + 52, hc + 92], [x + 48, hc + 116], 6), 7, "#bfe6ff");
    const hr = []; for (let a = 184; a <= 356; a += 9) hr.push([x + 124 * Math.cos(R2(a)), hc + 122 * Math.sin(R2(a))]); hr.push([x + 92, hc - 48], [x + 50, hc - 76], [x + 10, hc - 58], [x - 30, hc - 80], [x - 78, hc - 44]); p.shadedFill(hr, "#2f2530", "#1c1520", light, 120); p.poly(hr, null, 10); p.ell(x + 14, hc + 30, 26 + 22 * br, 26 + 22 * br, "rgba(200,235,255,.6)", 5); p.arc(x + 14, hc + 30, 16 + 16 * br, 16 + 16 * br, 200, 260, 5, "#fff"); });
  limb(p, [x + 128, 330], null, [x + 78, 960], 20, "#e0a35a", 9); for (let i = -4; i <= 4; i++) { const c = curve([x + 130, 316], [x + 130 + i * 22, 260], [x + 126 + i * 27, 170 + Math.abs(i) * 12], 8); p.stroke(c, 30); } for (let i = -4; i <= 4; i++) { const c = curve([x + 130, 316], [x + 130 + i * 22, 260], [x + 126 + i * 27, 170 + Math.abs(i) * 12], 8); p.stroke(c, 19, i % 2 ? "#f4f1ea" : "#d5dbe8"); } p.poly(rrect(x + 96, 306, x + 164, 340, 8), "#d84a57", 8);
  limb(p, [x - 92, 520], [x - 60, 640], [x + 108, 610], 40, GR, 10); hand(p, x + 116, 604, SK, 24); limb(p, [x + 92, 500], [x + 160, 560], [x + 104, 690], 40, mix(GR, INK, 0.1), 10); hand(p, x + 98, 700, SK, 24); };
/** satpam menyeruput kopi */
export const guard = (p, o = {}) => { const { sip = 0, light = DEF_LIGHT, blink = 0, look = 0 } = o, x = 500, SK = "#c98f64", UN = "#5a6fb0", hc = 560;
  const tp = blobPts(x, 820, { a: 136, b: 158, nTop: 2.1, nBot: 2.6, egg: 0.14, asym: 0, rot: 0, noise: 0.005, seed: 6 }); limb(p, [x - 104, 750], [x - 196, 850], [x - 90, 930], 42, UN, 10); hand(p, x - 76, 934, SK, 23); p.gradFill(tp, UN, mul(UN, [0.62, 0.62, 0.76]), light); p.inkRing(tp, 12, thickAngle(light)); for (const s of [-1, 1]) p.poly([[x, 700], [x + s * 60, 672], [x + s * 54, 726]], "#7b8fd0", 7); p.poly([[x - 9, 706], [x + 9, 706], [x + 15, 800], [x, 822], [x - 15, 800]], "#26283a", 6); p.poly([[x + 56, 762], [x + 86, 762], [x + 86, 792], [x + 71, 804], [x + 56, 792]], "#f2bd4e", 6);
  const hp = blobPts(x, hc, headBlob(8, 122, 0)); for (const s of [-1, 1]) p.ell(x + s * 118, hc + 14, 17, 25, SK, 9); p.shadedFill(hp, SK, mul(SK, [0.86, 0.72, 0.74]), light, 118); p.inkRing(hp, 13, thickAngle(light));
  for (const s of [-1, 1]) { if (blink) p.arc(x + s * 34, hc + 10, 19, 13, 200, 340, 8); else { p.ell(x + s * 34 + look * 6, hc + 4, 8, 11, INK, 0); p.stroke([[x + s * 34 - 20, hc - 6], [x + s * 34 + 20, hc - 6]], 7); } taper(p, [x + s * 16, hc - 34], [x + s * 56, hc - 30], 11, 5); taper(p, [x + s * 5, hc + 44], [x + s * 56, hc + 56], 20, 6, "#2f2530"); }
  p.poly([[x - 124, hc - 56], ...ellPts(x, hc - 86, 142, 78, 196, 344), [x + 124, hc - 56]], "#33406f", 11); p.poly(rrect(x - 124, hc - 84, x + 124, hc - 50, 10), "#26305a", 9); p.poly([...ellPts(x, hc - 50, 108, 30, 0, 180)], "#1b2040", 9); p.poly([[x, hc - 142], [x + 22, hc - 126], [x + 16, hc - 100], [x, hc - 92], [x - 16, hc - 100], [x - 22, hc - 126]], "#f2bd4e", 6);
  const hx = x + 86 - 56 * sip, hy = 760 - 116 * sip; withT(p, hx - 34, hy, -26 * sip, 1, 1, () => { p.arc(hx - 78, hy, 20, 22, 60, 300, 24); p.arc(hx - 78, hy, 20, 22, 60, 300, 9, "#fdf6ea"); p.poly([[hx - 74, hy - 38], [hx + 6, hy - 38], [hx, hy + 42], [hx - 68, hy + 42]], "#fdf6ea", 9); p.ell(hx - 34, hy - 38, 40, 9, "#7a452a", 7); p.poly([[hx - 71, hy - 4], [hx + 3, hy - 4], [hx + 2, hy + 14], [hx - 70, hy + 14]], "#d84a57", 0); }); limb(p, [x + 112, 760], [x + 210, 850], [hx + 16, hy + 8], 42, UN, 10); hand(p, hx + 4, hy + 4, SK, 25); };
/** dua tangan membandingkan benang (3D) */
export const handsYarn = (p, o = {}) => { const { a = 0, b = 0, ph = 0, ca = "#ffb0cf", cb = MAG } = o; for (const [s, k, col] of [[-1, a, ca], [1, b, cb]]) { if (k < -6) continue; const hx = 500 + s * 150, hy = 520 - 90 * k; limb(p, [500 + s * 220, 1010], [500 + s * 226, 780], [hx + s * 12, hy + 70], 74, MAR, 10); limb(p, [hx + s * 24, hy + 112], null, [hx + s * 14, hy + 78], 80, "#6d1826", 9); yarn2D(p, hx, hy - 60, 104, col, flow(hx + s * 80, hy - 10, s * 30, 330, 9, 22, ph + s)); p.ell(hx + s * 6, hy + 40, 60, 34, FSK, 9); for (let i = -2; i <= 1; i++) { const q = [[hx + i * 30 + 14, hy + 34], [hx + i * 34 + 16, hy - 12]]; p.stroke(q, 33); p.stroke(q, 19, FSK); } } };
/** tangan gemetar memegang pensil (4A) */
export const handPencil = (p, o = {}) => { const { t = 0 } = o, r = -24 + 7 * t; limb(p, [1000, 900], [860, 850], [690, 800], 120, SHIRT, 12); p.poly(rrect(676, 726, 730, 878, 14), "#e9f1ff", 10); withT(p, 520, 790, r, 1, 1, () => { p.poly([[506, 470], [540, 470], [540, 850], [523, 896], [506, 850]], "#f2bd4e", 9); p.poly([[506, 850], [540, 850], [523, 896]], "#ffe2bd", 7); p.poly([[506, 440], [540, 440], [540, 474], [506, 474]], "#e8829b", 8); p.stroke([[523, 480], [523, 842]], 4, "#c98d2e"); }); p.ell(610, 800, 88, 74, HSK, 11); for (let i = 0; i < 4; i++) { const q = curve([610 - i * 6, 744 + i * 36], [540 - i * 3, 730 + i * 34], [500 + i * 4, 762 + i * 32], 8); p.stroke(q, 50); p.stroke(q, 33, HSK); } const q = curve([600, 760], [560, 716], [528, 700], 6); p.stroke(q, 50); p.stroke(q, 33, HSK); };
/** telunjuk menekan tombol (11D). ujung jari di (330,500) */
export const finger = (p) => { limb(p, [1010, 640], [900, 610], [760, 560], 130, SHIRT, 12); p.poly(rrect(720, 478, 776, 650, 14), "#e9f1ff", 10); p.ell(650, 552, 96, 80, HSK, 11); const f = [[620, 520], [350, 502]]; p.stroke(f, 66); p.stroke(f, 46, HSK); p.stroke(curve([340, 488], [352, 482], [372, 484], 5), 9, "#ffeedd"); for (let i = 0; i < 3; i++) { const q = curve([600, 556 + i * 28], [548, 556 + i * 28], [566, 578 + i * 26], 6); p.stroke(q, 46); p.stroke(q, 30, HSK); } p.stroke([[480, 480], [480, 498]], 5); };
export const fxDrop = (p, k = 1) => { p.poly([[500, 380], ...ellPts(500, 520, 70 * k, 90, -28, 208)], "#7a452a", 14); p.ell(478, 540, 13, 22, "#c98d6a", 0); };
export const fxWhisper = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; p.arc(500, 600, 90 + k * 330, 90 + k * 330, 214, 326, 16 * (1 - k) + 5, `rgba(214,244,255,${(0.75 * Math.sin(Math.PI * k)).toFixed(2)})`); } };
export const fxRays = (p, seed) => { for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + rnd(seed, i) * 0.16, r0 = 330 + rnd(seed, i + 9) * 80; p.poly([[500 + Math.cos(a - 0.03) * 760, 500 + Math.sin(a - 0.03) * 760], [500 + Math.cos(a) * r0, 500 + Math.sin(a) * r0], [500 + Math.cos(a + 0.03) * 760, 500 + Math.sin(a + 0.03) * 760]], "rgba(240,246,255,.75)", 0); } };
export const fxTwinkle = (p, t) => { for (let i = 0; i < 9; i++) { const k = (t + rnd(3, i)) % 1, s = 34 * Math.sin(Math.PI * k), x = 80 + rnd(5, i) * 840, y = 80 + rnd(7, i) * 800; if (s > 3) p.poly([[x, y - s], [x + s * 0.2, y - s * 0.2], [x + s, y], [x + s * 0.2, y + s * 0.2], [x, y + s], [x - s * 0.2, y + s * 0.2], [x - s, y], [x - s * 0.2, y - s * 0.2]], "rgba(255,246,214,.95)", 0); } };
export const fxDust = (p, t) => { for (let i = 0; i < 9; i++) { const x = 500 + (rnd(2, i) - 0.5) * 620 * (0.5 + t), y = 160 + t * (500 + rnd(4, i) * 300), r = 12 + rnd(6, i) * 26; p.ell(x, y, r, r * 0.8, `rgba(225,228,245,${(0.9 * (1 - t)).toFixed(2)})`, 0); } };
export const ball = (p, o) => { withT(p, 500, 500, o.r || 0, 1, 1, () => yarn2D(p, 500, 500, 330, o.c, flow(780, 640, 150, 260, 9, 40, o.ph || 0))); };

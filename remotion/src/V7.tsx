import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "@fontsource/montserrat/800.css";

export const FPS = 30;
export const DURATION_FRAMES = 2745; // 91.5 s
const INK = "#221423";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { u = clamp01(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type V3t = [number, number, number];

/* ============ procedural canvas textures ============ */
const texCache = new Map<string, THREE.CanvasTexture>();
function makeTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat = true) {
  const hit = texCache.get(key); if (hit) return hit;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
  texCache.set(key, tex); return tex;
}
const grain = (c: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], aMax = 0.16, sMax = 3) => {
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.04 + rnd(i * 7 + w) * aMax;
    c.fillStyle = cols[i % cols.length];
    c.fillRect(rnd(i * 3 + 1) * w, rnd(i * 5 + 2) * h, 1 + rnd(i) * sMax, 1 + rnd(i + 9) * sMax);
  }
  c.globalAlpha = 1;
};
const concreteTex = (base: string, dark: string) => makeTex("conc" + base, 512, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { // stains
    const x = rnd(i + 3) * w, y = rnd(i + 8) * h, r = 30 + rnd(i + 5) * 110;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, dark + "55"); g.addColorStop(1, dark + "00");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  grain(c, w, h, 2600, ["#000000", "#ffffff", dark], 0.13, 2.4);
  c.strokeStyle = "rgba(40,34,30,.5)"; c.lineWidth = 2; // cracks
  for (let i = 0; i < 7; i++) {
    let x = rnd(i + 21) * w, y = rnd(i + 31) * h; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rnd(i * 9 + k) - 0.5) * 90; y += rnd(i * 7 + k) * 60; c.lineTo(x, y); }
    c.stroke();
  }
  c.strokeStyle = "rgba(30,26,24,.65)"; c.lineWidth = 5; // panel seams
  c.strokeRect(2, 2, w - 4, h - 4);
  c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
});
const brickTex = () => makeTex("brick", 512, 512, (c, w, h) => {
  c.fillStyle = "#cbb9a0"; c.fillRect(0, 0, w, h);
  const bh = 42, bw = 118;
  for (let row = 0; row < h / bh; row++) {
    for (let col = -1; col < w / bw + 1; col++) {
      const x = col * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
      const tones = ["#a8563c", "#9c4c34", "#b46244", "#8f4630"];
      c.fillStyle = tones[Math.floor(rnd(row * 13 + col + 40) * 4)];
      c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      c.fillStyle = "rgba(255,255,255,.10)"; c.fillRect(x + 3, y + 3, bw - 6, 7);
      c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x + 3, y + bh - 11, bw - 6, 8);
    }
  }
  grain(c, w, h, 1800, ["#000000", "#ffffff"], 0.1, 2);
});
const roofTex = () => makeTex("roof", 512, 512, (c, w, h) => {
  c.fillStyle = "#7e3b2a"; c.fillRect(0, 0, w, h);
  const th = 64, tw = 64;
  for (let row = 0; row < h / th + 1; row++) {
    for (let col = 0; col < w / tw; col++) {
      const x = col * tw + (row % 2 ? tw / 2 : 0) - tw / 2, y = row * th;
      const tones = ["#9c4a32", "#8f4230", "#a85438", "#84402e"];
      c.fillStyle = tones[Math.floor(rnd(row * 17 + col + 3) * 4)];
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + tw, y); c.lineTo(x + tw - 5, y + th); c.lineTo(x + 5, y + th); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,220,190,.16)"; c.fillRect(x + 6, y + 4, 9, th - 8);
      c.fillStyle = "rgba(0,0,0,.30)"; c.fillRect(x, y + th - 9, tw, 9);
    }
  }
  grain(c, w, h, 1200, ["#000000", "#ffd9b0"], 0.1, 2);
});
const woodTex = () => makeTex("wood", 512, 512, (c, w, h) => {
  c.fillStyle = "#8a6238"; c.fillRect(0, 0, w, h);
  for (let p = 0; p < 6; p++) {
    const y = p * (h / 6);
    c.fillStyle = ["#966c3e", "#7e5830", "#8f6536"][p % 3]; c.fillRect(0, y, w, h / 6 - 4);
    c.strokeStyle = "rgba(60,38,18,.55)"; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      const yy = y + 8 + rnd(p * 31 + i) * (h / 6 - 22);
      c.moveTo(0, yy);
      for (let x = 0; x <= w; x += 64) c.lineTo(x, yy + Math.sin(x * 0.02 + i) * 3.5);
      c.stroke();
    }
    c.fillStyle = "rgba(40,24,10,.8)"; c.fillRect(0, y + h / 6 - 5, w, 5);
  }
  grain(c, w, h, 900, ["#000000", "#ffe0b0"], 0.09, 2);
});
const asphaltTex = () => makeTex("asphalt", 512, 512, (c, w, h) => {
  c.fillStyle = "#626d7a"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 20; i++) {
    const x = rnd(i + 4) * w, y = rnd(i + 9) * h, r = 40 + rnd(i) * 130;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(28,38,52,.38)"); g.addColorStop(1, "rgba(16,20,30,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  grain(c, w, h, 5200, ["#ffffff", "#9fb4cc", "#10131c"], 0.17, 2);
});
const grassTex = () => makeTex("grass", 512, 512, (c, w, h) => {
  c.fillStyle = "#2c5a34"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4200; i++) {
    const x = rnd(i * 3) * w, y = rnd(i * 7 + 2) * h;
    c.strokeStyle = ["#3c7d46", "#24492c", "#4c9455", "#6aa84f"][i % 4];
    c.globalAlpha = 0.5 + rnd(i) * 0.5; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd(i + 4) - 0.5) * 7, y - 7 - rnd(i + 6) * 9); c.stroke();
  }
  c.globalAlpha = 1;
});
const regolithTex = () => makeTex("rego", 512, 512, (c, w, h) => {
  c.fillStyle = "#9aa0ab"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) {
    const x = rnd(i + 6) * w, y = rnd(i + 12) * h, r = 16 + rnd(i + 2) * 70;
    const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, "rgba(70,76,88,.55)"); g.addColorStop(0.75, "rgba(120,127,140,.25)"); g.addColorStop(1, "rgba(255,255,255,.10)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  grain(c, w, h, 6500, ["#ffffff", "#565e6c", "#c8ced8"], 0.2, 2.2);
});
const metalTex = () => makeTex("metal", 512, 512, (c, w, h) => {
  c.fillStyle = "#c9962e"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { // foil crinkle
    const x = rnd(i * 3) * w, y = rnd(i * 7) * h, s = 14 + rnd(i) * 46;
    c.fillStyle = ["rgba(255,220,140,.35)", "rgba(120,80,20,.30)", "rgba(255,255,255,.22)"][i % 3];
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s * 0.4); c.lineTo(x + s * 0.3, y + s); c.closePath(); c.fill();
  }
  c.strokeStyle = "rgba(90,60,14,.7)"; c.lineWidth = 4;
  c.strokeRect(4, 4, w - 8, h - 8);
  c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  c.fillStyle = "#6e4c12";
  for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(24 + i * 42, 24, 6, 0, 7); c.fill(); c.beginPath(); c.arc(24 + i * 42, h - 24, 6, 0, 7); c.fill(); }
});
const earthTex = () => makeTex("earth", 1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#7fb2e8"); g.addColorStop(0.5, "#2f6fc4"); g.addColorStop(1, "#7fb2e8");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const blob = (x: number, y: number, r: number, col: string) => {
    c.fillStyle = col; c.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.5) {
      const rr = r * (0.65 + rnd(Math.floor(a * 10) + x) * 0.6);
      const px = x + Math.cos(a) * rr * 1.5, py = y + Math.sin(a) * rr * 0.8;
      a === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  };
  blob(220, 190, 95, "#43a85e"); blob(300, 330, 62, "#57b96e"); blob(560, 160, 105, "#43a85e");
  blob(640, 300, 55, "#c9b458"); blob(850, 210, 80, "#43a85e"); blob(120, 350, 48, "#57b96e");
  c.fillStyle = "rgba(255,255,255,.92)"; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 40, w, 40);
  for (let i = 0; i < 90; i++) { // clouds
    const x = rnd(i * 3 + 1) * w, y = 50 + rnd(i * 7 + 2) * (h - 100);
    c.fillStyle = `rgba(255,255,255,${0.35 + rnd(i) * 0.45})`;
    c.beginPath(); c.ellipse(x, y, 34 + rnd(i + 5) * 70, 9 + rnd(i + 8) * 13, 0, 0, 7); c.fill();
  }
}, false);
const signTex = (title: string, sub: string, bg = "#fdf6e0", fg = "#c03428") => makeTex("sign" + title, 640, 400, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.strokeStyle = fg; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = fg; c.textAlign = "center"; c.font = "900 92px Arial, sans-serif";
  c.fillText(title, w / 2, h / 2 - 6);
  c.fillStyle = "#26303e"; c.font = "800 56px Arial, sans-serif";
  c.fillText(sub, w / 2, h / 2 + 86);
  grain(c, w, h, 500, ["#8a7a5a"], 0.12, 2);
}, false);
const glowTex = () => makeTex("glow", 256, 256, (c, w, h) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,214,150,1)"); g.addColorStop(0.28, "rgba(255,170,80,.55)");
  g.addColorStop(0.65, "rgba(255,140,60,.14)"); g.addColorStop(1, "rgba(255,140,60,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}, false);
const skyTex = (stops: [number, string][]) => makeTex("sky" + stops.map((s) => s[1]).join(), 16, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}, false);

/* ============ characters (bigger heads, hair strands, batik, shoes, lip-sync mouth) ============ */
type Expr = "curious" | "frown" | "laugh" | "wonder" | "shock" | "happy" | "touched" | "determined" | "closed" | "calm" | "sad" | "think" | "awe" | "panic";
type Outfit = "shirt" | "suit" | "kakek";
type Pose = "holdBoth" | "holdUp" | "down" | "pointUp" | "wave" | "holdFeather" | "armsUp" | "gesture" | "walkA" | "walkB" | "sit" | "think" | "shrug" | "reach" | "clap" | "release";
type PoseAngles = { l: number; r: number; fl: number; fr: number; legL: number; legR: number; shinL?: number; shinR?: number };
// V9: two-segment arms. l/r = upper-arm angle, fl/fr = forearm absolute
// angle (elbow bend = fl-l), so no pose is a straight T-pose stick.
const POSES: Record<Pose, PoseAngles> = {
  holdBoth: { l: -78, r: 78, fl: -126, fr: 126, legL: -9, legR: 9 },
  holdUp: { l: -102, r: 102, fl: -138, fr: 138, legL: -11, legR: 11 },
  release: { l: -70, r: 70, fl: -104, fr: 104, legL: -11, legR: 11 },
  down: { l: -18, r: 18, fl: -30, fr: 30, legL: -9, legR: 9 },
  pointUp: { l: -24, r: 146, fl: -38, fr: 158, legL: -9, legR: 9 },
  wave: { l: -20, r: 132, fl: -34, fr: 168, legL: -9, legR: 9 },
  holdFeather: { l: -22, r: 76, fl: -38, fr: 112, legL: -9, legR: 9 },
  armsUp: { l: -138, r: 138, fl: -164, fr: 164, legL: -15, legR: 15 },
  gesture: { l: -64, r: 64, fl: -114, fr: 114, legL: -9, legR: 9 },
  walkA: { l: -40, r: 38, fl: -58, fr: 56, legL: -28, legR: 24 },
  walkB: { l: 38, r: -40, fl: 56, fr: -58, legL: 24, legR: -28 },
  sit: { l: -34, r: 34, fl: -52, fr: 52, legL: -62, legR: 62, shinL: -8, shinR: 8 },
  think: { l: -22, r: 70, fl: -40, fr: -148, legL: -9, legR: 9 },
  shrug: { l: -96, r: 96, fl: -138, fr: 138, legL: -11, legR: 11 },
  reach: { l: -26, r: 84, fl: -44, fr: 96, legL: -14, legR: 12 },
  clap: { l: -36, r: 36, fl: 8, fr: -8, legL: -9, legR: 9 },
};

// V9 round 2: pose changes are blended (quantised to 3 degrees for the
// texture cache) instead of snapping, and the SAME blended angles drive
// both the character card and the 3D prop anchor, so a held prop can
// never drift away from the hand that is supposed to grip it.
const quantAngles = (a: PoseAngles): PoseAngles => {
  const q = (v: number) => Math.round(v / 3) * 3;
  return { l: q(a.l), r: q(a.r), fl: q(a.fl), fr: q(a.fr), legL: q(a.legL), legR: q(a.legR),
    shinL: q(a.shinL ?? a.legL), shinR: q(a.shinR ?? a.legR) };
};
function poseAnglesAt(schedule: [number, Pose][], t: number, blend = 0.45): PoseAngles {
  let cur = schedule[0][1];
  for (let i = 0; i < schedule.length; i++) {
    const [at, pose] = schedule[i];
    if (t < at) break;
    if (i > 0 && t < at + blend) {
      const u = smooth(seg(t, at, at + blend));
      const A = POSES[schedule[i - 1][1]], B = POSES[pose];
      const mix = (x: number, y: number) => lerp(x, y, u);
      return quantAngles({ l: mix(A.l, B.l), r: mix(A.r, B.r), fl: mix(A.fl, B.fl), fr: mix(A.fr, B.fr),
        legL: mix(A.legL, B.legL), legR: mix(A.legR, B.legR),
        shinL: mix(A.shinL ?? A.legL, B.shinL ?? B.legL), shinR: mix(A.shinR ?? A.legR, B.shinR ?? B.legR) });
    }
    cur = pose;
  }
  return quantAngles(POSES[cur]);
}
function poseNameAt(schedule: [number, Pose][], t: number): Pose {
  let cur = schedule[0][1];
  for (const [at, pose] of schedule) { if (t >= at) cur = pose; }
  return cur;
}
// Hand centre in actor-local units, derived from the exact canvas geometry
// charTexture draws (1280x1240 canvas, +56 headroom, shoulders at
// cx-+162/bodyTop+96, upper arm 172, forearm 152).
function handLocal(angles: PoseAngles, h: number, side: "L" | "R"): [number, number] {
  const a1 = ((side === "L" ? angles.l : angles.r) * Math.PI) / 180;
  const a2 = ((side === "L" ? angles.fl : angles.fr) * Math.PI) / 180;
  const sx = side === "L" ? 640 - 178 + 16 : 640 + 178 - 16;
  const ex = sx + Math.sin(a1) * 172, ey = 500 + Math.cos(a1) * 172;
  const hx = ex + Math.sin(a2) * 152, hy = ey + Math.cos(a2) * 152;
  const w = h * (1280 / 1240);
  return [(hx / 1280 - 0.5) * w, h * (1 - (hy + 56) / 1240)];
}
// Replicates Actor's billboard transform (scale -> lean -> yaw -> translate)
// so props/grip overlays land exactly on the drawn hand in world space.
function handWorld(opts: { p: V3t; h: number; camX: number; camZ: number; bob?: number; lean?: number; squash?: number },
  angles: PoseAngles, side: "L" | "R"): V3t {
  const [lx, ly] = handLocal(angles, opts.h, side);
  const squash = opts.squash ?? 1;
  const sxScale = Math.min(1.12, 2 - squash);
  const x0 = lx * sxScale, y0 = ly * squash;
  const lean = opts.lean ?? 0;
  const x1 = x0 * Math.cos(lean) - y0 * Math.sin(lean);
  const y1 = x0 * Math.sin(lean) + y0 * Math.cos(lean);
  const ry = Math.atan2(opts.camX - opts.p[0], opts.camZ - opts.p[2]);
  return [opts.p[0] + x1 * Math.cos(ry), opts.p[1] + (opts.bob ?? 0) + y1, opts.p[2] - x1 * Math.sin(ry)];
}
// Prop group origin such that the prop's grip point sits exactly in the hand.
function anchoredProp(hand: V3t, rot: V3t, s: number, gripLocal: V3t): V3t {
  const g = new THREE.Vector3(gripLocal[0] * s, gripLocal[1] * s, gripLocal[2] * s)
    .applyEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  return [hand[0] - g.x, hand[1] - g.y, hand[2] - g.z];
}
const HAMMER_GRIP: V3t = [0, -1.08, 0]; // centre of the rubber grip
const FEATHER_GRIP: V3t = [0, -0.38, 0.02]; // quill just below the vane
function drawFeatherShape(c: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number, col = "#f8f3e6") {
  c.save(); c.translate(x, y); c.rotate(ang);
  const grad = c.createLinearGradient(0, 0, 0, -len);
  grad.addColorStop(0, "#f4ead2"); grad.addColorStop(0.45, col); grad.addColorStop(0.78, "#c9a877"); grad.addColorStop(1, "#7d5c36");
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.155, -len * 0.26, len * 0.14, -len * 0.8, 0, -len);
  c.bezierCurveTo(-len * 0.14, -len * 0.8, -len * 0.155, -len * 0.26, 0, 0);
  c.fillStyle = grad; c.fill(); c.lineWidth = len * 0.032; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(0, len * 0.1); c.lineTo(0, -len * 0.97);
  c.lineWidth = len * 0.03; c.strokeStyle = "#a97f45"; c.stroke();
  for (let i = 1; i <= 13; i++) {
    const yy = -len * (0.08 + i * 0.068), w = len * 0.165 * Math.sin(Math.PI * (0.1 + i * 0.065));
    c.lineWidth = len * 0.02; c.strokeStyle = i > 8 ? "rgba(96,68,38,.9)" : i % 2 ? "rgba(150,118,74,.85)" : "rgba(190,160,110,.7)";
    c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(w * 0.6, yy - len * 0.05, w, yy - len * 0.13); c.stroke();
    c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(-w * 0.6, yy - len * 0.05, -w, yy - len * 0.13); c.stroke();
  }
  c.restore();
}
function drawHammerShape(c: CanvasRenderingContext2D, x: number, y: number, s: number, ang: number) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const wg = c.createLinearGradient(-14 * s, 0, 14 * s, 0);
  wg.addColorStop(0, "#7c4f28"); wg.addColorStop(0.45, "#c08a4e"); wg.addColorStop(1, "#6e4522");
  c.fillStyle = wg; c.strokeStyle = INK; c.lineWidth = 7;
  c.beginPath(); c.roundRect(-12 * s, -6 * s, 24 * s, 166 * s, 10 * s); c.fill(); c.stroke();
  c.strokeStyle = "rgba(90,55,25,.65)"; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-7 * s + i * 5 * s, 8 * s); c.lineTo(-6 * s + i * 5 * s, 148 * s); c.stroke(); }
  c.fillStyle = "#3c2c1e"; c.beginPath(); c.roundRect(-13 * s, 128 * s, 26 * s, 30 * s, 8 * s); c.fill();
  const mg = c.createLinearGradient(0, -84 * s, 0, -4 * s);
  mg.addColorStop(0, "#c3cedb"); mg.addColorStop(0.45, "#93a1b1"); mg.addColorStop(1, "#5f6c7a");
  c.fillStyle = mg; c.strokeStyle = INK; c.lineWidth = 7;
  // square striking face (left) + body
  c.beginPath(); c.roundRect(-84 * s, -84 * s, 118 * s, 76 * s, 10 * s); c.fill(); c.stroke();
  c.fillStyle = "#78858f"; c.beginPath(); c.roundRect(-98 * s, -84 * s, 26 * s, 76 * s, 5 * s); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-94 * s, -78 * s, 7 * s, 64 * s);
  // short curved pick (right), geological hammer signature — not a pickaxe
  c.fillStyle = mg;
  c.beginPath();
  c.moveTo(30 * s, -80 * s);
  c.quadraticCurveTo(88 * s, -80 * s, 114 * s, -30 * s);
  c.quadraticCurveTo(84 * s, -40 * s, 34 * s, -24 * s);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-72 * s, -76 * s, 88 * s, 13 * s);
  c.strokeStyle = "rgba(40,50,62,.55)"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-58 * s, -18 * s); c.lineTo(22 * s, -18 * s); c.stroke();
  c.fillStyle = "#46525f"; c.beginPath(); c.arc(-38 * s, -46 * s, 9 * s, 0, 7); c.fill();
  c.fillStyle = "#d9b45c"; c.beginPath(); c.arc(0, -46 * s, 7 * s, 0, 7); c.fill();
  c.restore();
}
function charTexture(outfit: Outfit, expr: Expr, pose: Pose, blink: boolean, holdL: string, holdR: string, mouth: number, gaze: [number, number] = [0, 0], angles?: PoseAngles, headTilt = 0): THREE.CanvasTexture {
  const key = ["v9r3", outfit, expr, pose, blink, holdL, holdR, mouth, gaze[0], gaze[1], headTilt,
    angles ? [angles.l, angles.r, angles.fl, angles.fr, angles.legL, angles.legR, angles.shinL, angles.shinR].join(",") : ""].join("|");
  const hit = texCache.get(key); if (hit) return hit;
  const W = 1280, H = 1240; // wide canvas: held props never clip at the plane edge
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  c.translate(0, 56); // headroom: hair tufts / peci / helmet were clipped at y<0
  const cx = 640, headCy = 232, headRx = 220, headRy = 214;
  const bodyTop = 404, bodyBot = 876, bodyRx = 178;
  const p = angles ?? POSES[pose];
  const skin = outfit === "kakek" ? "#dfa06e" : "#f4b183";
  const limb = (x0: number, y0: number, angDeg: number, len: number, wdt: number, col: string) => {
    const a = (angDeg * Math.PI) / 180;
    const x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len;
    const trace = () => {
      c.beginPath(); c.moveTo(x0, y0);
      c.quadraticCurveTo(x0 + Math.sin(a) * len * 0.55, y0 + Math.cos(a) * len * 0.55 + 7, x1, y1);
    };
    c.lineCap = "round";
    trace(); c.lineWidth = wdt + 13; c.strokeStyle = INK; c.stroke(); // ink outline underlay
    trace(); c.lineWidth = wdt; c.strokeStyle = col; c.stroke();
    return [x1, y1] as const;
  };
  const legCol = outfit === "suit" ? "#e9edf4" : "#33202e";
  const legW = outfit === "suit" ? 44 : 23;
  const [klx, kly] = limb(cx - 48, bodyBot - 30, p.legL, 138, legW, legCol);
  const [krx, kry] = limb(cx + 48, bodyBot - 30, p.legR, 138, legW - 3, legCol);
  const [flx, fly] = limb(klx, kly, p.shinL ?? p.legL, 126, legW - 4, legCol);
  const [frx, fry] = limb(krx, kry, p.shinR ?? p.legR, 126, legW - 6, legCol);
  for (const [kx, ky] of [[klx, kly], [krx, kry]]) { // knee joints
    c.beginPath(); c.arc(kx, ky, outfit === "suit" ? 23 : 14, 0, 7);
    c.fillStyle = legCol; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  // shoes / boots
  for (const [fx, fy, dir] of [[flx, fly, -1], [frx, fry, 1]] as const) {
    c.fillStyle = outfit === "suit" ? "#5b6675" : outfit === "kakek" ? "#4a3421" : "#d64533";
    c.strokeStyle = INK; c.lineWidth = 7;
    c.beginPath();
    c.roundRect(fx - 34 + dir * 8, fy - 16, 96, 38, 17); c.fill(); c.stroke();
    if (outfit !== "suit") { c.fillStyle = "#fdf6e8"; c.fillRect(fx - 34 + dir * 8, fy + 8, 96, 12); }
  }
  // body with batik / suit detail
  c.save();
  c.beginPath(); c.ellipse(cx, (bodyTop + bodyBot) / 2, bodyRx, (bodyBot - bodyTop) / 2, 0, 0, Math.PI * 2);
  c.clip();
  if (outfit === "shirt") {
    const g = c.createLinearGradient(cx - bodyRx, 0, cx + bodyRx, 0);
    g.addColorStop(0, "#0d7d8c"); g.addColorStop(0.5, "#17a2ae"); g.addColorStop(1, "#0b6b78");
    c.fillStyle = g; c.fillRect(cx - bodyRx, bodyTop, bodyRx * 2, bodyBot - bodyTop);
    // V7: solid shirt like reference, subtle stripes + sparse faint arcs
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(0,40,50,.10)"; c.fillRect(cx - bodyRx + i * 40, bodyTop, 20, bodyBot - bodyTop); }
    for (let row = 0; row < 5; row++) for (let colI = 0; colI < 4; colI++) {
      const x = cx - bodyRx + 42 + colI * 80 + (row % 2) * 38, y = bodyTop + 70 + row * 88;
      c.strokeStyle = "rgba(215,250,244,.52)"; c.lineWidth = 6;
      c.beginPath(); c.arc(x, y, 31, Math.PI, 0); c.stroke();
      c.beginPath(); c.arc(x, y, 20, Math.PI, 0); c.stroke();
      c.beginPath(); c.arc(x, y, 10, Math.PI, 0); c.stroke();
      c.fillStyle = "rgba(255,233,176,.78)"; c.beginPath(); c.arc(x, y + 12, 5, 0, 7); c.fill();
    }
    c.fillStyle = "rgba(6,60,70,.55)"; c.fillRect(cx - bodyRx, bodyBot - 78, bodyRx * 2, 78);
  } else if (outfit === "kakek") {
    const g = c.createLinearGradient(cx - bodyRx, 0, cx + bodyRx, 0);
    g.addColorStop(0, "#7a4a26"); g.addColorStop(0.5, "#9a6535"); g.addColorStop(1, "#6e421f");
    c.fillStyle = g; c.fillRect(cx - bodyRx, bodyTop, bodyRx * 2, bodyBot - bodyTop);
    for (let row = 0; row < 6; row++) for (let colI = 0; colI < 5; colI++) {
      const x = cx - bodyRx + 40 + colI * 70 + (row % 2) * 32, y = bodyTop + 48 + row * 64;
      c.strokeStyle = "rgba(255,230,180,.38)"; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 22, y); c.lineTo(x, y + 22); c.lineTo(x - 22, y); c.closePath(); c.stroke();
      c.fillStyle = "#f7e3b0"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
    }
  } else {
    const g = c.createLinearGradient(cx - bodyRx, 0, cx + bodyRx, 0);
    g.addColorStop(0, "#cdd6e2"); g.addColorStop(0.45, "#f4f7fb"); g.addColorStop(1, "#b9c4d4");
    c.fillStyle = g; c.fillRect(cx - bodyRx, bodyTop, bodyRx * 2, bodyBot - bodyTop);
    c.strokeStyle = "rgba(120,135,155,.55)"; c.lineWidth = 4;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(cx - bodyRx, bodyTop + 90 + i * 72); c.lineTo(cx + bodyRx, bodyTop + 90 + i * 72); c.stroke(); }
    c.fillStyle = "#c8452c"; c.fillRect(cx - bodyRx, bodyTop + 58, bodyRx * 2, 30);
    c.fillStyle = "#2e3c58"; c.beginPath(); c.roundRect(cx - 70, bodyTop + 128, 140, 116, 18); c.fill();
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    const cols = ["#ffd23e", "#ff5a4e", "#3ee08a", "#4db2ff"];
    cols.forEach((col, i) => {
      c.fillStyle = col; c.beginPath();
      c.arc(cx - 40 + (i % 2) * 80, bodyTop + 164 + Math.floor(i / 2) * 50, 17, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath();
      c.arc(cx - 46 + (i % 2) * 80, bodyTop + 157 + Math.floor(i / 2) * 50, 6, 0, 7); c.fill();
    });
    // hose
    c.strokeStyle = "#9fb0c4"; c.lineWidth = 20;
    c.beginPath(); c.moveTo(cx + 66, bodyTop + 190); c.quadraticCurveTo(cx + 150, bodyTop + 250, cx + 118, bodyTop + 350); c.stroke();
    c.strokeStyle = "rgba(70,85,105,.6)"; c.lineWidth = 4;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(cx + 84 + i * 11, bodyTop + 214 + i * 22); c.lineTo(cx + 104 + i * 9, bodyTop + 232 + i * 22); c.stroke(); }
  }
  // V9r3 rim: crescent terang sisi key-light di dalam siluet (bukan offset copy)
  c.strokeStyle = outfit === "suit" ? "rgba(175,215,255,.75)" : "rgba(255,196,128,.65)";
  c.lineWidth = 17; c.beginPath();
  c.ellipse(cx, (bodyTop + bodyBot) / 2, bodyRx - 9, (bodyBot - bodyTop) / 2 - 9, 0, Math.PI * 0.62, Math.PI * 1.38);
  c.stroke();
  c.restore();
  c.beginPath(); c.ellipse(cx, (bodyTop + bodyBot) / 2, bodyRx, (bodyBot - bodyTop) / 2, 0, 0, Math.PI * 2);
  c.lineWidth = 15; c.strokeStyle = INK; c.stroke();
  const armCol = outfit === "suit" ? "#eef1f6" : skin;
  const armW = outfit === "suit" ? 50 : 29, foreW = outfit === "suit" ? 44 : 24;
  const [elx, ely] = limb(cx - bodyRx + 16, bodyTop + 96, p.l, 172, armW, armCol);
  const [erx, ery] = limb(cx + bodyRx - 16, bodyTop + 96, p.r, 172, armW - 3, armCol);
  const [hlx, hly] = limb(elx, ely, p.fl, 152, foreW, armCol);
  const [hrx, hry] = limb(erx, ery, p.fr, 152, foreW - 2, armCol);
  // elbow joints read as joints, not bends in a stick
  for (const [ex2, ey2] of [[elx, ely], [erx, ery]]) {
    c.beginPath(); c.arc(ex2, ey2, outfit === "suit" ? 25 : 16, 0, 7);
    c.fillStyle = armCol; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  }
  for (const sx of [-1, 1]) { // sleeve caps weld the arms onto the torso
    c.beginPath(); c.ellipse(cx + sx * (bodyRx - 30), bodyTop + 96, 34, 47, sx * 0.35, 0, 7);
    c.fillStyle = outfit === "suit" ? "#dfe6f0" : outfit === "shirt" ? "#0d7d8c" : "#8a5a30";
    c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  }
  if (pose === "pointUp") { // sleeve on the pointing upper arm
    limb(cx + bodyRx - 16, bodyTop + 96, p.r, 120, 46, outfit === "kakek" ? "#c98a4a" : "#17a2ae");
    limb(erx, ery, p.fr, 152, 30, skin);
  }
  if (outfit !== "suit") {
    c.fillStyle = "#fff7e0";
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx, bodyTop + 96 + i * 86, 11, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); }
    // collar
    c.beginPath(); c.moveTo(cx - 58, bodyTop + 8); c.lineTo(cx, bodyTop + 62); c.lineTo(cx + 58, bodyTop + 8);
    c.lineTo(cx + 40, bodyTop - 6); c.lineTo(cx, bodyTop + 34); c.lineTo(cx - 40, bodyTop - 6); c.closePath();
    c.fillStyle = outfit === "shirt" ? "#0b6b78" : "#5f3a1c"; c.fill(); c.lineWidth = 6; c.stroke();
  }
  // V9r3 acting: head tilt/turn semu — seluruh kepala+rambut+wajah miring
  // mengelilingi leher; wajah digeser ekstra terhadap rambut (parallax layer)
  c.save();
  c.translate(cx, bodyTop + 16); c.rotate((headTilt * Math.PI) / 180);
  c.translate(-cx + gaze[0] * 7, -(bodyTop + 16));
  // ears (inside the helmet for the suit — never poking through it)
  for (const sx of outfit === "suit" ? [] : [-1, 1]) {
    c.beginPath(); c.ellipse(cx + sx * (headRx - 4), headCy + 42, 30, 42, 0, 0, 7);
    c.fillStyle = skin; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(cx + sx * (headRx - 2), headCy + 44, 13, 22, 0, 0, 7);
    c.strokeStyle = "rgba(150,90,55,.7)"; c.lineWidth = 5; c.stroke();
  }
  // head bean, narrower chin
  const headPath = () => {
    c.beginPath();
    c.moveTo(cx - headRx, headCy + 36);
    c.bezierCurveTo(cx - headRx, headCy - headRy, cx - headRx * 0.38, headCy - headRy - 22, cx + 12, headCy - headRy - 8);
    c.bezierCurveTo(cx + headRx * 0.78, headCy - headRy + 4, cx + headRx, headCy - headRy * 0.45, cx + headRx, headCy + 40);
    c.bezierCurveTo(cx + headRx, headCy + headRy * 0.8, cx + headRx * 0.42, headCy + headRy + 6, cx, headCy + headRy + 6);
    c.bezierCurveTo(cx - headRx * 0.46, headCy + headRy + 6, cx - headRx, headCy + headRy * 0.76, cx - headRx, headCy + 36);
    c.closePath();
  };
  headPath();
  const hg = c.createLinearGradient(cx - headRx, 0, cx + headRx, 0);
  hg.addColorStop(0, skin); hg.addColorStop(0.55, outfit === "kakek" ? "#edae7c" : "#ffc294"); hg.addColorStop(1, skin);
  c.fillStyle = hg; c.fill(); c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
  c.save(); headPath(); c.clip();
  c.strokeStyle = outfit === "suit" ? "rgba(175,215,255,.8)" : "rgba(255,205,140,.7)";
  c.lineWidth = 19; c.beginPath();
  c.ellipse(cx, headCy, headRx - 10, headRy - 8, 0, Math.PI * 0.58, Math.PI * 1.42); c.stroke();
  c.restore();
  // cheek shade + nose
  c.fillStyle = "rgba(230,120,80,.20)";
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 118, headCy + 88, 40, 24, 0, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(cx + 4, headCy + 42); c.quadraticCurveTo(cx + 20, headCy + 72, cx + 2, headCy + 82);
  c.strokeStyle = "rgba(150,90,55,.85)"; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
  // hair with strands / kakek peci + grey sides
  if (outfit !== "kakek") {
    c.beginPath();
    c.moveTo(cx - headRx + 2, headCy - 44);
    c.bezierCurveTo(cx - headRx + 4, headCy - headRy - 20, cx - 70, headCy - headRy - 38, cx + 8, headCy - headRy - 28);
    c.bezierCurveTo(cx + 112, headCy - headRy - 18, cx + headRx - 2, headCy - headRy + 58, cx + headRx - 2, headCy - 40);
    c.lineTo(cx + headRx - 52, headCy - 78);
    c.quadraticCurveTo(cx + 108, headCy - 38, cx + 54, headCy - 82);
    c.quadraticCurveTo(cx + 2, headCy - 40, cx - 56, headCy - 84);
    c.quadraticCurveTo(cx - 114, headCy - 42, cx - headRx + 50, headCy - 80);
    c.closePath(); c.fillStyle = "#241d2b"; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    // spiky hair tufts breaking the silhouette (reference grammar, original
    // shape). In the suit they are clipped inside the helmet dome so hair
    // never pokes through the glass.
    c.fillStyle = "#241d2b";
    for (let i = 0; outfit !== "suit" && i < 9; i++) {
      const bx = cx - headRx + 26 + i * ((headRx * 2 - 52) / 8);
      const by = headCy - headRy + 26 + Math.abs(i - 4) * 13;
      const lean = (i - 4) * 9, hh = 52 + (i % 3) * 22;
      c.beginPath();
      c.moveTo(bx - 30, by + 26); c.quadraticCurveTo(bx - 6, by - hh, bx + lean, by - hh - 14);
      c.quadraticCurveTo(bx + 20, by - hh * 0.4, bx + 32, by + 26);
      c.closePath(); c.fill(); c.lineWidth = 7; c.stroke();
    }
    c.lineWidth = 4;
    for (let i = 0; i < 42; i++) {
      c.strokeStyle = i % 3 ? "rgba(150,140,180,.30)" : "rgba(210,190,230,.34)";
      const x = cx - headRx + 30 + rnd(i + 3) * (headRx * 2 - 60);
      const y = headCy - headRy + 6 + rnd(i + 14) * 96;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y + 20, x + 4, y + 46 + rnd(i) * 30); c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,.10)";
    c.beginPath(); c.ellipse(cx - 72, headCy - headRy + 42, 92, 30, -0.35, 0, 7); c.fill();
  } else {
    c.fillStyle = "#d3d8de";
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * (headRx - 38), headCy - 74, 17, 44, sx * 0.15, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); }
    // peci
    c.beginPath();
    c.moveTo(cx - 138, headCy - headRy + 66);
    c.quadraticCurveTo(cx - 130, headCy - headRy - 58, cx, headCy - headRy - 64);
    c.quadraticCurveTo(cx + 130, headCy - headRy - 58, cx + 138, headCy - headRy + 66);
    c.quadraticCurveTo(cx, headCy - headRy + 96, cx - 138, headCy - headRy + 66);
    c.closePath(); c.fillStyle = "#23202b"; c.fill(); c.lineWidth = 9; c.stroke();
    c.strokeStyle = "rgba(190,180,220,.28)"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx - 118, headCy - headRy + 52); c.quadraticCurveTo(cx, headCy - headRy + 78, cx + 118, headCy - headRy + 52); c.stroke();
  }
  // face (layer wajah bergeser terhadap rambut mengikuti gaze = turn semu)
  c.save(); c.translate(gaze[0] * 15, gaze[1] * 6);
  const eyeY = headCy + 8, eyeDx = 68;
  const closed = blink || expr === "closed" || expr === "laugh" || expr === "touched";
  c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = "round";
  for (const sx of [-1, 1]) {
    const ex = cx + sx * eyeDx;
    if (closed) {
      c.beginPath(); c.lineWidth = 10;
      if (expr === "laugh" || expr === "touched") c.arc(ex, eyeY + 8, 27, Math.PI * 1.12, Math.PI * 1.88);
      else { c.moveTo(ex - 25, eyeY); c.quadraticCurveTo(ex, eyeY + 14, ex + 25, eyeY); }
      c.stroke();
    } else if (expr === "shock" || expr === "wonder" || expr === "awe" || expr === "panic") {
      const er = expr === "panic" ? 38 : expr === "shock" ? 35 : expr === "awe" ? 30 : 27;
      c.beginPath(); c.ellipse(ex, eyeY, er * 0.86, er, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 9; c.stroke();
      const pr = expr === "panic" ? 8 : expr === "awe" ? 15 : 11;
      c.beginPath(); c.arc(ex + sx * 3 + gaze[0] * 12, eyeY + 4 + gaze[1] * 11, pr, 0, 7); c.fillStyle = INK; c.fill();
      if (expr === "awe" || expr === "wonder") { // sparkle takjub
        c.beginPath(); c.arc(ex - 8 + gaze[0] * 12, eyeY - 9 + gaze[1] * 11, 5.5, 0, 7);
        c.fillStyle = "#fff"; c.fill();
        c.beginPath(); c.arc(ex + 9 + gaze[0] * 12, eyeY + 10 + gaze[1] * 11, 3.5, 0, 7); c.fill();
      }
    } else if (expr === "think") {
      c.beginPath(); c.ellipse(ex + gaze[0] * 10, eyeY + 3 + gaze[1] * 8, 13, 9, 0, 0, 7); c.fill();
      c.beginPath(); c.lineWidth = 9; c.moveTo(ex - 27, eyeY - 13); c.lineTo(ex + 27, eyeY - 9); c.stroke();
    } else if (expr === "sad") {
      c.beginPath(); c.arc(ex + gaze[0] * 8, eyeY + 4 + gaze[1] * 7, 11, 0, 7); c.fill();
      c.beginPath(); c.lineWidth = 8; c.moveTo(ex - 24, eyeY - 16); c.quadraticCurveTo(ex, eyeY - 26, ex + 24, eyeY - 14); c.stroke();
    } else {
      c.beginPath(); c.ellipse(ex + gaze[0] * 10, eyeY + gaze[1] * 9, 12, 15, 0, 0, 7); c.fill();
    }
    c.beginPath(); c.lineWidth = 14;
    const by = eyeY - 60;
    if (expr === "frown" || expr === "determined") { c.moveTo(ex - sx * 38, by - 20); c.lineTo(ex + sx * 32, by + 17); }
    else if (expr === "think") { // satu alis naik, satu turun (mikir)
      if (sx < 0) { c.moveTo(ex - 34, by - 26); c.quadraticCurveTo(ex, by - 42, ex + 34, by - 26); }
      else { c.moveTo(ex - 34, by + 4); c.lineTo(ex + 34, by - 2); }
    }
    else if (expr === "shock" || expr === "wonder" || expr === "curious" || expr === "awe" || expr === "panic") { c.moveTo(ex - 36, by - 24); c.quadraticCurveTo(ex, by - 44, ex + 36, by - 24); }
    else if (expr === "sad") { c.moveTo(ex - sx * 32, by + 8); c.lineTo(ex + sx * 28, by - 14); }
    else if (expr === "touched" || expr === "happy" || expr === "laugh") { c.moveTo(ex - 32, by - 5); c.quadraticCurveTo(ex, by - 23, ex + 32, by - 5); }
    else { c.moveTo(ex - 32, by); c.lineTo(ex + 32, by - 5); }
    c.stroke();
  }
  if (outfit === "kakek") {
    c.lineWidth = 8; c.strokeStyle = INK;
    for (const sx of [-1, 1]) {
      c.beginPath(); c.arc(cx + sx * eyeDx, eyeY + 3, 48, 0, 7);
      c.fillStyle = "rgba(190,225,245,.20)"; c.fill(); c.stroke();
      c.beginPath(); c.arc(cx + sx * eyeDx - 16, eyeY - 16, 30, Math.PI * 1.05, Math.PI * 1.5);
      c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke(); c.lineWidth = 8; c.strokeStyle = INK;
    }
    c.beginPath(); c.moveTo(cx - 20, eyeY); c.lineTo(cx + 20, eyeY); c.stroke();
    c.beginPath(); c.moveTo(cx - eyeDx - 48, eyeY - 8); c.lineTo(cx - headRx + 8, eyeY - 20); c.stroke();
    c.beginPath(); c.moveTo(cx + eyeDx + 48, eyeY - 8); c.lineTo(cx + headRx - 8, eyeY - 20); c.stroke();
    c.fillStyle = "#d3d8de";
    c.beginPath(); c.ellipse(cx, headCy + 108, 72, 23, 0, 0, 7); c.fill(); c.lineWidth = 7; c.stroke();
    c.strokeStyle = "rgba(120,128,140,.8)"; c.lineWidth = 4;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(cx - 56 + i * 16, headCy + 98); c.lineTo(cx - 50 + i * 16, headCy + 120); c.stroke(); }
  }
  // mouth: expression + lip-sync opening (mouth 0..2)
  const my = headCy + (outfit === "kakek" ? 152 : 118);
  const open = mouth * 13;
  c.beginPath(); c.lineWidth = 11; c.strokeStyle = INK;
  if (expr === "shock" || expr === "panic") { c.ellipse(cx, my + 14, expr === "panic" ? 38 : 33, 48 + open, 0, 0, 7); c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 42, 18, 11, 0, 0, 7); c.fill(); }
  else if (expr === "laugh") {
    c.arc(cx, my - 22, 68, Math.PI * 0.04, Math.PI * 0.96); c.closePath();
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.fillRect(cx - 52, my - 18, 104, 17);
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 30, 36, 15, 0, 0, 7); c.fill();
  }
  else if (mouth === 1 && expr !== "frown" && expr !== "sad") { // viseme: small open
    c.ellipse(cx, my + 6, 17, 9, 0, 0, 7);
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.fillRect(cx - 13, my, 26, 6);
  }
  else if (mouth === 2 && expr !== "frown" && expr !== "sad") { // viseme: O
    c.ellipse(cx, my + 9, 20, 29, 0, 0, 7);
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 24, 11, 7, 0, 0, 7); c.fill();
  }
  else if (mouth === 3 && expr !== "frown" && expr !== "sad") { // viseme: wide (a/e)
    c.beginPath(); c.ellipse(cx, my + 7, 36, 16, 0, 0, 7);
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.fillRect(cx - 30, my - 3, 60, 10);
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 16, 20, 7, 0, 0, 7); c.fill();
  }
  else if (expr === "happy" || expr === "touched") { c.arc(cx, my - 27, 50, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  else if (expr === "frown" || expr === "sad") { c.arc(cx, my + 46, 43, Math.PI * 1.18, Math.PI * 1.82); c.stroke(); }
  else if (expr === "think") { c.moveTo(cx - 30, my + 12); c.quadraticCurveTo(cx + 6, my - 4, cx + 36, my + 8); c.stroke(); }
  else if (expr === "awe") { c.ellipse(cx, my + 8, 24, 30 + open * 0.5, 0, 0, 7); c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 24, 13, 8, 0, 0, 7); c.fill(); }
  else if (expr === "wonder" || expr === "curious") { c.ellipse(cx, my + 5, 19, 24 + open * 0.5, 0, 0, 7); c.fillStyle = "#7a3226"; c.fill(); c.stroke(); }
  else if (expr === "determined") { c.moveTo(cx - 38, my + 7); c.quadraticCurveTo(cx, my - 5, cx + 38, my + 7); c.stroke(); }
  else { c.moveTo(cx - 34, my); c.quadraticCurveTo(cx, my + 14, cx + 34, my); c.stroke(); }
  // V9r3 tanda emosi terbaca jarak jauh
  if (expr === "panic" || expr === "shock") {
    for (const [dx, dy, r] of [[-headRx + 18, -128, 17], [headRx - 8, -104, 14], [headRx - 44, -168, 12]] as const) {
      c.beginPath(); c.moveTo(cx + dx, headCy + dy - r * 1.7);
      c.quadraticCurveTo(cx + dx + r, headCy + dy, cx + dx, headCy + dy + r * 0.8);
      c.quadraticCurveTo(cx + dx - r, headCy + dy, cx + dx, headCy + dy - r * 1.7);
      c.fillStyle = "#9fd8f2"; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    }
  }
  if (expr === "laugh") {
    for (const sx of [-1, 1]) {
      c.beginPath(); c.ellipse(cx + sx * (eyeDx + 52), eyeY + 26, 11, 17, sx * 0.5, 0, 7);
      c.fillStyle = "#9fd8f2"; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    }
  }
  if (expr === "sad" || expr === "touched") {
    c.beginPath(); c.ellipse(cx - eyeDx - 6, eyeY + 44, 10, 16, 0.25, 0, 7);
    c.fillStyle = "#9fd8f2"; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  }
  c.restore(); // layer wajah
  if (outfit === "suit") {
    c.beginPath(); c.arc(cx, headCy + 8, headRx + 48, 0, 7);
    c.fillStyle = "rgba(165,218,255,.10)"; c.fill();
    c.lineWidth = 20; c.strokeStyle = "#e8eef6"; c.stroke();
    c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.arc(cx, headCy + 8, headRx + 59, 0, 7); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.arc(cx, headCy + 8, headRx + 37, 0, 7); c.stroke();
    // neck seal ring where helmet meets the suit
    c.beginPath(); c.ellipse(cx, headCy + headRy + 18, 94, 20, 0, 0, 7);
    c.fillStyle = "#c8d2e0"; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(cx - 104, headCy - 108, 84, Math.PI * 0.95, Math.PI * 1.45);
    c.lineWidth = 17; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke();
    c.beginPath(); c.arc(cx + 128, headCy + 96, 52, Math.PI * 0.1, Math.PI * 0.55);
    c.lineWidth = 10; c.strokeStyle = "rgba(255,255,255,.4)"; c.stroke();
  }
  c.restore(); // transform kepala
  for (const [hx, hy] of [[hlx, hly], [hrx, hry]]) {
    c.beginPath(); c.arc(hx, hy, outfit === "suit" ? 31 : 20, 0, 7);
    c.fillStyle = outfit === "suit" ? "#eef1f6" : skin; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    if (outfit !== "suit") { // fingers hint
      c.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx + i * 10, hy + 10); c.lineTo(hx + i * 13, hy + 34); c.stroke(); }
    } else { // glove finger separations
      c.lineWidth = 5; c.strokeStyle = "rgba(70,85,105,.8)";
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx + i * 14, hy + 8); c.lineTo(hx + i * 17, hy + 30); c.stroke(); }
    }
  }
  const gripHand = (hx: number, hy: number) => {
    c.beginPath(); c.arc(hx, hy, outfit === "suit" ? 30 : 21, 0, 7);
    c.fillStyle = outfit === "suit" ? "#eef1f6" : skin; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  };
  if (holdL === "hammer") { drawHammerShape(c, hlx + 4, hly - 30, 1.02, -0.2); gripHand(hlx, hly); }
  if (holdR === "feather") { drawFeatherShape(c, hrx - 2, hry + 20, 258, 0.32); gripHand(hrx, hry); }
  if (holdL === "feather") { drawFeatherShape(c, hlx + 2, hly + 20, 248, -0.3); gripHand(hlx, hly); }
  if (pose === "pointUp") { // V9: big index finger collinear with the forearm
    const fa = (p.fr * Math.PI) / 180, fdx = Math.sin(fa), fdy = Math.cos(fa);
    const fx = hrx + fdx * 92, fy = hry + fdy * 92;
    c.beginPath(); c.moveTo(hrx, hry); c.lineTo(fx, fy);
    c.lineWidth = 26; c.lineCap = "round"; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(hrx, hry); c.lineTo(fx, fy);
    c.lineWidth = 17; c.strokeStyle = skin; c.stroke();
    gripHand(hrx, hry);
    c.beginPath(); c.arc(fx, fy, 11, 0, 7); c.fillStyle = skin; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  texCache.set(key, tex);
  if (texCache.size > 90) { // evict oldest character textures (pose blends)
    for (const [k, v] of texCache) {
      if (texCache.size <= 72) break;
      if (k.startsWith("v9r3")) { v.dispose(); texCache.delete(k); }
    }
  }
  return tex;
}
const featherTexture = () => makeTex("feather-eagle-r3", 768, 1536, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  const rachisX = (y: number) => 404 - 54 * Math.pow(y / h, 1.35) + 18 * Math.sin(y / h * Math.PI);
  const widthAt = (y: number, side: number) => {
    const u = Math.min(1, Math.max(0, (y - 42) / 1280));
    const belly = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.82);
    return (side < 0 ? 18 + 196 * belly : 24 + 322 * belly) * (1 - 0.16 * u);
  };
  const outline = () => {
    c.beginPath(); c.moveTo(rachisX(42), 42);
    for (let y = 70; y <= 1320; y += 28) {
      const notch = (Math.floor(y / 28) % 5 === 0) ? 18 : 0;
      c.lineTo(rachisX(y) + widthAt(y, 1) - notch, y);
    }
    c.quadraticCurveTo(rachisX(1390) + 54, 1400, rachisX(1488), 1488);
    c.quadraticCurveTo(rachisX(1390) - 42, 1400, rachisX(1320) - widthAt(1320, -1), 1320);
    for (let y = 1292; y >= 70; y -= 28) {
      const notch = (Math.floor(y / 28) % 6 === 0) ? 13 : 0;
      c.lineTo(rachisX(y) - widthAt(y, -1) + notch, y);
    }
    c.closePath();
  };
  outline(); c.save(); c.clip();
  const base = c.createLinearGradient(0, 30, 0, 1510);
  base.addColorStop(0, "#120a05"); base.addColorStop(0.26, "#2e1a0e");
  base.addColorStop(0.52, "#54341e"); base.addColorStop(0.74, "#966f42");
  base.addColorStop(0.88, "#e6d2ac"); base.addColorStop(1, "#fffdf4");
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  // thousands of fine, angled barbs: dark flight-feather tip -> mottled
  // brown mid-vane -> pale downy base. Slight length/alpha jitter breaks
  // the flat leaf-card look and creates a serrated, fibrous edge.
  for (let y = 58; y < 1360; y += 4.6) {
    for (const side of [-1, 1]) {
      const len = widthAt(y, side) * (0.94 + rnd(y * 3 + side * 17) * 0.1);
      const x0 = rachisX(y), x1 = x0 + side * len, y1 = y - len * (side < 0 ? 0.58 : 0.46);
      const u = y / h;
      const tone = rnd(y * 7 + side * 31);
      c.strokeStyle = u > 0.86 ? `rgba(255,250,238,${0.55 + tone * 0.35})`
        : tone < 0.42 ? `rgba(35,20,12,${0.5 + tone * 0.55})`
        : tone < 0.78 ? `rgba(112,72,40,${0.48 + tone * 0.42})`
        : `rgba(205,178,140,${0.25 + tone * 0.28})`;
      c.lineWidth = 2.1 + tone * 1.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(x0, y);
      c.quadraticCurveTo(x0 + side * len * 0.52, y - len * 0.3, x1, y1); c.stroke();
    }
  }
  // pale mottling / worn patches, strongest toward the base
  for (let i = 0; i < 110; i++) {
    const y = 260 + rnd(i * 13 + 4) * 1080, side = i % 2 ? 1 : -1;
    const x = rachisX(y) + side * rnd(i * 17) * widthAt(y, side) * 0.88;
    c.fillStyle = `rgba(246,232,204,${0.03 + rnd(i) * 0.08})`;
    c.beginPath(); c.ellipse(x, y, 8 + rnd(i + 8) * 34, 3 + rnd(i + 3) * 9, side * -0.55, 0, 7); c.fill();
  }
  // narrow translucent-looking separations between barb groups
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 54; i++) {
    const y = 130 + i * 22 + rnd(i * 9) * 9, side = i % 2 ? 1 : -1;
    const len = widthAt(y, side) * (0.55 + rnd(i * 5) * 0.42);
    c.strokeStyle = `rgba(0,0,0,${0.34 + rnd(i) * 0.34})`; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(rachisX(y) + side * len * 0.35, y - len * 0.16);
    c.lineTo(rachisX(y) + side * len, y - len * 0.5); c.stroke();
  }
  c.globalCompositeOperation = "source-over"; c.restore();
  // V9r3 siluet tinta: outline gelap tegas + rim pale di sisi kanan vane
  // supaya bulu terbaca bulu (bukan daun) dari jauh di langit gelap
  outline(); c.lineWidth = 13; c.strokeStyle = "rgba(24,13,6,.92)"; c.stroke();
  c.beginPath();
  for (let y = 70; y <= 1320; y += 28) {
    const x = rachisX(y) + widthAt(y, 1) - 7;
    y === 70 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.lineWidth = 7; c.strokeStyle = "rgba(255,240,205,.85)"; c.stroke();
  // curved tapered rachis/quill with a warm highlight
  for (let y = 46; y < 1492; y += 18) {
    const u = y / h, wd = 6 + Math.pow(u, 1.7) * 21;
    c.strokeStyle = u > 0.82 ? "#fff6de" : u > 0.48 ? "#c49a62" : "#6e4a28";
    c.lineWidth = wd; c.lineCap = "round";
    c.beginPath(); c.moveTo(rachisX(y), y); c.lineTo(rachisX(y + 20), y + 20); c.stroke();
    c.strokeStyle = "rgba(255,244,214,.5)"; c.lineWidth = Math.max(1.5, wd * 0.24);
    c.beginPath(); c.moveTo(rachisX(y) - wd * 0.18, y); c.lineTo(rachisX(y + 20) - wd * 0.18, y + 20); c.stroke();
  }
  // downy filaments around the quill base
  c.lineCap = "round";
  for (let i = 0; i < 76; i++) {
    const y = 1240 + rnd(i * 11) * 220, side = i % 2 ? 1 : -1, len = 42 + rnd(i * 7) * 105;
    c.strokeStyle = `rgba(255,250,240,${0.35 + rnd(i) * 0.45})`; c.lineWidth = 2 + rnd(i + 2) * 2;
    c.beginPath(); c.moveTo(rachisX(y), y);
    c.quadraticCurveTo(rachisX(y) + side * len * 0.55, y + 22, rachisX(y) + side * len, y + 48 + rnd(i) * 42); c.stroke();
  }
}, false);
const steelTex = () => makeTex("forged-steel-r2", 512, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#aeb9c4"); g.addColorStop(0.38, "#778695");
  g.addColorStop(0.62, "#9aa7b4"); g.addColorStop(1, "#5d6b7a");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const y = rnd(i * 3) * h;
    c.strokeStyle = i % 3 ? `rgba(255,255,255,${0.04 + rnd(i) * 0.1})` : `rgba(38,50,64,${0.05 + rnd(i) * 0.13})`;
    c.lineWidth = 0.7 + rnd(i + 4) * 1.8;
    c.beginPath(); c.moveTo(-20, y); c.lineTo(w + 20, y + (rnd(i + 8) - 0.5) * 26); c.stroke();
  }
  for (let i = 0; i < 130; i++) { // scratches, pits and faint oxidation
    const x = rnd(i * 17) * w, y = rnd(i * 23) * h;
    c.strokeStyle = `rgba(245,250,255,${0.16 + rnd(i) * 0.3})`; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + rnd(i + 2) * 86, y + (rnd(i + 5) - 0.5) * 34); c.stroke();
    c.fillStyle = `rgba(74,52,36,${0.08 + rnd(i) * 0.16})`;
    c.beginPath(); c.arc(rnd(i * 29) * w, rnd(i * 31) * h, 1 + rnd(i) * 4, 0, 7); c.fill();
  }
});
const handleWoodTex = () => makeTex("hickory-handle-r2", 512, 1024, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "#8a542c"); g.addColorStop(0.3, "#c58a4e");
  g.addColorStop(0.55, "#e0aa68"); g.addColorStop(0.78, "#a96c38"); g.addColorStop(1, "#74431f");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    const x = rnd(i * 7) * w;
    c.strokeStyle = i % 4 ? `rgba(82,45,20,${0.14 + rnd(i) * 0.3})` : `rgba(255,220,166,${0.16 + rnd(i) * 0.24})`;
    c.lineWidth = 1 + rnd(i + 3) * 3.4;
    c.beginPath(); c.moveTo(x, -30);
    c.bezierCurveTo(x + 18, h * 0.3, x - 16, h * 0.65, x + 10, h + 30); c.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 50 + rnd(i * 41) * (w - 100), y = 80 + rnd(i * 43) * (h - 160);
    c.strokeStyle = "rgba(70,38,18,.5)"; c.lineWidth = 2;
    for (let r = 4; r < 24; r += 5) { c.beginPath(); c.ellipse(x, y, r * 0.55, r * 1.7, 0.08, 0, 7); c.stroke(); }
  }
});
const leafTex = () => makeTex("leaf7r2", 512, 512, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    const x = 18 + rnd(i * 3 + 1) * (w - 36), y = 18 + rnd(i * 5 + 2) * (h - 36);
    const a = rnd(i * 7 + 3) * Math.PI * 2, L = 34 + rnd(i * 11) * 40;
    const greens = ["#2e6b3e", "#3c7d46", "#4c9455", "#25603a", "#5da463"];
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(0, -L / 2);
    c.bezierCurveTo(L * 0.34, -L * 0.2, L * 0.3, L * 0.28, 0, L / 2);
    c.bezierCurveTo(-L * 0.3, L * 0.28, -L * 0.34, -L * 0.2, 0, -L / 2);
    c.fillStyle = greens[i % greens.length]; c.fill();
    c.strokeStyle = "rgba(16,44,26,.75)"; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(0, -L / 2 + 4); c.lineTo(0, L / 2 - 4);
    c.strokeStyle = "rgba(190,230,170,.55)"; c.lineWidth = 2.4; c.stroke();
    c.restore();
  }
}, false);
function Foliage({ p, r = 1, n = 42, seed = 0, squashY = 0.82 }: { p: V3t; r?: number; n?: number; seed?: number; squashY?: number }) {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    map: leafTex(), color: "#d2e8c4", alphaTest: 0.32, side: THREE.DoubleSide, roughness: 1,
  }), []);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const th = rnd(i * 3 + seed) * Math.PI * 2, ph = Math.acos(2 * rnd(i * 5 + seed + 1) - 1);
      const rr = r * (0.45 + rnd(i * 7 + seed + 2) * 0.62);
      v.set(rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph) * squashY, rr * Math.sin(ph) * Math.sin(th));
      e.set(rnd(i + seed + 3) * 3, rnd(i + seed + 4) * 3, rnd(i + seed + 5) * 3); q.setFromEuler(e);
      const s2 = r * (0.48 + rnd(i * 11 + seed) * 0.42); sc.set(s2, s2, s2);
      m.compose(v, q, sc); ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [n, r, seed, squashY]);
  return (
    <group position={p}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[r * 0.58, 14, 10]} />
        <meshStandardMaterial color="#1d4a2c" roughness={1} />
      </mesh>
      <instancedMesh ref={ref} args={[geo, mat, n]} />
    </group>
  );
}

/* ============ 3D helpers ============ */
const cloneCache = new Map<string, THREE.Texture>();
function B({ p, s, col, rot, tex, rep, emissive, ei, rough = 0.94, metal = 0 }: {
  p: V3t; s: V3t; col?: string; rot?: V3t; tex?: THREE.Texture; rep?: [number, number];
  emissive?: string; ei?: number; rough?: number; metal?: number;
}) {
  const map = useMemo(() => {
    if (!tex) return undefined;
    if (!rep) return tex;
    const k = tex.uuid + "|" + rep[0] + "x" + rep[1];
    const hit = cloneCache.get(k); if (hit) return hit;
    const cl = tex.clone(); cl.needsUpdate = true; cl.repeat.set(rep[0], rep[1]);
    cloneCache.set(k, cl); return cl;
  }, [tex, rep?.[0], rep?.[1]]);
  return (
    <mesh position={p} rotation={rot} castShadow={Math.max(...s) > 0.55} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={col ?? "#ffffff"} map={map} roughness={rough} metalness={metal}
        emissive={emissive ?? "#000000"} emissiveIntensity={ei ?? 0} />
    </mesh>
  );
}
function Cy({ p, r1, r2, h, col, rot, segN = 12, tex }: { p: V3t; r1: number; r2?: number; h: number; col?: string; rot?: V3t; segN?: number; tex?: THREE.Texture }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[r1, r2 ?? r1, h, segN]} />
      <meshStandardMaterial color={col ?? "#ffffff"} map={tex} roughness={0.95} flatShading={!tex} />
    </mesh>
  );
}
function Sp({ p, r, col, scale, emissive, ei, tex }: { p: V3t; r: number; col?: string; scale?: V3t; emissive?: string; ei?: number; tex?: THREE.Texture }) {
  return (
    <mesh position={p} scale={scale} castShadow={r > 0.32} receiveShadow>
      <sphereGeometry args={[r, 15, 11]} />
      <meshStandardMaterial color={col ?? "#ffffff"} map={tex} roughness={0.96} flatShading={!tex}
        emissive={emissive ?? "#000000"} emissiveIntensity={ei ?? 0} />
    </mesh>
  );
}
function Glow({ p, s, o = 0.85 }: { p: V3t; s: number; o?: number }) {
  const tex = glowTex();
  return (
    <sprite position={p} scale={[s, s, 1]}>
      <spriteMaterial map={tex} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}
function Stars({ cx, n = 300, seed = 1 }: { cx: number; n?: number; seed?: number }) {
  const geo = useMemo(() => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = rnd(i * 3 + seed) * Math.PI * 2, ph = Math.acos(1 - rnd(i * 3 + 1 + seed) * 0.88), r = 82;
      pos[i * 3] = cx + r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) - 3;
      pos[i * 3 + 2] = -Math.abs(r * Math.sin(ph) * Math.sin(th)) - 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [cx, n, seed]);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={0.34} sizeAttenuation transparent opacity={0.95} fog={false} /></points>;
}
function SkyDome({ cx, stops }: { cx: number; stops: [number, string][] }) {
  return (
    <mesh position={[cx, 8, -20]}>
      <sphereGeometry args={[94, 28, 18]} />
      <meshBasicMaterial map={skyTex(stops)} side={THREE.BackSide} fog={false} />
    </mesh>
  );
}
function Dust({ p, u, col = "#cbb59a", n = 13 }: { p: V3t; u: number; col?: string; n?: number }) {
  // V9: n=12-14, radius 0.06-0.12 (scale max x1.1), opacity max 0.38,
  // spread <= 0.9, height <= 0.45, centred on the exact contact point so
  // the prop stays visible in every contact frame.
  if (u <= 0 || u >= 1) return null;
  return (
    <group position={p}>
      {Array.from({ length: n }).map((_, i) => {
        const ang = rnd(i + 7) * Math.PI * 2, d = (0.06 + rnd(i + 20) * 0.39) * easeOut(u);
        const y = Math.sin(u * Math.PI) * (0.07 + rnd(i + 40) * 0.3);
        return (
          <mesh key={i} position={[Math.cos(ang) * d, y, Math.sin(ang) * d * 0.62]} scale={lerp(0.75, 1.1, easeOut(u))}>
            <sphereGeometry args={[0.06 + rnd(i + 60) * 0.06, 9, 7]} />
            <meshStandardMaterial color={col} transparent opacity={0.38 * Math.pow(1 - u, 0.8)} roughness={1} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}
function Tree({ p, s = 1, col = "#2e6b3e", seed = 0 }: { p: V3t; s?: number; col?: string; seed?: number }) {
  return (
    <group position={p} scale={s}>
      <Cy p={[0, 1.05, 0]} r1={0.13} r2={0.26} h={2.1} col="#5d4030" tex={woodTex()} />
      <Cy p={[0.5, 1.95, 0.12]} r1={0.06} r2={0.12} h={1.35} col="#5d4030" rot={[0.2, 0, -0.68]} />
      <Cy p={[-0.48, 2.05, -0.1]} r1={0.05} r2={0.11} h={1.25} col="#54382a" rot={[-0.15, 0, 0.72]} />
      <Cy p={[0.08, 2.2, -0.42]} r1={0.05} r2={0.1} h={1.15} col="#54382a" rot={[0.62, 0, -0.12]} />
      <Foliage p={[0, 3.25, 0]} r={1.62} n={72} seed={seed * 13 + 1} />
      <Foliage p={[0.95, 2.7, 0.35]} r={1.0} n={52} seed={seed * 13 + 101} />
      <Foliage p={[-0.92, 2.85, -0.3]} r={1.05} n={52} seed={seed * 13 + 201} />
      <Foliage p={[0.1, 4.05, -0.25]} r={1.1} n={58} seed={seed * 13 + 301} />
    </group>
  );
}
function Gable({ w, h, z, tex }: { w: number; h: number; z: number; tex?: THREE.Texture }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-w / 2, 0, 0, w / 2, 0, 0, 0, h, 0]), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1]), 2));
    g.computeVertexNormals();
    return g;
  }, [w, h]);
  return (
    <mesh geometry={geo} position={[0, 0, z]} receiveShadow>
      <meshStandardMaterial map={tex} roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
  );
}
function House({ p, wall, s = 1, ry = 0, lit = 1.6, seed = 0 }: { p: V3t; wall: string; s?: number; ry?: number; lit?: number; seed?: number }) {
  const conc = concreteTex(wall, "#6a5a48");
  return (
    <group position={p} scale={s} rotation={[0, ry, 0]}>
      <B p={[0, 1.6, 0]} s={[4.7, 3.2, 3.7]} tex={conc} rep={[1.6, 1.1]} />
      <B p={[0, 0.22, 0]} s={[4.9, 0.45, 3.9]} tex={concreteTex("#8d8578", "#55504a")} rep={[2, 0.4]} />
      {/* pitched roof with tile texture */}
      <group position={[0, 3.18, 0]}>
        <Gable w={4.7} h={1.62} z={1.84} tex={conc} />
        <Gable w={4.7} h={1.62} z={-1.84} tex={conc} />
      </group>
      {[[-1, 0.62], [1, -0.62]].map(([dir, rz], i) => (
        <B key={i} p={[dir * 1.28, 3.98, 0]} s={[3.55, 0.17, 4.5]} rot={[0, 0, rz]} tex={roofTex()} rep={[2.4, 3.2]} />
      ))}
      <B p={[0, 4.86, 0]} s={[0.42, 0.26, 4.55]} col="#6e3524" />
      {/* windows with frames + mullions + curtains */}
      {[-1.35, 1.35].map((x, i) => (
        <group key={i} position={[x, 1.95, 1.87]}>
          <B p={[0, 0, -0.03]} s={[1.14, 1.34, 0.1]} col="#4c3826" />
          <B p={[0, 0, 0.03]} s={[0.98, 1.18, 0.06]} col="#ffd98a" emissive="#ffb84d" ei={lit} />
          <B p={[-0.3, 0.1, 0.07]} s={[0.34, 1.0, 0.03]} col="#fff3d8" emissive="#ffcf8a" ei={lit * 0.45} />
          <B p={[0, 0, 0.08]} s={[0.07, 1.18, 0.03]} col="#4c3826" />
          <B p={[0, 0.05, 0.08]} s={[0.98, 0.07, 0.03]} col="#4c3826" />
          <B p={[0, -0.76, 0.1]} s={[1.3, 0.11, 0.3]} col="#6e5340" />
        </group>
      ))}
      <group position={[0, 1.15, 1.88]}>
        <B p={[0, 0, 0]} s={[1.0, 2.3, 0.1]} tex={woodTex()} />
        <B p={[0.34, 0, 0.08]} s={[0.09, 0.09, 0.09]} col="#d9b45c" metal={0.7} rough={0.35} />
        <B p={[0, 1.28, 0.16]} s={[1.5, 0.12, 0.55]} col="#7a4a34" />
      </group>
      <Glow p={[-1.35, 1.95, 2.15]} s={2.6} o={0.62} />
      <Glow p={[1.35, 1.95, 2.15]} s={2.6} o={0.62} />
      <B p={[2.05, 2.9, 1.95]} s={[0.85, 0.62, 0.34]} col="#d6dce2" />
      <B p={[2.05, 2.9, 2.14]} s={[0.7, 0.46, 0.03]} col="#8a949e" />
      <Cy p={[-1.8, 5.6, -0.6]} r1={0.035} h={1.9} col="#6e7887" />
      <B p={[-1.8, 6.25, -0.6]} s={[1.25, 0.05, 0.05]} col="#6e7887" />
      <B p={[-1.8, 5.85, -0.6]} s={[0.95, 0.05, 0.05]} col="#6e7887" />
    </group>
  );
}
function Lamp({ p, h = 3.6, light = true }: { p: V3t; h?: number; light?: boolean }) {
  return (
    <group position={p}>
      <Cy p={[0, h / 2, 0]} r1={0.065} h={h} col="#2c3542" />
      <Cy p={[0, 0.16, 0]} r1={0.3} r2={0.38} h={0.32} col="#3a4350" />
      <Sp p={[0, h + 0.2, 0]} r={0.26} col="#ffe2a8" emissive="#ffc46b" ei={3.2} />
      <mesh position={[0, h + 0.58, 0]} castShadow>
        <coneGeometry args={[0.48, 0.38, 14]} />
        <meshStandardMaterial color="#2c3542" roughness={0.8} flatShading />
      </mesh>
      <Glow p={[0, h + 0.2, 0.15]} s={4.4} o={0.95} />
      <Glow p={[0, h + 0.2, 0.2]} s={1.7} o={1} />
      
    </group>
  );
}
function Cable({ a, b, sag = 0.7 }: { a: V3t; b: V3t; sag?: number }) {
  const geo = useMemo(() => {
    const mid: V3t = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - sag, (a[2] + b[2]) / 2];
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b));
    return new THREE.TubeGeometry(curve, 20, 0.028, 5);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag]);
  return <mesh geometry={geo}><meshStandardMaterial color="#1c1f26" roughness={0.9} /></mesh>;
}
function Rain({ t, n = 260 }: { t: number; n?: number }) {
  const geo = useMemo(() => {
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const x = -13 + rnd(i * 3) * 26, y = rnd(i * 7) * 11, z = -12 + rnd(i * 11) * 17;
      pos.set([x, y, z, x + 0.03, y - 0.26, z], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n]);
  const off = -((t * 6.5) % 11);
  return (<>
    {[off, off + 11].map((y, i) => (
      <lineSegments key={i} geometry={geo} position={[0, y, 0]}>
        <lineBasicMaterial color="#cfe2f2" transparent opacity={0.13} depthWrite={false} />
      </lineSegments>
    ))}
  </>);
}
function Ripples({ t }: { t: number }) {
  return (
    <group>
      {Array.from({ length: 26 }).map((_, i) => {
        const x = -8 + rnd(i + 31) * 16, z = 2.6 + rnd(i + 47) * 5.2;
        const u = (t * 0.55 + rnd(i + 61)) % 1;
        return (
          <mesh key={i} position={[x, 0.045, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.35 + u * 1.5}>
            <ringGeometry args={[0.16, 0.2, 20]} />
            <meshBasicMaterial color="#dfeaf2" transparent opacity={0.5 * Math.sin(u * Math.PI)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ============ Earth: kampung gang after rain, dusk ============ */
function EarthSet({ t }: { t: number }) {
  const cloudX = Math.sin(t * 0.045) * 1.4;
  const laundrySway = Math.sin(t * 1.3) * 0.06;
  return (
    <group>
      <SkyDome cx={0} stops={[[0, "#16283f"], [0.42, "#33506a"], [0.68, "#647f8c"], [0.86, "#a8b0a4"], [1, "#e8c898"]]} />
      <Stars cx={0} n={170} seed={5} />
      <Sp p={[-21, 3.4, -38]} r={2.0} col="#ffe3b8" emissive="#ffb066" ei={2.2} />
      <Glow p={[-19, 4.2, -36]} s={15} o={0.75} />
      <group position={[20, 15.5, -30]}>
        <Sp p={[0, 0, 0]} r={3.4} col="#e8e2d2" emissive="#d8cdb2" ei={1.05} tex={regolithTex()} />
        <Glow p={[0, 0, 2.4]} s={11} o={0.7} />
        <Glow p={[0, 0, 2.6]} s={5.5} o={0.8} />
      </group>
      {[[-12, 11.5, -33, 1.5], [7, 13.5, -35, 1.9], [-3, 16, -37, 1.25], [17, 10, -31, 1.15], [-19, 14, -34, 1.3]].map(([x, y, z, s], i) => (
        <group key={i} position={[x + cloudX * (i % 2 ? 1 : -1), y, z]} scale={s}>
          {Array.from({ length: 7 }).map((_, k) => (
            <Sp key={k} p={[-1.7 + k * 0.56, Math.sin(k * 1.4) * 0.2, (rnd(k + i) - 0.5) * 0.5]}
              r={0.62 + rnd(k + i * 7) * 0.42} col={k % 2 ? "#3d5268" : "#4c6378"} scale={[1.35, 0.55, 0.8]} />
          ))}
          <Sp p={[0, -0.3, 0]} r={0.95} col="#31465a" scale={[2.0, 0.36, 0.8]} />
        </group>
      ))}
      {/* ground layers: grass, wet asphalt gang, terrace */}
      <mesh position={[0, -0.07, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[68, 64]} />
        <meshStandardMaterial map={(() => { const k = "grass|18x12"; const hit = cloneCache.get(k); if (hit) return hit; const g = grassTex().clone(); g.needsUpdate = true; g.repeat.set(18, 12); cloneCache.set(k, g); return g; })()} roughness={1} />
      </mesh>
      <mesh position={[0.6, 0.0, 5.6]} rotation={[-Math.PI / 2, 0, 0.04]} receiveShadow>
        <planeGeometry args={[30, 8.5]} />
        <meshStandardMaterial map={asphaltTex()} roughness={0.1} metalness={0.82} color="#d4dee8" />
      </mesh>
      {/* V7 foreground road reflection streaks (hook lower half) */}
      {[[-3.8, 6.2], [0.6, 7.0], [4.4, 6.0], [-6.8, 7.4], [7.6, 7.2]].map(([x, z], i) => (
        <mesh key={"rs" + i} position={[x, 0.025, z]} rotation={[-Math.PI / 2, 0, 0.16]}>
          <planeGeometry args={[0.42, 3.6]} />
          <meshBasicMaterial color={i % 2 ? "#ffc98a" : "#d8e6f2"} transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* puddles with lamp reflection streaks */}
      {[[-3.4, 4.6, 2.6], [3.9, 5.8, 3.2], [0.4, 7.6, 2.2], [-7.5, 6.4, 2.8], [8.2, 4.4, 2.4]].map(([x, z, s], i) => (
        <group key={i} position={[x, 0.02, z]}>
          <mesh rotation={[-Math.PI / 2, 0, rnd(i) * 3]} receiveShadow>
            <circleGeometry args={[s * 0.62, 26]} />
            <meshStandardMaterial color="#7d94b0" roughness={0.04} metalness={0.95} />
          </mesh>
          <mesh position={[0.25, 0.012, 0.5]} rotation={[-Math.PI / 2, 0, 0.24]}>
            <planeGeometry args={[0.55, s * 1.25]} />
            <meshBasicMaterial color="#ffc98a" transparent opacity={0.68} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[-0.5, 0.012, -0.3]} rotation={[-Math.PI / 2, 0, 0.24]}>
            <planeGeometry args={[0.2, s * 0.7]} />
            <meshBasicMaterial color="#ffd9a0" transparent opacity={0.34} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
      <B p={[0, 0.16, 0.5]} s={[12.5, 0.34, 7.2]} col="#b8c7d4" tex={concreteTex("#93a7b8", "#526575")} rep={[3.4, 2.0]} rough={0.07} metal={0.88} />
      {[[-4.6, 2.4], [4.9, 2.6], [-1.2, 3.4], [2.2, 1.4], [-3.1, 3.6], [3.6, 3.8], [0.4, 2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.345, z]} rotation={[-Math.PI / 2, 0, 0.18]}>
          <planeGeometry args={[0.42, 3.1]} />
          <meshBasicMaterial color={i % 2 ? "#ffc98a" : "#ffe9c4"} transparent opacity={0.52} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* V7 mirrored character/window sheen pool under the stage */}
      <mesh position={[0.3, 0.342, 2.6]} rotation={[-Math.PI / 2, 0, 0.1]}>
        <circleGeometry args={[3.4, 30]} />
        <meshBasicMaterial color="#a8c4dc" transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <B p={[0, 0.36, 4.12]} s={[12.5, 0.1, 0.34]} tex={concreteTex("#9a9184", "#5d574e")} rep={[4, 0.3]} />
      {/* concrete canal wall + railing right side (depth) */}
      <B p={[9.6, 0.75, -1.5]} s={[1.1, 1.9, 15]} tex={concreteTex("#8d8578", "#4e4a44")} rep={[3, 1]} />
      <B p={[9.6, 1.78, -1.5]} s={[1.3, 0.16, 15]} tex={concreteTex("#a39a8a", "#5d574e")} rep={[4, 0.4]} />
      {Array.from({ length: 11 }).map((_, i) => (
        <Cy key={i} p={[9.6, 2.35, -8 + i * 1.35]} r1={0.045} h={1.0} col="#e8ecf0" />
      ))}
      <Cy p={[9.6, 2.86, -1.5]} r1={0.05} h={14.6} col="#e8ecf0" rot={[Math.PI / 2, 0, 0]} />
      <Cy p={[9.6, 2.4, -1.5]} r1={0.04} h={14.6} col="#cfd6de" rot={[Math.PI / 2, 0, 0]} />
      {/* main house */}
      <group position={[-5.1, 0.3, -3.9]} rotation={[0, 0.3, 0]}>
        <B p={[0, 2.05, 0]} s={[6.1, 4.1, 4.3]} tex={concreteTex("#d9c39a", "#8a7452")} rep={[1.9, 1.3]} />
        <B p={[0, 0.26, 0]} s={[6.35, 0.52, 4.55]} tex={brickTex()} rep={[2.6, 0.5]} />
        <group position={[0, 4.08, 0]}>
          <Gable w={6.1} h={1.82} z={2.14} tex={concreteTex("#d9c39a", "#8a7452")} />
          <Gable w={6.1} h={1.82} z={-2.14} tex={concreteTex("#d9c39a", "#8a7452")} />
        </group>
        {[[-1, 0.6], [1, -0.6]].map(([dir, rz], i) => (
          <B key={i} p={[dir * 1.66, 4.68, 0]} s={[4.5, 0.19, 5.35]} rot={[0, 0, rz]} tex={roofTex()} rep={[3, 3.8]} />
        ))}
        <B p={[0, 5.86, 0]} s={[0.46, 0.3, 5.4]} col="#6e3524" />
        {[-1.7, 1.75].map((x, i) => (
          <group key={i} position={[x, 2.45, 2.17]}>
            <B p={[0, 0, -0.03]} s={[1.3, 1.55, 0.1]} col="#4c3826" />
            <B p={[0, 0, 0.03]} s={[1.12, 1.37, 0.06]} col="#ffd98a" emissive="#ffb84d" ei={1.9} />
            <B p={[-0.34, 0.12, 0.07]} s={[0.38, 1.15, 0.03]} col="#fff3d8" emissive="#ffcf8a" ei={0.85} />
            <B p={[0, 0, 0.08]} s={[0.08, 1.37, 0.03]} col="#4c3826" />
            <B p={[0, 0.06, 0.08]} s={[1.12, 0.08, 0.03]} col="#4c3826" />
            <Glow p={[0, 0, 0.35]} s={2.5} o={0.55} />
          </group>
        ))}
        <group position={[0.05, 1.35, 2.18]}>
          <B p={[0, 0, 0]} s={[1.18, 2.7, 0.11]} tex={woodTex()} />
          <B p={[0.4, 0, 0.09]} s={[0.1, 0.1, 0.1]} col="#d9b45c" metal={0.7} rough={0.35} />
        </group>
        {/* porch roof + pillars + hanging lamp */}
        <B p={[0.05, 2.95, 2.85]} s={[3.9, 0.14, 1.7]} rot={[0.16, 0, 0]} tex={roofTex()} rep={[2, 0.8]} />
        <Cy p={[-1.7, 1.45, 3.5]} r1={0.09} h={2.9} col="#5d4030" tex={woodTex()} />
        <Cy p={[1.8, 1.45, 3.5]} r1={0.09} h={2.9} col="#5d4030" tex={woodTex()} />
        <Cy p={[0.05, 2.72, 3.0]} r1={0.025} h={0.42} col="#2c2c34" />
        <Sp p={[0.05, 2.42, 3.0]} r={0.19} col="#ffe2a8" emissive="#ffc46b" ei={3.4} />
        <Glow p={[0.05, 2.42, 3.25]} s={3.1} o={1} />
        
      </group>
      {/* neighbouring houses layered depth */}
      <House p={[7.3, 0, -8.2]} wall="#b9c4b8" s={1.08} ry={-0.28} seed={1} />
      <House p={[-11.6, 0, -10.5]} wall="#cbb59a" s={1.25} ry={0.42} seed={2} />
      <House p={[13.6, 0, -14]} wall="#a8b4c4" s={1.42} ry={-0.42} seed={3} />
      <House p={[-2.2, 0, -17.5]} wall="#c4b49a" s={1.58} ry={0.12} seed={4} />
      <House p={[6.2, 0, -20]} wall="#b5a48e" s={1.75} ry={-0.15} seed={5} lit={1.1} />
      <House p={[-13.5, 0, -19]} wall="#9fb0a2" s={1.8} ry={0.3} seed={6} lit={1.0} />
      {/* warung with sign + crates */}
      <group position={[-8.9, 0, -4.6]} rotation={[0, 0.55, 0]}>
        <B p={[0, 1.35, 0]} s={[3.4, 2.7, 2.6]} tex={brickTex()} rep={[1.7, 1.3]} />
        <B p={[0, 3.05, 0.35]} s={[4.0, 0.14, 3.3]} rot={[0.13, 0, 0]} tex={roofTex()} rep={[2.4, 1.8]} />
        <mesh position={[0, 2.42, 1.36]}>
          <planeGeometry args={[2.7, 1.05]} />
          <meshStandardMaterial map={signTex("WARUNG", "kopi • gorengan")} roughness={0.85} />
        </mesh>
        <B p={[-0.85, 1.15, 1.34]} s={[1.25, 1.15, 0.08]} col="#ffd98a" emissive="#ffb84d" ei={1.7} />
        <B p={[0.95, 0.95, 1.34]} s={[0.95, 1.9, 0.08]} tex={woodTex()} />
        <Glow p={[-0.85, 1.2, 1.7]} s={2.3} o={0.6} />
        {[[-1.5, 1.85], [-0.85, 1.95], [1.55, 1.8]].map(([x, z], i) => (
          <B key={i} p={[x, 0.32, z]} s={[0.62, 0.62, 0.62]} tex={woodTex()} rot={[0, rnd(i) * 0.7, 0]} />
        ))}
      </group>
      {/* fence with gate */}
      {Array.from({ length: 15 }).map((_, i) => {
        const x = -8.4 + i * 1.2;
        if (x > -1.4 && x < 1.6) return null;
        return <B key={i} p={[x, 0.82, -6.1]} s={[0.14, 1.65, 0.14]} col="#e6ddc8" />;
      })}
      <B p={[-4.9, 1.32, -6.1]} s={[7.6, 0.12, 0.09]} col="#e6ddc8" />
      <B p={[5.2, 1.32, -6.1]} s={[7.2, 0.12, 0.09]} col="#e6ddc8" />
      <B p={[-4.9, 0.6, -6.1]} s={[7.6, 0.12, 0.09]} col="#d8cdb2" />
      <B p={[5.2, 0.6, -6.1]} s={[7.2, 0.12, 0.09]} col="#d8cdb2" />
      <group position={[0.1, 0, -6.1]} rotation={[0, -0.5, 0]}>
        {Array.from({ length: 5 }).map((_, i) => (
          <B key={i} p={[-1.15 + i * 0.58, 0.82, 0]} s={[0.11, 1.6, 0.11]} col="#3e5a6e" />
        ))}
        <B p={[0, 1.45, 0]} s={[2.7, 0.11, 0.08]} col="#3e5a6e" />
        <B p={[0, 0.35, 0]} s={[2.7, 0.11, 0.08]} col="#3e5a6e" />
      </group>
      {/* utility poles + cables */}
      {[[-10.5, -7.5], [11.5, -9.5], [-16, -14]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cy p={[0, 3.6, 0]} r1={0.13} r2={0.19} h={7.2} col="#4a3a2c" tex={woodTex()} />
          <B p={[0, 6.7, 0]} s={[2.3, 0.14, 0.14]} col="#4a3a2c" />
          <B p={[0, 6.05, 0]} s={[1.8, 0.12, 0.12]} col="#4a3a2c" />
          {[-1, -0.35, 0.35, 1].map((dx, k) => (
            <Sp key={k} p={[dx, 6.88, 0]} r={0.09} col="#d8e2ea" />
          ))}
        </group>
      ))}
      <Cable a={[-10.5, 6.85, -7.5]} b={[11.5, 6.85, -9.5]} sag={1.15} />
      <Cable a={[-10.5, 6.2, -7.5]} b={[11.5, 6.2, -9.5]} sag={1.0} />
      <Cable a={[-16, 6.85, -14]} b={[-10.5, 6.85, -7.5]} sag={0.8} />
      <Cable a={[11.5, 6.85, -9.5]} b={[19, 7.4, -16]} sag={0.9} />
      {/* laundry line */}
      <Cable a={[-7.8, 3.1, -5.4]} b={[-2.6, 3.35, -6.4]} sag={0.34} />
      {["#e86a5e", "#f2e3c8", "#4d8fb8", "#7ab648"].map((col, i) => (
        <B key={i} p={[-7.1 + i * 1.28, 2.62 + Math.sin(i * 2.1) * 0.07, -5.55 - i * 0.22]}
          s={[0.92, 1.05, 0.045]} col={col} rot={[laundrySway * (i % 2 ? 1 : -1), 0.18, laundrySway]} />
      ))}
      {/* trees / bushes / flowers / grass tufts */}
      <Tree p={[7.6, 0, -6.0]} s={1.3} seed={3} />
      <Tree p={[-10.6, 0, -2.8]} s={1.05} col="#35704a" seed={8} />
      <Tree p={[8.9, 0, -0.4]} s={1.0} col="#2a5f3c" seed={13} />
      <Tree p={[-10.2, 0, -7.6]} s={1.55} seed={18} />
      <Tree p={[3.8, 0, -11.5]} s={1.65} col="#2a5f3c" seed={23} />
      <Tree p={[-5.5, 0, -13.5]} s={1.8} seed={28} />
      {Array.from({ length: 24 }).map((_, i) => {
        const x = -10 + rnd(i + 11) * 20, z = -6 + rnd(i + 31) * 8.5;
        if (Math.abs(x) < 4.2 && z > -3) return null;
        return <Foliage key={i} p={[x, 0.42, z]} r={0.42 + rnd(i + 51) * 0.36} n={8} seed={i * 17 + 7} squashY={0.66} />;
      })}
      {Array.from({ length: 64 }).map((_, i) => {
        const x = -10.5 + rnd(i + 101) * 21, z = -6.2 + rnd(i + 131) * 10;
        if (Math.abs(x) < 3.8 && z > -2.8) return null;
        const cols = ["#ff8fab", "#ffd23e", "#ff7a59", "#f4f0ff", "#c89bf0"];
        return <Sp key={i} p={[x, 0.32 + rnd(i + 161) * 0.3, z]} r={0.09} col={cols[i % 5]} emissive={cols[i % 5]} ei={0.3} />;
      })}
      {Array.from({ length: 72 }).map((_, i) => {
        const x = -11 + rnd(i + 301) * 22, z = -6.5 + rnd(i + 331) * 11;
        if (Math.abs(x) < 4.4 && z > -3.2) return null;
        return (
          <mesh key={i} position={[x, 0.2, z]} rotation={[(rnd(i) - 0.5) * 0.5, rnd(i + 2) * 3, (rnd(i + 4) - 0.5) * 0.5]} castShadow>
            <coneGeometry args={[0.13, 0.42, 6]} />
            <meshStandardMaterial color={i % 2 ? "#3c7d46" : "#2e6b3e"} roughness={1} flatShading />
          </mesh>
        );
      })}
      {/* pots, stool, chair, motorbike, sign */}
      {[[-5.3, 3.0], [4.1, 3.0], [-4.8, 0.2], [4.6, 0.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0.33, z]}>
          <Cy p={[0, 0.32, 0]} r1={0.46} r2={0.33} h={0.64} col="#b05c38" />
          <Cy p={[0, 0.66, 0]} r1={0.5} h={0.1} col="#c46a42" />
          <Foliage p={[0, 1.0, 0]} r={0.56} n={14} seed={i * 23 + 3} squashY={0.78} />
          <Sp p={[0.28, 1.2, 0.16]} r={0.11} col="#ff8fab" />
          <Sp p={[-0.3, 1.13, -0.1]} r={0.1} col="#ffd23e" />
          <Sp p={[0.05, 1.28, -0.22]} r={0.09} col="#ff7a59" />
        </group>
      ))}
      <group position={[0, 0.33, 0.9]}> {/* bangku Bimo */}
        <B p={[0, 0.52, 0]} s={[1.35, 0.13, 0.72]} tex={woodTex()} />
        {[[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]].map(([x, z], i) => (
          <B key={i} p={[x, 0.25, z]} s={[0.13, 0.5, 0.13]} tex={woodTex()} />
        ))}
        <B p={[0, 0.16, 0]} s={[1.15, 0.09, 0.09]} tex={woodTex()} />
      </group>
      <group position={[2.85, 0.33, -1.0]} rotation={[0, -0.52, 0]}> {/* rattan chair */}
        <B p={[0, 0.58, 0]} s={[1.25, 0.13, 1.12]} col="#b98a56" tex={woodTex()} />
        <B p={[0, 1.32, -0.56]} s={[1.25, 1.6, 0.11]} col="#a97c4c" rot={[-0.16, 0, 0]} tex={woodTex()} />
        <B p={[-0.66, 0.92, 0]} s={[0.11, 0.11, 1.05]} col="#a97c4c" />
        <B p={[0.66, 0.92, 0]} s={[0.11, 0.11, 1.05]} col="#a97c4c" />
        {[[-0.52, -0.45], [0.52, -0.45], [-0.52, 0.45], [0.52, 0.45]].map(([x, z], i) => (
          <Cy key={i} p={[x, 0.28, z]} r1={0.06} h={0.57} col="#8a6538" />
        ))}
        <B p={[0.32, 0.72, 0.12]} s={[0.52, 0.07, 0.4]} col="#f2e3c8" rot={[0, 0.4, 0]} /> {/* koran */}
      </group>
      <group position={[6.9, 0, 2.9]} rotation={[0, -0.85, 0]}> {/* motorbike */}
        <Cy p={[-0.78, 0.42, 0]} r1={0.42} h={0.14} col="#22262e" rot={[Math.PI / 2, 0, 0]} />
        <Cy p={[0.82, 0.42, 0]} r1={0.42} h={0.14} col="#22262e" rot={[Math.PI / 2, 0, 0]} />
        <Cy p={[-0.78, 0.42, 0]} r1={0.17} h={0.17} col="#9aa4b2" rot={[Math.PI / 2, 0, 0]} />
        <Cy p={[0.82, 0.42, 0]} r1={0.17} h={0.17} col="#9aa4b2" rot={[Math.PI / 2, 0, 0]} />
        <B p={[-0.05, 0.78, 0]} s={[1.45, 0.42, 0.4]} col="#2e6e8e" rot={[0, 0, 0.1]} />
        <B p={[-0.42, 1.06, 0]} s={[0.95, 0.17, 0.44]} col="#2b2b33" />
        <Cy p={[0.68, 1.0, 0]} r1={0.06} h={0.85} col="#9aa4b2" rot={[0, 0, -0.42]} />
        <Cy p={[0.88, 1.42, 0]} r1={0.045} h={0.72} col="#3a4350" rot={[Math.PI / 2, 0, 0]} />
        <Sp p={[0.8, 1.18, 0]} r={0.15} col="#ffe2a8" emissive="#ffc46b" ei={1.4} />
        <B p={[-0.95, 1.02, 0]} s={[0.5, 0.42, 0.52]} col="#3a4350" />
      </group>
      <group position={[-6.4, 0, 3.4]} rotation={[0, 0.5, 0]}> {/* sign */}
        <Cy p={[0, 1.25, 0]} r1={0.07} h={2.5} col="#5d4030" tex={woodTex()} />
        <mesh position={[0, 2.35, 0.06]}>
          <planeGeometry args={[2.15, 1.3]} />
          <meshStandardMaterial map={signTex("HATI-HATI", "jalan licin", "#fdf6e0", "#b8860b")} roughness={0.85} />
        </mesh>
        <B p={[0, 2.35, -0.03]} s={[2.25, 1.4, 0.07]} col="#6e5340" />
      </group>
      <Lamp p={[5.3, 0.33, 2.2]} h={3.3} />
      <Lamp p={[-9.8, 0, 4.6]} h={3.9} light={false} />
      <Lamp p={[12.2, 0, -3.5]} h={4.1} light={false} />
      {/* window + jar (ending) */}
      <group position={[-4.55, 1.95, 0.75]} rotation={[0, 0.58, 0]}>
        <B p={[0, 0, -0.1]} s={[1.85, 2.4, 0.18]} col="#5d4030" tex={woodTex()} />
        <B p={[0, 0, 0]} s={[1.58, 2.12, 0.07]} col="#f2cf96" emissive="#e8a24d" ei={0.72} />
        <B p={[-0.4, 0.15, 0.05]} s={[0.55, 1.8, 0.03]} col="#f7e3bc" emissive="#e8b96a" ei={0.32} />
        <B p={[0, 0, 0.06]} s={[0.08, 2.12, 0.04]} col="#5d4030" />
        <B p={[0, 0.12, 0.06]} s={[1.58, 0.08, 0.04]} col="#5d4030" />
        <B p={[0, -1.3, 0.26]} s={[2.1, 0.13, 0.6]} tex={woodTex()} />
        <Glow p={[0, 0, 0.4]} s={2.9} o={0.6} />
      </group>

      {/* V6: foreground canal railing + concrete steps (large-scale depth like reference) */}
      <group position={[7.9, 0, 4.6]} rotation={[0, 0.32, 0]}>
        <B p={[0, 0.55, 0]} s={[0.9, 1.5, 11]} tex={concreteTex("#8d8578", "#4e4a44")} rep={[3, 0.8]} />
        <B p={[0, 1.36, 0]} s={[1.1, 0.16, 11]} tex={concreteTex("#a39a8a", "#5d574e")} rep={[3.4, 0.4]} />
        {Array.from({ length: 9 }).map((_, i) => (
          <Cy key={i} p={[0, 1.95, -4.8 + i * 1.2]} r1={0.055} h={1.05} col="#eef2f6" />
        ))}
        <Cy p={[0, 2.5, 0]} r1={0.06} h={10.6} col="#eef2f6" rot={[Math.PI / 2, 0, 0]} />
        <Cy p={[0, 2.02, 0]} r1={0.045} h={10.6} col="#cfd6de" rot={[Math.PI / 2, 0, 0]} />
        <B p={[-0.48, 1.1, 0]} s={[0.07, 0.16, 10.8]} col="#c03428" />
      </group>
      <group position={[-6.8, 0, 5.2]} rotation={[0, -0.22, 0]}>
        {[0, 1, 2].map((i) => (
          <B key={i} p={[0, 0.14 + i * 0.24, -i * 0.62]} s={[3.4, 0.28, 0.85]} tex={concreteTex("#9a9184", "#5d574e")} rep={[1.6, 0.3]} rough={0.3} metal={0.35} />
        ))}
        <Cy p={[1.85, 1.0, -0.6]} r1={0.05} h={2.0} col="#dfe6ee" />
        <Cy p={[1.85, 2.0, -1.5]} r1={0.05} h={2.4} col="#dfe6ee" rot={[Math.PI / 2 - 0.42, 0, 0]} />
      </group>
      {/* V6: string lights across the gang */}
      <Cable a={[-8.6, 4.6, -2.2]} b={[6.4, 4.9, -3.4]} sag={0.85} />
      {Array.from({ length: 13 }).map((_, i) => {
        const u = i / 12, x = -8.6 + u * 15, y = 4.6 + u * 0.3 - Math.sin(u * Math.PI) * 0.85, z = -2.2 - u * 1.2;
        return (
          <group key={i} position={[x, y, z]}>
            <Cy p={[0, -0.09, 0]} r1={0.018} h={0.18} col="#2c2c34" />
            <Sp p={[0, -0.28, 0]} r={0.11} col="#ffe2a8" emissive="#ffc46b" ei={3.0} />
            <Glow p={[0, -0.28, 0.12]} s={0.8} o={0.5} />
          </group>
        );
      })}
      {/* V7: receding gang — lamp row to a vanishing point (varied depth) */}
      {Array.from({ length: 6 }).map((_, i) => {
        const zz = -4 - i * 3.4, xx = -13.5 - i * 0.7, hh = 3.6;
        return (
          <group key={"gl" + i} position={[xx, 0, zz]}>
            <Cy p={[0, hh / 2, 0]} r1={0.07} h={hh} col="#2e3a44" />
            <B p={[0.55, hh, 0]} s={[1.1, 0.09, 0.09]} col="#2e3a44" />
            <Sp p={[1.05, hh - 0.18, 0]} r={0.16} col="#ffe2a8" emissive="#ffc46b" ei={3.2} />
            <Glow p={[1.05, hh - 0.18, 0.25]} s={2.2 - i * 0.22} o={0.8} />
            <mesh position={[1.05, 0.03, 1.1]} rotation={[-Math.PI / 2, 0, 0.12]}>
              <planeGeometry args={[0.5, 2.6]} />
              <meshBasicMaterial color="#ffc98a" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          </group>
        );
      })}
      {/* V7: canal water strip foreground-right with lamp reflections */}
      <mesh position={[10.8, 0.06, 3.2]} rotation={[-Math.PI / 2, 0, 0.32]} receiveShadow>
        <planeGeometry args={[4.6, 15]} />
        <meshStandardMaterial color="#33506a" roughness={0.05} metalness={0.92} />
      </mesh>
      {[-3.5, 0.5, 4.2].map((zz, i) => (
        <mesh key={"cw" + i} position={[10.4 - zz * 0.31, 0.09, 3.2 + zz]} rotation={[-Math.PI / 2, 0, 0.32]}>
          <planeGeometry args={[0.6, 3.4]} />
          <meshBasicMaterial color="#ffd9a0" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* V7: pos ronda background-left (second location cue) */}
      <group position={[-11.8, 0, -6.8]} rotation={[0, 0.62, 0]}>
        <B p={[0, 1.25, 0]} s={[2.6, 2.5, 2.2]} tex={concreteTex("#c8bfa8", "#7a6f5c")} rep={[1.2, 1]} />
        <B p={[0, 2.85, 0]} s={[3.3, 0.16, 2.9]} rot={[0, 0, 0.1]} tex={roofTex()} rep={[2, 1.6]} />
        <B p={[0.3, 1.45, 1.12]} s={[1.5, 1.15, 0.08]} col="#ffd98a" emissive="#ffb84d" ei={1.8} />
        <Glow p={[0.3, 1.45, 1.45]} s={2.4} o={0.6} />
        <mesh position={[0.3, 2.32, 1.14]}>
          <planeGeometry args={[1.9, 0.5]} />
          <meshStandardMaterial map={signTex("POS RONDA", "RT 05", "#fdf6e0", "#0e5a6e")} roughness={0.85} />
        </mesh>
      </group>
      {/* V7: foreground awning + hanging bulb top-left (occluder depth) */}
      <group position={[-6.6, 5.15, 6.4]} rotation={[0.22, 0.5, 0.06]}>
        <B p={[0, 0, 0]} s={[5.2, 0.13, 2.6]} tex={roofTex()} rep={[3, 1.4]} />
        <Cy p={[1.6, -0.55, 0.7]} r1={0.025} h={1.0} col="#22262e" />
        <Sp p={[1.6, -1.12, 0.7]} r={0.21} col="#ffe2a8" emissive="#ffc46b" ei={3.6} />
        <Glow p={[1.6, -1.12, 1.0]} s={3.0} o={0.95} />
      </group>
      {/* V9 spatial variety (cheap instanced/reused): far house row, extra
          tree, foreground lamp framing left, crate stack, second laundry */}
      <House p={[-19, 0, -24]} wall="#b0a28e" s={2.0} ry={0.35} seed={7} lit={1.0} />
      <House p={[18.5, 0, -22]} wall="#9fb0a2" s={1.9} ry={-0.3} seed={8} lit={1.0} />
      <Tree p={[12.5, 0, -9]} s={1.45} seed={33} />
      <Tree p={[-14.5, 0, -4.5]} s={1.25} seed={38} />
      <Lamp p={[-7.8, 0, 6.8]} h={4.4} light={false} />
      {[[-7.2, 0.32, -2.4], [-6.55, 0.32, -2.55], [-6.9, 0.94, -2.48]].map(([x, y, z], i) => (
        <B key={"crate" + i} p={[x, y, z]} s={[0.62, 0.62, 0.62]} tex={woodTex()} rot={[0, rnd(i + 9) * 0.6, 0]} />
      ))}
      <Cable a={[4.8, 3.3, -6.6]} b={[9.4, 3.55, -7.4]} sag={0.3} />
      {["#f2e3c8", "#c85a4e", "#5a8fb8"].map((col, i) => (
        <B key={"laundry2" + i} p={[5.7 + i * 1.35, 2.85 + Math.sin(i * 1.9) * 0.06, -6.8 - i * 0.24]}
          s={[0.95, 1.05, 0.045]} col={col} rot={[laundrySway * (i % 2 ? -1 : 1), 0.15, laundrySway]} />
      ))}
      {/* V9r3 pool cahaya bermotivasi: genangan cahaya hangat di bawah
          lampu/jendela/warung (additive disc, tanpa point-light mahal) */}
      {[[5.3, 2.2, 2.6], [-8.2, -2.6, 2.4], [-4.4, -0.6, 2.8], [-11.2, -5.2, 2.2],
        [-4.2, 1.8, 2.0], [7.6, -5.4, 2.3], [-7.8, 6.6, 2.5]].map(([x, z, r], i) => (
        <mesh key={"pool" + i} position={[x, 0.355, z]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <circleGeometry args={[r, 26]} />
          <meshBasicMaterial color="#ffb066" transparent opacity={0.20 + 0.05 * Math.sin(t * 2.3 + i * 1.7)}
            depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* V9r3 interior warung terbaca: rak + toples siluet di jendela,
          papan menu, bohlam gantung di bawah awning */}
      <group position={[-8.9, 0, -4.6]} rotation={[0, 0.55, 0]}>
        {[0.82, 1.18, 1.52].map((y, i) => (
          <B key={"shelf" + i} p={[-0.85, y, 1.43]} s={[1.2, 0.05, 0.05]} col="#4c3420" />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <Cy key={"jar" + i} p={[-1.32 + (i % 4) * 0.31, 0.97 + Math.floor(i / 4) * 0.35, 1.44]}
            r1={0.085} h={0.24} col={["#c85a4e", "#e8b64c", "#5a8fb8", "#7ab648"][i % 4]} />
        ))}
        <mesh position={[1.62, 1.55, 1.36]} rotation={[0, 0, -0.04]}>
          <planeGeometry args={[0.78, 1.05]} />
          <meshStandardMaterial map={signTex("MENU", "kopi 5rb", "#2e3a44", "#ffd98a")} roughness={0.9} />
        </mesh>
        {[-1.4, -0.45, 0.5, 1.45].map((x, i) => (
          <group key={"bulb" + i} position={[x, 2.86, 1.85]}>
            <Cy p={[0, -0.14, 0]} r1={0.016} h={0.28} col="#22262e" />
            <Sp p={[0, -0.38, 0]} r={0.1} col="#ffe2a8" emissive="#ffc46b" ei={3.2} />
            <Glow p={[0, -0.38, 0.14]} s={0.95} o={0.75} />
          </group>
        ))}
        <B p={[1.7, 0.28, 1.9]} s={[0.9, 0.55, 0.7]} tex={woodTex()} rot={[0, 0.3, 0]} />
        <Cy p={[-1.85, 0.42, 1.7]} r1={0.3} r2={0.24} h={0.84} col="#3e6e8e" />
      </group>
      {/* V9r3 gang foreground: genangan besar + streak pantulan berdenyut,
          batu pijakan, drainase — lapisan depan untuk wide/top-down */}
      <mesh position={[1.8, 0.03, 7.4]} rotation={[-Math.PI / 2, 0, 0.22]} receiveShadow>
        <circleGeometry args={[2.9, 30]} />
        <meshStandardMaterial color="#8aa6c0" roughness={0.03} metalness={0.96} />
      </mesh>
      {[0.4, 1.5, 2.7].map((x, i) => (
        <mesh key={"fgstreak" + i} position={[x, 0.05, 7.5]} rotation={[-Math.PI / 2, 0, 0.2]}>
          <planeGeometry args={[0.34 - i * 0.07, 3.4]} />
          <meshBasicMaterial color={i === 1 ? "#d8e6f2" : "#ffc98a"} transparent
            opacity={0.5 + 0.22 * Math.sin(t * 3.1 + i * 2.2)} depthWrite={false}
            blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {[[-2.6, 5.9], [-1.2, 6.5], [0.3, 7.0], [3.6, 6.2], [4.9, 6.9]].map(([x, z], i) => (
        <Cy key={"step" + i} p={[x, 0.07, z]} r1={0.52} r2={0.6} h={0.14} col="#7d8a96"
          tex={concreteTex("#8d9aa6", "#55626e")} segN={9} />
      ))}
      <group position={[-4.4, 0.04, 6.9]} rotation={[0, 0.35, 0]}>
        <B p={[0, 0, 0]} s={[1.7, 0.07, 0.8]} col="#39424e" />
        {[-0.6, -0.3, 0, 0.3, 0.6].map((x, i) => (
          <B key={"grate" + i} p={[x, 0.045, 0]} s={[0.09, 0.03, 0.7]} col="#9aa6b2" metal={0.6} rough={0.4} />
        ))}
      </group>
      {/* V9r3 atap: toren air + antena parabola siluet latar */}
      <group position={[11.8, 0, -13.5]}>
        {[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z], i) => (
          <Cy key={"torenleg" + i} p={[x, 2.4, z]} r1={0.09} h={4.8} col="#4a3a2c" tex={woodTex()} />
        ))}
        <Cy p={[0, 5.6, 0]} r1={1.25} h={1.7} col="#2e6e8e" segN={18} />
        <mesh position={[0, 6.75, 0]} castShadow>
          <coneGeometry args={[1.4, 0.65, 18]} />
          <meshStandardMaterial color="#24404e" roughness={0.9} flatShading />
        </mesh>
      </group>
      <group position={[-6.2, 6.1, -5.6]}>
        <Cy p={[0, 0.5, 0]} r1={0.05} h={1.1} col="#6e7887" />
        <mesh position={[0.3, 1.25, 0]} rotation={[0.6, 0.3, -1.0]} castShadow>
          <coneGeometry args={[0.62, 0.36, 18]} />
          <meshStandardMaterial color="#d6dee6" roughness={0.5} metalness={0.35} flatShading />
        </mesh>
      </group>
      <Rain t={t} n={36} />
      <Ripples t={t} />
      {/* fireflies */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = -9 + rnd(i + 71) * 18 + Math.sin(t * 0.7 + i) * 0.5;
        const y = 0.7 + rnd(i + 83) * 2.2 + Math.sin(t * 1.1 + i * 2) * 0.25;
        const z = -6 + rnd(i + 97) * 9;
        const o = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
        return <Glow key={i} p={[x, y, z]} s={0.34} o={o * 0.8} />;
      })}
    </group>
  );
}

/* ============ Moon: displaced terrain, detailed lander/rover ============ */
const MX = 120;
function terrainGeo() {
  const g = new THREE.PlaneGeometry(72, 64, 96, 60);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const craters: [number, number, number][] = [[-6, -4, 2.2], [6.5, -3.4, 1.7], [-3, -9, 3], [8.5, -9.5, 3.4], [0.8, 6, 1.5], [-9.5, 2, 1.9], [13, 3, 2.6], [-14, -8, 3.2]];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i); // plane XY, z up before rotation; world z = -y
    const wz = -y;
    let hgt = Math.sin(x * 0.32) * Math.cos(wz * 0.27) * 0.22 + Math.sin(x * 0.09 + wz * 0.13) * 0.5;
    const dCenter = Math.hypot(x, wz - 0.5);
    hgt *= smooth(seg(dCenter, 4.5, 13)); // flat stage area
    for (const [cx2, cz2, r] of craters) {
      const d = Math.hypot(x - cx2, wz - cz2);
      if (d < r * 1.7) {
        hgt += Math.exp(-Math.pow((d - r) / (r * 0.24), 2)) * r * 0.17; // rim
        if (d < r) hgt -= (1 - (d / r) * (d / r)) * r * 0.15; // bowl
      }
    }
    pos.setZ(i, hgt);
  }
  g.computeVertexNormals();
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 16, uv.getY(i) * 10);
  return g;
}
function mountainGeo(seed: number) {
  const g = new THREE.ConeGeometry(1, 1, 44, 12);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const n = 1 + Math.sin(a * 4 + seed + y * 3.1) * 0.34 + Math.sin(a * 9 + seed * 2 + y * 6.3) * 0.19 + Math.sin(a * 19 + seed * 3 + y * 11) * 0.09 + Math.sin(a * 37 + seed * 5) * 0.04;
    pos.setX(i, x * n); pos.setZ(i, z * n * 0.82);
    pos.setY(i, y + Math.sin(a * 7 + seed) * 0.03);
  }
  g.computeVertexNormals();
  return g;
}
function MoonSet({ t }: { t: number }) {
  const flagWave = Math.sin(t * 2.1) * 0.1;
  const terr = useMemo(terrainGeo, []);
  const mounts = useMemo(() => [mountainGeo(3), mountainGeo(11), mountainGeo(23)], []);
  return (
    <group position={[MX, 0, 0]}>
      <SkyDome cx={0} stops={[[0, "#060b1c"], [0.45, "#0d1c38"], [0.78, "#1e3a5e"], [1, "#40628c"]]} />
      <Stars cx={0} n={560} seed={9} />
      <Stars cx={6} n={140} seed={31} />
      <Glow p={[0, 5.5, -42]} s={46} o={0.30} />
      <Glow p={[-18, 9, -40]} s={26} o={0.34} />
      <group position={[-11.5, 13.5, -36]} rotation={[0.12, t * 0.015, 0.18]}>
        <Sp p={[0, 0, 0]} r={3.3} col="#ffffff" tex={earthTex()} emissive="#2a5aa8" ei={0.42} />
        <Glow p={[0, 0, 2.2]} s={9.5} o={0.5} />
      </group>
      <Glow p={[24, 12, -40]} s={13} o={0.65} />
      <mesh geometry={terr} position={[0, -0.04, -9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={regolithTex()} roughness={1} />
      </mesh>
      {/* mountains organic */}
      {[[-18, -23, 8.5, 9.5, 0], [-7, -26, 10.5, 12.5, 1], [5.5, -25, 9.5, 10.5, 2], [16.5, -22, 7.5, 8.5, 1], [25, -27, 11.5, 13, 0], [-27, -28, 12.5, 14, 2]].map(([x, z, r, h, mi], i) => (
        <mesh key={i} geometry={mounts[mi as number]} position={[x as number, (h as number) * 0.26 - 0.6, (z as number) - 5]}
          scale={[(r as number) * 1.45, (h as number) * 0.52, r as number]} rotation={[0, rnd(i + 4) * 3, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={i % 2 ? "#9dabc0" : "#b4c0d2"} map={regolithTex()} roughness={1} />
        </mesh>
      ))}
      {/* rocks varied */}
      {Array.from({ length: 62 }).map((_, i) => {
        const x = -15 + rnd(i + 211) * 30, z = -12.5 + rnd(i + 241) * 17.5;
        if (Math.abs(x) < 3.0 && z > -3.4 && z < 4) return null;
        const r = 0.13 + Math.pow(rnd(i + 271), 1.6) * 0.85;
        return (
          <mesh key={i} position={[x, r * 0.5, z]} rotation={[rnd(i) * 3, rnd(i + 5) * 3, rnd(i + 8) * 2]}
            scale={[1, 0.72 + rnd(i + 3) * 0.4, 0.85]} castShadow receiveShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color={i % 3 ? "#8b929e" : "#6f7784"} map={regolithTex()} roughness={1} />
          </mesh>
        );
      })}
      {/* footprints */}
      {Array.from({ length: 11 }).map((_, i) => (
        <mesh key={i} position={[-4.1 + i * 0.66, 0.006, 3.1 - i * 0.34 + (i % 2 ? 0.24 : -0.24)]} rotation={[-Math.PI / 2, 0, 0.55]} scale={[0.72, 1.25, 1]}>
          <circleGeometry args={[0.18, 16]} />
          <meshStandardMaterial color="#6e7581" roughness={1} />
        </mesh>
      ))}
      {/* lander detailed */}
      <group position={[6.1, 0, -5.8]} rotation={[0, -0.46, 0]}>
        <B p={[0, 2.7, 0]} s={[2.7, 2.05, 2.7]} tex={metalTex()} rep={[1.4, 1.1]} rough={0.55} metal={0.35} />
        <B p={[0, 4.05, 0]} s={[1.85, 0.72, 1.85]} col="#d9dee6" tex={concreteTex("#c9d1dc", "#7c8798")} />
        <Cy p={[0, 4.62, 0]} r1={0.62} r2={0.85} h={0.5} col="#aeb9c6" segN={18} />
        {[-0.52, 0.58].map((x, i) => (
          <group key={i} position={[x, 3.3, 1.37]}>
            <B p={[0, 0, -0.02]} s={[0.74, 0.74, 0.08]} col="#3a4350" />
            <B p={[0, 0, 0.03]} s={[0.6, 0.6, 0.05]} col="#2c3542" emissive="#ffd98a" ei={0.85} />
            <B p={[-0.14, 0.14, 0.07]} s={[0.2, 0.12, 0.02]} col="#fff3d8" emissive="#ffcf8a" ei={0.7} />
          </group>
        ))}
        <B p={[0, 2.15, 1.37]} s={[1.15, 0.85, 0.07]} col="#8a6420" tex={metalTex()} />
        {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z], i) => (
          <group key={i}>
            <Cy p={[x * 0.8, 1.0, z * 0.8]} r1={0.1} h={2.3} col="#9aa4b2" rot={[z > 0 ? 0.44 : -0.44, 0, x > 0 ? -0.44 : 0.44]} />
            <Cy p={[x * 0.92, 1.35, z * 0.92]} r1={0.055} h={1.5} col="#7c8798" rot={[z > 0 ? -0.5 : 0.5, 0, x > 0 ? 0.5 : -0.5]} />
            <Cy p={[x, 0.1, z]} r1={0.52} r2={0.6} h={0.18} col="#c9962e" tex={metalTex()} />
          </group>
        ))}
        <Cy p={[-0.9, 4.9, -0.4]} r1={0.05} h={1.25} col="#9aa4b2" />
        <mesh position={[-0.45, 5.45, -0.4]} rotation={[0.5, 0.4, -1.05]} castShadow>
          <coneGeometry args={[0.7, 0.45, 20]} />
          <meshStandardMaterial color="#e6ebf2" roughness={0.45} metalness={0.4} flatShading />
        </mesh>
        <Cy p={[0.95, 4.75, 0.5]} r1={0.035} h={0.95} col="#c8d0da" />
        <Sp p={[0.95, 5.28, 0.5]} r={0.09} col="#ff5a4e" emissive="#ff3b2e" ei={2.4} />
        <Glow p={[0.95, 5.28, 0.7]} s={0.85} o={0.8} />
        <Sp p={[-1.18, 2.15, 1.42]} r={0.18} col="#ffe2a8" emissive="#ffc46b" ei={3.4} />
        <Glow p={[-1.18, 2.15, 1.75]} s={1.7} o={0.45} />
        
        {[0, 1, 2, 3, 4].map((i) => (
          <B key={i} p={[1.42, 0.5 + i * 0.52, 0.8]} s={[0.08, 0.08, 0.68]} col="#9aa4b2" />
        ))}
        <Cy p={[1.42, 1.5, 0.48]} r1={0.045} h={2.6} col="#9aa4b2" />
        <Cy p={[1.42, 1.5, 1.12]} r1={0.045} h={2.6} col="#9aa4b2" />
        {/* equipment boxes + cable */}
        <B p={[-2.3, 0.42, 1.9]} s={[1.05, 0.85, 0.8]} col="#c8d0da" tex={concreteTex("#b9c2ce", "#6e7887")} rot={[0, 0.4, 0]} />
        <B p={[-2.15, 1.12, 1.95]} s={[0.8, 0.55, 0.62]} col="#c9962e" tex={metalTex()} rot={[0, 0.15, 0]} />
      </group>
      {/* rover */}
      <group position={[-6.3, 0, -4.4]} rotation={[0, 0.62, 0]}>
        <B p={[0, 0.95, 0]} s={[2.3, 0.5, 1.35]} col="#c9962e" tex={metalTex()} />
        <B p={[0, 1.32, 0]} s={[1.9, 0.24, 1.15]} col="#3a4350" />
        {[-0.85, 0, 0.85].map((x) => [-0.78, 0.78].map((z) => (
          <group key={x + "," + z}>
            <Cy p={[x, 0.44, z]} r1={0.44} h={0.2} col="#4c545f" rot={[Math.PI / 2, 0, 0]} segN={18} />
            <Cy p={[x, 0.44, z]} r1={0.18} h={0.23} col="#9aa4b2" rot={[Math.PI / 2, 0, 0]} />
            <Cy p={[x * 0.9, 0.78, z * 0.82]} r1={0.05} h={0.8} col="#9aa4b2" rot={[z > 0 ? 0.5 : -0.5, 0, 0]} />
          </group>
        )))}
        <Cy p={[-0.75, 1.85, 0]} r1={0.06} h={1.0} col="#9aa4b2" />
        <B p={[-0.75, 2.42, 0]} s={[0.62, 0.34, 0.4]} col="#d9dee6" />
        <Sp p={[-0.92, 2.42, 0.22]} r={0.09} col="#2c3542" emissive="#7fd4ff" ei={1.2} />
        <Sp p={[-0.58, 2.42, 0.22]} r={0.09} col="#2c3542" emissive="#7fd4ff" ei={1.2} />
        <mesh position={[0.72, 1.95, -0.3]} rotation={[0.6, 0, -0.9]} castShadow>
          <coneGeometry args={[0.55, 0.38, 18]} />
          <meshStandardMaterial color="#e6ebf2" roughness={0.45} metalness={0.4} flatShading />
        </mesh>
        <B p={[0.55, 1.5, 0.35]} s={[0.7, 0.42, 0.55]} col="#8a6420" tex={metalTex()} />
        <Sp p={[1.22, 1.05, 0.45]} r={0.11} col="#ffe2a8" emissive="#ffc46b" ei={2.6} />
        <Glow p={[1.35, 1.05, 0.6]} s={1.5} o={0.85} />
      </group>
      {/* flag */}
      <group position={[-5.1, 0, -3.0]}>
        <Cy p={[0, 2.05, 0]} r1={0.06} h={4.1} col="#c8d0da" />
        <Sp p={[0, 4.16, 0]} r={0.12} col="#ffd23e" emissive="#ffd23e" ei={0.7} />
        <group position={[0.07, 3.58, 0]} rotation={[0, flagWave, Math.sin(t * 1.7) * 0.03]}>
          <B p={[0.85, 0.28, 0]} s={[1.7, 0.56, 0.045]} col="#d63a2e" />
          <B p={[0.85, -0.28, 0]} s={[1.7, 0.56, 0.045]} col="#f6f2e8" />
          <B p={[1.62, 0.28, 0.01]} s={[0.16, 0.56, 0.05]} col="#b02e24" rot={[0, 0.35, 0]} />
          <B p={[1.62, -0.28, 0.01]} s={[0.16, 0.56, 0.05]} col="#ddd6c6" rot={[0, 0.35, 0]} />
        </group>
        <Sp p={[0, 0.13, 0]} r={0.46} col="#8b929e" scale={[1.35, 0.5, 1.35]} />
      </group>
      {/* V6: distant ridge silhouette + foreground rock cluster */}
      {[[-24, -34, 16, 5.5], [-4, -37, 20, 6.5], [17, -35, 17, 5.8], [34, -38, 19, 7]].map(([x, z, r, h], i) => (
        <mesh key={i} geometry={mounts[i % 3]} position={[x, h / 2 - 0.8, z]} scale={[r, h, r * 0.7]} rotation={[0, i * 1.3, 0]}>
          <meshStandardMaterial color="#7d90ac" map={regolithTex()} roughness={1} />
        </mesh>
      ))}
      {Array.from({ length: 16 }).map((_, i) => {
        const x = -9 + rnd(i + 501) * 18, z = 4.6 + rnd(i + 531) * 3.4;
        if (Math.abs(x) < 2.6) return null;
        const r = 0.16 + Math.pow(rnd(i + 561), 1.5) * 0.55;
        return (
          <mesh key={i} position={[x, r * 0.45, z]} rotation={[rnd(i) * 3, rnd(i + 5) * 3, 0]} scale={[1, 0.7, 0.9]} castShadow receiveShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color="#7d8593" map={regolithTex()} roughness={1} />
          </mesh>
        );
      })}
      {/* V9 spatial variety: foreground crater rim, second footprint trail,
          solar panel, small dish antenna */}
      <mesh position={[-6.5, 0.02, 5.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]} receiveShadow>
        <torusGeometry args={[1.7, 0.34, 10, 36]} />
        <meshStandardMaterial color="#7d8593" map={regolithTex()} roughness={1} />
      </mesh>
      <mesh position={[7.2, 0.02, 6.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]} receiveShadow>
        <torusGeometry args={[1.25, 0.26, 10, 32]} />
        <meshStandardMaterial color="#6f7784" map={regolithTex()} roughness={1} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={"fp2" + i} position={[3.9 - i * 0.58, 0.006, 2.6 - i * 0.42 + (i % 2 ? 0.22 : -0.22)]} rotation={[-Math.PI / 2, 0, -0.6]} scale={[0.72, 1.25, 1]}>
          <circleGeometry args={[0.18, 16]} />
          <meshStandardMaterial color="#6e7581" roughness={1} />
        </mesh>
      ))}
      <group position={[-9.2, 0, -7.2]} rotation={[0, 0.5, 0]}>
        <Cy p={[0, 0.7, 0]} r1={0.07} h={1.4} col="#9aa4b2" />
        <B p={[0, 1.65, 0]} s={[2.6, 1.5, 0.08]} col="#24406e" rot={[-0.5, 0, 0]} metal={0.5} rough={0.35} />
        <B p={[0, 1.66, 0.05]} s={[2.4, 0.06, 0.03]} col="#7fa8c8" rot={[-0.5, 0, 0]} />
        <B p={[0, 1.66, 0.05]} s={[0.06, 1.3, 0.03]} col="#7fa8c8" rot={[-0.5, 0, 0]} />
      </group>
      <group position={[9.6, 0, -8.2]}>
        <Cy p={[0, 1.1, 0]} r1={0.09} h={2.2} col="#9aa4b2" />
        <mesh position={[0.35, 2.5, 0]} rotation={[0.7, 0.3, -0.9]} castShadow>
          <coneGeometry args={[0.95, 0.55, 20]} />
          <meshStandardMaterial color="#e6ebf2" roughness={0.45} metalness={0.4} flatShading />
        </mesh>
        <Sp p={[0, 2.28, 0]} r={0.08} col="#ff5a4e" emissive="#ff3b2e" ei={2.0} />
        <Glow p={[0, 2.28, 0.25]} s={0.7} o={0.7} />
      </group>
      {/* V9r3 pool cahaya lander + cone headlight rover (bermotivasi) */}
      <mesh position={[4.6, 0.02, -3.4]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <circleGeometry args={[3.1, 28]} />
        <meshBasicMaterial color="#ffc98a" transparent opacity={0.17 + 0.04 * Math.sin(t * 2.1)}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[-4.4, 0.02, -2.6]} rotation={[-Math.PI / 2, 0, -0.5]}>
        <circleGeometry args={[2.3, 26]} />
        <meshBasicMaterial color="#ffe0b0" transparent opacity={0.15}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[-4.55, 0.75, -3.15]} rotation={[1.25, 0, 0.62]}>
        <coneGeometry args={[1.15, 3.4, 20, 1, true]} />
        <meshBasicMaterial color="#ffd9a0" transparent opacity={0.10} depthWrite={false}
          blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </mesh>
      {/* rim kawah foreground menangkap key light */}
      <mesh position={[-6.5, 0.3, 5.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
        <torusGeometry args={[1.72, 0.1, 8, 36]} />
        <meshStandardMaterial color="#c8d2de" emissive="#5a6c84" emissiveIntensity={0.5} roughness={1} />
      </mesh>
      <mesh position={[7.2, 0.24, 6.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}>
        <torusGeometry args={[1.27, 0.08, 8, 32]} />
        <meshStandardMaterial color="#b8c4d4" emissive="#4c5e76" emissiveIntensity={0.5} roughness={1} />
      </mesh>
      {/* glint panel surya + strip rim bendera */}
      <mesh position={[-9.2, 1.72, -6.55]} rotation={[-0.5, 0.5, 0]}>
        <planeGeometry args={[0.5, 1.35]} />
        <meshBasicMaterial color="#bfe0ff" transparent opacity={0.35 + 0.2 * Math.sin(t * 1.6)}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* floating dust motes */}
      {Array.from({ length: 24 }).map((_, i) => {
        const x = -11 + rnd(i + 401) * 22 + Math.sin(t * 0.24 + i) * 0.7;
        const y = 0.3 + rnd(i + 431) * 3.6 + Math.sin(t * 0.4 + i * 2.2) * 0.22;
        const z = -8 + rnd(i + 461) * 12;
        return <Glow key={i} p={[x, y, z]} s={0.2 + rnd(i) * 0.17} o={0.5} />;
      })}
    </group>
  );
}

/* ============ actors & props ============ */
function Actor({ outfit, expr, pose, p, h = 2.8, camX, camZ, blink, holdL = "", holdR = "", bob = 0, lean = 0, squash = 1, mouth = 0, shadowLen = 1, gaze = [0, 0], shadowY, shadowO = 1, angles, headTilt = 0 }:
  { outfit: Outfit; expr: Expr; pose: Pose; p: V3t; h?: number; camX: number; camZ: number; blink: boolean;
    holdL?: string; holdR?: string; bob?: number; lean?: number; squash?: number; mouth?: number; shadowLen?: number; gaze?: [number, number];
    shadowY?: number; shadowO?: number; angles?: PoseAngles; headTilt?: number }) {
  const tex = charTexture(outfit, expr, pose, blink, holdL, holdR, mouth, gaze, angles, Math.round(headTilt / 2) * 2);
  const ry = Math.atan2(camX - p[0], camZ - p[2]);
  const w = h * (1280 / 1240);
  return (
    <>
      {/* V9: contact shadow pinned to the ground plane; bob/hop do not lift it */}
      {shadowO > 0.02 ? (
        <mesh position={[p[0] + 0.3 * shadowLen, shadowY ?? p[1] + 0.035, p[2] + 0.1]} rotation={[-Math.PI / 2, 0, 0.5]} scale={[shadowLen, 1, 1]}>
          <circleGeometry args={[w * 0.36, 24]} />
          <meshBasicMaterial color="#100c1c" transparent opacity={0.38 * shadowO} depthWrite={false} />
        </mesh>
      ) : null}
      <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, lean]} scale={[2 - squash > 1.12 ? 1.12 : 2 - squash, squash, 1]}>
        <mesh position={[0, h / 2, 0]}>
          <planeGeometry args={[w, h]} />
          {/* solid cutout: no transparent sorting, no see-through character */}
          <meshBasicMaterial map={tex} alphaTest={0.45} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

// Fingers wrapping the prop, drawn in FRONT of the 3D prop at the exact
// hand position. Without this the hand circle sits behind the handle and
// the prop reads as floating next to an empty hand.
const gripTexture = (suit: boolean) => makeTex("grip-" + (suit ? "suit" : "skin"), 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256);
  const fill = suit ? "#eef1f6" : "#f4b183";
  // palm behind the handle
  c.beginPath(); c.ellipse(128, 140, 62, 56, 0, 0, 7);
  c.fillStyle = fill; c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  // three finger bands across the handle (handle runs vertically here)
  for (let i = 0; i < 3; i++) {
    const y = 92 + i * 42;
    c.beginPath(); c.roundRect(66, y, 124, 34, 17);
    c.fillStyle = fill; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(150, y + 6); c.lineTo(150, y + 28);
    c.lineWidth = 5; c.strokeStyle = "rgba(90,60,40,.55)"; c.stroke();
  }
  // thumb on the near side
  c.beginPath(); c.ellipse(196, 128, 26, 44, -0.5, 0, 7);
  c.fillStyle = fill; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
}, false);
function GripHand({ hand, camX, camZ, rotZ = 0, suit = false, s = 0.36 }: {
  hand: V3t; camX: number; camZ: number; rotZ?: number; suit?: boolean; s?: number;
}) {
  const ry = Math.atan2(camX - hand[0], camZ - hand[2]);
  // nudge toward the camera so fingers render in front of the handle
  const dx = camX - hand[0], dz = camZ - hand[2];
  const dl = Math.hypot(dx, dz) || 1;
  const pos: V3t = [hand[0] + (dx / dl) * 0.09, hand[1], hand[2] + (dz / dl) * 0.09];
  return (
    <mesh position={pos} rotation={[0, ry, rotZ]} renderOrder={20}>
      <planeGeometry args={[s, s]} />
      <meshBasicMaterial map={gripTexture(suit)} alphaTest={0.45} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}
function Hammer3D({ p, rot = [0, 0, 0], s = 1 }: { p: V3t; rot?: V3t; s?: number }) {
  // One forged-steel geology hammer asset used in hand, falling and landed:
  // extruded head profile (flat face -> neck/eye -> curved pointed pick),
  // beveled striking face, tapered hickory handle and worn rubber grip.
  const headGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.58, 0.16); sh.lineTo(-0.34, 0.27); sh.quadraticCurveTo(-0.02, 0.32, 0.30, 0.24);
    sh.lineTo(0.36, 0.02);
    sh.quadraticCurveTo(0.20, -0.07, 0.08, -0.10);
    sh.lineTo(-0.18, -0.11); sh.quadraticCurveTo(-0.42, -0.08, -0.60, -0.05); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.27, bevelEnabled: true, bevelThickness: 0.038, bevelSize: 0.034, bevelSegments: 3, curveSegments: 18 });
    g.translate(0, 0, -0.135); g.scale(0.74, 0.88, 1); g.computeVertexNormals(); return g;
  }, []);
  const steel = { map: steelTex(), color: "#dde6f0", roughness: 0.32, metalness: 0.78, emissive: "#232d3a", emissiveIntensity: 0.4 };
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={headGeo} castShadow receiveShadow>
        <meshStandardMaterial {...steel} />
      </mesh>
      {/* curved pick: two tapered segments, thinner than the head */}
      <mesh position={[0.45, 0.06, 0]} rotation={[0, 0, -1.95]} scale={[1, 1, 0.58]} castShadow>
        <coneGeometry args={[0.145, 0.58, 22]} />
        <meshStandardMaterial {...steel} roughness={0.36} />
      </mesh>
      {/* flat striking face with a real bevelled rim */}
      <mesh position={[-0.47, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.16, 0.178, 0.15, 28]} />
        <meshStandardMaterial {...steel} roughness={0.27} />
      </mesh>
      <mesh position={[-0.545, 0.05, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.14, 0.024, 10, 32]} />
        <meshStandardMaterial {...steel} roughness={0.22} />
      </mesh>
      {/* eye/neck collar where the handle enters the head */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.104, 0.12, 0.3, 24]} />
        <meshStandardMaterial {...steel} color="#aeb9c5" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.235, 0]} castShadow>
        <cylinderGeometry args={[0.072, 0.082, 0.055, 20]} />
        <meshStandardMaterial map={handleWoodTex()} roughness={0.72} />
      </mesh>
      {/* tapered hickory handle: grain runs along its length */}
      <mesh position={[0, -0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.052, 0.07, 1.62, 24]} />
        <meshStandardMaterial map={handleWoodTex()} roughness={0.68} />
      </mesh>
      <mesh position={[0, -1.22, 0]} castShadow>
        <cylinderGeometry args={[0.074, 0.08, 0.64, 24]} />
        <meshStandardMaterial color="#2e2723" roughness={0.92} />
      </mesh>
      {[-0.98, -1.12, -1.26, -1.4].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.078, 0.01, 8, 28]} />
          <meshStandardMaterial color="#17120f" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
function Feather3D({ p, rot = [0, 0, 0], s = 1, halo = false }: { p: V3t; rot?: V3t; s?: number; halo?: boolean }) {
  // One eagle flight-feather asset everywhere: asymmetric high-resolution
  // barb texture on a gently cupped/curved subdivided vane, plus a physical
  // tapered rachis so the silhouette and light response are not a flat card.
  const vaneGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.68, 1.42, 24, 48);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), u = (y + 0.71) / 1.42;
      pos.setX(i, x + 0.055 * Math.sin(u * Math.PI) - 0.035 * u);
      pos.setZ(i, 0.11 * Math.pow(Math.abs(x) / 0.34, 2) + 0.07 * Math.sin(u * Math.PI * 0.9));
    }
    g.computeVertexNormals(); return g;
  }, []);
  const rachisGeo = useMemo(() => {
    const pts = [new THREE.Vector3(-0.004, 0.60, 0.04), new THREE.Vector3(0.034, 0.25, 0.045),
      new THREE.Vector3(0.03, -0.25, 0.035), new THREE.Vector3(-0.018, -0.72, 0.015)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.012, 8);
  }, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      {halo ? <Glow p={[0, 0.35, -0.25]} s={2.5} o={0.34} /> : null}
      <group position={[0, 0.27, 0]}>
        <mesh geometry={vaneGeo} castShadow>
          <meshStandardMaterial map={featherTexture()} alphaTest={0.16} side={THREE.DoubleSide} color="#fff6e6"
            roughness={0.82} metalness={0} emissive="#6a4426" emissiveIntensity={0.78} />
        </mesh>
        <mesh geometry={rachisGeo} castShadow>
          <meshStandardMaterial color="#e8d3a8" roughness={0.55} emissive="#6a4a24" emissiveIntensity={0.55} />
        </mesh>
      </group>
    </group>
  );
}
export function PropCloseup({ kind }: { kind: "hammer" | "feather" }) {
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#33566f 0%,#16283d 58%,#0d1828 100%)" }}>
      <ThreeCanvas width={1080} height={1920} camera={{ position: [0.25, 0.15, 4.35], fov: 42 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.45 }} shadows="basic">
        <ambientLight intensity={0.72} color="#cfe0f2" />
        <hemisphereLight args={["#cfe4ff", "#5a4632", 0.72]} />
        <directionalLight position={[-3.5, 5, 5]} intensity={4.6} color="#fff1d8" castShadow />
        <directionalLight position={[4, 1.5, 3]} intensity={1.15} color="#bcd6ff" />
        <mesh position={[0, -1.55, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[9, 6]} />
          <meshStandardMaterial color="#43566b" roughness={0.42} metalness={0.18} />
        </mesh>
        {kind === "hammer"
          ? <Hammer3D p={[0.02, 0.48, 0]} rot={[-0.12, -0.42, -0.24]} s={1.18} />
          : <Feather3D p={[-0.03, -0.22, 0]} rot={[0.06, -0.3, 0.14]} s={1.5} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
}
function Foreground({ t, onMoon }: { t: number; onMoon: boolean }) {
  if (onMoon) return (
    <group>
      <mesh position={[MX - 7.6, 0.3, 7.6]} rotation={[0.4, 1.2, 0.2]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#565e6c" map={regolithTex()} roughness={1} />
      </mesh>
      <mesh position={[MX + 8.2, 0.1, 8.2]} rotation={[1.1, 0.4, 0.7]}>
        <icosahedronGeometry args={[0.9, 1]} />
        <meshStandardMaterial color="#4c545f" map={regolithTex()} roughness={1} />
      </mesh>
    </group>
  );
  return (
    <group>
      {/* V9r3 foreground bawah: semak/pagar sudut frame (depth wide shot) */}
      <Foliage p={[-6.4, 0.75, 7.6]} r={1.25} n={20} seed={1301} squashY={0.72} />
      <Foliage p={[6.9, 0.65, 7.9]} r={1.1} n={18} seed={1401} squashY={0.7} />
      <group position={[6.2, 0, 7.2]} rotation={[0, 0.5, 0]}>
        {[-1.1, -0.37, 0.37, 1.1].map((x, i) => (
          <B key={"fgfence" + i} p={[x, 0.72, 0]} s={[0.13, 1.45, 0.13]} col="#d8cdb2" />
        ))}
        <B p={[0, 1.18, 0]} s={[2.7, 0.11, 0.08]} col="#e6ddc8" />
        <B p={[0, 0.5, 0]} s={[2.7, 0.11, 0.08]} col="#d8cdb2" />
      </group>
      <group position={[-6.9, 5.9, 6.9]}>
        <Cy p={[0.9, 0.6, 0]} r1={0.09} r2={0.16} h={3.6} col="#3c2c1e" rot={[0, 0, 1.15]} />
        <Foliage p={[-0.4, 0, 0]} r={1.5} n={16} seed={901} squashY={0.7} />
        <Foliage p={[1.1, 0.55, -0.3]} r={1.05} n={14} seed={1001} squashY={0.7} />
      </group>
      <group position={[7.3, 6.2, 7.5]}>
        <Foliage p={[0, 0, 0]} r={1.35} n={16} seed={1101} squashY={0.7} />
        <Foliage p={[-1.2, -0.5, 0.2]} r={0.9} n={12} seed={1201} squashY={0.7} />
      </group>
    </group>
  );
}

/* ============ shots V9 putaran 3: 55 shot tangan (gen_shots.py di proof3),
   pacing 35,4 cut/menit (r2: 21,6; referensi 46,6), median 1,5 dtk.
   Karakter dialog/CU 57-91% tinggi frame (r2: 25-40%), insert prop,
   top-down, low/high angle, reaksi wajah. Easing tetap u=0.85ul+0.15smooth
   (pulsa kecepatan <=1,13x mean), roll1 = roll shot berikut (delta roll di
   cut = 0), fov1 bergerak <=1,5 ke fov berikut (delta FOV cut <=1,5).
   Aksi kontinu tetap satu shot: drop Bumi 9.2-14.0, transisi 38.8-42.8,
   drop Bulan 52.8-62.6 tracking prop. ==== */
// Moon hammer pivot height during/after the fall (shared by camera + props).
// Contact tc = 59.35 exactly; rest pivot 0.399 = ground(-0.04) - lowest
// offset(-0.439) at scale 0.78, rotZ 1.32 (verified in audit_v9.py).
const moonHammerY = (t: number) => lerp(2.72, 0.399, Math.pow(seg(t, 53.9, 59.35), 1.6)); // start = grip-anchored release pivot
type Shot = { a: number; b: number; p0: V3t; p1: V3t; l0: V3t; l1: V3t; fov: number; fov1?: number; roll?: number; roll1?: number };
const E = (x: number, y: number, z: number): V3t => [x, y, z];
const M = (x: number, y: number, z: number): V3t => [MX + x, y, z];
const SHOTS: Shot[] = [
  { a: 0, b: 1.6, p0: E(1.35, 1.7, 5), p1: E(1.2, 1.78, 4.7), l0: E(-0.05, 2.05, 0.9), l1: E(-0.02, 2.1, 0.9), fov: 42, fov1: 43.5, roll: 0.0110, roll1: 0.0145 }, // hook CU wajah+prop low-angle
  { a: 1.6, b: 2.5, p0: E(-6.8, 5.6, 11.5), p1: E(-6.45, 5.35, 11.1), l0: E(0.6, 1.7, 0), l1: E(0.65, 1.72, 0), fov: 45, fov1: 44, roll: 0.0145, roll1: 0.0101 }, // wide gang high-angle
  { a: 2.5, b: 3.4, p0: E(-5.6, 3.4, 9.6), p1: E(-5.4, 3.3, 9.25), l0: E(-0.6, 1.75, 0.4), l1: E(-0.58, 1.73, 0.4), fov: 44, fov1: 44, roll: 0.0101, roll1: 0.0078 }, // insert warung
  { a: 3.4, b: 5.2, p0: E(4.6, 1.5, 7.6), p1: E(4.3, 1.7, 7.1), l0: E(0, 2, 0.85), l1: E(0, 2.05, 0.85), fov: 44, fov1: 42.5, roll: 0.0078, roll1: 0.0127 }, // naik bangku medium low
  { a: 5.2, b: 6.8, p0: E(-3.6, 2.6, 6.2), p1: E(-3.45, 2.52, 5.9), l0: E(-0.55, 2.45, 1.05), l1: E(-0.56, 2.43, 1.05), fov: 41, fov1: 41, roll: 0.0127, roll1: 0.0138 }, // insert palu Bumi
  { a: 6.8, b: 8.2, p0: E(3.6, 2.7, 6.3), p1: E(3.45, 2.62, 6.0), l0: E(0.55, 2.5, 1.05), l1: E(0.56, 2.48, 1.05), fov: 41, fov1: 42, roll: 0.0138, roll1: 0.0086 }, // insert bulu Bumi
  { a: 8.2, b: 9.2, p0: E(0.4, 2.2, 5.55), p1: E(0.3, 2.25, 5.2), l0: E(0, 2.55, 0.9), l1: E(0, 2.57, 0.9), fov: 42, fov1: 43, roll: 0.0086, roll1: 0.0088 }, // antisipasi CU
  { a: 9.2, b: 14, p0: E(3.4, 2.6, 8.6), p1: E(3, 1.5, 7.9), l0: E(0, 2.05, 0.95), l1: E(0, 0.95, 1.05), fov: 43, fov1: 42, roll: 0.0088, roll1: 0.0140 }, // DROP BUMI satu shot
  { a: 14, b: 15.8, p0: E(-1.9, 2.6, 5.4), p1: E(-1.75, 2.55, 5.05), l0: E(0.25, 2.45, 0.9), l1: E(0.28, 2.43, 0.9), fov: 42, fov1: 43.5, roll: 0.0140, roll1: 0.0124 }, // reaksi CU wonder
  { a: 15.8, b: 17.2, p0: E(3.4, 5.6, 7.6), p1: E(3.15, 5.3, 7.25), l0: E(0.05, 1.1, 1.2), l1: E(0.07, 1.08, 1.2), fov: 45, fov1: 43.5, roll: 0.0124, roll1: 0.0076 }, // high-angle teras/bulu
  { a: 17.2, b: 19, p0: E(-1.7, 2.75, 6), p1: E(-1.55, 2.68, 5.65), l0: E(0.35, 2.5, 0.85), l1: E(0.37, 2.48, 0.85), fov: 42, fov1: 42, roll: 0.0076, roll1: 0.0105 }, // dialog CU Bimo tanya
  { a: 19, b: 20.6, p0: E(1.2, 2.6, 4.6), p1: E(1.35, 2.55, 4.35), l0: E(2.6, 1.95, -0.45), l1: E(2.59, 1.93, -0.45), fov: 42, fov1: 42, roll: 0.0105, roll1: 0.0145 }, // reaksi Kakek dengar
  { a: 20.6, b: 22.4, p0: E(1.35, 2.55, 3.9), p1: E(1.5, 2.5, 3.65), l0: E(2.58, 2.0, -0.45), l1: E(2.57, 1.98, -0.45), fov: 42, fov1: 43.5, roll: 0.0145, roll1: 0.0106 }, // CU Kakek ketawa
  { a: 22.4, b: 23.4, p0: E(-4.8, 2.9, 8.4), p1: E(-4.6, 2.85, 8.05), l0: E(1.1, 2.1, 0), l1: E(1.12, 2.08, 0), fov: 44, fov1: 43, roll: 0.0106, roll1: 0.0076 }, // two-shot gang
  { a: 23.4, b: 24.2, p0: E(-4.2, 2.8, 9.2), p1: E(-4.0, 2.7, 8.9), l0: E(0.9, 1.35, 1.6), l1: E(0.92, 1.33, 1.6), fov: 43, fov1: 42, roll: 0.0076, roll1: 0.0123 }, // insert pantulan basah
  { a: 24.2, b: 25.9, p0: E(-2.2, 2.7, 5.2), p1: E(-2.05, 2.65, 4.9), l0: E(-0.05, 2.5, 0.9), l1: E(-0.03, 2.48, 0.9), fov: 42, fov1: 41, roll: 0.0123, roll1: 0.0141 }, // CU Bimo mikir
  { a: 25.9, b: 27.8, p0: E(2.6, 1.9, 4.2), p1: E(2.45, 1.85, 3.95), l0: E(1.35, 1.45, 0.35), l1: E(1.37, 1.43, 0.35), fov: 41, fov1: 42, roll: 0.0141, roll1: 0.0090 }, // insert bulu melayang
  { a: 27.8, b: 29.8, p0: E(-1.2, 1.6, 5), p1: E(-1.05, 1.7, 4.7), l0: E(0.1, 2.6, 0.9), l1: E(0.12, 2.62, 0.9), fov: 42, fov1: 43.5, roll: 0.0090, roll1: 0.0085 }, // CU tanya low-angle
  { a: 29.8, b: 32.2, p0: E(-3.4, 1.7, 8.2), p1: E(-3.15, 1.85, 7.7), l0: E(1.9, 3.1, -0.9), l1: E(1.95, 3.2, -0.9), fov: 44, fov1: 43, roll: 0.0085, roll1: 0.0137 }, // Kakek nunjuk medium
  { a: 32.2, b: 34.1, p0: E(-2.2, 2.2, 8), p1: E(-2, 2.5, 7.6), l0: E(4.6, 6.8, -5.2), l1: E(4.85, 7.1, -5.45), fov: 43, fov1: 44, roll: 0.0137, roll1: 0.0129 }, // tilt insert Bulan
  { a: 34.1, b: 35.9, p0: E(4.9, 3.1, 8.8), p1: E(4.6, 3, 8.3), l0: E(1.2, 2.2, -0.2), l1: E(1.22, 2.18, -0.2), fov: 44, fov1: 42.5, roll: 0.0129, roll1: 0.0078 }, // two-shot dialog Bulan
  { a: 35.9, b: 37.9, p0: E(1.5, 2.6, 4.4), p1: E(1.65, 2.55, 4.15), l0: E(2.59, 2.0, -0.45), l1: E(2.58, 1.98, -0.45), fov: 42, fov1: 43, roll: 0.0078, roll1: 0.0100 }, // CU Kakek touched
  { a: 37.9, b: 38.8, p0: E(0.55, 2.9, 4.9), p1: E(0.35, 2.82, 4.35), l0: E(-0.05, 2.6, 0.85), l1: E(-0.05, 2.62, 0.85), fov: 43, fov1: 43, roll: 0.0100, roll1: 0.0144 }, // CU mata terpejam
  { a: 38.8, b: 42.8, p0: E(0.35, 2.82, 4.35), p1: E(-6.4, 2.2, 10.6), l0: E(-0.05, 2.62, 0.85), l1: E(-0.4, 1.9, -0.4), fov: 43, fov1: 44.5, roll: 0.0144, roll1: 0.0111 }, // TRANSISI satu shot (camAt khusus)
  { a: 42.8, b: 44.6, p0: M(-6.4, 2.2, 10.6), p1: M(-5.9, 2.35, 10), l0: M(-0.4, 1.9, -0.4), l1: M(-0.35, 1.92, -0.4), fov: 45, fov1: 43.5, roll: 0.0111, roll1: 0.0075 }, // jalan masuk wide lander
  { a: 44.6, b: 45.5, p0: M(-2, 2.5, 5.4), p1: M(-1.85, 2.45, 5.05), l0: M(-0.05, 2.25, 0.1), l1: M(-0.03, 2.23, 0.1), fov: 42, fov1: 42, roll: 0.0075, roll1: 0.0118 }, // CU suit wonder
  { a: 45.5, b: 47, p0: M(-2.95, 1.85, 4.45), p1: M(-2.8, 1.8, 4.15), l0: M(-1.05, 2.15, 0.5), l1: M(-1.07, 2.12, 0.5), fov: 42, fov1: 42, roll: 0.0118, roll1: 0.0143 }, // insert palu Bulan
  { a: 47, b: 47.8, p0: M(1.9, 2.55, 5.2), p1: M(1.75, 2.5, 4.9), l0: M(0.05, 2.3, 0.1), l1: M(0.03, 2.28, 0.1), fov: 42, fov1: 41, roll: 0.0143, roll1: 0.0094 }, // reaksi CU antar insert
  { a: 47.8, b: 49.3, p0: M(2.55, 2.25, 4.7), p1: M(2.4, 2.18, 4.35), l0: M(1.06, 2.05, 0.5), l1: M(1.08, 2.03, 0.5), fov: 41, fov1: 42.5, roll: 0.0094, roll1: 0.0081 }, // insert bulu Bulan
  { a: 49.3, b: 50.5, p0: M(2.9, 1.15, 7.6), p1: M(2.65, 1.3, 7.15), l0: M(0, 2.35, 0.15), l1: M(0, 2.37, 0.15), fov: 43, fov1: 41.5, roll: 0.0081, roll1: 0.0133 }, // hero low-angle dua prop
  { a: 50.5, b: 51.6, p0: M(-1.6, 2.35, 4.9), p1: M(-1.45, 2.3, 4.6), l0: M(0, 2, 0.1), l1: M(0, 2.02, 0.1), fov: 41, fov1: 42.5, roll: 0.0133, roll1: 0.0133 }, // CU jantung berdegup
  { a: 51.6, b: 52.8, p0: M(3.8, 5.4, 7.4), p1: M(3.55, 5.15, 7.1), l0: M(0, 1.25, 0.6), l1: M(0, 1.23, 0.6), fov: 44, fov1: 44, roll: 0.0133, roll1: 0.0081 }, // top-down persiapan countdown
  { a: 52.8, b: 62.6, p0: M(-3.3, 2.65, 10), p1: M(2.4, 1.12, 8.7), l0: M(0, 2.05, 0.65), l1: M(0, 0.62, 0.65), fov: 44, fov1: 42.5, roll: 0.0081, roll1: 0.0095 }, // DROP BULAN satu shot (camAt khusus)
  { a: 62.6, b: 63.8, p0: M(-1.7, 2.6, 5), p1: M(-1.55, 2.55, 4.7), l0: M(0, 2.3, 0.1), l1: M(0, 2.28, 0.1), fov: 42, fov1: 43.5, roll: 0.0095, roll1: 0.0143 }, // reaksi shock CU
  { a: 63.8, b: 65.4, p0: M(0.4, 5.6, 4.6), p1: M(0.25, 5.3, 4.35), l0: M(0, 0.25, 0.82), l1: M(0, 0.23, 0.82), fov: 44, fov1: 43, roll: 0.0143, roll1: 0.0117 }, // insert top-down prop mendarat
  { a: 65.4, b: 66.8, p0: M(4.6, 2.4, 8.2), p1: M(4.4, 2.37, 7.85), l0: M(-0.2, 2.05, 0), l1: M(-0.18, 2.03, 0), fov: 43, fov1: 42, roll: 0.0117, roll1: 0.0075 }, // penjelasan medium lander bg
  { a: 66.8, b: 68, p0: M(1.9, 2.55, 5.3), p1: M(1.75, 2.5, 5), l0: M(0, 2.3, 0.1), l1: M(0, 2.28, 0.1), fov: 42, fov1: 42, roll: 0.0075, roll1: 0.0112 }, // penjelasan CU
  { a: 68, b: 69.7, p0: M(-2.4, 1.9, 5.6), p1: M(-2.25, 1.95, 5.3), l0: M(0.1, 1.9, 0.3), l1: M(0.12, 1.88, 0.3), fov: 42, fov1: 43.5, roll: 0.0112, roll1: 0.0144 }, // CU berat/ringan prop fg
  { a: 69.7, b: 71, p0: M(-7.2, 3.4, 11.2), p1: M(-6.7, 3.25, 10.6), l0: M(0.6, 1.7, -0.6), l1: M(0.62, 1.72, -0.6), fov: 45, fov1: 43.5, roll: 0.0144, roll1: 0.0099 }, // wide kawah
  { a: 71, b: 72.6, p0: M(3.2, 1.2, 8), p1: M(3, 1.35, 7.55), l0: M(0, 2.2, 0.1), l1: M(0, 2.7, 0.1), fov: 43, fov1: 43, roll: 0.0099, roll1: 0.0079 }, // hop low-angle
  { a: 72.6, b: 74.2, p0: M(-4.4, 2.6, 8.4), p1: M(-4.15, 2.5, 7.9), l0: M(0, 2, 0.1), l1: M(0, 1.98, 0.1), fov: 43, fov1: 42, roll: 0.0079, roll1: 0.0129 }, // hop landing medium
  { a: 74.2, b: 76.2, p0: M(1.8, 2.6, 5.1), p1: M(1.65, 2.55, 4.8), l0: M(0, 2.3, 0.1), l1: M(0, 2.28, 0.1), fov: 42, fov1: 43, roll: 0.0129, roll1: 0.0136 }, // CU bukan karangan
  { a: 76.2, b: 77.8, p0: M(2.2, 2.8, 1.8), p1: M(2.45, 2.9, 1.35), l0: M(6, 2.9, -5.6), l1: M(6.02, 2.92, -5.6), fov: 43, fov1: 43, roll: 0.0136, roll1: 0.0084 }, // insert lander Apollo
  { a: 77.8, b: 78.6, p0: M(-5.6, 2.3, 7.8), p1: M(-5.4, 2.37, 7.45), l0: M(-0.6, 1.95, -0.6), l1: M(-0.58, 1.97, -0.6), fov: 43, fov1: 42, roll: 0.0084, roll1: 0.0090 }, // rover/flag medium
  { a: 78.6, b: 79.6, p0: M(-2.6, 2.9, 2.6), p1: M(-2.45, 2.95, 2.3), l0: M(-5, 3.3, -3), l1: M(-5.02, 3.32, -3), fov: 42, fov1: 43.5, roll: 0.0090, roll1: 0.0141 }, // insert bendera
  { a: 79.6, b: 81.2, p0: M(3.8, 1.4, 9.2), p1: M(3.55, 1.55, 8.7), l0: M(-1.8, 3.6, -3), l1: M(-1.85, 3.7, -3), fov: 44, fov1: 45, roll: 0.0141, roll1: 0.0122 }, // Bumi di langit low
  { a: 81.2, b: 82.8, p0: M(6.8, 4.4, 12.6), p1: M(6.3, 4.15, 11.9), l0: M(-0.3, 1.8, -0.8), l1: M(-0.28, 1.82, -0.8), fov: 45, fov1: 43.5, roll: 0.0122, roll1: 0.0076 }, // wide pamit wave
  { a: 82.8, b: 84.2, p0: E(-0.2, 2.5, 5), p1: E(-0.35, 2.45, 4.7), l0: E(-0.95, 2.3, 0.65), l1: E(-0.96, 2.28, 0.65), fov: 42, fov1: 43, roll: 0.0076, roll1: 0.0107 }, // CU ending bulu touched
  { a: 84.2, b: 85.6, p0: E(2.6, 2.7, 7.8), p1: E(2.35, 2.6, 7.35), l0: E(-1.6, 1.9, 0.6), l1: E(-1.62, 1.88, 0.6), fov: 43, fov1: 41.5, roll: 0.0107, roll1: 0.0145 }, // jendela medium
  { a: 85.6, b: 87, p0: E(-2.5, 1.75, 4.3), p1: E(-2.85, 1.9, 3.95), l0: E(-4.38, 1.32, 0.98), l1: E(-4.39, 1.34, 0.98), fov: 41, fov1: 42.5, roll: 0.0145, roll1: 0.0104 }, // insert jar CU
  { a: 87, b: 88.2, p0: E(-3.4, 4.6, 3.6), p1: E(-3.55, 4.35, 3.4), l0: E(-4.4, 0.9, 0.97), l1: E(-4.41, 0.92, 0.97), fov: 43, fov1: 43, roll: 0.0104, roll1: 0.0077 }, // jar top-down label
  { a: 88.2, b: 89.1, p0: E(-2.9, 2.8, 9.2), p1: E(-2.75, 2.75, 8.85), l0: E(0.55, 2, 0), l1: E(0.57, 1.98, 0), fov: 43, fov1: 42, roll: 0.0077, roll1: 0.0125 }, // clap medium berdua
  { a: 89.1, b: 89.9, p0: E(1.5, 2.6, 4.5), p1: E(1.65, 2.55, 4.25), l0: E(2.59, 2.0, -0.45), l1: E(2.58, 1.98, -0.45), fov: 42, fov1: 41, roll: 0.0125, roll1: 0.0140 }, // reaksi Kakek ending
  { a: 89.9, b: 90.7, p0: E(-0.1, 2.55, 4.8), p1: E(-0.25, 2.5, 4.5), l0: E(-0.98, 2.32, 0.65), l1: E(-0.99, 2.3, 0.65), fov: 41, fov1: 42.5, roll: 0.0140, roll1: 0.0088 }, // CU Di Bulan
  { a: 90.7, b: 91.5, p0: E(-0.4, 2.8, 10.2), p1: E(-0.65, 2.95, 10.9), l0: E(0.55, 2, 0.2), l1: E(0.53, 1.98, 0.2), fov: 43, fov1: 43, roll: 0.0088, roll1: 0.0088 }, // finale wide pull
];
function camAt(t: number) {
  if (t >= 38.8 && t < 42.8) {
    // V9 transition: cubic bezier. C1 sits close to A along the push-in
    // velocity (initial speed ~0.9 u/s, no 17 u/s jump), C2 close to B along
    // the first Moon shot's velocity, and B IS that shot's start position
    // (no 7.45-unit jump at 42.8). FOV/roll ramp smoothly end to end.
    const ul = seg(t, 38.8, 42.8); const u = 0.85 * ul + 0.15 * smooth(ul);
    const A: V3t = [0.35, 2.82, 4.35], C1: V3t = [0.27, 2.79, 4.14];
    const C2: V3t = [MX - 6.5, 2.17, 10.72], Bv: V3t = [MX - 6.4, 2.2, 10.6];
    const w0 = (1 - u) ** 3, w1 = 3 * (1 - u) ** 2 * u, w2 = 3 * (1 - u) * u * u, w3 = u ** 3;
    const q = (i: number) => w0 * A[i] + w1 * C1[i] + w2 * C2[i] + w3 * Bv[i];
    return {
      pos: [q(0), q(1), q(2)] as V3t,
      look: [lerp(-0.05, MX - 0.4, u), lerp(2.62, 1.9, u) + Math.sin(u * Math.PI) * 1.8, lerp(0.85, -0.4, u)] as V3t,
      fov: lerp(43, 45, u) + Math.sin(u * Math.PI) * 5,
      roll: lerp(0.0144, 0.0111, u) + Math.sin(u * Math.PI) * 0.008,
    };
  }
  if (t >= 52.8 && t < 62.6) {
    // V9 Moon drop: ONE shot. Slow orbit (-26deg -> +22deg) while the camera
    // tracks down following the prop midpoint, stops at contact height and
    // holds through the reaction. No cut during the fall.
    const ul = seg(t, 52.8, 62.6); const u = 0.85 * ul + 0.15 * smooth(ul);
    const ang = lerp(-0.26, 0.2, u), rad = lerp(8.8, 8.6, u); // r3: lebih dekat, karakter/prop lebih besar
    const propY = t < 53.9 ? 2.72 : moonHammerY(t);
    // r3: camY/lookY diblend 0,7 dtk sesudah lepas (tanpa lompat gaze)
    const relBlend = smooth(seg(t, 53.9, 54.6));
    const camY = t < 53.9 ? lerp(2.85, 3.15, seg(t, 52.8, 53.9))
      : lerp(3.15, Math.max(1.12, propY + 0.55), relBlend);
    const lookY = t < 53.9 ? lerp(2.15, 2.45, seg(t, 52.8, 53.9))
      : lerp(2.45, Math.max(0.62, Math.min(2.6, propY - 0.1)), relBlend);
    const hand = 0.01;
    return {
      pos: [MX + Math.sin(ang) * rad + Math.sin(t * 1.57) * hand, camY + Math.sin(t * 2.33 + 1) * hand * 0.7, 0.65 + Math.cos(ang) * rad] as V3t,
      look: [MX, lookY, 0.65] as V3t,
      fov: lerp(44, 42, u), roll: lerp(0.0081, 0.0095, u),
    };
  }
  const sh = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1];
  const ul = seg(t, sh.a, sh.b);
  const u = 0.85 * ul + 0.15 * smooth(ul); // speed pulse <= 1.2x (was 1.73x)
  const hand = 0.01; // continuous handheld, two sines (~0.25/0.37 Hz)
  const pos: V3t = [
    lerp(sh.p0[0], sh.p1[0], u) + Math.sin(t * 1.57) * hand,
    lerp(sh.p0[1], sh.p1[1], u) + Math.sin(t * 2.33 + 1) * hand * 0.7,
    lerp(sh.p0[2], sh.p1[2], u),
  ];
  const look: V3t = [lerp(sh.l0[0], sh.l1[0], u), lerp(sh.l0[1], sh.l1[1], u), lerp(sh.l0[2], sh.l1[2], u)];
  return {
    pos, look,
    fov: lerp(sh.fov, sh.fov1 ?? sh.fov, u),
    roll: lerp(sh.roll ?? 0.01, sh.roll1 ?? sh.roll ?? 0.01, u),
  };
}
function CameraRig({ t }: { t: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { pos, look, fov, roll } = camAt(t);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.fov = fov; camera.near = 0.1; camera.far = 300;
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
}

/* ============ captions 2-3 words, safe area (above TikTok bottom UI) ============ */
const SENT: [number, number, string][] = [
  // V7: retimed to measured voice onsets (see v7/caption-timing.md); caption
  // starts ~0.05 s AFTER speech onset, never before. V6 SENT drifted up to
  // ~2.2 s early (dialogue) / ~2.4 s late (Moon explanation) vs the VO.
  [0.62, 3.95, "Tiap sore habis hujan Bimo melakukan hal yang sama"],
  [4.15, 9.45, "Ia naik ke bangku teras mengangkat palu di tangan kiri dan sehelai bulu di tangan kanan"],
  [9.63, 11.1, "Lalu lepas!"],
  [11.2, 13.75, "Palunya langsung berdebuk di tanah basah"],
  [13.96, 18.26, "Bulunya masih melayang santai seperti sengaja mengejeknya"],
  [18.31, 21.91, "Kek masa benda seringan itu berani melawan gravitasi?"],
  [22.01, 25.9, "Ha ha ha bukan melawan Mo udara yang menahannya"],
  [26.0, 28.95, "Bimo menatap bulunya yang belum juga turun"],
  [29.08, 30.9, "Kalau udaranya hilang?"],
  [31.1, 34.9, "Kakek menunjuk Bulan yang baru muncul di langit senja"],
  [35.05, 37.7, "Di sana hampir tidak ada udara"],
  [37.9, 40.25, "Malam itu Bimo memejamkan mata"],
  [40.4, 45.3, "dan tiba-tiba ia berdiri di tanah abu-abu memakai baju antariksa"],
  [45.53, 47.65, "Di tangan kirinya palu geologi"],
  [47.86, 50.1, "Di tangan kanannya bulu elang"],
  [50.33, 52.05, "Jantungnya berdegup kencang"],
  [52.23, 54.4, "Satu dua lepas!"],
  [54.63, 58.6, "Keduanya turun pelan berdampingan tidak ada yang mendahului"],
  [58.7, 61.88, "Lalu menyentuh debu Bulan pada saat yang sama"],
  [61.98, 63.45, "Wah barengan!"],
  [63.55, 68.0, "Tanpa udara yang mengerem gravitasi mempercepat semua benda sama rata"],
  [68.18, 69.7, "Berat atau ringan"],
  [69.9, 74.1, "Jatuhnya memang lebih lambat karena gravitasi Bulan hanya seperenam Bumi"],
  [74.31, 76.2, "Dan ini bukan karangan Kakek"],
  [76.39, 82.35, "Tahun seribu sembilan ratus tujuh puluh satu David Scott dari Apollo lima belas benar-benar mencobanya di Bulan"],
  [82.53, 86.45, "Sejak sore itu bulu Bimo disimpan di toples dekat jendela"],
  [86.64, 88.03, "Kecil ringan"],
  [88.13, 89.89, "tapi pernah seri melawan palu"],
  [89.94, 90.6, "Di Bulan"],
];
// V9r3 forced-alignment per kata: faster-whisper small (word timestamps)
// pada stem narasi bersih + offset mix 0,4 dtk, dipetakan ke kata SENT via
// DP, onset sesudah jeda disempurnakan onset energi stem, bias +0,09 dtk.
// Bukti + skrip: v9/proof3/align_words.py, word-times.json (195/195 kata).
const WORD_TIMES: number[][] = [
  [0.58, 0.89, 1.13, 1.51, 2.33, 2.57, 2.93, 3.21, 3.37], // Tiap sore habis hujan Bimo melakukan hal yang sa
  [4.10, 4.37, 4.60, 4.77, 5.03, 5.85, 6.17, 6.57, 6.71, 6.91, 7.23, 7.75, 8.27, 8.51, 8.75, 8.97], // Ia naik ke bangku teras mengangkat palu di tanga
  [9.65, 10.39], // Lalu lepas!
  [11.16, 11.57, 12.17, 12.61, 12.83, 13.01], // Palunya langsung berdebuk di tanah basah
  [13.95, 14.37, 15.05, 15.83, 16.57, 16.81, 17.47], // Bulunya masih melayang santai seperti sengaja me
  [18.33, 18.91, 19.19, 19.65, 20.15, 20.37, 20.89, 21.19], // Kek masa benda seringan itu berani melawan gravi
  [22.05, 22.27, 22.45, 22.99, 23.25, 23.75, 24.47, 24.93, 25.23], // Ha ha ha bukan melawan Mo udara yang menahannya
  [26.03, 26.41, 26.87, 27.69, 27.75, 28.05, 28.33], // Bimo menatap bulunya yang belum juga turun
  [29.03, 29.79, 30.37], // Kalau udaranya hilang?
  [31.11, 31.53, 31.99, 32.51, 33.03, 33.49, 33.91, 34.13, 34.39], // Kakek menunjuk Bulan yang baru muncul di langit 
  [35.07, 35.19, 35.93, 36.27, 36.71, 37.17], // Di sana hampir tidak ada udara
  [37.93, 38.25, 38.75, 39.07, 39.69], // Malam itu Bimo memejamkan mata
  [40.35, 40.75, 41.39, 41.63, 42.15, 42.33, 42.93, 43.27, 43.79, 44.21], // dan tiba-tiba ia berdiri di tanah abu-abu memaka
  [45.49, 45.67, 45.87, 46.51, 46.91], // Di tangan kirinya palu geologi
  [47.82, 47.99, 48.23, 49.05, 49.33], // Di tangan kanannya bulu elang
  [50.29, 50.93, 51.43], // Jantungnya berdegup kencang
  [52.25, 52.98, 53.95], // Satu dua lepas!
  [54.65, 55.03, 55.45, 56.27, 57.29, 57.45, 57.67, 57.79], // Keduanya turun pelan berdampingan tidak ada yang
  [58.66, 59.16, 59.65, 59.95, 60.47, 60.69, 61.07, 61.25], // Lalu menyentuh debu Bulan pada saat yang sama
  [61.94, 62.65], // Wah barengan!
  [63.51, 63.89, 64.27, 64.45, 65.13, 65.83, 66.35, 66.65, 67.11, 67.41], // Tanpa udara yang mengerem gravitasi mempercepat 
  [68.13, 68.73, 69.03], // Berat atau ringan
  [69.99, 70.35, 70.51, 70.75, 71.39, 71.71, 72.39, 72.79, 73.05, 73.73], // Jatuhnya memang lebih lambat karena gravitasi Bu
  [74.31, 74.57, 74.91, 75.15, 75.57], // Dan ini bukan karangan Kakek
  [76.35, 76.71, 76.92, 77.12, 77.26, 77.40, 77.53, 78.41, 78.75, 79.07, 79.47, 79.83, 80.03, 80.54, 81.31, 81.75, 81.91], // Tahun seribu sembilan ratus tujuh puluh satu Dav
  [82.55, 82.85, 83.05, 83.79, 83.91, 84.17, 84.61, 84.77, 85.47, 85.65], // Sejak sore itu bulu Bimo disimpan di toples deka
  [86.60, 87.33], // Kecil ringan
  [88.08, 88.37, 88.71, 89.19, 89.53], // tapi pernah seri melawan palu
  [89.99, 90.11], // Di Bulan
];
type Cap = { a: number; b: number; words: string[]; times: number[] };
const CAPS: Cap[] = (() => {
  const out: Cap[] = [];
  SENT.forEach(([a, b, text], si) => {
    const words = text.split(" ");
    // chunk maks 3 kata DAN maks ~28 karakter (satu baris seperti referensi)
    const chunks: number[][] = [];
    let cur: number[] = [], curLen = 0;
    words.forEach((w, i) => {
      if (cur.length && (cur.length === 3 || curLen + 1 + w.length > 28)) {
        chunks.push(cur); cur = []; curLen = 0;
      }
      curLen += (cur.length ? 1 : 0) + w.length; cur.push(i);
    });
    if (cur.length) chunks.push(cur);
    if (chunks.length > 1 && chunks[chunks.length - 1].length === 1 &&
        chunks[chunks.length - 2].length > 1)
      chunks[chunks.length - 1].unshift(chunks[chunks.length - 2].pop()!);
    chunks.forEach((idxs, ci) => {
      const start = ci === 0 ? a : WORD_TIMES[si][idxs[0]];
      const end = ci === chunks.length - 1 ? b : WORD_TIMES[si][chunks[ci + 1][0]];
      out.push({ a: start, b: Math.max(end, start + 0.12),
        words: idxs.map((i) => words[i]), times: idxs.map((i) => WORD_TIMES[si][i]) });
    });
  });
  return out;
})();
function Captions({ t }: { t: number }) {
  const cap = CAPS.find((cp) => t >= cp.a && t < cp.b);
  if (!cap) return null;
  // V9r3: SENT unchanged; highlight = kata terakhir yang onset forced-
  // alignment-nya sudah lewat (+0,02), font 56 -> 50, bottom 370 -> 360
  // (baseline ~81% tinggi frame, mendekati referensi ~82%, lebih kecil).
  return (
    <div style={{
      position: "absolute", left: 54, right: 154, bottom: 360, display: "flex", justifyContent: "center",
      fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: 48, letterSpacing: 0.2,
      pointerEvents: "none", textAlign: "center",
    }}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center", textShadow: "3px 0 0 #14101e,-3px 0 0 #14101e,0 3px 0 #14101e,0 -3px 0 #14101e,3px 3px 0 #14101e,-3px -3px 0 #14101e,3px -3px 0 #14101e,-3px 3px 0 #14101e,0 8px 18px rgba(0,0,0,.6)" }}>
        {cap.words.map((w, i) => {
          let wi = 0; cap.times.forEach((wt, k) => { if (t + 0.02 >= wt) wi = k; });
          const cur = i === wi;
          return (
            <span key={i} style={{
              color: cur ? "#ffd23e" : "#ffffff",
              opacity: i < wi ? 0.82 : 1,
              display: "inline-block",
            }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* Hook visual: tanda tanya besar di samping kepala Bimo (0-1,7 dtk) */
const qmarkTex = () => makeTex("qmark-r3", 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256);
  c.font = "900 196px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 30; c.strokeStyle = INK; c.lineJoin = "round";
  c.strokeText("?", 128, 138);
  c.fillStyle = "#ffd23e"; c.fillText("?", 128, 138);
}, false);
function QuestionMark({ t }: { t: number }) {
  const pop = easeOut(seg(t, 0.15, 0.55)) * (1 - seg(t, 1.35, 1.7));
  if (pop <= 0.01) return null;
  const s = 0.82 * pop * (1 + Math.sin(t * 7) * 0.05);
  return (
    <group position={[0.66, 3.38 + Math.sin(t * 5.2) * 0.07, 0.9]}>
      <Glow p={[0, 0, -0.2]} s={2.1 * pop} o={0.5 * pop} />
      <sprite scale={[s, s, 1]} material-rotation={Math.sin(t * 4.3) * 0.14}>
        <spriteMaterial map={qmarkTex()} transparent opacity={pop} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

/* ============ main ============ */
export const V7: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = camAt(t);
  const blinkRaw = t % 2.6 < 0.12 || t % 4.1 < 0.1;
  // no blinking through key beats (question, pointing, countdown, landing)
  const blink = blinkRaw && !(t > 28.8 && t < 36.0) && !(t > 47.8 && t < 55.6) && !(t > 59.2 && t < 64.8);
  const onMoon = t >= 41.4 && t < 82.8;
  // V9 visemes: 0 closed, 1 small, 2 O, 3 wide — two incommensurate sines
  // so the mouth shape varies like speech instead of flapping one O.
  const speaking = (a: number, b: number) => {
    if (t < a || t >= b) return 0;
    const v = Math.sin(t * 13.7) + 0.62 * Math.sin(t * 7.3 + 1.2);
    return v > 0.95 ? 3 : v > 0.25 ? 2 : v > -0.55 ? 1 : 0;
  };

  // Earth acting. Shoe soles sit ~0.13 above the actor origin, terrace top is
  // y=0.33 and stool top y=0.92, so Bimo's origin goes 0.20 -> 0.78 (feet
  // touch the stool, no floating).
  const climb = smooth(seg(t, 3.4, 4.6)); // onto stool
  const bimoY = 0.2 + climb * 0.58;
  const bimoZ = 1.58 - climb * 0.42; // in front of bench, steps back onto it
  const bimoExpr: Expr =
    t < 1.6 ? "wonder" : t < 8.2 ? "curious" : t < 9.6 ? "determined" : t < 10.45 ? "panic" :
    t < 12.4 ? "shock" : t < 17.2 ? "awe" : t < 20.6 ? "think" : t < 24.2 ? "curious" :
    t < 27.8 ? "think" : t < 31.0 ? "curious" : t < 37.9 ? "awe" : t < 38.8 ? "closed" : "curious";
  const bimoSched: [number, Pose][] = [[0, "down"], [3.4, "holdBoth"], [9.6, "release"], [10.3, "gesture"],
    [12.4, "down"], [14.0, "shrug"], [15.8, "down"], [17.2, "gesture"], [19.0, "think"], [20.6, "down"],
    [22.4, "gesture"], [24.2, "think"], [25.9, "gesture"], [27.8, "shrug"], [29.8, "down"], [34.1, "gesture"], [35.9, "down"]];
  const bimoPose = poseNameAt(bimoSched, t);
  const bimoAngles = poseAnglesAt(bimoSched, t, 0.5);
  // climbing the stool: legs step instead of sliding up rigidly
  if (t >= 3.4 && t < 4.6) {
    const step = Math.sin(seg(t, 3.4, 4.6) * Math.PI * 2);
    bimoAngles.legL += step * 16; bimoAngles.legR -= step * 16;
    bimoAngles.shinL = (bimoAngles.shinL ?? 0) - Math.max(0, step) * 26;
    bimoAngles.shinR = (bimoAngles.shinR ?? 0) - Math.max(0, -step) * 26;
  }
  // eyelines: Bimo looks at Kakek / the feather / up at the Moon, not the lens
  const bimoGaze: [number, number] =
    t < 0.8 ? [0.7, -0.2] : t < 1.6 ? [-0.7, -0.2] :
    t >= 31.0 && t < 37.9 ? [0.85, -1] : t >= 17.2 && t < 20.6 ? [1, -0.15] :
    t >= 9.6 && t < 14.0 ? [0, 0.7] : t >= 14.0 && t < 17.2 ? [0.8, -0.4] :
    t >= 27.8 && t < 31.0 ? [0.85, -0.2] : t >= 24.2 && t < 27.8 ? [0.6, 0.35] : [0, 0];
  const kakekExpr: Expr = t < 20.6 ? "calm" : t < 24.2 ? "laugh" : t < 25.9 ? "happy" :
    t < 31.0 ? "happy" : t < 35.9 ? "touched" : "happy";
  const kakekSched: [number, Pose][] = [[0, "sit"], [20.6, "gesture"], [22.4, "clap"], [24.2, "gesture"],
    [25.9, "sit"], [31.0, "pointUp"], [35.9, "gesture"], [37.9, "sit"]];
  const kakekPose = poseNameAt(kakekSched, t);
  const kakekAngles = poseAnglesAt(kakekSched, t, 0.55);
  const kakekGaze: [number, number] =
    t >= 31.0 && t < 37.9 ? [0.85, -1] : t >= 20.6 && t < 31.0 ? [-1, 0] : [0, 0];
  // V9r3 squash-stretch + anticipation/overshoot per beat
  const pulse = (a: number, b: number, amp: number) =>
    t > a && t < b ? Math.sin(seg(t, a, b) * Math.PI) * amp : 0;
  const bimoSquash = 1 + Math.sin(t * 2.1) * 0.012
    - pulse(9.25, 9.7, 0.07) + pulse(9.7, 10.15, 0.05) - pulse(10.45, 10.95, 0.05)
    + pulse(17.2, 17.75, 0.035) - pulse(27.8, 28.3, 0.04) + pulse(88.2, 89.1, 0.03);
  const kakekSquash = 1 + Math.sin(t * 1.6) * 0.008
    + (t > 20.6 && t < 24.2 ? Math.abs(Math.sin((t - 20.6) * 7.2)) * 0.04 : 0);
  const bimoTilt = t >= 82.8 ? (t < 85.6 ? 8 : Math.sin(t * 2.2) * 4)
    : t < 1.6 ? -7 : t < 8.2 ? Math.sin(t * 1.3) * 3 : t < 14.0 ? 6 : t < 17.2 ? -8
    : t < 20.6 ? 9 : t < 24.2 ? -5 : t < 27.8 ? 13 : t < 31.0 ? -6 : t < 37.9 ? -9 : 0;
  const kakekTilt = t >= 82.8 ? 7
    : t > 20.6 && t < 24.2 ? Math.sin((t - 20.6) * 9.0) * 7 * Math.exp(-(t - 20.6) * 0.35)
    : t >= 31.0 && t < 35.9 ? -6 : t >= 35.9 && t < 37.9 ? 7 : Math.sin(t * 1.1) * 2;

  // Earth props: 3D props start exactly at the hands (hand world ~ (±1.11,
  // 2.35) on the stool) at the 9.6 release; hands open/lower right after.
  const hFall = seg(t, 9.6, 10.45);
  // V9 rest pivots at new scales (hammer 0.78 / feather 1.0): terrace 0.33
  // minus lowest offset => hammer 0.767, feather 0.733. No bounce inside
  // the floor; rotation finishes AT contact + small hinge settle after.
  const hammerEY = lerp(3.28, 0.767, hFall * hFall); // release pivot y (grip-anchored)
  const hammerERotZ = lerp(-0.18, 1.34, easeOut(hFall))
    + (t > 10.45 ? Math.sin(Math.min((t - 10.45) / 0.45, 1) * Math.PI) * 0.035 * Math.exp(-(t - 10.45) * 2.2) : 0);
  const featherFall = easeOut(seg(t, 9.6, 27.5));
  const featherEY = t < 27.5 ? lerp(2.86, 1.3, featherFall) : lerp(1.3, 0.733, Math.pow(smooth(seg(t, 27.5, 29.2)), 2.0));
  const featherERotY = t < 27.5 ? Math.sin(t * 1.25) * 0.6 : lerp(Math.sin(27.5 * 1.25) * 0.6, 0.2, smooth(seg(t, 27.5, 29.2)));
  const featherEX = 1.38 + Math.sin(t * 1.55) * 0.3 * seg(t, 9.6, 10.6) * (t < 27.5 ? 1 - featherFall * 0.6 : 0.1) + smooth(seg(t, 27.5, 29.2)) * 0.4;
  const featherERotZ = t < 28.0 ? Math.sin(t * 1.85) * 0.4 : lerp(Math.sin(28.0 * 1.85) * 0.4, 1.42, smooth(seg(t, 28.0, 29.2)));

  // Moon acting: walk 42.8-44.6, holding both props from 44.6
  const walkU = seg(t, 42.8, 44.6);
  const moonX = lerp(-1.6, 0, smooth(walkU));
  const hopU = seg(t, 71.6, 73.9);
  const hopY = t >= 71.6 && t <= 73.9 ? Math.sin(hopU * Math.PI) * 1.25 : 0;
  const moonExpr: Expr =
    t < 45.5 ? "awe" : t < 50.5 ? "curious" : t < 53.9 ? "determined" : t < 59.35 ? "wonder" :
    t < 60.2 ? "shock" : t < 62.6 ? "awe" : t < 63.8 ? "laugh" : t < 69.7 ? "happy" :
    t < 74.2 ? "wonder" : t < 76.2 ? "think" : t < 79.6 ? "touched" : "happy";
  const moonSched: [number, Pose][] = [[42.8, "holdBoth"], [52.8, "holdUp"], [53.9, "release"], [54.75, "down"],
    [59.5, "gesture"], [62.6, "armsUp"], [63.8, "clap"], [65.4, "gesture"], [68.0, "shrug"], [69.7, "gesture"],
    [71.0, "armsUp"], [74.2, "think"], [76.2, "gesture"], [77.8, "wave"], [79.6, "wave"]];
  const moonPose: Pose = t < 44.6 ? "holdBoth" : poseNameAt(moonSched, t);
  const moonAngles = poseAnglesAt(moonSched, t, 0.55);
  if (t < 44.6) { // walking while holding both props: legs swing, arms steady
    const sw = Math.sin((t - 42.8) * 7.4);
    moonAngles.legL = -9 + sw * 24; moonAngles.legR = 9 - sw * 24;
    moonAngles.shinL = moonAngles.legL - Math.max(0, -sw) * 30;
    moonAngles.shinR = moonAngles.legR - Math.max(0, sw) * 30;
  }
  const moonGaze: [number, number] =
    t >= 45.5 && t < 47.0 ? [-1, 0.2] : t >= 47.8 && t < 49.3 ? [1, 0.2] :
    t >= 52.8 && t < 53.9 ? [0, -0.6] : t >= 53.9 && t < 65.4 ? [0, 0.85] :
    t >= 76.2 && t < 79.6 ? [0.8, -0.4] : t >= 79.6 && t < 81.2 ? [-0.7, -0.8] : [0, 0];
  const moonSquash = 1 + Math.sin(t * 1.7) * 0.012
    - pulse(52.7, 53.9, 0.05) + pulse(53.9, 54.45, 0.04) - pulse(59.35, 59.95, 0.055)
    + pulse(62.6, 63.15, 0.045) - pulse(71.25, 71.7, 0.06) - pulse(73.85, 74.4, 0.045);
  const moonTilt = t < 45.5 ? -8 : t < 50.5 ? Math.sin(t * 1.4) * 3 : t < 53.9 ? 4
    : t < 59.35 ? Math.sin(t * 1.1) * 5 : t < 62.6 ? -10
    : t < 63.8 ? Math.sin((t - 62.6) * 9.0) * 6 : t < 74.2 ? -5 : t < 76.2 ? 12 : t < 79.6 ? 8 : -6;
  const moonBob = t < 44.6 ? Math.abs(Math.sin(t * 7.4)) * 0.09 : Math.sin(t * 1.5) * 0.02;
  // Moon props: start at the raised hands (~(±0.82, 1.96)) at 54.6, then fall
  // side by side at exactly the same height (no feather offset) to 59.9.
  // V9 landing physics (AUDIT-TEKNIS 4.2, pivots recomputed for scale
  // hammer 0.78 / feather 1.0): release 53.9 at the hands (propMX starts
  // 0.98 = hx, no teleport), contact tc = 59.35 for BOTH props, rotation
  // completes AT contact, rest pivots hammer 0.399 / feather 0.434 (offset
  // +0.035 = rest-pivot difference at the new scales; +0.044 at old scale),
  // no pivot bounce, only a small damped hinge settle after contact.
  const mFall = seg(t, 53.9, 59.35);
  const mFallY = moonHammerY(t);
  const featherMY = lerp(2.24, 0.36, Math.pow(mFall, 1.6));
  const hinge = t > 59.35 ? Math.sin(Math.min((t - 59.35) / 0.5, 1) * Math.PI) * Math.exp(-(t - 59.35) * 2.0) : 0;
  const hammerMRotZ = lerp(0.1, 1.32, smooth(seg(t, 56.5, 59.35)))
    + Math.sin(t * 0.85) * 0.05 * (1 - smooth(seg(t, 53.9, 56.5))) + hinge * 0.04;
  const featherMRotZ = lerp(0.05, 1.38, smooth(seg(t, 57.5, 59.35)))
    + Math.sin(t * 1.05) * 0.06 * (1 - smooth(seg(t, 53.9, 57.5))) + hinge * 0.03;
  const featherMRotY = lerp(Math.sin(t * 0.75) * 0.34, 0.15, smooth(seg(t, 53.9, 57.5)));

  // outbound transition: Bimo himself flies Earth -> Moon, eyes closed until
  // the flight is under way, suit appearing under the overlay peak.
  // PROOF fix (24 Des pagi): actor easing MUST match the transition camera
  // easing in camAt (0.6*ul + 0.4*smooth(ul)). With plain smooth() the actor
  // lagged the look target early and ran ~9-13 units ahead of it at
  // 41.2-42.4, leaving the frame entirely. flyP x (0 -> MX-1.6) and the
  // camera look x (-0.1 -> MX-0.9) are near-identical lerps, so sharing the
  // easing keeps Bimo centred on the look target for the whole flight;
  // endpoints are unchanged, so the 42.8 moon-walk shot still connects.
  const transUl = seg(t, 38.8, 42.8);
  const transU = 0.85 * transUl + 0.15 * smooth(transUl);
  const flyP: V3t = [
    lerp(0, MX - 1.6, transU),
    lerp(0.78, -0.17, transU) + Math.sin(transU * Math.PI) * 2.2,
    lerp(1.16, 0.55, transU),
  ];
  // return transition: star/fade overlay masks the 82.8 cut, subject visible
  const returnO = Math.pow(Math.sin(seg(t, 82.1, 83.9) * Math.PI), 1.6) * 0.4;

  const transO = Math.pow(Math.sin(seg(t, 38.8, 42.8) * Math.PI), 2.0) * 0.46;
  const costumeFlash = Math.exp(-Math.pow((t - 40.85) / 0.16, 2)) * 0.5; // masks the costume pop at overlay peak
  const fadeIn = 1 - seg(t, 0, 0.28), fadeOut = seg(t, 90.2, 91.5); // r3: hook langsung terbaca
  const endSched: [number, Pose][] = [[82.8, "holdFeather"], [85.6, "down"], [87.0, "gesture"], [88.2, "clap"], [89.9, "gesture"], [90.7, "wave"]];
  const endPose = poseNameAt(endSched, t);
  const endAngles = poseAnglesAt(endSched, t, 0.5);
  const flySched: [number, Pose][] = [[38.8, "down"], [41.35, "gesture"]];
  const flyAngles = poseAnglesAt(flySched, t, 0.6);
  // Actor transforms shared by the card, the prop anchor and the grip
  // overlay — one source of truth, so they cannot disagree.
  const earthOpts = { p: [0, bimoY, bimoZ] as V3t, h: 2.86, camX: cam.pos[0], camZ: cam.pos[2],
    bob: Math.sin(t * 1.9) * 0.008, lean: t >= 31.0 && t < 35.9 ? -0.07 : 0, squash: bimoSquash };
  const endOpts = { p: [-1.02, 0.2, 1.0] as V3t, h: 2.86, camX: cam.pos[0], camZ: cam.pos[2],
    bob: Math.sin(t * 1.9) * 0.008, lean: 0, squash: bimoSquash };
  const moonOpts = { p: [MX + moonX, hopY - 0.17, 0.55] as V3t, h: 2.9, camX: cam.pos[0], camZ: cam.pos[2],
    bob: moonBob, lean: t >= 71.6 && t <= 73.9 ? Math.sin(hopU * Math.PI * 2) * 0.055 : 0,
    squash: moonSquash };
  const earthHandL = handWorld(earthOpts, bimoAngles, "L");
  const earthHandR = handWorld(earthOpts, bimoAngles, "R");
  const moonHandL = handWorld(moonOpts, moonAngles, "L");
  const moonHandR = handWorld(moonOpts, moonAngles, "R");
  const endHandR = handWorld(endOpts, endAngles, "R");
  // Release pivots frozen at the release instant (camera/actor of that
  // frame) so the fall starts exactly where the hand let go.
  const earthRelCam = camAt(9.6);
  const earthRelOpts = { p: [0, 0.78, 1.16] as V3t, h: 2.86, camX: earthRelCam.pos[0], camZ: earthRelCam.pos[2],
    bob: Math.sin(9.6 * 1.9) * 0.008, lean: 0, squash: 1 };
  const earthHammerRel = anchoredProp(handWorld(earthRelOpts, quantAngles(POSES.holdBoth), "L"),
    [0.15, -0.32, -0.18], 0.78, HAMMER_GRIP);
  const earthFeatherRel = anchoredProp(handWorld(earthRelOpts, quantAngles(POSES.holdBoth), "R"),
    [0.12, 0.15, 0.3], 1.0, FEATHER_GRIP);
  const moonRelCam = camAt(53.9);
  const moonRelOpts = { p: [MX, -0.17, 0.55] as V3t, h: 2.9, camX: moonRelCam.pos[0], camZ: moonRelCam.pos[2],
    bob: Math.sin(53.9 * 1.5) * 0.02, lean: 0, squash: 1 };
  const moonHammerRel = anchoredProp(handWorld(moonRelOpts, quantAngles(POSES.holdUp), "L"),
    [0.18, 0.38, 0.1], 0.78, HAMMER_GRIP);
  const moonFeatherRel = anchoredProp(handWorld(moonRelOpts, quantAngles(POSES.holdUp), "R"),
    [0.08, 0, 0.05], 1.0, FEATHER_GRIP);

  const starsOverlay = useMemo(
    () => Array.from({ length: 280 }).map((_, i) => ({
      left: `${rnd(i + 501) * 100}%`, top: `${rnd(i + 601) * 100}%`,
      size: 2 + rnd(i + 701) * 5, o: 0.45 + rnd(i + 801) * 0.55,
    })), []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1826" }}>
      <ThreeCanvas width={1080} height={1920} shadows="basic"
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.48 }}
        camera={{ fov: 47, near: 0.1, far: 300, position: [0, 2.4, 8] }}>
        <CameraRig t={t} />
        <fog attach="fog" args={[onMoon ? "#16283f" : "#3d5a6e", 20, 90]} />
        <ambientLight intensity={onMoon ? 0.74 : 0.84} color={onMoon ? "#c2d2ec" : "#aebfd2"} />
        <hemisphereLight args={[onMoon ? "#a8c2e4" : "#8fb0c4", onMoon ? "#4a5464" : "#34423c", onMoon ? 0.64 : 0.66]} />
        <directionalLight
          position={onMoon ? [MX - 20, 17, 11] : [-17, 10, 8]}
          intensity={onMoon ? 5.4 : 4.2}
          color={onMoon ? "#f2f6ff" : "#ffd9ae"}
          castShadow
          shadow-mapSize={[640, 640]}
          shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={17} shadow-camera-bottom={-17}
          shadow-bias={-0.0004}
        />
        <directionalLight position={onMoon ? [MX + 14, 6, 14] : [13, 5, 12]} intensity={onMoon ? 0.45 : 0.65} color={onMoon ? "#8fb0e0" : "#7fa8c8"} />
        {/* V9 rim/back light: separates actors/props from the background */}
        <directionalLight position={onMoon ? [MX - 16, 9, -18] : [-14, 8, -16]} intensity={onMoon ? 2.1 : 1.45} color={onMoon ? "#bcd4ff" : "#ffd9ae"} />
        
        {t < 41.4 || t >= 82.8 ? <EarthSet t={t} /> : null}
        {t >= 38.8 && t < 83.4 ? <MoonSet t={t} /> : null}
        <Foreground t={t} onMoon={onMoon} />
        {t < 1.7 ? <QuestionMark t={t} /> : null}

        {t < 38.8 || t >= 82.8 ? (
          <Actor outfit="shirt"
            expr={t >= 82.8 ? (t < 85.6 ? "touched" : "happy") : bimoExpr}
            pose={t >= 82.8 ? endPose : bimoPose} angles={t >= 82.8 ? endAngles : bimoAngles}
            p={t >= 82.8 ? [-1.02, 0.2, 1.0] : [0, bimoY, bimoZ]}
            h={2.86} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink}
            holdL=""
            holdR=""
            bob={Math.sin(t * 1.9) * 0.008} squash={bimoSquash} headTilt={bimoTilt}
            lean={t >= 31.0 && t < 35.9 ? -0.07 : 0}
            gaze={t >= 82.8 ? (t < 88.2 ? [-0.8, -0.1] : [0, 0]) : bimoGaze}
            mouth={speaking(18.26, 21.85) || speaking(29.03, 30.85)} shadowLen={1.15} shadowY={t >= 82.8 ? 0.37 : 0.37 + climb * 0.55} />
        ) : null}
        {t < 41.4 || t >= 82.8 ? (
          <Actor outfit="kakek" expr={t >= 82.8 ? "touched" : kakekExpr} pose={t >= 82.8 ? "sit" : kakekPose}
            angles={t >= 82.8 ? quantAngles(POSES.sit) : kakekAngles}
            p={[2.57, 0.16, -0.45]} h={2.52} camX={cam.pos[0]} camZ={cam.pos[2]} blink={!blink}
            squash={kakekSquash} headTilt={kakekTilt}
            lean={t >= 31.0 && t < 35.9 ? -0.04 : 0}
            gaze={t >= 82.8 ? [-0.8, 0] : kakekGaze}
            mouth={speaking(21.96, 25.85) || speaking(31.04, 34.8) || speaking(34.95, 37.62)} shadowLen={1.1} shadowY={0.37} />
        ) : null}
        {t >= 38.8 && t < 42.8 ? (
          <Actor outfit={t < 40.85 ? "shirt" : "suit"}
            expr={t < 41.35 ? "closed" : "wonder"}
            pose={t < 41.35 ? "down" : "gesture"} angles={flyAngles}
            p={flyP} h={2.9 + Math.sin(transU * Math.PI) * 0.95} camX={cam.pos[0]} camZ={cam.pos[2]} blink={false}
            bob={Math.sin(t * 2.2) * 0.05} headTilt={t < 41.35 ? 6 : -8}
            lean={Math.sin(transU * Math.PI) * -0.08}
            gaze={t < 41.35 ? [0, 0] : [0, 0.4]} shadowLen={0.6} shadowO={0} />
        ) : null}
        {t < 38.8 ? (
          <>
            {/* Round 2: props are ANCHORED to the drawn hands (grip point =
                hand centre) until release, fingers wrap in front; the fall
                starts from the frozen release pivot — no floating props,
                no pop-in at 3.2, no teleport at 9.6. */}
            {t < 9.6 ? (() => {
              const splay = 1 - smooth(seg(t, 2.4, 3.8));
              const hRot: V3t = [0.15, -0.32, lerp(-0.18, 0.26, splay)];
              const fRot: V3t = [0.12, 0.15, lerp(0.3, -0.32, splay)];
              return (<>
                <Hammer3D p={anchoredProp(earthHandL, hRot, 0.78, HAMMER_GRIP)} rot={hRot} s={0.78} />
                <Feather3D p={anchoredProp(earthHandR, fRot, 1.0, FEATHER_GRIP)} rot={fRot} s={1.0} halo={t >= 6.8 && t < 8.2} />
                <GripHand hand={earthHandL} camX={cam.pos[0]} camZ={cam.pos[2]} rotZ={hRot[2]} />
                <GripHand hand={earthHandR} camX={cam.pos[0]} camZ={cam.pos[2]} rotZ={fRot[2]} />
              </>);
            })() : (<>
              <Hammer3D p={[lerp(earthHammerRel[0], -1.62, easeOut(hFall)), hammerEY, lerp(earthHammerRel[2], 1.62, easeOut(hFall))]} rot={[0.15, -0.32, hammerERotZ]} s={0.78} />
              <Feather3D p={[featherEX, featherEY, lerp(earthFeatherRel[2], 0.15, easeOut(seg(t, 9.6, 14)))]} rot={[0.12, featherERotY, featherERotZ]} s={1.0} />
            </>)}
            {t > 10.4 ? <mesh position={[-1.3, 0.345, 1.62]} rotation={[-Math.PI / 2, 0, 0.35]} scale={[2.6, 1, 1]}><circleGeometry args={[0.42, 24]} /><meshBasicMaterial color="#100c1c" transparent opacity={0.34 * seg(t, 10.4, 10.9)} depthWrite={false} /></mesh> : null}
            {t > 28.9 ? <mesh position={[1.78, 0.345, 0.15]} rotation={[-Math.PI / 2, 0, -0.3]} scale={[2.4, 1, 1]}><circleGeometry args={[0.4, 24]} /><meshBasicMaterial color="#100c1c" transparent opacity={0.3 * seg(t, 28.9, 29.4)} depthWrite={false} /></mesh> : null}
            <Dust p={[-1.62, 0.35, 1.62]} u={seg(t, 10.45, 11.35)} col="#cbb59a" n={13} />
            <Dust p={[1.82, 0.35, 0.15]} u={seg(t, 28.98, 29.88)} col="#cbb59a" n={12} />
          </>
        ) : null}
        {t >= 82.8 && t < 85.6 ? (<>
          {/* ending feather: same anchored 3D asset in the hand (was a 2D
              drawing that swapped to the jar feather at 85.6) */}
          <Feather3D p={anchoredProp(endHandR, [0.12, 0.15, 0.32], 1.0, FEATHER_GRIP)} rot={[0.12, 0.15, 0.32]} s={1.0} halo />
          <GripHand hand={endHandR} camX={cam.pos[0]} camZ={cam.pos[2]} rotZ={0.32} />
        </>) : null}
        {t >= 85.6 ? (
          <group position={[-4.41, 0.72, 0.97]} rotation={[0, 0.58, 0]}>
            {/* V9 jar: tall slim glass, small proportional red lid, the hero
                feather inside at readable scale (same asset as the drop) */}
            <Feather3D p={[0.02, 0.42, 0]} rot={[0, 0.1, 0.1]} s={0.62} />
            <mesh position={[0, 0.65, 0]} renderOrder={3}>
              <cylinderGeometry args={[0.32, 0.29, 1.25, 24, 1, true]} />
              <meshStandardMaterial color="#cfe8f2" transparent opacity={0.26} roughness={0.08} metalness={0.15} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Cy p={[0, 0.035, 0]} r1={0.3} h={0.07} col="#9fc4d4" />
            <mesh position={[0, 1.28, 0]} renderOrder={3}>
              <cylinderGeometry args={[0.325, 0.325, 0.07, 24, 1, true]} />
              <meshStandardMaterial color="#e8f4fa" transparent opacity={0.5} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Cy p={[0, 1.36, 0]} r1={0.335} h={0.1} col="#b03a2a" />
            <Sp p={[0, 1.45, 0]} r={0.07} col="#d9b45c" />
            <mesh position={[0, 0.42, 0.315]} renderOrder={4}>
              <planeGeometry args={[0.42, 0.3]} />
              <meshStandardMaterial map={signTex("BULU", "dari Bulan", "#fdf6e0", "#0e7d8c")} roughness={0.85} />
            </mesh>
            <mesh position={[-0.19, 0.68, 0.25]} rotation={[0, -0.5, 0.1]} renderOrder={5}>
              <planeGeometry args={[0.06, 0.95]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.45} depthWrite={false} />
            </mesh>
          </group>
        ) : null}

        {t >= 42.8 && t < 82.8 ? (
          <>
            <Actor outfit="suit" expr={moonExpr} pose={moonPose} angles={moonAngles}
              p={[MX + moonX, hopY - 0.17, 0.55]} h={2.9} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink}
              holdL=""
              holdR=""
              gaze={moonGaze}
              bob={moonBob} squash={moonSquash} headTilt={moonTilt} mouth={speaking(52.18, 54.4) || speaking(61.93, 63.34)}
              lean={t >= 71.6 && t <= 73.9 ? Math.sin(hopU * Math.PI * 2) * 0.055 : 0}
              shadowLen={1.9} shadowY={0.0} shadowO={hopY > 0 ? Math.max(0.25, 1 - hopY * 0.55) : 1} />
            {/* Round 2: anchored to the gloves from the walk-in (no pop-in
                at 44.6), raised with the holdUp pose, released from the
                frozen hand pivot at 53.9, landing physics unchanged. */}
            {t < 53.9 ? (<>
              <Hammer3D p={anchoredProp(moonHandL, [0.18, 0.38, 0.1], 0.78, HAMMER_GRIP)} rot={[0.18, 0.38, 0.1]} s={0.78} />
              <Feather3D p={anchoredProp(moonHandR, [0.08, featherMRotY, 0.05], 1.0, FEATHER_GRIP)} rot={[0.08, featherMRotY, 0.05]} s={1.0} halo={t >= 47.8 && t < 49.3} />
              <GripHand hand={moonHandL} camX={cam.pos[0]} camZ={cam.pos[2]} rotZ={0.1} suit s={0.4} />
              <GripHand hand={moonHandR} camX={cam.pos[0]} camZ={cam.pos[2]} rotZ={0.05} suit s={0.4} />
            </>) : (<>
              <Hammer3D p={[lerp(moonHammerRel[0], MX - 1.34, smooth(mFall)), mFallY, lerp(moonHammerRel[2], 0.98, smooth(mFall))]} rot={[0.18, 0.38, hammerMRotZ]} s={0.78} />
              <Feather3D p={[lerp(moonFeatherRel[0], MX + 1.34, smooth(mFall)), featherMY, lerp(moonFeatherRel[2], 0.98, smooth(mFall))]} rot={[0.08, featherMRotY, featherMRotZ]} s={1.0} />
            </>)}
            {t > 59.3 ? <><mesh position={[MX - 1.15, 0.005, 0.98]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[2.8, 1, 1]}><circleGeometry args={[0.44, 24]} /><meshBasicMaterial color="#141a26" transparent opacity={0.42 * seg(t, 59.3, 59.9)} depthWrite={false} /></mesh><mesh position={[MX + 1.42, 0.005, 0.98]} rotation={[-Math.PI / 2, 0, -0.25]} scale={[2.9, 1, 1]}><circleGeometry args={[0.46, 24]} /><meshBasicMaterial color="#141a26" transparent opacity={0.46 * seg(t, 59.3, 59.9)} depthWrite={false} /></mesh></> : null}
            <Dust p={[MX - 1.34, -0.02, 0.98]} u={seg(t, 59.35, 60.25)} col="#c3c9d4" n={13} />
            <Dust p={[MX + 1.34, -0.02, 0.98]} u={seg(t, 59.35, 60.25)} col="#c3c9d4" n={13} />
            <Dust p={[MX, -0.02, 0.4]} u={seg(t, 73.9, 74.8)} col="#c3c9d4" n={13} />
            {t >= 42.8 && t < 44.6 ? <Dust p={[MX + moonX, -0.02, 0.5]} u={(t * 1.4) % 1} col="#aab1bd" n={12} /> : null}
          </>
        ) : null}
      </ThreeCanvas>

      {transO > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#04061a", opacity: transO }}>
          {starsOverlay.map((s, i) => (
            <div key={i} style={{
              position: "absolute", left: s.left, top: s.top, width: s.size, height: s.size * (1 + transO * 3.5),
              borderRadius: 99, backgroundColor: "#ffffff", opacity: s.o,
              transform: `translateY(${(seg(t, 38.8, 42.8) - 0.5) * 900}px)`,
            }} />
          ))}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(circle at 50% 42%, rgba(255,220,160,.36), rgba(4,6,26,0) 55%)",
          }} />
          {/* V7 Earth limb + cloud band fills the lower half; Moon glow ahead */}
          <div style={{ position: "absolute", left: "-35%", right: "-35%", bottom: "-52%", height: "78%", borderRadius: "50%",
            background: "radial-gradient(ellipse at 50% 0%, #9fd0e8 0%, #4d84b8 34%, #274e7e 62%, rgba(10,24,52,0) 78%)",
            opacity: 0.95, }} />
          <div style={{ position: "absolute", left: "-10%", right: "-10%", bottom: "16%", height: 150,
            background: "radial-gradient(ellipse at 22% 50%, rgba(255,255,255,.75), rgba(255,255,255,0) 55%), radial-gradient(ellipse at 58% 40%, rgba(255,255,255,.65), rgba(255,255,255,0) 55%), radial-gradient(ellipse at 86% 55%, rgba(255,255,255,.7), rgba(255,255,255,0) 55%)",
            }} />
          <div style={{ position: "absolute", right: "8%", top: "7%", width: 210, height: 210, borderRadius: "50%",
            background: "radial-gradient(circle, #fdf6e0 0%, #e8dfc4 58%, rgba(232,223,196,0) 72%)", opacity: 0.95 }} />
        </AbsoluteFill>
      ) : null}

      {costumeFlash > 0.01 ? (
        <AbsoluteFill style={{
          background: "radial-gradient(circle at 50% 42%, rgba(255,244,214,.95), rgba(255,244,214,0) 58%)",
          opacity: costumeFlash, pointerEvents: "none",
        }} />
      ) : null}
      {returnO > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#04061a", opacity: returnO }}>
          {starsOverlay.map((s, i) => (
            <div key={i} style={{
              position: "absolute", left: s.left, top: s.top, width: s.size, height: s.size * (1 + returnO * 3.5),
              borderRadius: 99, backgroundColor: "#ffffff", opacity: s.o,
              transform: `translateY(${(0.5 - seg(t, 82.1, 83.9)) * 800}px)`,
            }} />
          ))}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(circle at 50% 42%, rgba(255,220,160,.34), rgba(4,6,26,0) 55%)",
          }} />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill style={{
        background: "radial-gradient(ellipse at 50% 43%, rgba(0,0,0,0) 52%, rgba(4,10,18,.32) 100%)",
        pointerEvents: "none",
      }} />
      <div style={{ position: "absolute", left: -190, top: -150, width: 520, height: 420, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,26,34,.30), rgba(10,26,34,0) 68%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", right: -210, top: -170, width: 540, height: 430, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,26,34,.27), rgba(10,26,34,0) 68%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{
        background: onMoon
          ? "linear-gradient(180deg, rgba(90,130,200,.08), rgba(0,0,0,0) 40%, rgba(6,10,22,.14))"
          : "linear-gradient(180deg, rgba(70,110,150,.10), rgba(0,0,0,0) 42%, rgba(20,26,30,.12))",
        pointerEvents: "none",
      }} />
      <Captions t={t} />
      {fadeIn > 0 ? <AbsoluteFill style={{ backgroundColor: "#0a0e24", opacity: fadeIn }} /> : null}
      {fadeOut > 0 ? <AbsoluteFill style={{ backgroundColor: "#120e28", opacity: fadeOut * 0.55 }} /> : null}
    </AbsoluteFill>
  );
};

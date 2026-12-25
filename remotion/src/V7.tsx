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
  c.fillStyle = fg; c.textAlign = "center"; c.font = "900 92px Montserrat, sans-serif";
  c.fillText(title, w / 2, h / 2 - 6);
  c.fillStyle = "#26303e"; c.font = "800 56px Montserrat, sans-serif";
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
type Expr = "curious" | "frown" | "laugh" | "wonder" | "shock" | "happy" | "touched" | "determined" | "closed" | "calm" | "sad";
type Outfit = "shirt" | "suit" | "kakek";
type Pose = "holdBoth" | "down" | "pointUp" | "wave" | "holdFeather" | "armsUp" | "gesture" | "walkA" | "walkB" | "sit" | "think" | "shrug" | "reach" | "clap" | "release";
const POSES: Record<Pose, { l: number; r: number; legL: number; legR: number }> = {
  holdBoth: { l: -100, r: 100, legL: -9, legR: 9 },
  release: { l: -84, r: 84, legL: -11, legR: 11 },
  down: { l: -19, r: 19, legL: -9, legR: 9 },
  pointUp: { l: -28, r: 158, legL: -9, legR: 9 },
  wave: { l: -19, r: 152, legL: -9, legR: 9 },
  holdFeather: { l: -24, r: 108, legL: -9, legR: 9 },
  armsUp: { l: -150, r: 150, legL: -15, legR: 15 },
  gesture: { l: -78, r: 78, legL: -9, legR: 9 },
  walkA: { l: -46, r: 46, legL: -28, legR: 24 },
  walkB: { l: 46, r: -46, legL: 24, legR: -28 },
  sit: { l: -38, r: 38, legL: -58, legR: 58 },
  think: { l: -24, r: 128, legL: -9, legR: 9 },
  shrug: { l: -118, r: 118, legL: -11, legR: 11 },
  reach: { l: -30, r: 96, legL: -14, legR: 12 },
  clap: { l: -64, r: 64, legL: -9, legR: 9 },
};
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
function charTexture(outfit: Outfit, expr: Expr, pose: Pose, blink: boolean, holdL: string, holdR: string, mouth: number, gaze: [number, number] = [0, 0]): THREE.CanvasTexture {
  const key = ["v7", outfit, expr, pose, blink, holdL, holdR, mouth, gaze[0], gaze[1]].join("|");
  const hit = texCache.get(key); if (hit) return hit;
  const W = 1280, H = 1240; // wide canvas: held props never clip at the plane edge
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  c.translate(0, 56); // headroom: hair tufts / peci / helmet were clipped at y<0
  const cx = 640, headCy = 232, headRx = 220, headRy = 214;
  const bodyTop = 404, bodyBot = 876, bodyRx = 178;
  const p = POSES[pose];
  const skin = outfit === "kakek" ? "#dfa06e" : "#f4b183";
  const limb = (x0: number, y0: number, angDeg: number, len: number, wdt: number, col: string) => {
    const a = (angDeg * Math.PI) / 180;
    const x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len;
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo(x0 + Math.sin(a) * len * 0.55, y0 + Math.cos(a) * len * 0.55 + 7, x1, y1);
    c.lineWidth = wdt; c.lineCap = "round"; c.strokeStyle = col; c.stroke();
    return [x1, y1] as const;
  };
  const legCol = outfit === "suit" ? "#e9edf4" : INK;
  const [flx, fly] = limb(cx - 48, bodyBot - 30, p.legL, 258, outfit === "suit" ? 46 : 24, legCol);
  const [frx, fry] = limb(cx + 48, bodyBot - 30, p.legR, 258, outfit === "suit" ? 42 : 20, legCol);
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
  c.restore();
  c.beginPath(); c.ellipse(cx, (bodyTop + bodyBot) / 2, bodyRx, (bodyBot - bodyTop) / 2, 0, 0, Math.PI * 2);
  c.lineWidth = 15; c.strokeStyle = INK; c.stroke();
  const armCol = outfit === "suit" ? "#e9edf4" : INK;
  const [hlx, hly] = limb(cx - bodyRx + 16, bodyTop + 96, p.l, 312, outfit === "suit" ? 52 : 31, armCol);
  const [hrx, hry] = limb(cx + bodyRx - 16, bodyTop + 96, p.r, 312, outfit === "suit" ? 48 : 25, armCol);
  if (pose === "pointUp") limb(cx + bodyRx - 16, bodyTop + 96, p.r, 312, 44, outfit === "kakek" ? "#c98a4a" : "#17a2ae");
  if (outfit !== "suit") {
    c.fillStyle = "#fff7e0";
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx, bodyTop + 96 + i * 86, 11, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); }
    // collar
    c.beginPath(); c.moveTo(cx - 58, bodyTop + 8); c.lineTo(cx, bodyTop + 62); c.lineTo(cx + 58, bodyTop + 8);
    c.lineTo(cx + 40, bodyTop - 6); c.lineTo(cx, bodyTop + 34); c.lineTo(cx - 40, bodyTop - 6); c.closePath();
    c.fillStyle = outfit === "shirt" ? "#0b6b78" : "#5f3a1c"; c.fill(); c.lineWidth = 6; c.stroke();
  }
  // ears
  for (const sx of [-1, 1]) {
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
    // spiky hair tufts breaking the silhouette (reference grammar, original shape)
    c.fillStyle = "#241d2b";
    for (let i = 0; i < 9; i++) {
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
  // face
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
    } else if (expr === "shock" || expr === "wonder") {
      c.beginPath(); c.arc(ex, eyeY, expr === "shock" ? 31 : 25, 0, 7); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 8; c.stroke();
      c.beginPath(); c.arc(ex + sx * 3 + gaze[0] * 11, eyeY + 4 + gaze[1] * 10, 10, 0, 7); c.fillStyle = INK; c.fill();
    } else if (expr === "sad") {
      c.beginPath(); c.arc(ex + gaze[0] * 8, eyeY + 4 + gaze[1] * 7, 11, 0, 7); c.fill();
      c.beginPath(); c.lineWidth = 8; c.moveTo(ex - 24, eyeY - 16); c.quadraticCurveTo(ex, eyeY - 26, ex + 24, eyeY - 14); c.stroke();
    } else {
      c.beginPath(); c.ellipse(ex + gaze[0] * 10, eyeY + gaze[1] * 9, 12, 15, 0, 0, 7); c.fill();
    }
    c.beginPath(); c.lineWidth = 11;
    const by = eyeY - 60;
    if (expr === "frown" || expr === "determined") { c.moveTo(ex - sx * 34, by - 16); c.lineTo(ex + sx * 30, by + 13); }
    else if (expr === "shock" || expr === "wonder" || expr === "curious") { c.moveTo(ex - 34, by - 18); c.quadraticCurveTo(ex, by - 34, ex + 34, by - 18); }
    else if (expr === "sad") { c.moveTo(ex - sx * 32, by + 8); c.lineTo(ex + sx * 28, by - 14); }
    else if (expr === "touched" || expr === "happy" || expr === "laugh") { c.moveTo(ex - 32, by - 5); c.quadraticCurveTo(ex, by - 23, ex + 32, by - 5); }
    else { c.moveTo(ex - 32, by); c.lineTo(ex + 32, by - 5); }
    c.stroke();
  }
  if (outfit === "kakek") {
    c.lineWidth = 8; c.strokeStyle = INK;
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(cx + sx * eyeDx, eyeY + 3, 48, 0, 7); c.stroke(); }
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
  if (expr === "shock") { c.ellipse(cx, my + 10, 29, 40 + open, 0, 0, 7); c.fillStyle = "#7a3226"; c.fill(); c.stroke(); }
  else if (expr === "laugh") {
    c.arc(cx, my - 18, 58, Math.PI * 0.06, Math.PI * 0.94); c.closePath();
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.fillRect(cx - 44, my - 14, 88, 15);
    c.fillStyle = "#e88a7a"; c.beginPath(); c.ellipse(cx, my + 26, 30, 13, 0, 0, 7); c.fill();
  }
  else if (mouth > 0 && expr !== "frown" && expr !== "sad") {
    c.ellipse(cx, my + 7, 19 + mouth * 4, 10 + open * 0.72, 0, 0, 7);
    c.fillStyle = "#7a3226"; c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.fillRect(cx - 16, my - 1, 32, 7);
  }
  else if (expr === "happy" || expr === "touched") { c.arc(cx, my - 27, 50, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  else if (expr === "frown" || expr === "sad") { c.arc(cx, my + 46, 43, Math.PI * 1.18, Math.PI * 1.82); c.stroke(); }
  else if (expr === "wonder" || expr === "curious") { c.ellipse(cx, my + 5, 17, 21 + open * 0.5, 0, 0, 7); c.fillStyle = "#7a3226"; c.fill(); c.stroke(); }
  else if (expr === "determined") { c.moveTo(cx - 38, my + 7); c.quadraticCurveTo(cx, my - 5, cx + 38, my + 7); c.stroke(); }
  else { c.moveTo(cx - 34, my); c.quadraticCurveTo(cx, my + 14, cx + 34, my); c.stroke(); }
  if (outfit === "suit") {
    c.beginPath(); c.arc(cx, headCy + 8, headRx + 48, 0, 7);
    c.fillStyle = "rgba(165,218,255,.12)"; c.fill();
    c.lineWidth = 15; c.strokeStyle = "#e2eaf4"; c.stroke();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(cx, headCy + 8, headRx + 57, 0, 7); c.stroke();
    c.beginPath(); c.arc(cx - 104, headCy - 108, 84, Math.PI * 0.95, Math.PI * 1.45);
    c.lineWidth = 17; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke();
    c.beginPath(); c.arc(cx + 128, headCy + 96, 52, Math.PI * 0.1, Math.PI * 0.55);
    c.lineWidth = 10; c.strokeStyle = "rgba(255,255,255,.4)"; c.stroke();
  }
  for (const [hx, hy] of [[hlx, hly], [hrx, hry]]) {
    c.beginPath(); c.arc(hx, hy, outfit === "suit" ? 31 : 20, 0, 7);
    c.fillStyle = outfit === "suit" ? "#eef1f6" : skin; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    if (outfit !== "suit") { // fingers hint
      c.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx + i * 10, hy + 10); c.lineTo(hx + i * 13, hy + 34); c.stroke(); }
    }
  }
  const gripHand = (hx: number, hy: number) => {
    c.beginPath(); c.arc(hx, hy, outfit === "suit" ? 30 : 21, 0, 7);
    c.fillStyle = outfit === "suit" ? "#eef1f6" : skin; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  };
  if (holdL === "hammer") { drawHammerShape(c, hlx + 4, hly - 30, 1.02, -0.2); gripHand(hlx, hly); }
  if (holdR === "feather") { drawFeatherShape(c, hrx - 2, hry + 20, 258, 0.32); gripHand(hrx, hry); }
  if (holdL === "feather") { drawFeatherShape(c, hlx + 2, hly + 20, 248, -0.3); gripHand(hlx, hly); }
  if (pose === "pointUp") { // extended index finger so the point reads at phone size
    c.beginPath(); c.moveTo(hrx, hry); c.lineTo(hrx + 16, hry - 62);
    c.lineWidth = 17; c.lineCap = "round"; c.strokeStyle = skin; c.stroke();
    c.lineWidth = 5; c.strokeStyle = INK;
    c.beginPath(); c.moveTo(hrx - 9, hry - 8); c.lineTo(hrx + 7, hry - 60); c.stroke();
    c.beginPath(); c.moveTo(hrx + 10, hry - 4); c.lineTo(hrx + 25, hry - 58); c.stroke();
    gripHand(hrx, hry);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  texCache.set(key, tex);
  return tex;
}
const featherTexture = () => makeTex("feather-eagle-r2", 768, 1536, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  const rachisX = (y: number) => 404 - 54 * Math.pow(y / h, 1.35) + 18 * Math.sin(y / h * Math.PI);
  const widthAt = (y: number, side: number) => {
    const u = Math.min(1, Math.max(0, (y - 42) / 1280));
    const belly = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.82);
    return (side < 0 ? 16 + 168 * belly : 22 + 292 * belly) * (1 - 0.18 * u);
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
  base.addColorStop(0, "#1c110a"); base.addColorStop(0.28, "#382116");
  base.addColorStop(0.55, "#5b3a24"); base.addColorStop(0.76, "#8a6a48");
  base.addColorStop(0.9, "#d8c6a4"); base.addColorStop(1, "#fffaf0");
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
  // curved tapered rachis/quill with a warm highlight
  for (let y = 46; y < 1492; y += 18) {
    const u = y / h, wd = 3 + Math.pow(u, 1.7) * 15;
    c.strokeStyle = u > 0.82 ? "#f3e5c9" : u > 0.48 ? "#9a764e" : "#54351f";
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
    map: leafTex(), color: "#d2e8c4", transparent: true, alphaTest: 0.32, side: THREE.DoubleSide, roughness: 1,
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
function Dust({ p, u, col = "#cbb59a", n = 26 }: { p: V3t; u: number; col?: string; n?: number }) {
  if (u <= 0 || u >= 1) return null;
  return (
    <group position={p}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(i + 7) * Math.PI * 2, d = (0.25 + rnd(i + 20) * 1.35) * easeOut(u);
        const y = Math.sin(u * Math.PI) * (0.22 + rnd(i + 40) * 0.85);
        return (
          <mesh key={i} position={[Math.cos(a) * d, y, Math.sin(a) * d * 0.62]} scale={0.55 + u * 1.7}>
            <sphereGeometry args={[0.12 + rnd(i + 60) * 0.14, 9, 7]} />
            <meshStandardMaterial color={col} transparent opacity={0.72 * (1 - u)} roughness={1} depthWrite={false} />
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
      {seed % 2 === 0 && <Glow p={[-1.35, 1.95, 2.15]} s={2.6} o={0.62} />}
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
  return (
    <lineSegments geometry={geo} position={[0, off, 0]}>
      <lineBasicMaterial color="#cfe2f2" transparent opacity={0.13} />
    </lineSegments>
  );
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
            <meshBasicMaterial color="#dfeaf2" transparent opacity={0.5 * (1 - u)} depthWrite={false} />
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
      <SkyDome cx={0} stops={[[0, "#1d3d63"], [0.42, "#3d6584"], [0.68, "#7593a4"], [0.86, "#b7c2b8"], [1, "#f2d5a8"]]} />
      <Stars cx={0} n={170} seed={5} />
      <Sp p={[-21, 3.4, -38]} r={2.0} col="#ffe3b8" emissive="#ffb066" ei={2.2} />
      <Glow p={[-19, 4.2, -36]} s={15} o={0.75} />
      <group position={[19.5, 13.6, -30]}>
        <Sp p={[0, 0, 0]} r={3.15} col="#f8f2e2" emissive="#efe6cc" ei={1.35} tex={regolithTex()} />
        <Glow p={[0, 0, 1.2]} s={9.5} o={0.65} />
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
      <Tree p={[-8.1, 0, -1.6]} s={1.1} col="#35704a" seed={8} />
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
        <B p={[0, 0, 0]} s={[1.58, 2.12, 0.07]} col="#ffdf9e" emissive="#ffb84d" ei={1.35} />
        <B p={[-0.4, 0.15, 0.05]} s={[0.55, 1.8, 0.03]} col="#fff3d8" emissive="#ffcf8a" ei={0.6} />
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
      <SkyDome cx={0} stops={[[0, "#07122c"], [0.52, "#16294e"], [0.84, "#38557e"], [1, "#6d84a8"]]} />
      <Stars cx={0} n={420} seed={9} />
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
        <mesh key={i} position={[-4.1 + i * 0.66, 0.035, 3.1 - i * 0.34 + (i % 2 ? 0.24 : -0.24)]} rotation={[-Math.PI / 2, 0, 0.55]} scale={[0.72, 1.25, 1]}>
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
      {/* floating dust motes */}
      {Array.from({ length: 24 }).map((_, i) => {
        const x = -11 + rnd(i + 401) * 22 + Math.sin(t * 0.24 + i) * 0.7;
        const y = 0.3 + rnd(i + 431) * 3.6 + Math.sin(t * 0.4 + i * 2.2) * 0.22;
        const z = -8 + rnd(i + 461) * 12;
        return <Glow key={i} p={[x, y, z]} s={0.16 + rnd(i) * 0.14} o={0.35} />;
      })}
    </group>
  );
}

/* ============ actors & props ============ */
function Actor({ outfit, expr, pose, p, h = 2.8, camX, camZ, blink, holdL = "", holdR = "", bob = 0, lean = 0, squash = 1, mouth = 0, shadowLen = 1, gaze = [0, 0] }:
  { outfit: Outfit; expr: Expr; pose: Pose; p: V3t; h?: number; camX: number; camZ: number; blink: boolean;
    holdL?: string; holdR?: string; bob?: number; lean?: number; squash?: number; mouth?: number; shadowLen?: number; gaze?: [number, number] }) {
  const tex = charTexture(outfit, expr, pose, blink, holdL, holdR, mouth, gaze);
  const ry = Math.atan2(camX - p[0], camZ - p[2]);
  const w = h * (1280 / 1240);
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, lean]} scale={[2 - squash > 1.12 ? 1.12 : 2 - squash, squash, 1]}>
      <mesh position={[0, h / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0.34 * shadowLen, 0.035 - bob, 0.1]} rotation={[-Math.PI / 2, 0, 0.5]} scale={[shadowLen, 1, 1]}>
        <circleGeometry args={[w * 0.36, 24]} />
        <meshBasicMaterial color="#100c1c" transparent opacity={0.4} depthWrite={false} />
      </mesh>
    </group>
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
  const steel = { map: steelTex(), bumpMap: steelTex(), bumpScale: 0.1, color: "#c7d0da", roughness: 0.4, metalness: 0.82 };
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
function Feather3D({ p, rot = [0, 0, 0], s = 1 }: { p: V3t; rot?: V3t; s?: number }) {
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
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.0065, 8);
  }, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <group position={[0, 0.27, 0]}>
        <mesh geometry={vaneGeo} castShadow>
          <meshStandardMaterial map={featherTexture()} alphaTest={0.035} side={THREE.DoubleSide}
            roughness={0.86} metalness={0} emissive="#3a2415" emissiveIntensity={0.3} />
        </mesh>
        <mesh geometry={rachisGeo} castShadow>
          <meshStandardMaterial color="#b99b72" roughness={0.62} emissive="#4a3018" emissiveIntensity={0.12} />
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

/* ============ shots: 33 shots (V5: 33->retimed), safe framing (subject left-of-centre, caption zone clear) ============ */
type Shot = { a: number; b: number; p0: V3t; p1: V3t; l0: V3t; l1: V3t; fov: number; roll?: number };
const E = (x: number, y: number, z: number): V3t => [x, y, z];
const M = (x: number, y: number, z: number): V3t => [MX + x, y, z];
const BASE_SHOTS: Shot[] = [
  { a: 0, b: 3.4, p0: E(4.35, 1.25, 8.9), p1: E(3.95, 1.45, 8.35), l0: E(-0.25, 2.05, 0.55), l1: E(-0.15, 2.05, 0.6), fov: 48, roll: 0.03 },
  { a: 3.4, b: 6.6, p0: E(1.9, 2.75, 9.0), p1: E(1.6, 2.6, 8.2), l0: E(0.25, 2.3, 0.85), l1: E(0.3, 2.38, 0.85), fov: 44 },
  { a: 6.6, b: 9.2, p0: E(-3.7, 3.05, 9.3), p1: E(-3.35, 2.9, 8.6), l0: E(0.55, 2.45, 0.7), l1: E(0.6, 2.42, 0.7), fov: 43, roll: -0.03 },
  // Earth release beat: single unbroken shot, props leave the hands at 9.6
  { a: 9.2, b: 11.0, p0: E(3.4, 2.25, 8.5), p1: E(3.0, 1.95, 7.9), l0: E(-0.1, 2.0, 0.9), l1: E(-0.15, 1.55, 1.0), fov: 45, roll: 0.04 },
  { a: 11.0, b: 12.4, p0: E(-4.9, 1.9, 9.4), p1: E(-4.4, 1.7, 8.6), l0: E(-0.1, 1.5, 1.1), l1: E(-0.15, 1.35, 1.2), fov: 43 },
  // insert: hammer on the ground + feather still airborne, nothing cropped
  { a: 12.4, b: 14.0, p0: E(-3.6, 3.1, 7.8), p1: E(-3.4, 2.95, 7.4), l0: E(0.05, 1.15, 1.2), l1: E(0.08, 1.12, 1.22), fov: 44, roll: -0.04 },
  { a: 14.0, b: 17.2, p0: E(3.4, 2.8, 7.6), p1: E(3.05, 2.5, 6.9), l0: E(0.4, 2.4, 1.15), l1: E(0.5, 2.05, 1.2), fov: 40 },
  // close-ups pulled back ~25% so heads are never cropped at the top
  { a: 17.2, b: 20.6, p0: E(-0.85, 3.05, 5.5), p1: E(-0.6, 2.92, 4.9), l0: E(-0.05, 2.55, 0.85), l1: E(-0.02, 2.52, 0.85), fov: 42, roll: -0.025 },
  { a: 20.6, b: 23.0, p0: E(1.05, 2.4, 3.6), p1: E(1.25, 2.3, 3.15), l0: E(2.78, 2.1, -1.0), l1: E(2.8, 2.08, -1.0), fov: 42 },
  // Bimo fully in frame (was cut in half at the left edge)
  { a: 23.0, b: 25.6, p0: E(3.9, 2.55, 7.4), p1: E(3.55, 2.42, 6.85), l0: E(0.15, 2.0, 0.3), l1: E(0.28, 1.98, 0.25), fov: 44 },
  { a: 25.6, b: 27.8, p0: E(-3.6, 2.75, 8.4), p1: E(-3.15, 2.55, 7.7), l0: E(0.6, 2.0, 0.2), l1: E(0.75, 1.95, 0.2), fov: 46 },
  // PROOF retime (audit malam): question CU held to 29.8, pre-point two-shot
  // 29.8-31.0 (Kakek still seated), pointing starts with his voice at 31.0.
  // V8 framing fix: pulled back so the gesture hands stay inside the frame
  // at 29.3 (proof inherited both hands cut off); timing/beat unchanged.
  { a: 27.8, b: 29.8, p0: E(0.95, 3.0, 7.55), p1: E(0.72, 2.9, 6.95), l0: E(-0.05, 2.4, 0.85), l1: E(0.0, 2.45, 0.85), fov: 42 },
  { a: 29.8, b: 31.0, p0: E(-2.9, 1.25, 10.2), p1: E(-2.75, 1.35, 9.85), l0: E(1.6, 3.45, -0.9), l1: E(1.65, 3.5, -0.92), fov: 48, roll: 0.025 },
  // Kakek points at the Moon: two explicit angles, Moon disc clear of trees in both
  { a: 31.0, b: 32.6, p0: E(-2.65, 1.42, 9.6), p1: E(-2.4, 1.58, 9.05), l0: E(1.7, 3.55, -0.95), l1: E(1.8, 3.65, -0.98), fov: 48, roll: 0.025 },
  { a: 32.6, b: 34.1, p0: E(-1.7, 1.05, 9.0), p1: E(-1.45, 1.2, 8.5), l0: E(1.8, 3.6, -0.95), l1: E(1.9, 3.7, -1.0), fov: 47, roll: -0.02 },
  // wide held through "Di sana..." (subdivided into moving sub-shots)
  // V8 framing fix: closer/lower than proof wide so Bimo+Kakek read larger
  // and the dark road foreground shrinks at 35.5; timing/beat unchanged.
  { a: 34.1, b: 37.9, p0: E(6.3, 3.6, 11.4), p1: E(5.4, 3.2, 10.3), l0: E(0.3, 2.2, -0.7), l1: E(1.0, 2.75, -1.15), fov: 49 },
  // close-up: eyes close at 37.9 ("Malam itu..."), push-in to transition start
  { a: 37.9, b: 38.8, p0: E(0.5, 3.0, 5.2), p1: E(0.3, 2.85, 4.4), l0: E(-0.05, 2.6, 0.85), l1: E(-0.1, 2.65, 0.8), fov: 42 },
  { a: 38.8, b: 42.8, p0: E(0.3, 2.85, 4.4), p1: M(-7.8, 5.4, 15.4), l0: E(-0.1, 2.65, 0.8), l1: M(-0.8, 1.8, -0.5), fov: 47 },
  { a: 42.8, b: 45.5, p0: M(-5.2, 2.0, 9.3), p1: M(-4.65, 2.15, 8.7), l0: M(0.1, 2.0, -0.55), l1: M(0.0, 1.95, -0.45), fov: 48, roll: -0.03 },
  { a: 45.5, b: 48.0, p0: M(-3.6, 2.75, 8.4), p1: M(-3.25, 2.6, 7.75), l0: M(-0.15, 2.15, 0.15), l1: M(-0.15, 2.12, 0.15), fov: 43 },
  { a: 48.0, b: 50.5, p0: M(3.6, 2.75, 8.4), p1: M(3.25, 2.6, 7.75), l0: M(0.15, 2.15, 0.15), l1: M(0.15, 2.12, 0.15), fov: 43 },
  { a: 50.5, b: 52.8, p0: M(0.55, 2.65, 5.9), p1: M(0.38, 2.52, 5.25), l0: M(-0.08, 2.25, 0.1), l1: M(-0.08, 2.22, 0.1), fov: 42 },
  // Moon countdown + release: cut before the release, never during it (54.6)
  { a: 52.8, b: 54.2, p0: M(-3.4, 2.5, 7.6), p1: M(-3.15, 2.4, 7.1), l0: M(-0.1, 2.1, 0.2), l1: M(-0.1, 2.05, 0.25), fov: 44, roll: 0.03 },
  { a: 54.2, b: 55.4, p0: M(-4.6, 2.3, 8.8), p1: M(-4.3, 2.15, 8.3), l0: M(-0.1, 2.0, 0.3), l1: M(-0.1, 1.85, 0.35), fov: 45, roll: -0.03 },
  // descent side by side at equal height, camera tracking down with the props
  { a: 55.4, b: 56.9, p0: M(3.9, 2.55, 7.7), p1: M(3.65, 2.25, 7.3), l0: M(-0.1, 1.85, 0.4), l1: M(-0.1, 1.55, 0.45), fov: 45 },
  { a: 56.9, b: 58.4, p0: M(-3.9, 2.0, 7.5), p1: M(-3.65, 1.7, 7.1), l0: M(-0.1, 1.5, 0.45), l1: M(-0.1, 1.15, 0.5), fov: 45, roll: 0.035 },
  { a: 58.4, b: 59.55, p0: M(2.95, 1.3, 6.5), p1: M(2.75, 1.1, 6.15), l0: M(-0.1, 1.05, 0.5), l1: M(-0.1, 0.8, 0.55), fov: 44 },
  // landing isolated: low, close to the touchdown point, dust at 59.9
  { a: 59.55, b: 60.9, p0: M(-2.65, 0.88, 5.5), p1: M(-2.45, 0.8, 5.1), l0: M(0.05, 0.55, 0.55), l1: M(0.05, 0.5, 0.55), fov: 44, roll: -0.03 },
  { a: 60.9, b: 62.6, p0: M(-4.3, 1.1, 7.4), p1: M(-3.9, 1.0, 6.8), l0: M(-0.05, 1.0, 0.55), l1: M(-0.05, 0.95, 0.55), fov: 44, roll: -0.04 },
  { a: 62.6, b: 64.8, p0: M(-0.65, 2.62, 4.9), p1: M(-0.45, 2.52, 4.45), l0: M(-0.08, 2.25, 0.1), l1: M(-0.08, 2.22, 0.1), fov: 42 },
  { a: 64.8, b: 68.2, p0: M(4.5, 2.9, 9.2), p1: M(4.05, 2.7, 8.5), l0: M(-0.3, 1.65, 0.3), l1: M(-0.3, 1.6, 0.3), fov: 46 },
  { a: 68.2, b: 71.0, p0: M(-5.2, 3.1, 9.7), p1: M(-4.65, 2.9, 9.0), l0: M(0.2, 1.75, -0.4), l1: M(0.2, 2.0, -0.4), fov: 48 },
  { a: 71.0, b: 74.2, p0: M(0.72, 2.6, 6.1), p1: M(0.52, 2.5, 5.5), l0: M(-0.08, 2.3, 0.1), l1: M(-0.25, 2.55, 0), fov: 42, roll: 0.03 },
  { a: 74.2, b: 76.4, p0: M(-3.2, 2.4, 7.8), p1: M(-2.85, 2.3, 7.2), l0: M(0.4, 1.8, -0.6), l1: M(0.6, 1.8, -0.8), fov: 44 },
  // Apollo beat without the easel: Bimo with lander, then Bimo with flag
  { a: 76.4, b: 78.0, p0: M(-4.4, 2.65, 8.8), p1: M(-4.1, 2.5, 8.3), l0: M(1.3, 1.85, -1.3), l1: M(1.45, 1.82, -1.4), fov: 45 },
  { a: 78.0, b: 79.6, p0: M(4.9, 2.25, 8.0), p1: M(4.55, 2.12, 7.5), l0: M(-0.7, 1.75, -0.9), l1: M(-0.85, 1.72, -1.0), fov: 44 },
  { a: 79.6, b: 82.8, p0: M(6.9, 4.4, 13.0), p1: M(6.0, 3.9, 11.8), l0: M(-0.5, 1.8, -1.3), l1: M(-0.3, 1.8, -1.1), fov: 50 },
  { a: 82.8, b: 85.6, p0: E(0.5, 2.55, 9.0), p1: E(0.1, 2.42, 8.4), l0: E(-0.55, 1.95, 0.5), l1: E(-0.7, 1.92, 0.55), fov: 44 },
  // jar on the window sill, two explicit angles
  { a: 85.6, b: 87.0, p0: E(-2.15, 1.62, 5.1), p1: E(-2.35, 1.56, 4.75), l0: E(-4.25, 1.18, 0.95), l1: E(-4.32, 1.16, 0.97), fov: 40 },
  { a: 87.0, b: 88.2, p0: E(-2.9, 2.0, 4.5), p1: E(-3.05, 1.94, 4.2), l0: E(-4.35, 1.22, 0.97), l1: E(-4.38, 1.2, 0.98), fov: 40, roll: 0.03 },
  { a: 88.2, b: 90.2, p0: E(-2.3, 2.75, 9.8), p1: E(-2.0, 2.62, 9.2), l0: E(0.55, 1.9, 0.0), l1: E(0.62, 1.87, 0.0), fov: 46 },
  // final shot: Bimo's happy face, jar/window behind him
  { a: 90.2, b: 91.5, p0: E(-0.05, 2.4, 5.1), p1: E(-0.22, 2.34, 4.7), l0: E(-1.05, 2.22, 0.65), l1: E(-1.05, 2.2, 0.65), fov: 42 },
];
// Pacing: subdivide long shots into ~1.1-1.5 s sub-shots, each with a real
// camera-angle change (orbit around the look target + height + dolly), so the
// camera always moves and cuts land on new angles. Beat shots that must not
// be broken (releases, pointing, transition, landing, jar, finale) are
// explicit above and listed here by start time.
const NO_SPLIT = new Set([9.2, 12.4, 31.0, 32.6, 38.8, 52.8, 54.2, 55.4, 56.9, 58.4, 59.55, 76.4, 78.0, 85.6, 87.0, 90.2]);
const SHOTS: Shot[] = (() => {
  const out: Shot[] = [];
  const orbit = [0, 0.11, -0.1, 0.08, -0.12, 0.1];
  const height = [0, 0.26, -0.22, 0.32, -0.24, 0.18];
  const dolly = [1, 0.93, 1.07, 0.96, 1.05, 0.94];
  let gi = 0;
  for (const sh of BASE_SHOTS) {
    const dur = sh.b - sh.a;
    const n = NO_SPLIT.has(sh.a) || dur <= 2.0 ? 1 : Math.ceil(dur / 1.5);
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n;
      const at = (p: V3t, q: V3t, u: number): V3t => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
      let p0 = at(sh.p0, sh.p1, u0), p1 = at(sh.p0, sh.p1, u1);
      const l0 = at(sh.l0, sh.l1, u0), l1 = at(sh.l0, sh.l1, u1);
      if (i > 0) {
        const k = gi % orbit.length;
        const vary = (p: V3t, l: V3t): V3t => {
          const dx = (p[0] - l[0]) * dolly[k], dz = (p[2] - l[2]) * dolly[k];
          const ca = Math.cos(orbit[k]), sa = Math.sin(orbit[k]);
          return [l[0] + dx * ca - dz * sa, Math.max(0.55, p[1] + height[k]), l[2] + dx * sa + dz * ca];
        };
        p0 = vary(p0, l0); p1 = vary(p1, l1);
      }
      out.push({
        a: sh.a + dur * u0, b: sh.a + dur * u1, p0, p1, l0, l1, fov: sh.fov,
        roll: (sh.roll ?? 0.012) * (i % 2 ? -1 : 1),
      });
      gi++;
    }
  }
  return out;
})();
function camAt(t: number) {
  if (t >= 38.8 && t < 42.8) {
    const ul2 = seg(t, 38.8, 42.8); const u = 0.6 * ul2 + 0.4 * smooth(ul2);
    const A: V3t = [0.3, 2.85, 4.4], C: V3t = [58, 9.5, 13.5], Bv: V3t = [MX - 7.8, 5.4, 15.4];
    const q = (a: number, c: number, b: number) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c + u * u * b;
    return {
      pos: [q(A[0], C[0], Bv[0]), q(A[1], C[1], Bv[1]), q(A[2], C[2], Bv[2])] as V3t,
      look: [lerp(-0.1, MX - 0.9, u), lerp(2.65, 1.8, u) + Math.sin(u * Math.PI) * 2.2, lerp(0.8, -0.5, u)] as V3t,
      fov: 47 + Math.sin(u * Math.PI) * 7, roll: Math.sin(u * Math.PI) * 0.05,
    };
  }
  const s = SHOTS.find((sh) => t >= sh.a && t < sh.b) ?? SHOTS[SHOTS.length - 1];
  // V7: velocity-continuous easing. V6 smooth() had zero velocity at every
  // sub-shot start/end (pulse-stop-pulse = terhentak). Blend keeps speed
  // between 0.72x and ~1.14x of mean, never stopping inside a shot.
  const ul = seg(t, s.a, s.b);
  const u = 0.72 * ul + 0.28 * smooth(ul);
  const hand = 0.006;
  const pos: V3t = [
    lerp(s.p0[0], s.p1[0], u) + Math.sin(t * 0.9) * hand,
    lerp(s.p0[1], s.p1[1], u) + Math.sin(t * 1.15 + 1) * hand * 0.7,
    lerp(s.p0[2], s.p1[2], u),
  ];
  const look: V3t = [lerp(s.l0[0], s.l1[0], u), lerp(s.l0[1], s.l1[1], u), lerp(s.l0[2], s.l1[2], u)];
  return { pos, look, fov: s.fov, roll: s.roll ?? 0.012 };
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
const KEYWORDS = new Set(["palu", "palunya", "bulu", "bulunya", "gravitasi", "udara", "udaranya", "bulan", "lepas!", "sama", "seperenam", "apollo", "david", "scott", "seri", "antariksa", "geologi", "elang", "hujan"]);
type Cap = { a: number; b: number; words: string[] };
const CAPS: Cap[] = (() => {
  const out: Cap[] = [];
  for (const [a, b, text] of SENT) {
    const words = text.split(" ");
    const chunks: string[][] = [];
    for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3));
    if (chunks.length > 1 && chunks[chunks.length - 1].length === 1) {
      chunks[chunks.length - 1].unshift(chunks[chunks.length - 2].pop()!);
    }
    const total = words.join(" ").length;
    let cur = a;
    chunks.forEach((ch, i) => {
      const dur = ((b - a) * ch.join(" ").length) / total;
      out.push({ a: cur, b: i === chunks.length - 1 ? b : cur + dur, words: ch });
      cur += dur;
    });
  }
  return out;
})();
function Captions({ t }: { t: number }) {
  const cap = CAPS.find((cp) => t >= cp.a && t < cp.b);
  if (!cap) return null;
  const pop = 0.93 + 0.07 * easeOut(seg(t, cap.a, cap.a + 0.13));
  return (
    <div style={{
      position: "absolute", left: 54, right: 154, bottom: 302, display: "flex", justifyContent: "center",
      fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: 56, letterSpacing: 0.2,
      transform: `scale(${pop})`, pointerEvents: "none", textAlign: "center",
    }}>
      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", justifyContent: "center", textShadow: "3px 0 0 #14101e,-3px 0 0 #14101e,0 3px 0 #14101e,0 -3px 0 #14101e,3px 3px 0 #14101e,-3px -3px 0 #14101e,3px -3px 0 #14101e,-3px 3px 0 #14101e,0 8px 18px rgba(0,0,0,.6)" }}>
        {cap.words.map((w, i) => {
          const wi = Math.min(cap.words.length - 1, Math.floor((Math.max(0, t - cap.a - 0.07) / Math.max(0.01, cap.b - cap.a)) * cap.words.length));
          const cur = i === wi;
          return (
            <span key={i} style={{
              color: cur || KEYWORDS.has(w.toLowerCase()) ? "#ffd23e" : "#ffffff",
              opacity: i < wi ? 0.82 : 1,
              display: "inline-block",
              transform: cur ? "translateY(-3px) scale(1.06)" : "none",
            }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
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
  const speaking = (a: number, b: number) => (t >= a && t < b ? (Math.sin(t * 17) > 0.25 ? 2 : Math.sin(t * 17) > -0.45 ? 1 : 0) : 0);

  // Earth acting. Shoe soles sit ~0.13 above the actor origin, terrace top is
  // y=0.33 and stool top y=0.92, so Bimo's origin goes 0.20 -> 0.78 (feet
  // touch the stool, no floating).
  const climb = smooth(seg(t, 3.4, 4.6)); // onto stool
  const bimoY = 0.2 + climb * 0.58;
  const bimoExpr: Expr =
    t < 14.0 ? "curious" : t < 17.2 ? "wonder" : t < 20.6 ? "determined" : t < 25.6 ? "curious" :
    t < 27.8 ? "wonder" : t < 31.0 ? "curious" : t < 37.9 ? "wonder" : t < 38.8 ? "closed" : "curious";
  const bimoPose: Pose =
    t < 3.4 ? "down" : t < 9.6 ? "holdBoth" : t < 10.5 ? "release" : t < 12.4 ? "gesture" : t < 17.2 ? "down" :
    t < 20.6 ? "shrug" : t < 25.6 ? "down" : t < 27.8 ? "think" :
    t < 29.8 ? "gesture" : "down";
  // eyelines: Bimo looks at Kakek / the feather / up at the Moon, not the lens
  const bimoGaze: [number, number] =
    t >= 31.0 && t < 37.9 ? [0.85, -1] : t >= 17.2 && t < 20.6 ? [1, -0.15] :
    t >= 14.0 && t < 17.2 ? [0.7, -0.3] : t >= 29.0 && t < 31.0 ? [0.85, -0.2] :
    t >= 25.6 && t < 29.0 ? [0.6, 0.25] : [0, 0];
  const kakekExpr: Expr = t < 21.9 ? "calm" : t < 25.9 ? "laugh" : t < 35.0 ? "happy" : "touched";
  const kakekPose: Pose = t < 23.0 ? "sit" : t < 25.6 ? "gesture" : t < 31.0 ? "sit" : t < 35.9 ? "pointUp" : t < 37.9 ? "gesture" : "sit";
  const kakekGaze: [number, number] =
    t >= 31.0 && t < 37.9 ? [0.85, -1] : t >= 20.6 && t < 31.0 ? [-1, 0] : [0, 0];
  const bimoSquash = 1 + Math.sin(t * 2.1) * 0.012 - (t > 9.4 && t < 9.9 ? Math.sin(seg(t, 9.4, 9.9) * Math.PI) * 0.05 : 0);

  // Earth props: 3D props start exactly at the hands (hand world ~ (±1.11,
  // 2.35) on the stool) at the 9.6 release; hands open/lower right after.
  const hFall = seg(t, 9.6, 10.45);
  const hammerEY = lerp(2.63, 0.55, hFall * hFall) + (t > 10.45 ? Math.abs(Math.sin((t - 10.45) * 9)) * 0.1 * Math.exp(-(t - 10.45) * 3.6) : 0);
  const hammerEX = lerp(-1.04, -1.18, easeOut(hFall));
  const featherFall = easeOut(seg(t, 9.6, 27.5));
  const featherEY = t < 27.5 ? lerp(2.63, 0.95, featherFall) : lerp(0.95, 0.52, smooth(seg(t, 27.5, 29.2)));
  const featherEX = 1.04 + Math.sin(t * 1.55) * 0.3 * seg(t, 9.6, 10.6) * (t < 27.5 ? 1 - featherFall * 0.6 : 0.1) + smooth(seg(t, 27.5, 29.2)) * 0.42;
  const featherERotZ = t < 28.0 ? Math.sin(t * 1.85) * 0.4 : lerp(Math.sin(28.0 * 1.85) * 0.4, 1.42, smooth(seg(t, 28.0, 29.2)));

  // Moon acting: walk 42.8-44.6, holding both props from 44.6
  const walkU = seg(t, 42.8, 44.6);
  const moonX = lerp(-1.6, 0, smooth(walkU));
  const hopU = seg(t, 71.6, 73.9);
  const hopY = t >= 71.6 && t <= 73.9 ? Math.sin(hopU * Math.PI) * 1.25 : 0;
  const moonExpr: Expr =
    t < 50.5 ? "curious" : t < 55.4 ? "determined" : t < 62.6 ? "wonder" : t < 64.8 ? "shock" :
    t < 74.2 ? "happy" : t < 79.6 ? "touched" : "happy";
  const moonPose: Pose =
    t < 44.6 ? (Math.floor(t / 0.42) % 2 ? "walkA" : "walkB") :
    t < 52.8 ? "holdBoth" : t < 54.05 ? "armsUp" : t < 54.9 ? "release" : t < 62.6 ? "down" :
    t < 64.8 ? "armsUp" : t < 71.0 ? "gesture" : t < 74.2 ? "armsUp" :
    t < 76.4 ? "down" : t < 79.6 ? "gesture" : "wave";
  const moonGaze: [number, number] =
    t >= 54.6 && t < 62.6 ? [0, 0.85] : t >= 76.4 && t < 79.6 ? [0.5, -0.5] : [0, 0];
  const moonBob = t < 44.6 ? Math.abs(Math.sin(t * 7.4)) * 0.09 : Math.sin(t * 1.5) * 0.02;
  // Moon props: start at the raised hands (~(±0.82, 1.96)) at 54.6, then fall
  // side by side at exactly the same height (no feather offset) to 59.9.
  const mFall = seg(t, 54.05, 59.35);
  const mFallY = lerp(2.08, 0.42, Math.pow(mFall, 1.6)) + (t > 59.35 ? Math.abs(Math.sin((t - 59.35) * 8)) * 0.05 * Math.exp(-(t - 59.35) * 4) : 0);
  const featherMY = mFallY; // V7: exactly level with hammer from release
  const propMX = lerp(1.14, 1.34, smooth(mFall));
  const settle = smooth(seg(t, 59.35, 59.85));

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
  const transU = 0.6 * transUl + 0.4 * smooth(transUl);
  const flyP: V3t = [
    lerp(0, MX - 1.6, transU),
    lerp(0.78, -0.13, transU) + Math.sin(transU * Math.PI) * 3.1,
    lerp(0.9, 0.1, transU),
  ];
  // return transition: star/fade overlay masks the 82.8 cut, subject visible
  const returnO = Math.pow(Math.sin(seg(t, 82.1, 83.9) * Math.PI), 1.6) * 0.55;

  const transO = Math.pow(Math.sin(seg(t, 38.8, 42.8) * Math.PI), 2.4) * 0.52;
  const fadeIn = 1 - seg(t, 0, 0.5), fadeOut = seg(t, 90.6, 91.5);
  const starsOverlay = useMemo(
    () => Array.from({ length: 150 }).map((_, i) => ({
      left: `${rnd(i + 501) * 100}%`, top: `${rnd(i + 601) * 100}%`,
      size: 2 + rnd(i + 701) * 4, o: 0.45 + rnd(i + 801) * 0.55,
    })), []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1826" }}>
      <ThreeCanvas width={1080} height={1920} shadows="basic"
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.54 }}
        camera={{ fov: 47, near: 0.1, far: 300, position: [0, 2.4, 8] }}>
        <CameraRig t={t} />
        <fog attach="fog" args={[onMoon ? "#1d3050" : "#496a82", 20, 90]} />
        <ambientLight intensity={onMoon ? 0.78 : 0.88} color={onMoon ? "#c4d4f2" : "#bcd0e2"} />
        <hemisphereLight args={[onMoon ? "#a8c2e8" : "#9fc0d8", onMoon ? "#454e5e" : "#3a4a42", onMoon ? 0.64 : 0.7]} />
        <directionalLight
          position={onMoon ? [MX - 20, 17, 11] : [-17, 10, 8]}
          intensity={onMoon ? 4.9 : 3.9}
          color={onMoon ? "#f2f6ff" : "#ffd9ae"}
          castShadow
          shadow-mapSize={[640, 640]}
          shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={17} shadow-camera-bottom={-17}
          shadow-bias={-0.0004}
        />
        <directionalLight position={onMoon ? [MX + 14, 6, 14] : [13, 5, 12]} intensity={onMoon ? 0.62 : 0.82} color={onMoon ? "#8fb0e0" : "#7fa8c8"} />
        
        {t < 41.4 || t >= 82.8 ? <EarthSet t={t} /> : null}
        {t >= 38.8 && t < 83.4 ? <MoonSet t={t} /> : null}
        <Foreground t={t} onMoon={onMoon} />

        {t < 38.8 || t >= 82.8 ? (
          <Actor outfit="shirt"
            expr={t >= 82.8 ? (t < 85.6 ? "touched" : "happy") : bimoExpr}
            pose={t >= 82.8 ? (t < 85.6 ? "holdFeather" : t < 88.2 ? "down" : t < 90.2 ? "clap" : "wave") : bimoPose}
            p={t >= 82.8 ? [-1.02, 0.2, 0.65] : [0, bimoY, 0.9]}
            h={2.86} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink}
            holdL=""
            holdR={t >= 82.8 && t < 85.6 ? "feather" : ""}
            bob={Math.sin(t * 1.9) * 0.008} squash={bimoSquash}
            lean={t >= 31.0 && t < 35.9 ? -0.07 : 0}
            gaze={t >= 82.8 ? (t < 88.2 ? [-0.8, -0.1] : [0, 0]) : bimoGaze}
            mouth={speaking(18.26, 21.85) || speaking(29.03, 30.85)} shadowLen={1.15} />
        ) : null}
        {t < 41.4 || t >= 82.8 ? (
          <Actor outfit="kakek" expr={t >= 82.8 ? "touched" : kakekExpr} pose={t >= 82.8 ? "sit" : kakekPose}
            p={[2.85, 0.43, -1.0]} h={2.52} camX={cam.pos[0]} camZ={cam.pos[2]} blink={!blink}
            lean={t >= 31.0 && t < 35.9 ? -0.04 : 0}
            gaze={t >= 82.8 ? [-0.8, 0] : kakekGaze}
            mouth={speaking(21.96, 25.85) || speaking(31.04, 34.8) || speaking(34.95, 37.62)} shadowLen={1.1} />
        ) : null}
        {t >= 38.8 && t < 42.8 ? (
          <Actor outfit={t < 40.85 ? "shirt" : "suit"}
            expr={t < 41.35 ? "closed" : "wonder"}
            pose={t < 41.35 ? "down" : "gesture"}
            p={flyP} h={2.9 + Math.sin(transU * Math.PI) * 0.95} camX={cam.pos[0]} camZ={cam.pos[2]} blink={false}
            bob={Math.sin(t * 2.2) * 0.05}
            lean={Math.sin(transU * Math.PI) * -0.08}
            gaze={t < 41.35 ? [0, 0] : [0, 0.4]} shadowLen={0.6} />
        ) : null}
        {t >= 3.2 && t < 38.8 ? (
          <>
            {/* V7: SAME Hammer3D/Feather3D in the hands before release and
                falling after it — no asset swap at 9.6. Hand world ~(+-1.04,
                bimoY+1.85); release starts exactly there. */}
            <Hammer3D p={[t < 9.6 ? -1.04 : hammerEX, t < 9.6 ? bimoY + 1.85 : hammerEY, 1.28]} rot={[0.15, -0.32, lerp(-0.18, 1.34, easeOut(hFall))]} s={0.68} />
            <Feather3D p={[t < 9.6 ? 1.04 : featherEX, t < 9.6 ? bimoY + 1.85 : featherEY, 0.95]} rot={[0.12, t < 9.6 ? 0.15 : Math.sin(t * 1.25) * 0.6, t < 9.6 ? 0.3 : featherERotZ]} s={0.9} />
            <Dust p={[-1.18, 0.4, 1.28]} u={seg(t, 10.45, 11.4)} col="#cbb59a" />
            <Dust p={[-1.18, 0.4, 1.28]} u={seg(t, 10.65, 11.8)} col="#a8b8c8" n={16} />
          </>
        ) : null}
        {t >= 85.6 ? (
          <group position={[-4.41, 0.72, 0.97]} rotation={[0, 0.58, 0]}>
            <Feather3D p={[0.03, 0.56, 0]} rot={[0, 0.1, 0.14]} s={0.74} />
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.34, 0.3, 0.92, 22, 1, true]} />
              <meshStandardMaterial color="#cfe8f2" transparent opacity={0.3} roughness={0.08} metalness={0.15} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Cy p={[0, 0.035, 0]} r1={0.31} h={0.07} col="#9fc4d4" />
            <mesh position={[0, 0.93, 0]}>
              <cylinderGeometry args={[0.355, 0.355, 0.08, 22, 1, true]} />
              <meshStandardMaterial color="#e8f4fa" transparent opacity={0.55} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Cy p={[0, 1.03, 0]} r1={0.38} h={0.14} col="#b03a2a" />
            <Cy p={[0, 1.13, 0]} r1={0.3} h={0.06} col="#8f2d20" />
            <Sp p={[0, 1.2, 0]} r={0.09} col="#d9b45c" />
            <mesh position={[0, 0.48, 0.335]}>
              <planeGeometry args={[0.44, 0.32]} />
              <meshStandardMaterial map={signTex("BULU", "dari Bulan", "#fdf6e0", "#0e7d8c")} roughness={0.85} />
            </mesh>
            <mesh position={[-0.2, 0.52, 0.27]} rotation={[0, -0.5, 0.12]}>
              <planeGeometry args={[0.07, 0.66]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
            </mesh>
          </group>
        ) : null}

        {t >= 42.8 && t < 82.8 ? (
          <>
            <Actor outfit="suit" expr={moonExpr} pose={moonPose}
              p={[MX + moonX, hopY - 0.13, 0.1]} h={2.9} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink}
              holdL=""
              holdR=""
              gaze={moonGaze}
              bob={moonBob} squash={1 + Math.sin(t * 1.7) * 0.012} mouth={speaking(52.18, 54.4) || speaking(61.93, 63.34)}
              lean={t >= 71.6 && t <= 73.9 ? Math.sin(hopU * Math.PI * 2) * 0.055 : 0}
              shadowLen={1.9} />
            {t >= 44.6 ? (
              <>
                {/* V7: same props in hands (holdBoth -> armsUp follows hands)
                    and falling after 54.05; identical size/silhouette. */}
                {(() => {
                  const raise = smooth(seg(t, 52.8, 53.6));
                  const hx = lerp(1.06, 0.98, raise), hy = lerp(1.78, 2.08, raise);
                  const falling = t >= 54.05;
                  return (<>
                    <Hammer3D p={[MX - (falling ? propMX : hx), falling ? mFallY : hy, 0.82]} rot={[0.18, 0.38, lerp(Math.sin(t * 0.85) * 0.14, 1.32, settle)]} s={0.68} />
                    <Feather3D p={[MX + (falling ? propMX : hx), falling ? featherMY : hy, 0.82]} rot={[0.08, Math.sin(t * 0.75) * 0.34, lerp(Math.sin(t * 1.05) * 0.1, 1.22, settle)]} s={0.9} />
                  </>);
                })()}
                <Dust p={[MX - 1.02, 0.1, 0.62]} u={seg(t, 59.35, 60.85)} col="#c3c9d4" />
                <Dust p={[MX + 1.02, 0.1, 0.62]} u={seg(t, 59.35, 60.85)} col="#c3c9d4" />
              </>
            ) : null}
            <Dust p={[MX, 0.08, 0.4]} u={seg(t, 73.9, 75.1)} col="#c3c9d4" />
            {t >= 42.8 && t < 44.6 ? <Dust p={[MX + moonX, 0.08, 0.5]} u={(t * 1.4) % 1} col="#aab1bd" n={12} /> : null}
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
        background: "radial-gradient(ellipse at 50% 43%, rgba(0,0,0,0) 52%, rgba(4,10,18,.25) 100%)",
        pointerEvents: "none",
      }} />
      <div style={{ position: "absolute", left: -190, top: -150, width: 520, height: 420, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,26,34,.34), rgba(10,26,34,0) 68%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", right: -210, top: -170, width: 540, height: 430, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,26,34,.3), rgba(10,26,34,0) 68%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{
        background: onMoon
          ? "linear-gradient(180deg, rgba(90,130,200,.08), rgba(0,0,0,0) 40%, rgba(6,10,22,.14))"
          : "linear-gradient(180deg, rgba(70,110,150,.10), rgba(0,0,0,0) 42%, rgba(20,26,30,.12))",
        pointerEvents: "none",
      }} />
      <Captions t={t} />
      {fadeIn > 0 ? <AbsoluteFill style={{ backgroundColor: "#0a0e24", opacity: fadeIn }} /> : null}
      {fadeOut > 0 ? <AbsoluteFill style={{ backgroundColor: "#120e28", opacity: fadeOut * 0.94 }} /> : null}
    </AbsoluteFill>
  );
};

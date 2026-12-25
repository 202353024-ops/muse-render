import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "@fontsource/montserrat/800.css";

export const FPS = 30;
export const DURATION_FRAMES = 1278; // 42.6 s (voice 40.64 + 0.6 head + tail)
const INK = "#1d1420";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { u = clamp01(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type V3t = [number, number, number];

/* ================= procedural textures ================= */
const texCache = new Map<string, THREE.CanvasTexture>();
function makeTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const hit = texCache.get(key); if (hit) return hit;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  texCache.set(key, tex); return tex;
}
const grain = (c: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], aMax = 0.14) => {
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.04 + rnd(i * 7 + w) * aMax;
    c.fillStyle = cols[i % cols.length];
    c.fillRect(rnd(i * 3 + 1) * w, rnd(i * 5 + 2) * h, 1 + rnd(i) * 3, 1 + rnd(i + 9) * 3);
  }
  c.globalAlpha = 1;
};
const grassTex = () => makeTex("grass", 512, 512, (c, w, h) => {
  c.fillStyle = "#1d4023"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    const x = rnd(i) * w, y = rnd(i + 500) * h, l = 6 + rnd(i + 9) * 16;
    c.strokeStyle = ["#2c5c30", "#3a7439", "#17351d", "#4a8a44", "#26502e"][i % 5];
    c.globalAlpha = 0.5 + rnd(i + 3) * 0.5; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rnd(i + 7) - 0.5) * 8, y - l * 0.6, x + (rnd(i + 11) - 0.5) * 12, y - l); c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { // damp dark patches
    const x = rnd(i + 31) * w, y = rnd(i + 47) * h, r = 24 + rnd(i) * 70;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(8,24,14,.5)"); g.addColorStop(1, "rgba(8,24,14,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
});
const dirtTex = () => makeTex("dirt", 512, 512, (c, w, h) => {
  c.fillStyle = "#4c3b2a"; c.fillRect(0, 0, w, h);
  grain(c, w, h, 3200, ["#2e2115", "#6b543a", "#59452f"], 0.2);
  for (let i = 0; i < 130; i++) {
    c.fillStyle = ["#7a6a55", "#5d4c38", "#8a7a63"][i % 3]; c.globalAlpha = 0.8;
    c.beginPath(); c.ellipse(rnd(i) * w, rnd(i + 8) * h, 3 + rnd(i + 2) * 9, 2 + rnd(i + 4) * 5, rnd(i) * 3, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
});
const wallTex = (base: string) => makeTex("wall" + base, 384, 384, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) {
    const x = rnd(i + 3) * w, y = rnd(i + 8) * h, r = 26 + rnd(i + 5) * 90;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(20,16,24,.34)"); g.addColorStop(1, "rgba(20,16,24,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  grain(c, w, h, 1500, ["#000000", "#ffffff"], 0.09);
  c.strokeStyle = "rgba(24,18,20,.55)"; c.lineWidth = 3;
  for (let y = 64; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
});
const roofTex = () => makeTex("roof", 384, 384, (c, w, h) => {
  c.fillStyle = "#4a2c22"; c.fillRect(0, 0, w, h);
  const th = 52, tw = 52;
  for (let row = 0; row < h / th + 1; row++) for (let col = 0; col < w / tw; col++) {
    const x = col * tw + (row % 2 ? tw / 2 : 0) - tw / 2, y = row * th;
    c.fillStyle = ["#6e4030", "#63382a", "#774631", "#5a3226"][(row * 7 + col) % 4];
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + tw, y); c.lineTo(x + tw - 4, y + th); c.lineTo(x + 4, y + th); c.closePath(); c.fill();
    c.fillStyle = "rgba(190,215,255,.13)"; c.fillRect(x + 5, y + 3, 7, th - 8);
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x, y + th - 8, tw, 8);
  }
  grain(c, w, h, 700, ["#000000", "#cfe0ff"], 0.08);
});
const glowTex = () => makeTex("glow", 128, 128, (c, w, h) => {
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, "rgba(255,240,200,1)"); g.addColorStop(0.35, "rgba(255,214,140,.45)"); g.addColorStop(1, "rgba(255,200,110,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
const moonTex = () => makeTex("moon", 256, 256, (c) => {
  const g = c.createRadialGradient(108, 104, 10, 128, 128, 126);
  g.addColorStop(0, "#fdf6e0"); g.addColorStop(0.8, "#e8e2c8"); g.addColorStop(1, "#cfc8a8");
  c.fillStyle = g; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
  for (let i = 0; i < 26; i++) {
    const a = rnd(i) * 6.28, r = rnd(i + 4) * 96;
    c.fillStyle = "rgba(160,152,124,.35)";
    c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4 + rnd(i + 8) * 15, 0, 7); c.fill();
  }
});

/* ================= characters (2D bean cards, ink outline) ================= */
type Kind = "pocong" | "kakek" | "margo" | "dimas" | "jumino" | "tiara" | "sonto";
type Expr = "scary" | "shock" | "fear" | "angry" | "worried" | "shout" | "grim" | "record";
const charCache = new Map<string, THREE.CanvasTexture>();

function beanHead(c: CanvasRenderingContext2D, skin: string) {
  c.beginPath();
  c.moveTo(320, 52);
  c.bezierCurveTo(452, 52, 478, 168, 462, 268);
  c.bezierCurveTo(450, 348, 398, 398, 320, 398);
  c.bezierCurveTo(242, 398, 190, 348, 178, 268);
  c.bezierCurveTo(162, 168, 188, 52, 320, 52);
  c.closePath();
  c.fillStyle = skin; c.fill();
  c.save(); c.clip();
  const g = c.createLinearGradient(178, 0, 478, 0);
  g.addColorStop(0, "rgba(70,90,160,.20)"); g.addColorStop(0.45, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(30,30,70,.28)");
  c.fillStyle = g; c.fillRect(160, 40, 340, 380);
  c.restore();
  c.lineWidth = 11; c.strokeStyle = INK; c.stroke();
}
function eyes(c: CanvasRenderingContext2D, expr: Expr, blink: boolean, gaze = 0) {
  const ey = 232, ex = 74;
  if (blink || expr === "record") {
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = "round";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(320 + s * ex - 34, ey); c.quadraticCurveTo(320 + s * ex, ey + 12, 320 + s * ex + 34, ey); c.stroke(); }
  } else {
    for (const s of [-1, 1]) {
      c.beginPath(); c.ellipse(320 + s * ex, ey, expr === "shock" || expr === "fear" ? 44 : 38, expr === "shock" ? 52 : 44, 0, 0, 7);
      c.fillStyle = "#fff"; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(320 + s * ex + gaze * 14, ey + (expr === "fear" ? -6 : 4), expr === "shock" ? 11 : 14, 0, 7);
      c.fillStyle = expr === "scary" ? "#c81e1e" : "#17121c"; c.fill();
    }
  }
  // brows
  c.strokeStyle = INK; c.lineWidth = 10; c.lineCap = "round";
  const by = expr === "shock" || expr === "fear" ? 158 : 172;
  for (const s of [-1, 1]) {
    c.beginPath();
    if (expr === "angry" || expr === "grim") { c.moveTo(320 + s * 112, by - 8); c.lineTo(320 + s * 36, by + 18); }
    else if (expr === "worried" || expr === "fear") { c.moveTo(320 + s * 112, by + 14); c.lineTo(320 + s * 38, by - 12); }
    else { c.moveTo(320 + s * 110, by + 4); c.quadraticCurveTo(320 + s * 74, by - 12, 320 + s * 38, by + 2); }
    c.stroke();
  }
}
function mouth(c: CanvasRenderingContext2D, expr: Expr, open: number) {
  c.fillStyle = "#5e1420"; c.strokeStyle = INK; c.lineWidth = 8;
  if (expr === "shock" || expr === "shout" || open > 0.5) {
    c.beginPath(); c.ellipse(320, 332, expr === "shout" ? 40 : 34, expr === "shout" ? 48 : 44, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#a83a44"; c.beginPath(); c.ellipse(320, 356, 22, 13, 0, 0, 7); c.fill();
  } else if (expr === "angry" || expr === "grim") {
    c.beginPath(); c.roundRect(282, 322, 76, 30, 12); c.fillStyle = "#fff"; c.fill(); c.stroke();
    c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(282 + i * 19, 324); c.lineTo(282 + i * 19, 350); c.stroke(); }
    c.beginPath(); c.moveTo(282, 337); c.lineTo(358, 337); c.stroke();
  } else if (expr === "fear") {
    c.beginPath(); c.ellipse(320, 336, 20, 26, 0, 0, 7); c.fill(); c.stroke();
  } else if (expr === "scary") {
    c.beginPath(); c.ellipse(320, 338, 30, 22, 0, 0, 7); c.fillStyle = "#2a0d12"; c.fill(); c.stroke();
  } else {
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(288, 340); c.quadraticCurveTo(320, expr === "worried" ? 326 : 336, 352, 340); c.stroke();
  }
}
function arm(c: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, skin: string, sleeve: string) {
  const hx = x + Math.sin(ang) * len, hy = y + Math.cos(ang) * len;
  c.strokeStyle = sleeve; c.lineWidth = 34; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ang) * len * 0.42, y + Math.cos(ang) * len * 0.42); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 13;
  c.beginPath(); c.moveTo(x + Math.sin(ang) * len * 0.36, y + Math.cos(ang) * len * 0.36); c.lineTo(hx, hy); c.stroke();
  c.beginPath(); c.arc(hx, hy, 17, 0, 7); c.fillStyle = skin; c.fill(); c.lineWidth = 7; c.stroke();
  return [hx, hy] as const;
}
function legs(c: CanvasRenderingContext2D, pants: string, run: number, skin: string) {
  for (const s of [-1, 1]) {
    const sw = run * s;
    const kx = 320 + s * 52 + sw * 46, ky = 668 - Math.abs(sw) * 26;
    const fx = 320 + s * 58 + sw * 92, fy = 762 - Math.max(0, sw) * 44;
    c.strokeStyle = pants; c.lineWidth = 40; c.lineCap = "round";
    c.beginPath(); c.moveTo(320 + s * 46, 596); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 14;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.beginPath(); c.ellipse(fx + 12, fy + 6, 30, 13, 0, 0, 7); c.fillStyle = "#3a2c22"; c.fill();
    c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    void skin;
  }
}
function torso(c: CanvasRenderingContext2D, col: string, pattern?: (c: CanvasRenderingContext2D) => void) {
  c.beginPath();
  c.moveTo(238, 392); c.quadraticCurveTo(320, 366, 402, 392);
  c.bezierCurveTo(428, 470, 424, 560, 404, 622);
  c.quadraticCurveTo(320, 648, 236, 622);
  c.bezierCurveTo(216, 560, 212, 470, 238, 392);
  c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.clip();
  const g = c.createLinearGradient(212, 0, 428, 0);
  g.addColorStop(0, "rgba(80,100,170,.22)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(16,16,48,.34)");
  c.fillStyle = g; c.fillRect(200, 360, 240, 300);
  if (pattern) pattern(c);
  c.restore();
  c.lineWidth = 11; c.strokeStyle = INK; c.stroke();
}
function longHairBeard(c: CanvasRenderingContext2D, front: boolean) {
  // very long dark hair strands + long grey-streaked beard (the photo elder)
  c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    const x0 = 320 + s * (118 + k * 4), y0 = 150 + k * 12;
    const x1 = 320 + s * (168 + rnd(i) * 30), y1 = 470 + rnd(i + 3) * 130;
    c.strokeStyle = i % 4 === 0 ? "#5a5a60" : "#211c20"; c.lineWidth = 13 - k * 0.4;
    c.beginPath(); c.moveTo(x0, y0);
    c.bezierCurveTo(x0 + s * 34, y0 + 130, x1 - s * 18, y1 - 120, x1, y1); c.stroke();
  }
  if (front) {
    c.beginPath();
    c.moveTo(252, 330); c.bezierCurveTo(258, 440, 292, 540, 320, 612);
    c.bezierCurveTo(348, 540, 382, 440, 388, 330);
    c.bezierCurveTo(352, 384, 288, 384, 252, 330);
    c.closePath(); c.fillStyle = "#2c262a"; c.fill();
    c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    c.save(); c.clip();
    for (let i = 0; i < 30; i++) {
      const x = 262 + rnd(i + 9) * 116;
      c.strokeStyle = i % 3 === 0 ? "#9a9aa2" : "#171317"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x, 360); c.quadraticCurveTo(x + (rnd(i) - 0.5) * 22, 480, 320 + (x - 320) * 0.3, 600); c.stroke();
    }
    c.restore();
  }
}
function headwrap(c: CanvasRenderingContext2D) {
  c.beginPath();
  c.moveTo(196, 196); c.bezierCurveTo(190, 84, 258, 40, 330, 44);
  c.bezierCurveTo(420, 48, 462, 104, 450, 188);
  c.bezierCurveTo(380, 152, 262, 152, 196, 196);
  c.closePath(); c.fillStyle = "#7a4a26"; c.fill();
  c.save(); c.clip();
  for (let i = 0; i < 46; i++) {
    c.strokeStyle = i % 2 ? "rgba(46,26,12,.55)" : "rgba(214,164,96,.5)"; c.lineWidth = 3;
    c.beginPath(); c.arc(210 + rnd(i) * 240, 52 + rnd(i + 4) * 130, 6 + rnd(i + 8) * 13, 0, 7); c.stroke();
  }
  c.strokeStyle = "rgba(40,22,10,.7)"; c.lineWidth = 7;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(192, 92 + i * 30); c.quadraticCurveTo(320, 62 + i * 30, 454, 96 + i * 28); c.stroke(); }
  c.restore();
  c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  // knot tail
  c.beginPath(); c.moveTo(438, 92); c.quadraticCurveTo(492, 70, 486, 128); c.quadraticCurveTo(462, 150, 444, 132); c.closePath();
  c.fillStyle = "#6b3f20"; c.fill(); c.stroke();
}

function drawChar(kind: Kind, expr: Expr, blink: boolean, armL: number, armR: number, run: number, mouthOpen: number, gaze: number): THREE.CanvasTexture {
  const key = [kind, expr, blink ? 1 : 0, Math.round(armL * 8), Math.round(armR * 8), Math.round(run * 8), mouthOpen > 0.5 ? 1 : 0, Math.round(gaze * 4)].join("|");
  const hit = charCache.get(key); if (hit) return hit;
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = 800;
  const c = cv.getContext("2d")!;
  const skin = kind === "tiara" ? "#f2c49b" : "#e8b184";

  if (kind === "pocong") {
    // white shroud body with dirt, rope ties; elder's face + beard + headwrap inside the opening
    c.beginPath();
    c.moveTo(320, 30);
    c.bezierCurveTo(446, 30, 478, 150, 462, 262);
    c.bezierCurveTo(486, 380, 478, 560, 440, 700);
    c.quadraticCurveTo(320, 736, 200, 700);
    c.bezierCurveTo(162, 560, 154, 380, 178, 262);
    c.bezierCurveTo(162, 150, 194, 30, 320, 30);
    c.closePath(); c.fillStyle = "#d9dce2"; c.fill();
    c.save(); c.clip();
    const g = c.createLinearGradient(150, 0, 490, 0);
    g.addColorStop(0, "rgba(90,110,180,.30)"); g.addColorStop(0.42, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(24,28,64,.38)");
    c.fillStyle = g; c.fillRect(140, 20, 360, 730);
    for (let i = 0; i < 60; i++) { // dirt stains + folds
      c.fillStyle = i % 3 ? "rgba(96,84,66,.20)" : "rgba(52,54,66,.22)";
      c.beginPath(); c.ellipse(190 + rnd(i) * 260, 300 + rnd(i + 5) * 420, 8 + rnd(i + 2) * 30, 5 + rnd(i + 7) * 16, rnd(i) * 3, 0, 7); c.fill();
    }
    c.strokeStyle = "rgba(70,76,96,.4)"; c.lineWidth = 5;
    for (let i = 0; i < 9; i++) { const x = 205 + i * 29; c.beginPath(); c.moveTo(x, 300); c.quadraticCurveTo(x + (rnd(i) - 0.5) * 26, 520, x + (rnd(i + 3) - 0.5) * 18, 712); c.stroke(); }
    c.restore();
    c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
    // face opening
    c.beginPath(); c.ellipse(320, 222, 128, 148, 0, 0, 7);
    c.fillStyle = "#17141f"; c.fill(); c.lineWidth = 10; c.stroke();
    c.save();
    c.beginPath(); c.ellipse(320, 222, 122, 142, 0, 0, 7); c.clip();
    c.translate(0, -34); beanHead(c, "#dfa878");
    longHairBeard(c, true);
    headwrap(c);
    eyes(c, expr === "scary" ? "scary" : expr, blink, gaze);
    if (expr !== "scary") mouth(c, expr, mouthOpen);
    else { c.beginPath(); c.ellipse(320, 322, 26, 34, 0, 0, 7); c.fillStyle = "#20090e"; c.fill(); }
    c.restore();
    c.beginPath(); c.ellipse(320, 222, 128, 148, 0, 0, 7); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
    // shroud knot on top
    c.beginPath(); c.moveTo(392, 52); c.quadraticCurveTo(470, 6, 478, 66); c.quadraticCurveTo(446, 104, 398, 88); c.closePath();
    c.fillStyle = "#cfd3dc"; c.fill(); c.lineWidth = 9; c.stroke();
    // rope ties
    for (const y of [402, 540, 668]) {
      c.strokeStyle = "#8a6f4d"; c.lineWidth = 13;
      c.beginPath(); c.moveTo(178, y); c.quadraticCurveTo(320, y + 22, 462, y); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 4;
      c.beginPath(); c.moveTo(178, y - 8); c.quadraticCurveTo(320, y + 14, 462, y - 8); c.stroke();
      c.beginPath(); c.arc(452, y + 4, 13, 0, 7); c.fillStyle = "#8a6f4d"; c.fill(); c.stroke();
    }
  } else if (kind === "kakek") {
    longHairBeard(c, false);
    legs(c, "#e3e6ec", 0, skin); // white cloth still tied round legs
    c.strokeStyle = "#8a6f4d"; c.lineWidth = 10;
    c.beginPath(); c.moveTo(252, 706); c.quadraticCurveTo(320, 722, 388, 706); c.stroke();
    torso(c, "#2563a8");
    arm(c, 246, 428, armL, 196, skin, "#2563a8");
    arm(c, 394, 428, armR, 196, skin, "#2563a8");
    beanHead(c, "#dfa878");
    longHairBeard(c, true);
    headwrap(c);
    // wrinkles
    c.strokeStyle = "rgba(120,74,44,.65)"; c.lineWidth = 5; c.lineCap = "round";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(320 + s * 96, 286); c.quadraticCurveTo(320 + s * 112, 308, 320 + s * 100, 330); c.stroke(); }
    eyes(c, expr, blink, gaze); mouth(c, expr, mouthOpen);
    // white makeup smears left from disguise
    c.fillStyle = "rgba(240,242,246,.75)";
    c.beginPath(); c.ellipse(232, 300, 20, 12, 0.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(414, 272, 15, 10, -0.4, 0, 7); c.fill();
  } else {
    const conf: Record<string, { shirt: string; pants: string }> = {
      margo: { shirt: "#e8e4da", pants: "#2c2c34" },
      dimas: { shirt: "#23262e", pants: "#5a6068" },
      jumino: { shirt: "#b8862e", pants: "#33302a" },
      tiara: { shirt: "#eef0f2", pants: "#3a5a8c" },
      sonto: { shirt: "#6e5230", pants: "#26262c" },
    };
    const cf = conf[kind];
    if (kind === "tiara") { // long hair behind
      c.fillStyle = "#241a20";
      c.beginPath(); c.moveTo(196, 150); c.bezierCurveTo(176, 380, 188, 560, 214, 640); c.lineTo(426, 640);
      c.bezierCurveTo(452, 560, 464, 380, 444, 150); c.bezierCurveTo(380, 84, 260, 84, 196, 150); c.closePath(); c.fill();
      c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
    }
    legs(c, cf.pants, run, skin);
    torso(c, cf.shirt, (cc) => {
      if (kind === "jumino") { // batik dots
        cc.fillStyle = "rgba(90,52,16,.55)";
        for (let i = 0; i < 70; i++) { cc.beginPath(); cc.arc(225 + rnd(i) * 190, 390 + rnd(i + 6) * 240, 4 + rnd(i + 2) * 6, 0, 7); cc.fill(); }
      }
      if (kind === "sonto") { cc.fillStyle = "rgba(40,26,12,.5)"; for (let x = 232; x < 420; x += 26) cc.fillRect(x, 380, 11, 260); }
      if (kind === "dimas") { cc.fillStyle = "rgba(220,228,240,.85)"; for (const y of [452, 512, 572]) { cc.beginPath(); cc.arc(320, y, 7, 0, 7); cc.fill(); } }
    });
    const hl = arm(c, 246, 428, armL, 200, skin, cf.shirt);
    const hr = arm(c, 394, 428, armR, 200, skin, cf.shirt);
    if (kind === "margo") { // red sash
      c.save(); c.beginPath(); c.moveTo(238, 392); c.quadraticCurveTo(320, 366, 402, 392);
      c.bezierCurveTo(428, 470, 424, 560, 404, 622); c.quadraticCurveTo(320, 648, 236, 622);
      c.bezierCurveTo(216, 560, 212, 470, 238, 392); c.closePath(); c.clip();
      c.translate(320, 505); c.rotate(0.72); c.fillStyle = "#8c2430"; c.fillRect(-190, -34, 380, 68);
      c.fillStyle = "rgba(255,196,80,.8)"; for (let x = -180; x < 190; x += 30) c.fillRect(x, -34, 7, 68);
      c.restore();
    }
    beanHead(c, skin);
    if (kind === "margo") {
      c.fillStyle = "#1c1c22"; c.beginPath(); c.roundRect(216, 66, 208, 104, 26); c.fill();
      c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.ellipse(320, 316, 62, 20, 0, 0, Math.PI); c.fillStyle = "#241a20"; c.fill(); // mustache
    }
    if (kind === "dimas") {
      c.fillStyle = "#1a151c"; c.beginPath();
      c.moveTo(196, 196); c.bezierCurveTo(188, 78, 262, 44, 322, 46); c.bezierCurveTo(402, 48, 452, 96, 446, 188);
      c.bezierCurveTo(392, 140, 360, 168, 322, 138); c.bezierCurveTo(282, 168, 238, 138, 196, 196); c.closePath(); c.fill();
      c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    }
    if (kind === "jumino") {
      c.fillStyle = "#e8e8ea"; c.beginPath();
      c.moveTo(192, 210); c.bezierCurveTo(178, 84, 258, 40, 322, 42); c.bezierCurveTo(404, 44, 458, 100, 448, 206);
      c.bezierCurveTo(398, 150, 366, 182, 322, 150); c.bezierCurveTo(276, 182, 234, 150, 192, 210); c.closePath(); c.fill();
      c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    }
    if (kind === "sonto") {
      c.fillStyle = "#3f5a34"; c.beginPath(); c.roundRect(210, 74, 220, 92, 30); c.fill();
      c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#f0f0ee"; // long white mustache
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(320, 308);
        c.bezierCurveTo(320 + s * 62, 298, 320 + s * 78, 348, 320 + s * 62, 402);
        c.bezierCurveTo(320 + s * 40, 368, 320 + s * 18, 340, 320, 330); c.closePath(); c.fill();
        c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
      }
    }
    if (kind === "tiara") {
      c.fillStyle = "#241a20"; c.beginPath();
      c.moveTo(194, 220); c.bezierCurveTo(182, 80, 258, 42, 322, 44); c.bezierCurveTo(406, 46, 456, 98, 448, 214);
      c.bezierCurveTo(404, 150, 368, 176, 322, 148); c.bezierCurveTo(274, 176, 232, 150, 194, 220); c.closePath(); c.fill();
      c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#e86a9a"; c.beginPath(); c.roundRect(398, 128, 34, 13, 6); c.fill(); // hair clip
    }
    eyes(c, expr, blink, gaze);
    if (!(kind === "sonto" && expr !== "shout")) mouth(c, expr, mouthOpen);
    else mouth(c, "shout", 1);
    // props in hands
    if (kind === "jumino") { // flashlight in right hand
      c.save(); c.translate(hr[0], hr[1]); c.rotate(-0.5);
      c.fillStyle = "#c8ccd4"; c.beginPath(); c.roundRect(-13, -8, 26, 58, 7); c.fill();
      c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#ffe9a8"; c.beginPath(); c.ellipse(0, -12, 17, 9, 0, 0, 7); c.fill(); c.stroke();
      c.restore();
    }
    if (kind === "tiara") { // phone held up center
      c.fillStyle = "#14161c"; c.beginPath(); c.roundRect(272, 268, 96, 168, 16); c.fill();
      c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#232833"; c.beginPath(); c.roundRect(284, 284, 72, 118, 8); c.fill();
      c.fillStyle = "#e83a3a"; c.beginPath(); c.arc(320, 302, 8, 0, 7); c.fill();
      c.fillStyle = "#3a4a63"; c.beginPath(); c.arc(300, 336, 11, 0, 7); c.arc(340, 336, 11, 0, 7); c.fill();
    }
    if (kind === "sonto") { // cane in left hand
      c.strokeStyle = "#6b4a2c"; c.lineWidth = 13; c.lineCap = "round";
      c.beginPath(); c.moveTo(hl[0], hl[1] - 26); c.quadraticCurveTo(hl[0] - 34, hl[1] - 40, hl[0] - 30, hl[1] - 6);
      c.moveTo(hl[0], hl[1] - 20); c.lineTo(hl[0] + 16, 764); c.stroke();
    }
    if (kind === "margo") { // keris handle at waist
      c.save(); c.translate(404, 596); c.rotate(0.7);
      c.fillStyle = "#5a3a22"; c.beginPath(); c.roundRect(-11, -52, 22, 56, 9); c.fill();
      c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.restore();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  charCache.set(key, tex);
  return tex;
}

function Actor({ kind, expr, p, h = 3.0, camX, camZ, blink = false, armL = 0.35, armR = -0.35, run = 0, bob = 0, lean = 0, rotX = 0, squash = 1, mouthOpen = 0, gaze = 0 }:
  { kind: Kind; expr: Expr; p: V3t; h?: number; camX: number; camZ: number; blink?: boolean; armL?: number; armR?: number; run?: number; bob?: number; lean?: number; rotX?: number; squash?: number; mouthOpen?: number; gaze?: number }) {
  const tex = drawChar(kind, expr, blink, armL, armR, run, mouthOpen, gaze);
  const ry = Math.atan2(camX - p[0], camZ - p[2]);
  const w = h * 0.8;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[rotX, 0, lean]} scale={[2 - squash > 1.14 ? 1.14 : 2 - squash, squash, 1]}>
        <mesh position={[0, h / 2 + bob, 0]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0.3, 0.03, 0.12]} rotation={[-Math.PI / 2, 0, 0.5]} scale={[1.25, 1, 1]}>
        <circleGeometry args={[w * 0.34, 20]} />
        <meshBasicMaterial color="#060a14" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ================= world: village field at night ================= */
function House({ p, ry, s, wall }: { p: V3t; ry: number; s: number; wall: string }) {
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[4.6, 3, 3.6]} />
        <meshStandardMaterial map={wallTex(wall)} roughness={0.95} /></mesh>
      <mesh position={[0, 3.72, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.28, 1, 1.02]}>
        <coneGeometry args={[3.1, 1.7, 4]} /><meshStandardMaterial map={roofTex()} roughness={0.95} flatShading /></mesh>
      <mesh position={[-1.25, 1.65, 1.83]}><planeGeometry args={[0.92, 1.15]} />
        <meshBasicMaterial color="#ffc978" toneMapped={false} /></mesh>
      <mesh position={[-1.25, 1.65, 1.86]}><planeGeometry args={[0.98, 0.07]} /><meshBasicMaterial color="#2a2018" /></mesh>
      <mesh position={[-1.25, 1.65, 1.86]}><planeGeometry args={[0.07, 1.2]} /><meshBasicMaterial color="#2a2018" /></mesh>
      <mesh position={[1.15, 1.15, 1.83]}><planeGeometry args={[0.95, 2.3]} />
        <meshStandardMaterial color="#4c3626" roughness={0.9} /></mesh>
      <mesh position={[1.15, 2.62, 2.15]} rotation={[0.5, 0, 0]}><boxGeometry args={[1.7, 0.09, 1.0]} />
        <meshStandardMaterial map={roofTex()} roughness={0.95} /></mesh>
      <sprite position={[-1.25, 1.65, 2.1]} scale={[2.6, 2.6, 1]}>
        <spriteMaterial map={glowTex()} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>
  );
}
function Tree({ p, s, seed }: { p: V3t; s: number; seed: number }) {
  return (
    <group position={p} scale={[s, s, s]}>
      <mesh position={[0, 1.5, 0]} rotation={[0, 0, (rnd(seed) - 0.5) * 0.16]}>
        <cylinderGeometry args={[0.16, 0.3, 3.1, 7]} /><meshStandardMaterial color="#3a2c22" roughness={1} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[(rnd(seed + i) - 0.5) * 1.9, 3.3 + rnd(seed + i + 9) * 1.1, (rnd(seed + i + 4) - 0.5) * 1.4]}
          scale={[1.25, 0.82, 1.1]}>
          <icosahedronGeometry args={[1.05 + rnd(seed + i + 2) * 0.55, 1]} />
          <meshStandardMaterial color={["#1e4028", "#26502f", "#183622", "#2c5a36"][i % 4]} roughness={1} flatShading /></mesh>
      ))}
    </group>
  );
}
function Lamp({ p }: { p: V3t }) {
  return (
    <group position={p}>
      <mesh position={[0, 2.1, 0]}><cylinderGeometry args={[0.07, 0.1, 4.2, 8]} />
        <meshStandardMaterial color="#2e3238" roughness={0.8} /></mesh>
      <mesh position={[0.42, 4.18, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.9, 6]} />
        <meshStandardMaterial color="#2e3238" roughness={0.8} /></mesh>
      <mesh position={[0.85, 4.05, 0]}><sphereGeometry args={[0.17, 12, 10]} />
        <meshBasicMaterial color="#ffe2a8" toneMapped={false} /></mesh>
      <sprite position={[0.85, 4.05, 0]} scale={[3.4, 3.4, 1]}>
        <spriteMaterial map={glowTex()} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <pointLight position={[0.85, 3.9, 0.4]} intensity={26} distance={13} decay={1.9} color="#ffb45e" />
    </group>
  );
}
function WorldSet({ t }: { t: number }) {
  const tufts = useMemo(() => Array.from({ length: 170 }).map((_, i) => ({
    x: (rnd(i + 1) - 0.5) * 30, z: -9 + rnd(i + 40) * 19, s: 0.32 + rnd(i + 8) * 0.55, r: rnd(i + 3) * 3,
  })), []);
  const stars = useMemo(() => {
    const arr = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      const a = rnd(i) * Math.PI * 2, e = 0.18 + rnd(i + 5) * 1.2, r = 95;
      arr[i * 3] = Math.cos(a) * Math.cos(e) * r; arr[i * 3 + 1] = Math.sin(e) * r; arr[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r - 20;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <group>
      {/* sky dome gradient via big sphere shader-less: layered fog colour bg handled in fill */}
      <mesh position={[0, 0, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial map={grassTex()} roughness={1} />
      </mesh>
      <mesh position={[0.6, 0.015, 1.5]} rotation={[-Math.PI / 2, 0, 0.24]}>
        <planeGeometry args={[2.3, 30]} />
        <meshStandardMaterial map={dirtTex()} roughness={1} transparent opacity={0.92} />
      </mesh>
      {/* moon + halo + clouds */}
      <sprite position={[-13, 15.5, -42]} scale={[15, 15, 1]}>
        <spriteMaterial map={glowTex()} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} color="#bcd2ff" /></sprite>
      <mesh position={[-13, 15.5, -43]}><circleGeometry args={[3.1, 40]} />
        <meshBasicMaterial map={moonTex()} transparent toneMapped={false} /></mesh>
      <points geometry={stars}>
        <pointsMaterial color="#dfe8ff" size={0.55} sizeAttenuation transparent opacity={0.9} depthWrite={false} /></points>
      {[[-20, 17, -48, 7], [6, 19, -52, 9], [22, 15, -46, 6], [-4, 21, -55, 10]].map(([x, y, z, s], i) => (
        <group key={i} position={[x + Math.sin(t * 0.05 + i * 2) * 1.6, y, z]}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[(k - 1) * s * 0.42, (k % 2) * 0.7, 0]} scale={[1.7, 0.42, 1]}>
              <sphereGeometry args={[s * 0.34, 14, 10]} />
              <meshStandardMaterial color="#2c3a5e" roughness={1} transparent opacity={0.92} /></mesh>
          ))}
        </group>
      ))}
      {/* distant hills + treeline */}
      <mesh position={[0, 1.2, -34]} scale={[1.6, 0.32, 1]}><sphereGeometry args={[26, 24, 12]} />
        <meshStandardMaterial color="#16283e" roughness={1} /></mesh>
      <mesh position={[-24, 0.8, -28]} scale={[1.3, 0.3, 1]}><sphereGeometry args={[18, 20, 10]} />
        <meshStandardMaterial color="#122136" roughness={1} /></mesh>
      {/* houses */}
      <House p={[-9.5, 0, -13]} ry={0.35} s={1.15} wall="#8a7a5e" />
      <House p={[8.8, 0, -14.5]} ry={-0.3} s={1.3} wall="#7a6a72" />
      <House p={[-15, 0, -8]} ry={0.7} s={1.0} wall="#6e7a6a" />
      <House p={[14.5, 0, -7]} ry={-0.75} s={1.05} wall="#8c7460" />
      <House p={[1.5, 0, -19]} ry={0.08} s={1.45} wall="#7d7264" />
      {/* trees */}
      <Tree p={[-6.8, 0, -7.5]} s={1.25} seed={11} />
      <Tree p={[6.4, 0, -8.5]} s={1.4} seed={23} />
      <Tree p={[-11.5, 0, -3]} s={1.1} seed={37} />
      <Tree p={[11, 0, -2.5]} s={1.2} seed={41} />
      <Tree p={[-4.2, 0, -12]} s={1.5} seed={53} />
      <Tree p={[4.6, 0, -12.5]} s={1.35} seed={67} />
      {/* fence */}
      {Array.from({ length: 15 }).map((_, i) => (
        <mesh key={i} position={[-10.5 + i * 1.5, 0.42, -6.2 + Math.sin(i * 1.7) * 0.14]} rotation={[0, 0, (rnd(i + 90) - 0.5) * 0.1]}>
          <boxGeometry args={[0.13, 0.9, 0.13]} /><meshStandardMaterial color="#4c3a28" roughness={1} /></mesh>
      ))}
      <mesh position={[0, 0.62, -6.2]} rotation={[0, 0, 0.012]}><boxGeometry args={[21.5, 0.09, 0.07]} />
        <meshStandardMaterial color="#584430" roughness={1} /></mesh>
      <Lamp p={[-5.6, 0, -3.4]} />
      <Lamp p={[5.9, 0, -4.2]} />
      {/* grass tufts */}
      {tufts.map((g, i) => (
        <mesh key={i} position={[g.x, 0.24 * g.s, g.z]} rotation={[0, g.r, (rnd(i + 70) - 0.5) * 0.35]} scale={[g.s, g.s, g.s]}>
          <coneGeometry args={[0.3, 0.55, 6]} />
          <meshStandardMaterial color={i % 3 ? "#24522c" : "#2f6636"} roughness={1} flatShading /></mesh>
      ))}
      {/* rocks */}
      {[[-3.4, 2.8, 0.5], [3.9, 1.2, 0.38], [-5.2, -1.5, 0.65], [5.4, 3.6, 0.44]].map(([x, z, s], i) => (
        <mesh key={i} position={[x, s * 0.32, z]} rotation={[rnd(i) * 2, rnd(i + 3) * 3, 0]} scale={[1, 0.66, 0.85]}>
          <icosahedronGeometry args={[s, 0]} /><meshStandardMaterial color="#5a6270" roughness={1} flatShading /></mesh>
      ))}
      {/* ground mist bands */}
      {[-4.5, -1, 2.5].map((z, i) => (
        <mesh key={i} position={[Math.sin(t * 0.22 + i * 2.4) * 1.3, 0.32 + i * 0.16, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 2.6]} />
          <meshBasicMaterial color="#aebfe0" transparent opacity={0.1} depthWrite={false} /></mesh>
      ))}
      {/* fireflies */}
      {Array.from({ length: 16 }).map((_, i) => (
        <sprite key={i} position={[
          Math.sin(t * (0.5 + rnd(i) * 0.7) + i * 2.7) * (3 + rnd(i + 4) * 6),
          0.7 + Math.sin(t * 1.3 + i * 1.9) * 0.45 + rnd(i + 8),
          -5 + rnd(i + 12) * 9,
        ]} scale={[0.34, 0.34, 1]}>
          <spriteMaterial map={glowTex()} transparent opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 2 + i))} depthWrite={false} blending={THREE.AdditiveBlending} color="#d8ff9a" /></sprite>
      ))}
    </group>
  );
}

/* ================= camera shots (cuts on beats, creeping holds) ================= */
type Shot = { a: number; b: number; pos: V3t; pos2: V3t; look: V3t; look2: V3t; fov: number };
const SHOTS: Shot[] = [
  { a: 0, b: 2.9, pos: [0.9, 2.1, 2.2], pos2: [0.55, 1.95, 1.55], look: [0, 1.85, -2], look2: [0, 1.8, -2], fov: 46 },
  { a: 2.9, b: 5.4, pos: [5.6, 3.3, 11.2], pos2: [5.0, 3.1, 10.4], look: [-0.2, 1.4, -0.6], look2: [0, 1.4, -0.2], fov: 48 },
  { a: 5.4, b: 8.2, pos: [0.85, 1.85, 5.1], pos2: [0.7, 1.8, 4.7], look: [0.15, 1.55, -0.3], look2: [0.3, 1.42, 0.1], fov: 47 },
  { a: 8.2, b: 10.6, pos: [-4.6, 2.8, 9.8], pos2: [-4.2, 2.65, 9.1], look: [0.2, 1.35, 0.8], look2: [0.2, 1.3, 0.8], fov: 48 },
  { a: 10.6, b: 13.2, pos: [0.6, 2.2, 10.6], pos2: [0.0, 2.1, 9.9], look: [-1.0, 1.5, 1.8], look2: [-1.9, 1.5, 2.1], fov: 47 },
  { a: 13.2, b: 15.9, pos: [-0.2, 2.0, 8.4], pos2: [-0.7, 1.95, 7.9], look: [-3.0, 1.65, 2.4], look2: [-3.6, 1.6, 2.6], fov: 46 },
  { a: 15.9, b: 20.8, pos: [4.7, 2.4, 7.0], pos2: [4.3, 2.3, 6.4], look: [0.1, 1.05, 0.9], look2: [0.2, 1.0, 0.8], fov: 47 },
  { a: 20.8, b: 22.9, pos: [-1.0, 2.0, 7.6], pos2: [-1.35, 1.95, 7.1], look: [-2.85, 1.55, 1.9], look2: [-2.75, 1.5, 1.85], fov: 46 },
  { a: 22.9, b: 25.7, pos: [4.5, 2.1, 6.8], pos2: [4.25, 2.05, 6.3], look: [3.3, 1.7, 1.7], look2: [3.3, 1.68, 1.7], fov: 46 },
  { a: 25.7, b: 30.4, pos: [0.6, 3.4, 12.8], pos2: [0.2, 3.25, 12.0], look: [-1.1, 1.35, -1.0], look2: [-1.2, 1.3, -0.8], fov: 49 },
  { a: 30.4, b: 32.9, pos: [0.6, 1.8, 3.4], pos2: [0.5, 1.72, 3.1], look: [0.25, 1.15, 0.5], look2: [0.25, 1.3, 0.5], fov: 47 },
  { a: 32.9, b: 36.0, pos: [-3.9, 2.2, 7.0], pos2: [-3.55, 2.12, 6.5], look: [0.35, 1.5, 0.5], look2: [0.3, 1.65, 0.5], fov: 47 },
  { a: 36.0, b: 38.3, pos: [0.95, 2.1, 4.7], pos2: [0.7, 2.02, 4.15], look: [0.25, 1.85, 0.5], look2: [0.25, 1.82, 0.5], fov: 45 },
  { a: 38.3, b: 42.6, pos: [0.3, 2.85, 11.6], pos2: [0, 2.72, 10.9], look: [0.1, 1.5, 1.0], look2: [0.1, 1.48, 1.0], fov: 48 },
];
function camAt(t: number) {
  const s = SHOTS.find((sh) => t >= sh.a && t < sh.b) ?? SHOTS[SHOTS.length - 1];
  const u = smooth(seg(t, s.a, s.b));
  const shake = (t > 7.95 && t < 8.5) ? Math.sin(t * 90) * 0.05 * (1 - seg(t, 7.95, 8.5)) : 0;
  return {
    pos: [lerp(s.pos[0], s.pos2[0], u), lerp(s.pos[1], s.pos2[1], u) + shake, lerp(s.pos[2], s.pos2[2], u)] as V3t,
    look: [lerp(s.look[0], s.look2[0], u), lerp(s.look[1], s.look2[1], u), lerp(s.look[2], s.look2[2], u)] as V3t,
    fov: s.fov,
  };
}
function CameraRig({ t }: { t: number }) {
  const { camera } = useThree();
  const c = camAt(t);
  camera.position.set(...c.pos);
  camera.lookAt(...c.look);
  const pc = camera as THREE.PerspectiveCamera;
  if (Math.abs(pc.fov - c.fov) > 0.01) { pc.fov = c.fov; pc.updateProjectionMatrix(); }
  return null;
}

/* ================= choreography ================= */
const hopY = (t: number, a: number, b: number) => {
  const u = seg(t, a, b); return (t >= a && t <= b) ? Math.sin(u * Math.PI) * 0.85 : 0;
};
function pocongState(t: number) {
  // position path: far -> hops toward villagers -> fall -> lies -> rises kneeling
  let x = 0, z = -2, y = 0, rotX = 0, lean = Math.sin(t * 2.2) * 0.03, squash = 1;
  const hops: [number, number, number, number][] = [ // a,b, fromZ,toZ
    [3.1, 3.9, -2, -1.35], [4.2, 5.0, -1.35, -0.7],
    [5.55, 6.35, -0.7, -0.05], [6.75, 7.55, -0.05, 0.55],
  ];
  for (const [a, b, fz, tz] of hops) {
    if (t >= a) { z = lerp(fz, tz, smooth(seg(t, a, b))); y = Math.max(y, hopY(t, a, b)); }
    if (t >= b && t < b + 0.22) squash = 1 - Math.sin(seg(t, b, b + 0.22) * Math.PI) * 0.13;
  }
  x = lerp(0, 0.3, seg(t, 3.1, 7.6));
  if (t >= 7.7) { // fall forward
    const u = seg(t, 7.7, 8.15);
    rotX = -1.42 * (u * u * (3 - 2 * u)) + (t > 8.15 && t < 8.7 ? Math.sin((t - 8.15) * 22) * 0.05 * (1 - seg(t, 8.15, 8.7)) : 0);
    y = Math.sin(u * Math.PI) * 0.22;
    z = lerp(z, 1.15, smooth(u));
  }
  if (t >= 8.15 && t < 30.5) lean = 0.5;
  if (t >= 30.5) { // tries to rise: kneeling wobble, never fully up
    const u = seg(t, 30.5, 32.2);
    rotX = lerp(-1.42, -0.34, smooth(u)) + Math.sin(t * 7.5) * 0.07 * seg(t, 31.2, 32.0);
    z = lerp(1.15, 0.55, smooth(u));
    y = Math.sin(u * Math.PI) * 0.3;
  }
  if (t >= 34.6) { rotX = lerp(-0.34, 0, smooth(seg(t, 34.6, 35.6))); z = lerp(0.55, 0.5, seg(t, 34.6, 35.6)); }
  return { p: [x, y, z] as V3t, rotX, lean, squash };
}
const walkBob = (t: number, moving: boolean, ph = 0) => moving ? Math.abs(Math.sin(t * 7 + ph)) * 0.09 : Math.sin(t * 1.8 + ph) * 0.012;
const runPhase = (t: number, moving: boolean, ph = 0) => moving ? Math.sin(t * 7 + ph) : 0;

/* ================= captions: 2-3 words, onset = measured word start +0.6 head +0.15 ================= */
const CAPS: [number, number, string][] = [
  [0.75, 1.61, "Pocong itu kini"], [1.61, 2.65, "jauh lebih dekat."],
  [3.05, 4.21, "Ia mulai melompat"], [4.21, 4.93, "ke arah warga."],
  [5.51, 7.11, "Satu lompatan, dua"], [7.11, 8.75, "lompatan, lalu bruk!"],
  [9.29, 10.37, "ia terjatuh lagi."], [10.69, 11.75, "Mbah Sonto langsung"],
  [11.75, 13.19, "berbalik dan lari."], [13.43, 13.95, "Aku balik."],
  [14.43, 15.81, "Urung mateni kompor."], [16.09, 16.87, "Melihat Pocong itu"],
  [16.87, 18.67, "kembali terjatuh, Dimas"], [18.67, 19.43, "dan Pak Margo"],
  [19.43, 20.75, "memberanikan diri mendekat."], [21.31, 22.41, "Mbah Jumino ikut"],
  [22.41, 24.17, "menyusul, sementara Tiara"], [24.17, 25.63, "merekam dengan ponselnya."],
  [25.83, 26.61, "Mbah Sonto yang"], [26.61, 27.87, "tadi lari akhirnya"],
  [27.87, 29.61, "kembali, meski berjalan"], [29.61, 30.49, "paling belakang."],
  [30.73, 31.51, "Ketika Pocong itu"], [31.51, 32.61, "mencoba bangkit lagi,"],
  [33.07, 34.23, "Pak Margo menghampirinya"], [34.23, 35.31, "dan menarik kain"],
  [35.31, 36.85, "putihnya. Dan ternyata,"], [37.25, 37.85, "bukan hantu."],
  [38.33, 39.73, "Melainkan seorang kakek"], [39.73, 40.43, "yang menyamar"],
  [40.43, 41.21, "jadi Pocong."],
];
const KEYWORDS = new Set(["pocong", "bruk!", "kompor.", "hantu.", "kakek", "kain"]);
function Captions({ t }: { t: number }) {
  const idx = CAPS.findIndex(([a, b], i) => t >= a && t < (CAPS[i + 1]?.[0] ?? b + 0.5));
  if (idx < 0) return null;
  const [a, , text] = CAPS[idx];
  const words = text.split(" ");
  const pop = 0.92 + 0.08 * easeOut(seg(t, a, a + 0.14));
  const big = text.includes("bruk!") || text.includes("hantu.") || text.includes("kompor.");
  return (
    <div style={{
      position: "absolute", left: 54, right: 154, bottom: 300, display: "flex", justifyContent: "center",
      fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: big ? 64 : 56,
      transform: `scale(${pop})`, pointerEvents: "none", textAlign: "center",
    }}>
      <div style={{ display: "flex", gap: 26, flexWrap: "wrap", justifyContent: "center", textShadow: "3px 0 0 #14101e,-3px 0 0 #14101e,0 3px 0 #14101e,0 -3px 0 #14101e,3px 3px 0 #14101e,-3px -3px 0 #14101e,3px -3px 0 #14101e,-3px 3px 0 #14101e,0 8px 18px rgba(0,0,0,.65)" }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: KEYWORDS.has(w.toLowerCase()) ? "#ffd23e" : "#ffffff" }}>{w}</span>
        ))}
      </div>
    </div>
  );
}

/* ================= main ================= */
export const PocongKakek: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = camAt(t);
  const blink = (tt: number, ph: number) => ((tt + ph) % 2.7) < 0.13;
  const poc = pocongState(t);
  const revealed = t >= 35.62;
  const clothU = seg(t, 34.7, 35.9); // white cloth pulled away

  // villagers choreography
  const sontoRun = t >= 10.9 && t < 15.9;
  const sontoBack = t >= 25.7;
  const sontoP: V3t = t < 10.9 ? [-2.2, 0, 1.9]
    : t < 15.9 ? [lerp(-2.2, -4.3, smooth(seg(t, 10.9, 15.6))), 0, lerp(1.9, 2.7, seg(t, 10.9, 15.6))]
    : t < 25.7 ? [-8.5, 0, -4.5]
    : [lerp(-5.0, -3.5, smooth(seg(t, 25.7, 38.6))), 0, lerp(-3.4, 1.5, smooth(seg(t, 25.7, 38.6)))];
  const approach = smooth(seg(t, 16.4, 20.4));
  const margoP: V3t = t < 32.9
    ? [lerp(1.7, 1.55, approach), 0, lerp(2.0, 1.35, approach)]
    : [lerp(1.55, 1.5, smooth(seg(t, 32.9, 34.6))), 0, lerp(1.35, 1.05, smooth(seg(t, 32.9, 34.6)))];
  const dimasP: V3t = [lerp(-1.15, -1.45, approach), 0, lerp(2.1, 1.6, approach)];
  const juminoP: V3t = [lerp(-3.1, -2.8, smooth(seg(t, 20.9, 22.8))), 0, lerp(2.15, 1.85, smooth(seg(t, 20.9, 22.8)))];
  const tiaraP: V3t = [3.35, 0, 1.75];
  const margoPull = t >= 34.4 && t < 36.2;
  const groupShock = t >= 35.62;

  const fadeIn = 1 - seg(t, 0, 0.45);
  const flash = t >= 35.55 && t < 35.95 ? Math.sin(seg(t, 35.55, 35.95) * Math.PI) * 0.5 : 0;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0a1428 0%,#12233f 42%,#1b3050 62%,#14263c 100%)" }}>
      <ThreeCanvas width={1080} height={1920}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}
        camera={{ fov: 47, near: 0.1, far: 220, position: [0, 2.4, 8] }}>
        <CameraRig t={t} />
        <fog attach="fog" args={["#16283f", 17, 72]} />
        <ambientLight intensity={0.85} color="#93aed6" />
        <hemisphereLight args={["#8fb0dd", "#22301f", 0.75]} />
        <directionalLight position={[-14, 16, 6]} intensity={2.6} color="#cfe0ff" />
        <directionalLight position={[10, 5, 12]} intensity={0.55} color="#7fa0c8" />
        <WorldSet t={t} />

        {/* pocong / revealed kakek */}
        {!revealed ? (
          <Actor kind="pocong" expr={t < 7.7 ? "scary" : t < 30.5 ? "worried" : "fear"}
            p={poc.p} h={3.15} camX={cam.pos[0]} camZ={cam.pos[2]}
            blink={blink(t, 0.4)} rotX={poc.rotX} lean={poc.lean} squash={poc.squash}
            gaze={Math.sin(t * 0.9) * 0.6} />
        ) : (
          <Actor kind="kakek" expr="shock" p={[0.3, Math.sin(seg(t, 35.62, 36.3) * Math.PI) * 0.14, 0.5]}
            h={3.0} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 1.2)}
            armL={-2.15} armR={2.15} lean={Math.sin(t * 3.1) * 0.025} />
        )}
        {/* pulled white cloth flying off */}
        {clothU > 0 && clothU < 1 ? (
          <mesh position={[
            lerp(0.35, 2.6, easeOut(clothU)),
            lerp(1.7, 0.5, clothU * clothU) + Math.sin(clothU * Math.PI) * 0.8,
            lerp(0.55, 1.7, clothU),
          ]} rotation={[clothU * 4.2, clothU * 2.4, clothU * 3.1]} scale={[1, 1.5, 1]}>
            <planeGeometry args={[1.15, 1.5, 6, 6]} />
            <meshStandardMaterial color="#dde0e7" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {t >= 35.9 ? (
          <mesh position={[2.65, 0.1, 1.75]} rotation={[-Math.PI / 2 + 0.25, 0, 0.7]} scale={[1, 1.4, 1]}>
            <planeGeometry args={[1.15, 1.5]} />
            <meshStandardMaterial color="#cfd3dc" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        ) : null}

        {/* villagers */}
        <Actor kind="margo" expr={groupShock ? "shock" : margoPull ? "angry" : t < 15.9 ? "fear" : "grim"}
          p={margoP} h={3.05} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 0.9)}
          armL={margoPull ? -1.9 : -0.42} armR={margoPull ? 1.2 : groupShock ? 2.3 : 0.42}
          bob={walkBob(t, t >= 16.4 && t < 20.4 || t >= 32.9 && t < 34.6, 1)}
          run={runPhase(t, t >= 16.4 && t < 20.4, 1)} />
        <Actor kind="dimas" expr={groupShock ? "shock" : "worried"}
          p={dimasP} h={2.95} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 1.7)}
          armL={groupShock ? -2.4 : -0.5} armR={groupShock ? 2.4 : 0.5}
          bob={walkBob(t, t >= 16.4 && t < 20.4, 2.4)} run={runPhase(t, t >= 16.4 && t < 20.4, 2.4)} />
        <Actor kind="jumino" expr={groupShock ? "shock" : "worried"}
          p={juminoP} h={2.8} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 2.2)}
          armL={-0.45} armR={1.15} bob={walkBob(t, t >= 20.9 && t < 22.8, 0.6)}
          run={runPhase(t, t >= 20.9 && t < 22.8, 0.6)} />
        <Actor kind="tiara" expr={groupShock ? "shock" : "record"}
          p={tiaraP} h={2.9} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 0.2)}
          armL={0.95} armR={-0.95} bob={walkBob(t, false, 3.1)} />
        <Actor kind="sonto" expr={t >= 12.9 && t < 15.9 ? "shout" : groupShock ? "shock" : "fear"}
          p={sontoP} h={2.85} camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, 2.8)}
          armL={sontoRun ? -2.6 + Math.sin(t * 9) * 0.18 : -0.55}
          armR={sontoRun ? 2.6 - Math.cos(t * 9) * 0.18 : groupShock ? 2.2 : 0.55}
          bob={walkBob(t, sontoRun || sontoBack, 4.2)}
          run={runPhase(t, sontoRun, 4.2) || (sontoBack ? Math.sin(t * 4.6) * 0.55 : 0)}
          mouthOpen={t >= 12.9 && t < 15.9 ? 1 : 0} />
      </ThreeCanvas>

      {/* vignette + grade */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(4,8,20,.55) 100%)" }} />
      <Captions t={t} />
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff6dd", opacity: flash, pointerEvents: "none" }} /> : null}
      {fadeIn > 0 ? <div style={{ position: "absolute", inset: 0, background: "#050a16", opacity: fadeIn, pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};

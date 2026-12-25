import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "@fontsource/montserrat/800.css";

export const FPS = 30;
export const DURATION_FRAMES = 1188; // 39.6 s V3 (voice akhir Mamang Ghufron + tail)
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
      c.strokeStyle = i % 2 === 0 ? "#a8a8b0" : "#2a2428"; c.lineWidth = 4;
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
    c.closePath(); c.fillStyle = "#aeb6c2"; c.fill();
    c.save(); c.clip();
    const g = c.createLinearGradient(150, 0, 490, 0);
    g.addColorStop(0, "rgba(60,80,140,.42)"); g.addColorStop(0.42, "rgba(210,220,235,.10)"); g.addColorStop(1, "rgba(14,18,48,.52)");
    c.fillStyle = g; c.fillRect(140, 20, 360, 730);
    for (let i = 0; i < 110; i++) { // dirt stains + folds
      c.fillStyle = i % 3 ? "rgba(96,84,66,.20)" : "rgba(52,54,66,.22)";
      c.beginPath(); c.ellipse(190 + rnd(i) * 260, 300 + rnd(i + 5) * 420, 8 + rnd(i + 2) * 30, 5 + rnd(i + 7) * 16, rnd(i) * 3, 0, 7); c.fill();
    }
    c.strokeStyle = "rgba(70,76,96,.4)"; c.lineWidth = 5;
    for (let i = 0; i < 9; i++) { const x = 205 + i * 29; c.beginPath(); c.moveTo(x, 300); c.quadraticCurveTo(x + (rnd(i) - 0.5) * 26, 520, x + (rnd(i + 3) - 0.5) * 18, 712); c.stroke(); }
    c.restore();
    c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
    // face opening
    c.beginPath(); c.ellipse(320, 222, 104, 126, 0, 0, 7);
    c.fillStyle = "#100d16"; c.fill(); c.lineWidth = 10; c.stroke();
    c.save();
    c.beginPath(); c.ellipse(320, 222, 98, 120, 0, 0, 7); c.clip();
    c.translate(0, -34); beanHead(c, "#dfa878");
    longHairBeard(c, true);
    headwrap(c);
    if (expr === "scary") {
      // hollow dark sockets, small red pupils, tear streaks (source pocong)
      for (const s of [-1, 1]) {
        c.beginPath(); c.ellipse(320 + s * 62, 238, 34, 42, 0, 0, 7);
        c.fillStyle = "#14101c"; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
        c.beginPath(); c.arc(320 + s * 62 + gaze * 8, 240, 9, 0, 7); c.fillStyle = "#e02323"; c.fill();
        c.strokeStyle = "rgba(20,16,28,.75)"; c.lineWidth = 7; c.lineCap = "round";
        c.beginPath(); c.moveTo(320 + s * 58, 278); c.quadraticCurveTo(320 + s * 66, 318, 320 + s * 56, 352); c.stroke();
      }
      c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = "round";
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(320 + s * 98, 182); c.lineTo(320 + s * 34, 202); c.stroke(); }
      c.beginPath(); c.ellipse(320, 330, 24, 32, 0, 0, 7); c.fillStyle = "#20090e"; c.fill();
      c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    } else { eyes(c, expr, blink, gaze); mouth(c, expr, mouthOpen); }
    c.restore();
    c.beginPath(); c.ellipse(320, 222, 104, 126, 0, 0, 7); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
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
    torso(c, "#17171d", (cc) => { // white shirt inside open black jacket (photo)
      cc.fillStyle = "#f2f0ea";
      cc.beginPath(); cc.moveTo(282, 386); cc.lineTo(358, 386); cc.lineTo(372, 640); cc.lineTo(268, 640); cc.closePath(); cc.fill();
      cc.fillStyle = "rgba(120,120,130,.35)"; cc.fillRect(314, 400, 5, 235);
      cc.strokeStyle = "#3c3c46"; cc.lineWidth = 8;
      cc.beginPath(); cc.moveTo(282, 386); cc.lineTo(268, 640); cc.moveTo(358, 386); cc.lineTo(372, 640); cc.stroke();
    });
    arm(c, 246, 428, armL, 196, skin, "#17171d");
    arm(c, 394, 428, armR, 196, skin, "#17171d");
    beanHead(c, "#dfa878");
    longHairBeard(c, true);
    headwrap(c);
    // sunken cheeks + eye shadow + nose line (photo elder, bean version)
    c.fillStyle = "rgba(112,66,40,.34)";
    for (const s2 of [-1, 1]) {
      c.beginPath(); c.ellipse(320 + s2 * 74, 244, 46, 30, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(320 + s2 * 104, 318, 30, 52, s2 * 0.35, 0, 7); c.fill();
    }
    c.strokeStyle = "rgba(120,74,44,.8)"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(320, 248); c.quadraticCurveTo(310, 292, 322, 306); c.stroke();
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
      c.fillStyle = "#3f5a34"; c.beginPath(); c.roundRect(218, 70, 204, 96, 34); c.fill();
      c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#33482a"; c.beginPath(); c.roundRect(196, 152, 248, 30, 15); c.fill(); c.stroke(); // clean brim, no antenna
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
      c.fillStyle = "#0d1c33"; c.beginPath(); c.roundRect(284, 284, 72, 118, 8); c.fill();
      c.save(); c.beginPath(); c.roundRect(284, 284, 72, 118, 8); c.clip();
      c.fillStyle = "#e8e2c8"; c.beginPath(); c.arc(306, 306, 11, 0, 7); c.fill(); // moon in frame
      c.fillStyle = "#1d4a2a"; c.fillRect(284, 356, 72, 46); // grass
      c.save(); c.translate(322, 356); c.rotate(-1.05); // same fallen pocong she records
      c.fillStyle = "#aeb6c2"; c.beginPath(); c.roundRect(-15, -44, 30, 88, 14); c.fill();
      c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#8a6f4d"; for (const yy of [-18, 8, 32]) c.fillRect(-15, yy, 30, 5);
      c.fillStyle = "#14101c"; c.beginPath(); c.ellipse(0, -30, 9, 11, 0, 0, 7); c.fill();
      c.fillStyle = "#e02323"; c.beginPath(); c.arc(-4, -31, 2.4, 0, 7); c.arc(4, -31, 2.4, 0, 7); c.fill();
      c.restore(); c.restore();
      c.fillStyle = "#e83a3a"; c.beginPath(); c.arc(344, 298, 6, 0, 7); c.fill();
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

/* ================= world V2: dark blue night field, tall grass (source look) ================= */
function SilTree({ p, s, seed, palm = false }: { p: V3t; s: number; seed: number; palm?: boolean }) {
  if (palm) return (
    <group position={p} scale={[s, s, s]}>
      <mesh position={[0, 2.6, 0]} rotation={[0, 0, 0.14]}>
        <cylinderGeometry args={[0.09, 0.17, 5.4, 6]} /><meshBasicMaterial color="#0d1626" /></mesh>
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * 1.15 + 0.75, 5.35 - Math.abs(Math.sin(a)) * 0.35, Math.sin(a) * 0.5]}
          rotation={[0, -a, -0.55]} scale={[1.9, 0.16, 0.42]}>
          <sphereGeometry args={[0.85, 10, 6]} /><meshBasicMaterial color="#0e1a2c" /></mesh>;
      })}
    </group>
  );
  return (
    <group position={p} scale={[s, s, s]}>
      <mesh position={[0, 1.6, 0]} rotation={[0, 0, (rnd(seed) - 0.5) * 0.2]}>
        <cylinderGeometry args={[0.1, 0.22, 3.3, 6]} /><meshBasicMaterial color="#0c1524" /></mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(rnd(seed + i) - 0.5) * 2.2, 3.5 + rnd(seed + i + 9) * 0.9, (rnd(seed + i + 4) - 0.5) * 1.2]}
          scale={[1.55, 0.62, 1]}>
          <sphereGeometry args={[1.15 + rnd(seed + i + 2) * 0.5, 12, 8]} />
          <meshBasicMaterial color={i % 2 ? "#10203a" : "#0d1c33"} /></mesh>
      ))}
    </group>
  );
}
function HouseSil({ p, s }: { p: V3t; s: number }) {
  return (
    <group position={p} scale={[s, s, s]}>
      <mesh position={[0, 1.1, 0]}><boxGeometry args={[3.6, 2.2, 2.6]} /><meshBasicMaterial color="#101d31" /></mesh>
      <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.3, 1, 1.05]}>
        <coneGeometry args={[2.5, 1.35, 4]} /><meshBasicMaterial color="#0b1626" /></mesh>
      <mesh position={[-0.8, 1.25, 1.32]}><planeGeometry args={[0.55, 0.7]} />
        <meshBasicMaterial color="#d8a860" toneMapped={false} /></mesh>
    </group>
  );
}
const bladeTex = () => makeTex("blades", 256, 256, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = rnd(i + 3) * w, bh = 90 + rnd(i + 7) * 160, bend = (rnd(i + 11) - 0.5) * 70;
    c.strokeStyle = ["#1d4a2a", "#276036", "#173d24", "#2f7040", "#12301c"][i % 5];
    c.lineWidth = 3 + rnd(i + 5) * 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + bend * 0.3, h - bh * 0.6, x + bend, h - bh); c.stroke();
  }
});
function GrassField() {
  const cards = useMemo(() => {
    const out: { x: number; z: number; w: number; h: number; r: number; o: number }[] = [];
    for (let i = 0; i < 240; i++) {
      const z = -7 + Math.pow(rnd(i + 21), 1.35) * 13.0; // denser near camera
      out.push({ x: (rnd(i + 1) - 0.5) * 30, z, w: 1.4 + rnd(i + 6) * 1.9, h: 0.42 + rnd(i + 9) * 0.58, r: (rnd(i + 4) - 0.5) * 0.5, o: 0.75 + rnd(i + 13) * 0.25 });
    }
    return out.sort((a, b) => a.z - b.z);
  }, []);
  const tex = bladeTex();
  return (<group>{cards.map((g, i) => (
    <mesh key={i} position={[g.x, g.h / 2 - 0.05, g.z]} rotation={[0, g.r, 0]}>
      <planeGeometry args={[g.w, g.h]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.12} side={THREE.DoubleSide} opacity={g.o} toneMapped={false} color="#86a894" />
    </mesh>))}</group>);
}
function WorldSet({ t }: { t: number }) {
  const stars = useMemo(() => {
    const arr = new Float32Array(360 * 3);
    for (let i = 0; i < 360; i++) {
      const a = rnd(i) * Math.PI * 2, e = 0.2 + rnd(i + 5) * 1.15, r = 95;
      arr[i * 3] = Math.cos(a) * Math.cos(e) * r; arr[i * 3 + 1] = Math.sin(e) * r; arr[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r - 20;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial map={grassTex()} color="#5a7268" roughness={1} />
      </mesh>
      {/* big moon + halo (source) */}
      <sprite position={[-9, 16.5, -42]} scale={[17, 17, 1]}>
        <spriteMaterial map={glowTex()} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} color="#cfe0ff" /></sprite>
      <mesh position={[-9, 16.5, -43]}><circleGeometry args={[3.4, 40]} />
        <meshBasicMaterial map={moonTex()} transparent toneMapped={false} /></mesh>
      <points geometry={stars}>
        <pointsMaterial color="#dfe8ff" size={0.5} sizeAttenuation transparent opacity={0.85} depthWrite={false} /></points>
      {/* flat pale clouds */}
      {[[-19, 16.5, -48, 6.5], [4, 18.5, -52, 8.5], [20, 14.5, -46, 5.5], [-3, 20.5, -55, 9.5], [13, 17, -50, 6]].map(([x, y, z, s], i) => (
        <group key={i} position={[x + Math.sin(t * 0.04 + i * 2) * 1.4, y, z]}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[(k - 1) * s * 0.4, (k % 2) * 0.55, 0]} scale={[1.8, 0.36, 1]}>
              <sphereGeometry args={[s * 0.32, 14, 10]} />
              <meshBasicMaterial color="#33486e" transparent opacity={0.95} /></mesh>
          ))}
        </group>
      ))}
      {/* hills + volcano silhouette */}
      <mesh position={[6, 0.6, -38]} scale={[1, 0.42, 1]}><coneGeometry args={[17, 13, 24]} />
        <meshBasicMaterial color="#122239" /></mesh>
      <mesh position={[-22, 0.8, -30]} scale={[1.4, 0.3, 1]}><sphereGeometry args={[18, 20, 10]} />
        <meshBasicMaterial color="#0f1f36" /></mesh>
      <mesh position={[24, 0.7, -28]} scale={[1.3, 0.28, 1]}><sphereGeometry args={[16, 20, 10]} />
        <meshBasicMaterial color="#0e1d33" /></mesh>
      {/* silhouette treeline + palms + houses */}
      <SilTree p={[-7.5, 0, -9]} s={1.15} seed={11} />
      <SilTree p={[7, 0, -10]} s={1.3} seed={23} />
      <SilTree p={[-12.5, 0, -5]} s={1.0} seed={37} />
      <SilTree p={[12, 0, -4]} s={1.1} seed={41} />
      <SilTree p={[-4.5, 0, -13]} s={1.4} seed={53} />
      <SilTree p={[5, 0, -13.5]} s={1.25} seed={67} />
      <SilTree p={[-9.5, 0, -7]} s={1.05} seed={71} palm />
      <SilTree p={[10.5, 0, -8]} s={1.15} seed={83} palm />
      <SilTree p={[2.5, 0, -15]} s={1.3} seed={97} palm />
      <HouseSil p={[-10.5, 0, -12]} s={1.05} />
      <HouseSil p={[11.5, 0, -13]} s={1.2} />
      {/* low fence silhouette */}
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} position={[-12 + i * 1.5, 0.34, -6.4 + Math.sin(i * 1.7) * 0.12]}>
          <boxGeometry args={[0.11, 0.72, 0.11]} /><meshBasicMaterial color="#0d1828" /></mesh>
      ))}
      <mesh position={[0, 0.5, -6.4]}><boxGeometry args={[24.5, 0.07, 0.06]} />
        <meshBasicMaterial color="#0d1828" /></mesh>
      <GrassField />
      {/* ground mist */}
      {[-4.5, -1.2, 2.2].map((z, i) => (
        <mesh key={i} position={[Math.sin(t * 0.18 + i * 2.4) * 1.2, 0.3 + i * 0.15, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[32, 2.8]} />
          <meshBasicMaterial color="#9fb6d8" transparent opacity={0.13} depthWrite={false} /></mesh>
      ))}
    </group>
  );
}

/* ================= shots V2: source order/framing; staging per shot ================= */
type Place = { x: number; z: number; x2?: number; z2?: number; h?: number; expr?: Expr;
  armL?: number; armR?: number; run?: number; bob?: number; lean?: number; rotX?: number; y?: number };
type Shot = { a: number; b: number; pos: V3t; pos2: V3t; look: V3t; look2: V3t; fov: number;
  cast: Partial<Record<Kind, Place>> };
const GRP = (z: number, h = 2.35): Partial<Record<Kind, Place>> => ({
  jumino: { x: -2.6, z, h: h * 0.94, expr: "fear" },
  margo: { x: -1.35, z, h, expr: "fear" },
  dimas: { x: 0.1, z, h: h * 0.97, expr: "fear" },
  sonto: { x: 1.05, z: z - 0.25, h: h * 0.9, expr: "fear" },
  tiara: { x: 2.1, z, h: h * 0.95, expr: "worried", armL: 0.95, armR: -0.95 },
});
const SHOTS: Shot[] = [
  // pocong hops toward them, medium, grass foreground
  { a: 0, b: 3.9, pos: [0.4, 1.7, 6.4], pos2: [0.2, 1.62, 5.9], look: [-0.3, 1.35, -0.6], look2: [0, 1.3, -0.2], fov: 47,
    cast: { pocong: { x: -0.9, z: -1.5, x2: 0, z2: -0.55, h: 2.75, expr: "scary" } } },
  // satu lompatan
  { a: 3.9, b: 5.0, pos: [0.2, 1.6, 5.9], pos2: [0.1, 1.58, 5.7], look: [0, 1.3, -0.2], look2: [0.1, 1.32, 0.1], fov: 47,
    cast: { pocong: { x: 0, z: -0.55, x2: 0.15, z2: 0.15, h: 2.85, expr: "scary" } } },
  // dua lompatan lalu BRUK fall
  { a: 5.0, b: 6.3, pos: [0.1, 1.58, 5.7], pos2: [0, 1.55, 5.6], look: [0.1, 1.3, 0.1], look2: [0.15, 1.05, 0.6], fov: 47,
    cast: { pocong: { x: 0.15, z: 0.15, x2: 0.2, z2: 0.85, h: 2.85, expr: "scary" } } },
  // group wide, pocong fallen foreground diagonal
  { a: 6.3, b: 8.6, pos: [0, 2.15, 9.6], pos2: [0, 2.08, 9.25], look: [0, 1.25, 0.4], look2: [0, 1.22, 0.4], fov: 48,
    cast: { ...GRP(0.2), pocong: { x: -0.72, z: 3.1, y: 0.34, h: 3.0, expr: "worried", rotX: -1.08, lean: 0.62 } } },
  // Sontoloyo foreground, turns and runs
  { a: 8.6, b: 10.8, pos: [0.3, 1.95, 8.6], pos2: [0.7, 1.9, 8.3], look: [-0.4, 1.4, 0.6], look2: [0.6, 1.35, 0.9], fov: 47,
    cast: { jumino: { x: -2.9, z: 0.1, h: 2.2, expr: "fear" }, margo: { x: 2.6, z: 0.2, h: 2.35, expr: "fear" },
      dimas: { x: 1.5, z: 0.1, h: 2.3, expr: "fear" }, tiara: { x: -1.9, z: 0.15, h: 2.25, expr: "worried", armL: 0.95, armR: -0.95 },
      sonto: { x: -0.7, z: 1.9, x2: 1.65, z2: 2.5, h: 2.95, expr: "fear", armL: -2.7, armR: 2.7, run: 1 } } },
  // Sonto medium, moon+palm+house, shout kompor
  { a: 10.8, b: 13.6, pos: [-0.4, 1.75, 7.2], pos2: [-0.55, 1.7, 6.9], look: [-1.15, 1.45, 0.6], look2: [-1.2, 1.45, 0.6], fov: 46,
    cast: { sonto: { x: -1.25, z: 0.9, x2: -1.05, z2: 1.15, h: 2.85, expr: "shout", armL: -2.85, armR: 2.85, run: 0.7 } } },
  // melihat pocong: standing medium
  { a: 13.6, b: 14.6, pos: [0.2, 1.65, 6.2], pos2: [0.15, 1.62, 6.0], look: [0.1, 1.3, 0], look2: [0.1, 1.28, 0], fov: 47,
    cast: { pocong: { x: 0.1, z: 0, h: 2.8, expr: "scary" } } },
  // kembali terjatuh: fallen right in grass
  { a: 14.6, b: 15.7, pos: [0, 1.5, 6.6], pos2: [-0.1, 1.47, 6.4], look: [0.5, 0.85, 0.9], look2: [0.55, 0.85, 0.9], fov: 47,
    cast: { pocong: { x: 0.75, z: 1.15, y: 0.36, h: 3.05, expr: "worried", rotX: -1.08, lean: -0.42 } } },
  // Dimas & Pak Margo (+Tiara) medium, fallen pocong foreground, push-in
  { a: 15.7, b: 18.9, pos: [-0.25, 1.95, 9.2], pos2: [-0.3, 1.85, 8.1], look: [-0.15, 1.4, 0.8], look2: [-0.2, 1.38, 0.9], fov: 47,
    cast: { margo: { x: -1.45, z: 1.0, x2: -1.32, z2: 1.35, h: 2.85, expr: "grim", armR: 1.5 },
      dimas: { x: 0.35, z: 1.0, x2: 0.3, z2: 1.35, h: 2.8, expr: "grim" },
      tiara: { x: 1.7, z: 0.95, x2: 1.6, z2: 1.25, h: 2.65, expr: "worried", armL: 0.95, armR: -0.95 },
      jumino: { x: -2.24, z: 0.35, h: 2.45, expr: "fear", armR: 1.25 },
      sonto: { x: 2.34, z: 0.3, h: 2.4, expr: "fear" },
      pocong: { x: 0.9, z: 3.3, y: 0.34, h: 3.1, expr: "worried", rotX: -1.08, lean: 0.66 } } },
  // Jumino menyusul, flashlight
  { a: 18.9, b: 20.4, pos: [-0.5, 1.8, 7.4], pos2: [-0.6, 1.76, 7.1], look: [-1.1, 1.35, 0.8], look2: [-1.05, 1.34, 0.85], fov: 46,
    cast: { jumino: { x: -1.35, z: 0.7, x2: -1.05, z2: 1.0, h: 2.7, expr: "grim", armR: 1.25, run: 0.55 },
      tiara: { x: 1.9, z: 0.8, h: 2.6, expr: "worried", armL: 0.95, armR: -0.95 } } },
  // Tiara CU recording
  { a: 20.4, b: 22.4, pos: [0.55, 1.85, 5.6], pos2: [0.5, 1.82, 5.35], look: [0.35, 1.5, 0.7], look2: [0.35, 1.5, 0.7], fov: 45,
    cast: { tiara: { x: 0.35, z: 0.7, h: 3.05, expr: "record", armL: 0.95, armR: -0.95 } } },
  // phone viewfinder POV: fallen pocong in grass
  { a: 22.4, b: 23.4, pos: [0, 1.35, 6.0], pos2: [0.05, 1.32, 5.8], look: [0.25, 0.7, 1.1], look2: [0.3, 0.7, 1.15], fov: 46,
    cast: { pocong: { x: -0.08, z: 1.3, y: 0.38, h: 3.15, expr: "worried", rotX: -1.08, lean: -0.5 } } },
  // Sontoloyo kembali: medium standing with cane
  { a: 23.4, b: 25.0, pos: [0.4, 1.8, 7.6], pos2: [0.35, 1.77, 7.35], look: [0.15, 1.35, 0.6], look2: [0.15, 1.34, 0.6], fov: 46,
    cast: { sonto: { x: 0.15, z: 0.6, h: 2.75, expr: "worried", armL: -0.5, armR: 0.5 } } },
  // berjalan paling belakang: far small figure in mist
  { a: 25.0, b: 26.6, pos: [0, 2.0, 10.5], pos2: [0, 1.95, 10.2], look: [1.6, 1.0, -1.5], look2: [1.45, 0.98, -1.2], fov: 48,
    cast: { sonto: { x: 2.3, z: -2.6, x2: 1.9, z2: -1.9, h: 2.6, expr: "worried", run: 0.5 } } },
  // group from behind line: Tiara, Jumino, Sonto last
  { a: 26.6, b: 28.3, pos: [0, 1.95, 8.9], pos2: [0, 1.9, 8.6], look: [-0.3, 1.35, 0.7], look2: [-0.3, 1.34, 0.7], fov: 47,
    cast: { tiara: { x: -2.15, z: 0.9, h: 2.75, expr: "grim", armL: 0.95, armR: -0.95 },
      jumino: { x: -0.75, z: 0.95, h: 2.7, expr: "grim", armR: 1.25 },
      sonto: { x: 0.45, z: 0.55, x2: 0.35, z2: 0.8, h: 2.45, expr: "worried", run: 0.45 } } },
  // ketika pocong mencoba bangkit: fallen wide -> rising
  { a: 28.3, b: 30.9, pos: [0, 1.8, 8.4], pos2: [0.1, 1.72, 7.9], look: [0, 1.0, 0.7], look2: [0.25, 1.2, 0.7], fov: 47,
    cast: { pocong: { x: -0.4, z: 1.0, x2: 0.35, z2: 0.75, h: 2.85, expr: "fear" } } },
  // Pak Margo menghampiri, pocong kneeling right
  { a: 30.9, b: 32.5, pos: [0, 1.85, 8.2], pos2: [0, 1.8, 7.9], look: [0.1, 1.35, 0.7], look2: [0.15, 1.36, 0.7], fov: 47,
    cast: { margo: { x: -2.3, z: 1.0, x2: -1.55, z2: 1.05, h: 2.85, expr: "angry", run: 0.6 },
      pocong: { x: 1.35, z: 0.75, h: 2.7, expr: "fear", rotX: -0.3 } } },
  // menarik kain: back of pocong center, Margo pulls
  { a: 32.5, b: 34.9, pos: [0.2, 1.9, 8.0], pos2: [0.15, 1.86, 7.7], look: [0.1, 1.45, 0.8], look2: [0.1, 1.46, 0.8], fov: 47,
    cast: { pocong: { x: -0.55, z: 0.85, h: 3.05, expr: "fear" },
      margo: { x: 1.15, z: 1.0, h: 2.9, expr: "angry", armL: -2.2, armR: 1.6 },
      dimas: { x: 0.35, z: 0.35, h: 2.55, expr: "grim" },
      jumino: { x: -2.28, z: 0.3, h: 2.4, expr: "fear", armR: 1.25 },
      tiara: { x: 2.22, z: 0.35, h: 2.5, expr: "worried", armL: 0.95, armR: -0.95 },
      sonto: { x: -1.65, z: 0.2, h: 2.35, expr: "fear" } } },
  // cloth lifted/flying, reveal begins
  { a: 34.9, b: 35.9, pos: [0.3, 1.85, 7.6], pos2: [0.35, 1.82, 7.35], look: [0.3, 1.5, 0.8], look2: [0.45, 1.5, 0.8], fov: 46,
    cast: { margo: { x: -1.18, z: 1.0, h: 2.85, expr: "angry", armL: -2.6, armR: 2.2 },
      kakek: { x: 0.85, z: 0.85, h: 2.85, expr: "shock", armL: -2.5, armR: 2.5 } } },
  // bukan hantu! kakek CU hands to head
  { a: 35.9, b: 37.0, pos: [0.35, 1.85, 5.4], pos2: [0.35, 1.82, 5.2], look: [0.3, 1.55, 0.7], look2: [0.3, 1.55, 0.7], fov: 45,
    cast: { kakek: { x: 0.3, z: 0.7, h: 3.1, expr: "shock", armL: -2.75, armR: 2.75 } } },
  // very wide group line
  { a: 37.0, b: 39.6, pos: [0, 2.45, 12.6], pos2: [0, 2.38, 12.2], look: [0, 1.25, 0.2], look2: [0, 1.24, 0.2], fov: 49,
    cast: { jumino: { x: -2.58, z: 0.2, h: 2.55, expr: "shock", armR: 1.25 },
      margo: { x: -1.62, z: 0.25, h: 2.75, expr: "shock", armL: -2.3, armR: 2.3 },
      kakek: { x: -0.42, z: 0.3, h: 2.8, expr: "shock", armL: -2.5, armR: 2.5 },
      dimas: { x: 0.78, z: 0.25, h: 2.7, expr: "shock", armL: -2.4, armR: 2.4 },
      sonto: { x: 1.72, z: 0.1, h: 2.5, expr: "shock", armL: -2.4, armR: 2.4 },
      tiara: { x: 2.58, z: 0.25, h: 2.65, expr: "shock", armL: 0.95, armR: -0.95 } } },
];
function camAt(t: number) {
  const s = SHOTS.find((sh) => t >= sh.a && t < sh.b) ?? SHOTS[SHOTS.length - 1];
  const u = smooth(seg(t, s.a, s.b));
  const shake = (t > 6.15 && t < 6.65) ? Math.sin(t * 90) * 0.045 * (1 - seg(t, 6.15, 6.65)) : 0;
  return {
    shot: s,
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
const hopY = (t: number, a: number, b: number) => (t >= a && t <= b) ? Math.sin(seg(t, a, b) * Math.PI) * 0.62 : 0;
function pocongMotion(t: number) {
  let y = 0, rotX = 0, lean = Math.sin(t * 2.2) * 0.03, squash = 1;
  const hops: [number, number][] = [[0.5, 1.25], [1.7, 2.45], [2.9, 3.65], [4.05, 4.8], [5.15, 5.9]];
  for (const [a, b] of hops) {
    y = Math.max(y, hopY(t, a, b));
    if (t >= b && t < b + 0.2) squash = 1 - Math.sin(seg(t, b, b + 0.2) * Math.PI) * 0.12;
  }
  if (t >= 5.95 && t < 6.3) { const u = seg(t, 5.95, 6.3); rotX = -1.42 * (u * u * (3 - 2 * u)); y = Math.sin(u * Math.PI) * 0.18; }
  if (t >= 28.3 && t < 30.9) { // rise from fallen to kneeling wobble
    const u = seg(t, 28.7, 30.3);
    rotX = lerp(-1.42, -0.3, smooth(u)) + Math.sin(t * 7.5) * 0.06 * seg(t, 29.6, 30.4);
    y = Math.sin(u * Math.PI) * 0.25;
  }
  return { y, rotX, lean, squash };
}

/* captions V2: source phrases, onset = measured word start +0.4 head +0.15 */
const CAPS: [number, string][] = [
  [0.55, "Jauh lebih dekat,"], [1.75, "dia mulai melompat"], [2.89, "ke arah mereka."],
  [4.07, "Satu lompatan..."], [5.17, "dua lompatan..."], [6.21, "lalu BRUK!"],
  [6.85, "Terjatuh lagi."], [8.75, "Mbah Sontoloyo"], [9.29, "langsung berbalik"], [10.15, "dan lari."],
  [10.99, "AKU BALIK SEK,"], [12.31, "URUNG MATENI KOMPOR!"],
  [13.73, "Melihat pocong itu"], [14.49, "kembali terjatuh,"], [15.89, "Dimas dan Pak Margo"],
  [16.77, "akhirnya memberanikan"], [17.69, "diri untuk mendekat."],
  [19.07, "Mbah Jumino"], [19.57, "ikut menyusul,"], [20.53, "sementara Tiara"],
  [21.29, "merekam kejadian"], [22.07, "menggunakan ponselnya."],
  [23.53, "Mbah Sontoloyo"], [24.25, "yang tadi sempat lari"], [25.45, "akhirnya kembali,"],
  [26.73, "meskipun masih"], [27.43, "berjalan paling belakang."],
  [28.43, "Ketika pocong itu"], [29.69, "mencoba bangkit lagi,"],
  [31.13, "Pak Margo langsung"], [31.99, "menghampirinya dan menarik"],
  [33.45, "kain putih"], [34.01, "yang membungkus tubuhnya."],
  [35.29, "Dan ternyata"], [35.91, "bukan hantu,"], [36.71, "melainkan"],
  [37.31, "MAMANG GHUFRON!"],
];
const KEYRED = new Set(["bruk!", "pocong", "hantu!"]);
const KEYYEL = new Set(["kompor!", "ponselnya.", "mamang", "ghufron!"]);
function Captions({ t }: { t: number }) {
  let idx = -1;
  CAPS.forEach(([a], i) => { if (t >= a) idx = i; });
  if (idx < 0 || t > 39.3) return null;
  const [a, text] = CAPS[idx];
  const pop = 0.92 + 0.08 * easeOut(seg(t, a, a + 0.14));
  const big = /BRUK|KOMPOR|hantu/.test(text);
  return (
    <div style={{ position: "absolute", left: 54, right: 154, bottom: 330, display: "flex", justifyContent: "center",
      fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: big ? 66 : 58,
      transform: `scale(${pop})`, pointerEvents: "none", textAlign: "center" }}>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center",
        textShadow: "3px 0 0 #14101e,-3px 0 0 #14101e,0 3px 0 #14101e,0 -3px 0 #14101e,3px 3px 0 #14101e,-3px -3px 0 #14101e,3px -3px 0 #14101e,-3px 3px 0 #14101e,0 8px 18px rgba(0,0,0,.65)" }}>
        {text.split(" ").map((w, i) => (
          <span key={i} style={{ color: KEYRED.has(w.toLowerCase()) ? "#ff4040" : KEYYEL.has(w.toLowerCase()) ? "#ffd23e" : "#ffffff" }}>{w}</span>
        ))}
      </div>
    </div>
  );
}
function Viewfinder({ t }: { t: number }) {
  if (t < 22.4 || t >= 23.4) return null;
  const corner = (top: boolean, left: boolean): React.CSSProperties => ({
    position: "absolute", width: 74, height: 74,
    [top ? "top" : "bottom"]: 210, [left ? "left" : "right"]: 64,
    borderTop: top ? "7px solid rgba(255,255,255,.85)" : undefined,
    borderBottom: !top ? "7px solid rgba(255,255,255,.85)" : undefined,
    borderLeft: left ? "7px solid rgba(255,255,255,.85)" : undefined,
    borderRight: !left ? "7px solid rgba(255,255,255,.85)" : undefined,
  } as React.CSSProperties);
  return (<div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 34px rgba(2,4,10,.92)" }} />
    <div style={corner(true, true)} /><div style={corner(true, false)} />
    <div style={corner(false, true)} /><div style={corner(false, false)} />
    <div style={{ position: "absolute", top: 250, left: "50%", marginLeft: -13, width: 26, height: 26, borderRadius: 13,
      background: Math.floor(t * 2) % 2 ? "#e83a3a" : "#7a1a1a" }} />
  </div>);
}

/* ================= main V2 ================= */
export const PocongKakek: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = camAt(t);
  const shot = cam.shot;
  const u = smooth(seg(t, shot.a, shot.b));
  const blink = (tt: number, ph: number) => ((tt + ph) % 2.7) < 0.13;
  const pm = pocongMotion(t);
  const clothU = seg(t, 34.15, 35.2);
  const fadeIn = 1 - seg(t, 0, 0.4);
  const phases: Record<string, number> = { margo: 0.9, dimas: 1.7, jumino: 2.2, tiara: 0.2, sonto: 2.8, pocong: 0.4, kakek: 1.2 };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#060e20 0%,#0b1a33 40%,#12263f 62%,#0d1f33 100%)" }}>
      <ThreeCanvas width={1080} height={1920}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.28 }}
        camera={{ fov: 47, near: 0.1, far: 220, position: [0, 2, 8] }}>
        <CameraRig t={t} />
        <fog attach="fog" args={["#101f36", 16, 70]} />
        <ambientLight intensity={0.72} color="#8aa6cc" />
        <hemisphereLight args={["#7d9cc4", "#16241a", 0.62]} />
        <directionalLight position={[-14, 16, 6]} intensity={2.1} color="#cfe0ff" />
        <directionalLight position={[10, 5, 12]} intensity={0.4} color="#7fa0c8" />
        <WorldSet t={t} />
        {(Object.entries(shot.cast) as [Kind, Place][]).map(([kind, pl]) => {
          const x = lerp(pl.x, pl.x2 ?? pl.x, u), z = lerp(pl.z, pl.z2 ?? pl.z, u);
          const moving = Math.abs((pl.x2 ?? pl.x) - pl.x) + Math.abs((pl.z2 ?? pl.z) - pl.z) > 0.25;
          const runAmt = pl.run ?? (moving ? 0.6 : 0);
          const isPoc = kind === "pocong";
          return (
            <Actor key={kind} kind={kind} expr={pl.expr ?? "worried"}
              p={[x, (pl.y ?? 0) + (isPoc ? pm.y : 0), z]} h={pl.h ?? 2.7}
              camX={cam.pos[0]} camZ={cam.pos[2]} blink={blink(t, phases[kind] ?? 0)}
              armL={pl.armL ?? -0.42} armR={pl.armR ?? 0.42}
              run={runAmt ? Math.sin(t * 7.5 + (phases[kind] ?? 0)) * runAmt : 0}
              bob={moving ? Math.abs(Math.sin(t * 7.5 + (phases[kind] ?? 0))) * 0.085 : Math.sin(t * 1.8 + (phases[kind] ?? 0)) * 0.012}
              lean={isPoc ? (pl.lean ?? pm.lean) : Math.sin(t * 1.9 + (phases[kind] ?? 0)) * 0.018}
              rotX={isPoc ? (pl.rotX ?? pm.rotX) : 0}
              squash={isPoc ? pm.squash : 1}
              mouthOpen={kind === "sonto" && t >= 10.8 && t < 13.6 ? 1 : 0}
              gaze={isPoc ? Math.sin(t * 0.9) * 0.6 : 0} />
          );
        })}
        {/* pulled cloth flying off (source: big cloth sheet) */}
        {clothU > 0 && clothU < 1 ? (
          <mesh position={[lerp(-0.4, 1.9, easeOut(clothU)), lerp(1.9, 0.55, clothU * clothU) + Math.sin(clothU * Math.PI) * 1.0, lerp(0.9, 1.8, clothU)]}
            rotation={[clothU * 4.2, clothU * 2.4, clothU * 3.1]} scale={[1.0, 1.35, 1]}>
            <planeGeometry args={[1.25, 1.6, 6, 6]} />
            <meshStandardMaterial color="#b9c1cd" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {t >= 35.2 && t < 37.0 ? (
          // the SAME pulled cloth, now a bundle in Margo's hand (no second pocong/cloth)
          <mesh position={[-1.72, 1.5, 1.08]} rotation={[0.15, 0.35, 0.25]}>
            <planeGeometry args={[0.72, 1.05]} />
            <meshStandardMaterial color="#b9c1cd" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {t >= 37.0 ? (
          <mesh position={[-2.08, 1.25, 0.32]} rotation={[0.15, 0.35, 0.25]}>
            <planeGeometry args={[0.66, 0.95]} />
            <meshStandardMaterial color="#b9c1cd" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {/* dust puffs at Sonto feet while running */}
        {t >= 9.2 && t < 13.4 ? Array.from({ length: 6 }).map((_, i) => {
          const pu = ((t * 1.6 + i / 6) % 1);
          const sx = shot.cast.sonto ? lerp(shot.cast.sonto.x, shot.cast.sonto.x2 ?? shot.cast.sonto.x, u) : -1.1;
          const sz = shot.cast.sonto ? lerp(shot.cast.sonto.z, shot.cast.sonto.z2 ?? shot.cast.sonto.z, u) : 1.0;
          return <sprite key={i} position={[sx - 0.4 - pu * 0.9, 0.22 + pu * 0.3, sz + 0.25]} scale={[0.5 + pu * 0.8, 0.4 + pu * 0.55, 1]}>
            <spriteMaterial map={glowTex()} transparent opacity={0.32 * (1 - pu)} depthWrite={false} color="#cfd6c8" /></sprite>;
        }) : null}
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse at 50% 42%, transparent 48%, rgba(2,6,16,.62) 100%)" }} />
      <Viewfinder t={t} />
      <Captions t={t} />
      {fadeIn > 0 ? <div style={{ position: "absolute", inset: 0, background: "#040812", opacity: fadeIn, pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};

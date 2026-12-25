import React from "react";
import { Composition } from "remotion";
import { PocongKakek, FPS } from "./Pocong";
// Workflow render yang ada merender komposisi "PaluBuluV7" 2745 frame;
// proyek pocong-kakek memakai id/durasi itu di branch-nya sendiri,
// film aslinya 1278 frame (42,6 dtk) lalu hold idle sampai akhir.
export const Root: React.FC = () => (
  <Composition id="PaluBuluV7" component={PocongKakek} durationInFrames={2745} fps={FPS} width={1080} height={1920} />
);

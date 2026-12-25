import React from "react";
import { Composition } from "remotion";
import { V7, PropCloseup, DURATION_FRAMES, FPS } from "./V7";
export const Root: React.FC = () => (
  <>
    <Composition id="PaluBuluV7" component={V7} durationInFrames={DURATION_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="PropHammerCloseup" component={() => <PropCloseup kind="hammer" />} durationInFrames={30} fps={FPS} width={1080} height={1920} />
    <Composition id="PropFeatherCloseup" component={() => <PropCloseup kind="feather" />} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  </>
);

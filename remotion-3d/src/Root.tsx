import React from "react";
import { Composition } from "remotion";
import { MothersDay3D } from "./MothersDay3D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HannahMontana916"
        component={MothersDay3D}
        durationInFrames={24 * 60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ mode: "hannah" as const }}
      />
      <Composition
        id="HannahMontana169"
        component={MothersDay3D}
        durationInFrames={24 * 60}
        fps={60}
        width={1920}
        height={1080}
        defaultProps={{ mode: "hannah" as const }}
      />
      <Composition
        id="SongForMama916"
        component={MothersDay3D}
        durationInFrames={60 * 60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ mode: "mama" as const }}
      />
      <Composition
        id="SongForMama169"
        component={MothersDay3D}
        durationInFrames={60 * 60}
        fps={60}
        width={1920}
        height={1080}
        defaultProps={{ mode: "mama" as const }}
      />
    </>
  );
};

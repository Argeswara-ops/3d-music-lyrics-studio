import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const PHOTOS = [
  "WhatsApp Image 2026-12-22 at 18.23.52 (1).jpeg",
  "WhatsApp Image 2026-12-23 at 09.50.57.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.55.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.58.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.51.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.01.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.52.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.00.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.09.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.07.jpeg",
];

const QUOTES_HANNAH = [
  { t0: 0.2, t1: 3.55, text: "Happy Mother's Day", sub: "For every moment we hold close to heart" },
  { t0: 3.75, t1: 8.4, text: "Your love is the brightest light in every memory we cherish.", sub: "" },
  { t0: 8.65, t1: 13.4, text: "Thank you for every warm embrace and every quiet prayer for us.", sub: "" },
  { t0: 13.65, t1: 18.4, text: "Every smile in these photographs begins with your endless grace.", sub: "" },
  { t0: 18.65, t1: 23.8, text: "We Love You, Mom", sub: "Always cherished, forever grateful" },
];

export const MothersDay3D: React.FC<{ mode: "hannah" | "mama" }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const isHannah = mode === "hannah";

  const cuts = isHannah
    ? [0.0, ...Array.from({ length: 18 }, (_, i) => +(3.6 + i * 1.2).toFixed(2))]
    : Array.from({ length: 19 }, (_, i) => +(0.3 + i * (59.4 / 18)).toFixed(2));

  const slotIdx = Math.max(0, cuts.findIndex((c, i) => t >= c && t <= (cuts[i + 1] ?? 999)));
  const ts = cuts[slotIdx] ?? 0;
  const te = cuts[slotIdx + 1] ?? ts + 1.2;
  const localFrame = Math.max(0, Math.round((t - ts) * fps));

  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 160 } });
  const rotY = interpolate(t - ts, [0, te - ts], [slotIdx % 2 === 0 ? -14 : 14, slotIdx % 2 === 0 ? 14 : -14]);
  const scale = interpolate(pop, [0, 1], [1.14, 1.0]) + interpolate(t - ts, [0, te - ts], [0, 0.08]);

  const flashOpacity = isHannah && slotIdx > 0
    ? interpolate(t - ts, [0, 0.18], [0.42, 0], { extrapolateRight: "clamp" })
    : 0;

  const activeQuote = QUOTES_HANNAH.find((q) => t >= q.t0 && t <= q.t1);
  const audioFile = isHannah
    ? "../../Rex Orange County - Hannah Montana (Official Video) - Rex Orange County.mp3"
    : "../../Boyz II Men - A Song For Mama - The Urban Journey.mp3";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 30% 25%, #5b334f, #231426 70%)",
        perspective: 1100,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Audio src={audioFile} startFrom={Math.round((isHannah ? 79.2 : 44.9) * fps)} />

      {/* 3D Celestial Halo Rings */}
      <div
        style={{
          position: "absolute",
          width: width * 0.72,
          height: width * 0.72,
          borderRadius: "50%",
          border: "3px solid rgba(250, 214, 172, 0.35)",
          boxShadow: "0 0 40px rgba(250, 214, 172, 0.28)",
          transform: `rotateX(62deg) rotateZ(${t * 25}deg)`,
        }}
      />

      {/* 3D Photo Card */}
      <div
        style={{
          padding: 16,
          background: "#fef6f0",
          borderRadius: 24,
          boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
          transform: `translateY(${-height * 0.05}px) rotateY(${rotY}deg) scale(${scale})`,
          border: "2px solid rgba(228, 186, 132, 0.75)",
        }}
      >
        <Img
          src={`../../${PHOTOS[slotIdx % PHOTOS.length]}`}
          style={{
            maxWidth: width * 0.78,
            maxHeight: height * 0.54,
            borderRadius: 14,
            objectFit: "contain",
          }}
        />
      </div>

      {/* AM Flash Overlay */}
      {flashOpacity > 0 && (
        <AbsoluteFill style={{ background: `rgba(255, 242, 228, ${flashOpacity})` }} />
      )}

      {/* Mother's Day Quote */}
      {activeQuote && (
        <div
          style={{
            position: "absolute",
            bottom: height * 0.1,
            width: "84%",
            textAlign: "center",
            color: "#fff4eb",
            fontFamily: "Georgia, serif",
            fontStyle: "italic",
            fontSize: Math.round(width * 0.032),
            textShadow: "0 4px 16px rgba(0,0,0,0.7)",
          }}
        >
          <div>{activeQuote.text}</div>
          {activeQuote.sub && (
            <div style={{ fontSize: "0.75em", color: "#f4d4b6", marginTop: 8 }}>{activeQuote.sub}</div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

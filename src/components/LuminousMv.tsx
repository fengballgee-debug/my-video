import React from "react";
import { useCurrentFrame, useVideoConfig, Audio, staticFile, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansSC";
import { AudioAnalyzer } from "./AudioAnalyzer";
import { LUMINOUS_SCENES_3D, LUMINOUS_SCENE_META, SceneMeta } from "./LuminousScenes";

const { fontFamily } = loadFont("normal", { weights: ["300", "400"], subsets: ["latin"] });

/* ─────────────────────────────────────────────
   Timeline — 126.64s, 3800 frames @ 30fps
   ───────────────────────────────────────────── */
interface TimelineEntry {
  startFrame: number;
  endFrame: number;
  sceneIndex: number;
  name: string;
  transitionFrames: number;
}

const TIMELINE: TimelineEntry[] = [
  { startFrame: 0, endFrame: 180, sceneIndex: 0, name: "Awakening", transitionFrames: 20 },
  { startFrame: 180, endFrame: 750, sceneIndex: 1, name: "Crystal Realm", transitionFrames: 25 },
  { startFrame: 750, endFrame: 1500, sceneIndex: 2, name: "Particle Sea", transitionFrames: 25 },
  { startFrame: 1500, endFrame: 2100, sceneIndex: 3, name: "Still Depths", transitionFrames: 30 },
  { startFrame: 2100, endFrame: 2700, sceneIndex: 4, name: "Ascension Vortex", transitionFrames: 22 },
  { startFrame: 2700, endFrame: 3300, sceneIndex: 5, name: "Supernova", transitionFrames: 18 },
  { startFrame: 3300, endFrame: 3800, sceneIndex: 6, name: "Stardust", transitionFrames: 35 },
];

/* ─────────────────────────────────────────────
   Title Cards
   ───────────────────────────────────────────── */
interface TitleCard {
  frame: number;
  sceneIndex: number;
  duration: number;
}

const TITLE_CARDS: TitleCard[] = [
  { frame: 30, sceneIndex: 0, duration: 80 },
  { frame: 230, sceneIndex: 1, duration: 90 },
  { frame: 800, sceneIndex: 2, duration: 80 },
  { frame: 1560, sceneIndex: 3, duration: 110 },
  { frame: 2150, sceneIndex: 4, duration: 70 },
  { frame: 2750, sceneIndex: 5, duration: 60 },
  { frame: 3350, sceneIndex: 6, duration: 90 },
];

/* ─────────────────────────────────────────────
   Poetic Text
   ───────────────────────────────────────────── */
interface TextMoment {
  frame: number;
  textZh: string;
  textEn: string;
  duration: number;
  position: "center" | "top" | "bottom";
  color: string;
  fontSize: number;
  animation: "fade" | "glow" | "float";
}

const TEXT_MOMENTS: TextMoment[] = [
  { frame: 50, textZh: "从虚空中醒来", textEn: "awakening from the void", duration: 120, position: "bottom", color: "#aaccff", fontSize: 18, animation: "fade" },
  { frame: 300, textZh: "光芒在晶石间穿行", textEn: "light travels through crystals", duration: 180, position: "top", color: "#c0d0ff", fontSize: 20, animation: "glow" },
  { frame: 600, textZh: "每一粒光都在共振", textEn: "every particle resonates", duration: 150, position: "bottom", color: "#ddeeff", fontSize: 18, animation: "float" },
  { frame: 950, textZh: "频谱化为海洋", textEn: "the spectrum becomes an ocean", duration: 180, position: "center", color: "#a0b8ff", fontSize: 20, animation: "glow" },
  { frame: 1280, textZh: "我们漂流在其中", textEn: "we drift within it", duration: 140, position: "top", color: "#c8d8ff", fontSize: 18, animation: "fade" },
  { frame: 1680, textZh: "最深处的寂静", textEn: "the deepest stillness", duration: 200, position: "center", color: "#88aacc", fontSize: 22, animation: "float" },
  { frame: 1960, textZh: "光在暗处呼吸", textEn: "light breathes in the dark", duration: 130, position: "bottom", color: "#aac8e0", fontSize: 17, animation: "fade" },
  { frame: 2250, textZh: "向上螺旋攀升", textEn: "spiraling upward", duration: 140, position: "center", color: "#ddeeff", fontSize: 22, animation: "glow" },
  { frame: 2550, textZh: "能量在聚集", textEn: "energy gathering", duration: 120, position: "top", color: "#eef0ff", fontSize: 18, animation: "float" },
  { frame: 2790, textZh: "超新星", textEn: "supernova", duration: 100, position: "center", color: "#ffffff", fontSize: 28, animation: "glow" },
  { frame: 3080, textZh: "万物皆为光", textEn: "all things become light", duration: 160, position: "center", color: "#ffe8c0", fontSize: 20, animation: "float" },
  { frame: 3400, textZh: "光芒归于尘土", textEn: "light returns to dust", duration: 160, position: "bottom", color: "#ffcc88", fontSize: 20, animation: "fade" },
  { frame: 3660, textZh: "晚安", textEn: "good night", duration: 100, position: "center", color: "#ffe0c0", fontSize: 24, animation: "glow" },
];

/* ─────────────────────────────────────────────
   Scene Title Card
   ───────────────────────────────────────────── */
const SceneTitleCard: React.FC<{
  meta: SceneMeta;
  frame: number;
  localStart: number;
  duration: number;
  width: number;
  height: number;
}> = ({ meta, frame, localStart, duration, width, height }) => {
  const localFrame = frame - localStart;
  if (localFrame < 0 || localFrame > duration) return null;

  const fadeIn = interpolate(localFrame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const hold = interpolate(localFrame, [18, duration - 25], [1, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(localFrame, [duration - 25, duration], [1, 0], { extrapolateRight: "clamp" });
  const opacity = fadeIn * hold * fadeOut;
  const slideY = interpolate(localFrame, [0, 25], [20, 0], { extrapolateRight: "clamp" });

  if (opacity <= 0.01) return null;

  return (
    <div style={{
      position: "absolute", top: 0, left: 0, width, height,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      zIndex: 50, pointerEvents: "none",
      opacity, transform: `translateY(${slideY}px)`,
    }}>
      <div style={{ width: 50, height: 1, marginBottom: 28, background: `linear-gradient(90deg, transparent, ${meta.palette[1]}50, transparent)` }} />
      <div style={{ color: meta.palette[1], fontSize: 52, fontFamily, fontWeight: 300, letterSpacing: 16, textShadow: `0 0 40px ${meta.palette[1]}20`, marginBottom: 14 }}>
        {meta.nameZh}
      </div>
      <div style={{ color: meta.palette[1], fontSize: 16, fontFamily, fontWeight: 300, letterSpacing: 8, opacity: 0.45, textTransform: "uppercase", marginBottom: 28 }}>
        {meta.nameEn}
      </div>
      <div style={{ width: 35, height: 1, background: `linear-gradient(90deg, transparent, ${meta.palette[1]}30, transparent)`, marginBottom: 22 }} />
      <div style={{ color: meta.palette[1], fontSize: 13, fontFamily, fontWeight: 300, letterSpacing: 5, opacity: 0.3 }}>
        {meta.emotion}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Text Overlay
   ───────────────────────────────────────────── */
const TextOverlay: React.FC<{
  moments: TextMoment[];
  frame: number;
  width: number;
  height: number;
}> = ({ moments, frame, width, height }) => {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 45 }}>
      {moments.map((m, i) => {
        if (frame < m.frame || frame > m.frame + m.duration) return null;
        const localFrame = frame - m.frame;
        const opacity = interpolate(localFrame, [0, 30, m.duration - 30, m.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (opacity <= 0.02) return null;

        const getPos = (): React.CSSProperties => {
          switch (m.position) {
            case "top": return { left: "50%", top: "12%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            case "bottom": return { left: "50%", bottom: "16%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            default: return { left: "50%", top: "50%", transform: "translate(-50%, -50%)", textAlign: "center" as const };
          }
        };

        let extra: React.CSSProperties = {};
        if (m.animation === "glow") {
          const pulse = 1 + Math.sin(frame * 0.02) * 0.15;
          extra = { textShadow: `0 0 ${10*pulse}px ${m.color}, 0 0 ${30*pulse}px ${m.color}40` };
        } else if (m.animation === "float") {
          extra = { transform: `translate(-50%, calc(-50% + ${Math.sin(frame * 0.015)*12}px))` };
        }

        return (
          <div key={i} style={{ position: "absolute", ...getPos(), opacity, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, ...extra }}>
            <div style={{ color: m.color, fontSize: m.fontSize, fontFamily, fontWeight: 300, whiteSpace: "nowrap", letterSpacing: 4 }}>{m.textZh}</div>
            <div style={{ color: m.color, fontSize: m.fontSize * 0.5, fontFamily, fontWeight: 300, whiteSpace: "nowrap", letterSpacing: 2, opacity: 0.45 }}>{m.textEn}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN COMPOSITION
   ───────────────────────────────────────────── */
const LuminousInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  let currentEntry: TimelineEntry | null = null;
  let nextEntry: TimelineEntry | null = null;
  for (let i = 0; i < TIMELINE.length; i++) {
    if (frame >= TIMELINE[i].startFrame && frame < TIMELINE[i].endFrame) {
      currentEntry = TIMELINE[i];
      nextEntry = i < TIMELINE.length - 1 ? TIMELINE[i + 1] : null;
      break;
    }
  }
  if (!currentEntry) currentEntry = TIMELINE[TIMELINE.length - 1];

  const sceneIndex = currentEntry.sceneIndex;

  const framesToEnd = currentEntry.endFrame - frame;
  const fadeOutProgress = framesToEnd <= currentEntry.transitionFrames ? 1 - framesToEnd / currentEntry.transitionFrames : 0;

  const showNextScene = fadeOutProgress > 0 && nextEntry !== null;
  const nextSceneIndex = nextEntry?.sceneIndex ?? 0;

  const CurrentScene = LUMINOUS_SCENES_3D[sceneIndex];
  const NextScene = showNextScene ? LUMINOUS_SCENES_3D[nextSceneIndex] : null;

  const letterboxHeight = Math.round(height * 0.08);
  const contentHeight = height - letterboxHeight * 2;

  return (
    <div style={{ width, height, background: "#000000", position: "relative", overflow: "hidden" }}>
      <Audio src={staticFile("Project_76.mp3")} />

      <div style={{ position: "absolute", top: letterboxHeight, left: 0, width, height: contentHeight, overflow: "hidden" }}>
        {/* Current 3D scene */}
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: fadeOutProgress > 0 ? 1 - fadeOutProgress : 1 }}>
          <CurrentScene />
        </div>
        {/* Next 3D scene crossfade */}
        {showNextScene && NextScene && (
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: fadeOutProgress }}>
            <NextScene />
          </div>
        )}

        {/* Text + Titles (CSS overlay above 3D) */}
        <TextOverlay moments={TEXT_MOMENTS} frame={frame} width={width} height={contentHeight} />
        {TITLE_CARDS.map((tc, i) => {
          const meta = LUMINOUS_SCENE_META[tc.sceneIndex];
          if (!meta) return null;
          return <SceneTitleCard key={i} meta={meta} frame={frame} localStart={tc.frame} duration={tc.duration} width={width} height={contentHeight} />;
        })}

        {/* Vignette */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          pointerEvents: "none", zIndex: 75,
          background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 85%, rgba(0,0,0,0.55) 100%)",
        }} />
      </div>

      {/* Letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: letterboxHeight, background: "#000000", zIndex: 90 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: letterboxHeight, background: "#000000", zIndex: 90 }} />

      {/* Progress bar */}
      {currentEntry && (
        <div style={{ position: "absolute", bottom: letterboxHeight - 2, left: "50%", transform: "translateX(-50%)", width: 180, height: 1, zIndex: 91, background: "rgba(255,255,255,0.06)" }}>
          <div style={{ height: "100%", width: `${(frame - currentEntry.startFrame) / (currentEntry.endFrame - currentEntry.startFrame) * 100}%`, background: "rgba(255,255,255,0.2)" }} />
        </div>
      )}
    </div>
  );
};

export const LuminousMv: React.FC = () => {
  return (
    <AudioAnalyzer>
      <LuminousInner />
    </AudioAnalyzer>
  );
};

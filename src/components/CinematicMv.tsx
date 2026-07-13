import React from "react";
import { useCurrentFrame, useVideoConfig, Audio, staticFile, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansSC";
import { CINEMATIC_SCENES, CINEMATIC_SCENE_META, SceneMeta } from "./CinematicScenes";

const { fontFamily } = loadFont();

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
  { startFrame: 0, endFrame: 180, sceneIndex: 0, name: "Aurora", transitionFrames: 20 },
  { startFrame: 180, endFrame: 840, sceneIndex: 1, name: "Flow", transitionFrames: 25 },
  { startFrame: 840, endFrame: 1500, sceneIndex: 2, name: "Pulse", transitionFrames: 25 },
  { startFrame: 1500, endFrame: 2160, sceneIndex: 3, name: "Breathe", transitionFrames: 30 },
  { startFrame: 2160, endFrame: 2700, sceneIndex: 4, name: "Rise", transitionFrames: 22 },
  { startFrame: 2700, endFrame: 3240, sceneIndex: 5, name: "Bloom", transitionFrames: 18 },
  { startFrame: 3240, endFrame: 3800, sceneIndex: 6, name: "Drift", transitionFrames: 35 },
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
  { frame: 890, sceneIndex: 2, duration: 80 },
  { frame: 1570, sceneIndex: 3, duration: 110 },
  { frame: 2210, sceneIndex: 4, duration: 70 },
  { frame: 2750, sceneIndex: 5, duration: 60 },
  { frame: 3300, sceneIndex: 6, duration: 90 },
];

/* ─────────────────────────────────────────────
   Poetic Text (Chinese + English)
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
  // Aurora
  { frame: 50, textZh: "光从黑暗中醒来", textEn: "light awakens from the dark", duration: 120, position: "bottom", color: "#a0d8f0", fontSize: 18, animation: "fade" },
  // Flow
  { frame: 280, textZh: "色彩在时空中流淌", textEn: "colors flow through space and time", duration: 180, position: "top", color: "#b0c0ff", fontSize: 20, animation: "glow" },
  { frame: 600, textZh: "无形的美", textEn: "invisible beauty", duration: 160, position: "bottom", color: "#d0c8ff", fontSize: 18, animation: "float" },
  // Pulse
  { frame: 980, textZh: "心跳的节奏", textEn: "the rhythm of a heartbeat", duration: 170, position: "center", color: "#c0d0ff", fontSize: 20, animation: "glow" },
  { frame: 1280, textZh: "每一次律动都是新生", textEn: "every pulse is a rebirth", duration: 150, position: "top", color: "#a0b8f0", fontSize: 18, animation: "fade" },
  // Breathe
  { frame: 1680, textZh: "深息", textEn: "breathe deeply", duration: 200, position: "center", color: "#a0c8e0", fontSize: 24, animation: "float" },
  { frame: 1980, textZh: "在最深的寂静里", textEn: "in the deepest silence", duration: 150, position: "bottom", color: "#b0d0e8", fontSize: 17, animation: "fade" },
  // Rise
  { frame: 2260, textZh: "光芒开始上升", textEn: "the light begins to rise", duration: 140, position: "center", color: "#e0e8ff", fontSize: 22, animation: "glow" },
  { frame: 2520, textZh: "一切都在加速", textEn: "everything accelerates", duration: 120, position: "top", color: "#d0d8ff", fontSize: 18, animation: "float" },
  // Bloom
  { frame: 2790, textZh: "绽放", textEn: "bloom", duration: 100, position: "center", color: "#ffffff", fontSize: 28, animation: "glow" },
  { frame: 3050, textZh: "万物皆为光", textEn: "all things become light", duration: 150, position: "center", color: "#ffe0c0", fontSize: 20, animation: "float" },
  // Drift
  { frame: 3380, textZh: "归途", textEn: "the way home", duration: 160, position: "bottom", color: "#ffe0c0", fontSize: 22, animation: "fade" },
  { frame: 3640, textZh: "晚安", textEn: "good night", duration: 120, position: "center", color: "#ffe8c0", fontSize: 24, animation: "glow" },
];

/* ─────────────────────────────────────────────
   Title Card Component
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
      {/* Thin decorative line above */}
      <div style={{
        width: 60, height: 1, marginBottom: 28,
        background: `linear-gradient(90deg, transparent, ${meta.palette[1]}60, transparent)`,
      }} />
      {/* Chinese title */}
      <div style={{
        color: meta.palette[1], fontSize: 52, fontFamily,
        fontWeight: 300, letterSpacing: 16,
        textShadow: `0 0 40px ${meta.palette[1]}30, 0 0 80px ${meta.palette[1]}10`,
        marginBottom: 14,
      }}>
        {meta.nameZh}
      </div>
      {/* English title */}
      <div style={{
        color: meta.palette[1], fontSize: 16, fontFamily,
        fontWeight: 300, letterSpacing: 8, opacity: 0.5, textTransform: "uppercase",
        marginBottom: 28,
      }}>
        {meta.nameEn}
      </div>
      {/* Thin decorative line below */}
      <div style={{
        width: 40, height: 1,
        background: `linear-gradient(90deg, transparent, ${meta.palette[1]}40, transparent)`,
        marginBottom: 22,
      }} />
      {/* Emotion */}
      <div style={{
        color: meta.palette[1], fontSize: 13, fontFamily,
        fontWeight: 300, letterSpacing: 5, opacity: 0.35,
      }}>
        {meta.emotion}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Text Overlay Component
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
        const fadeInFrames = 30;
        const fadeOutFrames = 30;
        const opacity = interpolate(
          localFrame, [0, fadeInFrames, m.duration - fadeOutFrames, m.duration],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        if (opacity <= 0.02) return null;

        const getPos = (): React.CSSProperties => {
          switch (m.position) {
            case "top": return { left: "50%", top: "12%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            case "bottom": return { left: "50%", bottom: "16%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            default: return { left: "50%", top: "50%", transform: "translate(-50%, -50%)", textAlign: "center" as const };
          }
        };

        let extraStyle: React.CSSProperties = {};
        if (m.animation === "glow") {
          const pulse = 1 + Math.sin(frame * 0.02) * 0.15;
          extraStyle = {
            textShadow: `0 0 ${10 * pulse}px ${m.color}, 0 0 ${30 * pulse}px ${m.color}50, 0 0 ${60 * pulse}px ${m.color}20`,
          };
        } else if (m.animation === "float") {
          const floatY = Math.sin(frame * 0.015) * 12;
          extraStyle = { transform: `translate(-50%, calc(-50% + ${floatY}px))` };
        }

        return (
          <div key={i} style={{
            position: "absolute", ...getPos(), opacity,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
            ...extraStyle,
          }}>
            <div style={{
              color: m.color, fontSize: m.fontSize, fontFamily,
              fontWeight: 300, whiteSpace: "nowrap", letterSpacing: 4,
            }}>
              {m.textZh}
            </div>
            <div style={{
              color: m.color, fontSize: m.fontSize * 0.5, fontFamily,
              fontWeight: 300, whiteSpace: "nowrap", letterSpacing: 2, opacity: 0.5,
            }}>
              {m.textEn}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Film Grain Overlay
   ───────────────────────────────────────────── */
const FilmGrain: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const seed = frame % 1000;
  return (
    <svg width={width} height={height} style={{
      position: "absolute", top: 0, left: 0,
      pointerEvents: "none", zIndex: 80, opacity: 0.04, mixBlendMode: "overlay",
    }}>
      <defs>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
    </svg>
  );
};

/* ─────────────────────────────────────────────
   Main Component — Cinematic Dream
   ───────────────────────────────────────────── */
export const CinematicMv: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Find current scene
  let currentEntry: TimelineEntry | null = null;
  let nextEntry: TimelineEntry | null = null;

  for (let i = 0; i < TIMELINE.length; i++) {
    if (frame >= TIMELINE[i].startFrame && frame < TIMELINE[i].endFrame) {
      currentEntry = TIMELINE[i];
      nextEntry = i < TIMELINE.length - 1 ? TIMELINE[i + 1] : null;
      break;
    }
  }

  if (!currentEntry) {
    currentEntry = TIMELINE[TIMELINE.length - 1];
  }

  const sceneIndex = currentEntry.sceneIndex;
  const sceneStartFrame = currentEntry.startFrame;
  const sceneFrame = frame - sceneStartFrame;
  const SceneComponent = CINEMATIC_SCENES[sceneIndex];

  // Transitions
  const framesToEnd = currentEntry.endFrame - frame;
  const fadeOutProgress = framesToEnd <= currentEntry.transitionFrames
    ? 1 - framesToEnd / currentEntry.transitionFrames
    : 0;

  const showNextScene = fadeOutProgress > 0 && nextEntry !== null;
  const nextSceneIndex = nextEntry?.sceneIndex ?? 0;
  const NextSceneComponent = showNextScene ? CINEMATIC_SCENES[nextSceneIndex] : null;

  // Cinematic aspect ratio 2.35:1
  const letterboxHeight = Math.round(height * 0.08);
  const contentHeight = height - letterboxHeight * 2;

  return (
    <div style={{ width, height, background: "#000000", position: "relative", overflow: "hidden" }}>
      <Audio src={staticFile("Project_76.mp3")} />

      {/* Content */}
      <div style={{
        position: "absolute", top: letterboxHeight, left: 0,
        width, height: contentHeight, overflow: "hidden",
      }}>
        {/* Current scene */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          opacity: fadeOutProgress > 0 ? 1 - fadeOutProgress : 1,
        }}>
          <SceneComponent frame={frame} sceneFrame={sceneFrame} width={width} height={contentHeight} />
        </div>

        {/* Next scene crossfade */}
        {showNextScene && NextSceneComponent && (
          <div style={{
            position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
            opacity: fadeOutProgress,
          }}>
            <NextSceneComponent
              frame={frame}
              sceneFrame={frame - (nextEntry?.startFrame ?? 0)}
              width={width}
              height={contentHeight}
            />
          </div>
        )}

        {/* Text */}
        <TextOverlay moments={TEXT_MOMENTS} frame={frame} width={width} height={contentHeight} />

        {/* Title cards */}
        {TITLE_CARDS.map((tc, i) => {
          const meta = CINEMATIC_SCENE_META[tc.sceneIndex];
          if (!meta) return null;
          return (
            <SceneTitleCard
              key={i}
              meta={meta}
              frame={frame}
              localStart={tc.frame}
              duration={tc.duration}
              width={width}
              height={contentHeight}
            />
          );
        })}

        {/* Subtle film grain */}
        <FilmGrain frame={frame} width={width} height={contentHeight} />

        {/* Vignette */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          pointerEvents: "none", zIndex: 75,
          background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 85%, rgba(0,0,0,0.55) 100%)",
        }} />
      </div>

      {/* Letterbox bars */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: letterboxHeight, background: "#000000", zIndex: 90 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: letterboxHeight, background: "#000000", zIndex: 90 }} />

      {/* Progress indicator */}
      {currentEntry && (
        <div style={{
          position: "absolute", bottom: letterboxHeight - 2, left: "50%", transform: "translateX(-50%)",
          width: 180, height: 1, zIndex: 91,
          background: "rgba(255,255,255,0.08)",
        }}>
          <div style={{
            height: "100%",
            width: `${(frame - currentEntry.startFrame) / (currentEntry.endFrame - currentEntry.startFrame) * 100}%`,
            background: "rgba(255,255,255,0.25)",
          }} />
        </div>
      )}
    </div>
  );
};

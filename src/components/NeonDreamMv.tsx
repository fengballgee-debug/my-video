import React from "react";
import { useCurrentFrame, useVideoConfig, Audio, staticFile, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { VhsOverlay } from "./VhsOverlay";
import { NEON_DREAM_SCENES, NEON_SCENE_META, SceneMeta } from "./NeonDreamScenes";

const { fontFamily } = loadFont();

/* ─────────────────────────────────────────────
   Precise Timeline — 126.64s, 3800 frames @ 30fps
   ───────────────────────────────────────────── */
interface TimelineEntry {
  startFrame: number;
  endFrame: number;
  sceneIndex: number;
  name: string;
  transitionFrames: number;
}

const TIMELINE: TimelineEntry[] = [
  { startFrame: 0, endFrame: 180, sceneIndex: 0, name: "Digital Dawn", transitionFrames: 15 },
  { startFrame: 180, endFrame: 840, sceneIndex: 1, name: "Neon Boulevard", transitionFrames: 20 },
  { startFrame: 840, endFrame: 1500, sceneIndex: 2, name: "Geometric Dreams", transitionFrames: 22 },
  { startFrame: 1500, endFrame: 2160, sceneIndex: 3, name: "Ethereal Interlude", transitionFrames: 25 },
  { startFrame: 2160, endFrame: 2700, sceneIndex: 4, name: "Ascension", transitionFrames: 18 },
  { startFrame: 2700, endFrame: 3240, sceneIndex: 5, name: "The Peak", transitionFrames: 15 },
  { startFrame: 3240, endFrame: 3800, sceneIndex: 6, name: "Neon Sunset", transitionFrames: 30 },
];

/* ─────────────────────────────────────────────
   Scene Title Card Config
   ───────────────────────────────────────────── */
interface TitleCard {
  frame: number;
  sceneIndex: number;
  duration: number;
}

const TITLE_CARDS: TitleCard[] = [
  { frame: 25, sceneIndex: 0, duration: 70 },
  { frame: 220, sceneIndex: 1, duration: 90 },
  { frame: 880, sceneIndex: 2, duration: 80 },
  { frame: 1560, sceneIndex: 3, duration: 100 },
  { frame: 2200, sceneIndex: 4, duration: 70 },
  { frame: 2740, sceneIndex: 5, duration: 60 },
  { frame: 3280, sceneIndex: 6, duration: 80 },
];

/* ─────────────────────────────────────────────
   Poetic Text Moments (Chinese + English)
   ───────────────────────────────────────────── */
interface TextMoment {
  frame: number;
  textZh: string;
  textEn: string;
  duration: number;
  position: "center" | "top" | "bottom";
  color: string;
  fontSize: number;
  animation: "fade" | "glow" | "float" | "neon";
}

const TEXT_MOMENTS: TextMoment[] = [
  // Scene 0: Digital Dawn
  { frame: 40, textZh: "黎明在数据中诞生", textEn: "dawn born from data", duration: 120, position: "bottom", color: "#ffe0a0", fontSize: 18, animation: "fade" },
  // Scene 1: Neon Boulevard
  { frame: 250, textZh: "霓虹灯下，城市苏醒", textEn: "the city wakes under neon light", duration: 180, position: "top", color: "#ff6080", fontSize: 20, animation: "neon" },
  { frame: 550, textZh: "每一个像素都有心跳", textEn: "every pixel has a heartbeat", duration: 160, position: "bottom", color: "#00e5ff", fontSize: 18, animation: "glow" },
  // Scene 2: Geometric Dreams
  { frame: 950, textZh: "几何体在黑暗中旋转", textEn: "geometry spins in the dark", duration: 180, position: "center", color: "#c880ff", fontSize: 20, animation: "float" },
  { frame: 1250, textZh: "梦的形状是什么？", textEn: "what shape is a dream?", duration: 150, position: "top", color: "#80c8ff", fontSize: 18, animation: "fade" },
  // Scene 3: Ethereal Interlude
  { frame: 1650, textZh: "在星尘中漂流", textEn: "drifting through stardust", duration: 200, position: "center", color: "#a0c0ff", fontSize: 20, animation: "float" },
  { frame: 1950, textZh: "最深的宁静", textEn: "the deepest stillness", duration: 150, position: "bottom", color: "#c0d0ff", fontSize: 17, animation: "fade" },
  // Scene 4: Ascension
  { frame: 2250, textZh: "光芒升起", textEn: "the light rises", duration: 150, position: "center", color: "#ffffff", fontSize: 22, animation: "glow" },
  { frame: 2500, textZh: "一切都在加速", textEn: "everything accelerates", duration: 120, position: "top", color: "#e0d0ff", fontSize: 18, animation: "neon" },
  // Scene 5: The Peak
  { frame: 2780, textZh: "爆发的瞬间", textEn: "the moment of eruption", duration: 120, position: "center", color: "#ffffff", fontSize: 24, animation: "glow" },
  { frame: 3050, textZh: "万物皆为光", textEn: "all things become light", duration: 140, position: "center", color: "#ffe0c0", fontSize: 20, animation: "float" },
  // Scene 6: Neon Sunset
  { frame: 3350, textZh: "日落时分", textEn: "at the hour of sunset", duration: 160, position: "bottom", color: "#ffe0c0", fontSize: 20, animation: "fade" },
  { frame: 3600, textZh: "晚安，霓虹之城", textEn: "good night, neon city", duration: 140, position: "center", color: "#ffe8c0", fontSize: 22, animation: "glow" },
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

  const fadeIn = interpolate(localFrame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const hold = interpolate(localFrame, [15, duration - 20], [1, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(localFrame, [duration - 20, duration], [1, 0], { extrapolateRight: "clamp" });
  const opacity = fadeIn * hold * fadeOut;
  const slideUp = interpolate(localFrame, [0, 20], [30, 0], { extrapolateRight: "clamp" });

  if (opacity <= 0.01) return null;

  return (
    <div style={{
      position: "absolute", top: 0, left: 0, width, height,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      zIndex: 50, pointerEvents: "none",
      opacity,
      transform: `translateY(${slideUp}px)`,
    }}>
      {/* Chinese title */}
      <div style={{
        color: meta.palette[1] || "#ffe0c0",
        fontSize: 48,
        fontFamily,
        letterSpacing: 12,
        textShadow: `0 0 30px ${meta.palette[1]}40, 0 0 60px ${meta.palette[1]}20, 0 0 80px ${meta.palette[1]}10`,
        marginBottom: 16,
      }}>
        {meta.nameZh}
      </div>
      {/* English title */}
      <div style={{
        color: meta.palette[1] || "#ffe0c0",
        fontSize: 20,
        fontFamily,
        letterSpacing: 6,
        opacity: 0.7,
        marginBottom: 24,
      }}>
        {meta.nameEn.toUpperCase()}
      </div>
      {/* Decorative line */}
      <div style={{
        width: 160, height: 1,
        background: `linear-gradient(90deg, transparent, ${meta.palette[1]}80, transparent)`,
        marginBottom: 18,
      }} />
      {/* Emotion */}
      <div style={{
        color: meta.palette[1] || "#ffe0c0",
        fontSize: 12,
        fontFamily,
        letterSpacing: 3,
        opacity: 0.4,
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
        const fadeInFrames = 25;
        const fadeOutFrames = 25;
        const opacity = interpolate(
          localFrame,
          [0, fadeInFrames, m.duration - fadeOutFrames, m.duration],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        if (opacity <= 0.02) return null;

        const getPos = (): React.CSSProperties => {
          switch (m.position) {
            case "top": return { left: "50%", top: "14%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            case "bottom": return { left: "50%", bottom: "18%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            default: return { left: "50%", top: "50%", transform: "translate(-50%, -50%)", textAlign: "center" as const };
          }
        };

        let extraStyle: React.CSSProperties = {};
        if (m.animation === "glow") {
          const pulse = 1 + Math.sin(frame * 0.025) * 0.2;
          extraStyle = {
            textShadow: `0 0 ${8 * pulse}px ${m.color}, 0 0 ${24 * pulse}px ${m.color}60, 0 0 ${50 * pulse}px ${m.color}30`,
          };
        } else if (m.animation === "float") {
          const floatY = Math.sin(frame * 0.018) * 10;
          extraStyle = { transform: `translate(-50%, calc(-50% + ${floatY}px))` };
        } else if (m.animation === "neon") {
          const flicker = 0.7 + Math.sin(frame * 0.1) * 0.15 + Math.sin(frame * 0.3) * 0.1;
          extraStyle = {
            textShadow: `0 0 ${6 * flicker}px ${m.color}, 0 0 ${18 * flicker}px ${m.color}, 0 0 ${36 * flicker}px ${m.color}, 0 0 ${60 * flicker}px ${m.color}40`,
          };
        }

        return (
          <div key={i} style={{
            position: "absolute", ...getPos(), opacity,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            ...extraStyle,
          }}>
            {/* Chinese */}
            <div style={{
              color: m.color, fontSize: m.fontSize, fontFamily, fontWeight: 400,
              whiteSpace: "nowrap", letterSpacing: 3,
            }}>
              {m.textZh}
            </div>
            {/* English */}
            <div style={{
              color: m.color, fontSize: m.fontSize * 0.55, fontFamily, fontWeight: 400,
              whiteSpace: "nowrap", letterSpacing: 1.5, opacity: 0.6,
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
   Main Component — Neon Dream MV
   ───────────────────────────────────────────── */
export const NeonDreamMv: React.FC = () => {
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
  const SceneComponent = NEON_DREAM_SCENES[sceneIndex];

  // Transition calculations
  const framesToEnd = currentEntry.endFrame - frame;
  const fadeOutProgress = framesToEnd <= currentEntry.transitionFrames
    ? 1 - framesToEnd / currentEntry.transitionFrames
    : 0;

  const framesFromStart = frame - currentEntry.startFrame;
  const fadeInProgress = framesFromStart <= currentEntry.transitionFrames
    ? 1 - framesFromStart / currentEntry.transitionFrames
    : 0;

  const transitionIntensity = Math.max(fadeInProgress, fadeOutProgress);

  // Next scene preview
  const showNextScene = fadeOutProgress > 0 && nextEntry !== null;
  const nextSceneIndex = nextEntry?.sceneIndex ?? 0;
  const NextSceneComponent = showNextScene ? NEON_DREAM_SCENES[nextSceneIndex] : null;

  // Cinematic letterbox (2.35:1)
  const letterboxHeight = Math.round(height * 0.08);
  const contentHeight = height - letterboxHeight * 2;

  return (
    <div style={{ width, height, background: "#000000", position: "relative", overflow: "hidden" }}>
      {/* Audio */}
      <Audio src={staticFile("Project_76.mp3")} />

      {/* Content area */}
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

        {/* Next scene (crossfade) */}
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

        {/* Text overlays */}
        <TextOverlay moments={TEXT_MOMENTS} frame={frame} width={width} height={contentHeight} />

        {/* Scene title cards */}
        {TITLE_CARDS.map((tc, i) => {
          const meta = NEON_SCENE_META[tc.sceneIndex];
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

        {/* VHS overlay */}
        <VhsOverlay frame={frame} width={width} height={contentHeight} transitionIntensity={transitionIntensity * 0.5} />
      </div>

      {/* Cinematic letterbox bars */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: "100%", height: letterboxHeight,
        background: "#000000", zIndex: 90,
      }} />
      <div style={{
        position: "absolute", bottom: 0, left: 0, width: "100%", height: letterboxHeight,
        background: "#000000", zIndex: 90,
      }} />

      {/* Minimal scene progress bar */}
      {currentEntry && (
        <div style={{
          position: "absolute", bottom: letterboxHeight - 2, left: "50%",
          transform: "translateX(-50%)",
          width: 200, height: 1, zIndex: 91,
          background: "rgba(255,255,255,0.1)",
        }}>
          <div style={{
            height: "100%",
            width: `${(frame - currentEntry.startFrame) / (currentEntry.endFrame - currentEntry.startFrame) * 100}%`,
            background: "rgba(255,255,255,0.4)",
            transition: "width 0.1s linear",
          }} />
        </div>
      )}
    </div>
  );
};

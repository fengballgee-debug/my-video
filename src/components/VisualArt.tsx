import React from "react";
import { useCurrentFrame, useVideoConfig, Audio, staticFile, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { VhsOverlay } from "./VhsOverlay";
import { STORY_SCENES, SCENE_META, SceneMeta } from "./StoryScenes";

const { fontFamily } = loadFont();

/* ─────────────────────────────────────────────
   精确时间线
   ───────────────────────────────────────────── */
interface TimelineEntry {
  startFrame: number;
  endFrame: number;
  sceneIndex: number;
  name: string;
  transitionFrames: number;
}

const TIMELINE: TimelineEntry[] = [
  { startFrame: 0, endFrame: 90, sceneIndex: 0, name: "Birth", transitionFrames: 10 },
  { startFrame: 90, endFrame: 420, sceneIndex: 1, name: "Golden Age", transitionFrames: 18 },
  { startFrame: 420, endFrame: 840, sceneIndex: 2, name: "Fading", transitionFrames: 22 },
  { startFrame: 840, endFrame: 1260, sceneIndex: 3, name: "The Void", transitionFrames: 22 },
  { startFrame: 1260, endFrame: 1650, sceneIndex: 4, name: "The Spark", transitionFrames: 18 },
  { startFrame: 1650, endFrame: 2100, sceneIndex: 5, name: "The Test", transitionFrames: 15 },
  { startFrame: 2100, endFrame: 2370, sceneIndex: 6, name: "Ascension", transitionFrames: 5 },
  { startFrame: 2370, endFrame: 2610, sceneIndex: 7, name: "Cosmic Drift", transitionFrames: 12 },
  { startFrame: 2610, endFrame: 2790, sceneIndex: 8, name: "Neon Surge", transitionFrames: 8 },
  { startFrame: 2790, endFrame: 3150, sceneIndex: 9, name: "Homecoming", transitionFrames: 18 },
  { startFrame: 3150, endFrame: 3244, sceneIndex: 10, name: "Peace", transitionFrames: 28 },
];

/* ─────────────────────────────────────────────
   场景标题卡片配置
   ───────────────────────────────────────────── */
interface TitleCard {
  frame: number;        // 开始帧
  sceneIndex: number;
  duration: number;     // 持续帧数
}

const TITLE_CARDS: TitleCard[] = [
  { frame: 25, sceneIndex: 0, duration: 55 },
  { frame: 120, sceneIndex: 1, duration: 90 },
  { frame: 450, sceneIndex: 2, duration: 80 },
  { frame: 880, sceneIndex: 3, duration: 100 },
  { frame: 1310, sceneIndex: 4, duration: 80 },
  { frame: 1700, sceneIndex: 5, duration: 80 },
  { frame: 2130, sceneIndex: 6, duration: 60 },
  { frame: 2400, sceneIndex: 7, duration: 70 },
  { frame: 2640, sceneIndex: 8, duration: 55 },
  { frame: 2830, sceneIndex: 9, duration: 80 },
  { frame: 3180, sceneIndex: 10, duration: 70 },
];

/* ─────────────────────────────────────────────
   诗意文字时刻 (中英双语)
   ───────────────────────────────────────────── */
interface TextMoment {
  frame: number;
  textZh: string;
  textEn: string;
  duration: number;
  position: "center" | "top" | "bottom";
  color: string;
  fontSize: number;
  animation: "fade" | "glow" | "float" | "appear";
}

const TEXT_MOMENTS: TextMoment[] = [
  // Scene 0: Birth
  { frame: 50, textZh: "一切从一粒光开始", textEn: "everything begins with a speck of light", duration: 140, position: "bottom", color: "#ffe8c0", fontSize: 18, animation: "fade" },
  // Scene 1: Golden Age
  { frame: 160, textZh: "世界是一幅金色的画卷", textEn: "the world was a golden painting", duration: 180, position: "top", color: "#ffe0c0", fontSize: 20, animation: "glow" },
  // Scene 2: Fading
  { frame: 550, textZh: "色彩在眼前消逝", textEn: "colors faded before my eyes", duration: 160, position: "center", color: "#c0b0a0", fontSize: 18, animation: "fade" },
  // Scene 3: The Void
  { frame: 1000, textZh: "最深的孤独", textEn: "the deepest solitude", duration: 140, position: "bottom", color: "#90a8c0", fontSize: 20, animation: "fade" },
  { frame: 1120, textZh: "我在这里等待", textEn: "i waited here", duration: 100, position: "bottom", color: "#a0b8d0", fontSize: 17, animation: "float" },
  // Scene 4: The Spark
  { frame: 1400, textZh: "一束光，穿透了黑暗", textEn: "a light pierced the darkness", duration: 160, position: "top", color: "#ffe8c0", fontSize: 20, animation: "glow" },
  // Scene 5: The Test
  { frame: 1800, textZh: "光在风中摇曳", textEn: "the light flickered in the wind", duration: 140, position: "center", color: "#ffe0b0", fontSize: 18, animation: "float" },
  // Scene 6: Ascension
  { frame: 2200, textZh: "然后——光爆炸了", textEn: "and then — the light exploded", duration: 100, position: "center", color: "#ffffff", fontSize: 22, animation: "glow" },
  // Scene 7: Cosmic Drift
  { frame: 2450, textZh: "我漂浮在星辰之间", textEn: "i drifted among the stars", duration: 130, position: "center", color: "#c0d0ff", fontSize: 20, animation: "float" },
  // Scene 8: Neon Surge
  { frame: 2660, textZh: "心跳与霓虹共振", textEn: "heartbeat resonating with neon", duration: 90, position: "top", color: "#ff80b0", fontSize: 18, animation: "glow" },
  // Scene 9: Homecoming
  { frame: 2950, textZh: "我回来了", textEn: "i came home", duration: 140, position: "bottom", color: "#ffe0c0", fontSize: 22, animation: "fade" },
  // Scene 10: Peace
  { frame: 3190, textZh: "晚安", textEn: "good night", duration: 70, position: "center", color: "#ffe0c0", fontSize: 24, animation: "fade" },
];

/* ─────────────────────────────────────────────
   标题卡片组件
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
      {/* 中文标题 */}
      <div style={{
        color: meta.palette[1] || "#ffe0c0",
        fontSize: 48,
        fontFamily,
        letterSpacing: 12,
        textShadow: `0 0 30px ${meta.palette[1]}40, 0 0 60px ${meta.palette[1]}20`,
        marginBottom: 16,
      }}>
        {meta.nameZh}
      </div>
      {/* 英文标题 */}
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
      {/* 装饰线 */}
      <div style={{
        width: 120, height: 1,
        background: `linear-gradient(90deg, transparent, ${meta.palette[1]}80, transparent)`,
        marginBottom: 18,
      }} />
      {/* 情感 */}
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
   文字覆盖组件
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
        const opacity = interpolate(localFrame, [0, fadeInFrames, m.duration - fadeOutFrames, m.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (opacity <= 0.02) return null;

        const getPos = (): React.CSSProperties => {
          switch (m.position) {
            case "top": return { left: "50%", top: "16%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            case "bottom": return { left: "50%", bottom: "20%", transform: "translate(-50%, 0)", textAlign: "center" as const };
            default: return { left: "50%", top: "50%", transform: "translate(-50%, -50%)", textAlign: "center" as const };
          }
        };

        let extraStyle: React.CSSProperties = {};
        if (m.animation === "glow") {
          const pulse = 1 + Math.sin(frame * 0.025) * 0.2;
          extraStyle = { textShadow: `0 0 ${8 * pulse}px ${m.color}, 0 0 ${24 * pulse}px ${m.color}50, 0 0 ${50 * pulse}px ${m.color}20` };
        } else if (m.animation === "float") {
          const floatY = Math.sin(frame * 0.018) * 10;
          extraStyle = { transform: `translate(-50%, calc(-50% + ${floatY}px))` };
        }

        return (
          <div key={i} style={{
            position: "absolute", ...getPos(), opacity,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            ...extraStyle,
          }}>
            {/* 中文 */}
            <div style={{ color: m.color, fontSize: m.fontSize, fontFamily, fontWeight: 400, whiteSpace: "nowrap", letterSpacing: 3 }}>
              {m.textZh}
            </div>
            {/* 英文 */}
            <div style={{ color: m.color, fontSize: m.fontSize * 0.55, fontFamily, fontWeight: 400, whiteSpace: "nowrap", letterSpacing: 1.5, opacity: 0.6 }}>
              {m.textEn}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────────
   主组件
   ───────────────────────────────────────────── */
export const VisualArt: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // 找到当前场景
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
  const SceneComponent = STORY_SCENES[sceneIndex];

  // 转场
  const framesToEnd = currentEntry.endFrame - frame;
  const fadeOutProgress = framesToEnd <= currentEntry.transitionFrames
    ? 1 - framesToEnd / currentEntry.transitionFrames
    : 0;

  const framesFromStart = frame - currentEntry.startFrame;
  const fadeInProgress = framesFromStart <= currentEntry.transitionFrames
    ? 1 - framesFromStart / currentEntry.transitionFrames
    : 0;

  const transitionIntensity = Math.max(fadeInProgress, fadeOutProgress);

  // 下一个场景
  const showNextScene = fadeOutProgress > 0 && nextEntry !== null;
  const nextSceneIndex = nextEntry?.sceneIndex ?? 0;
  const NextSceneComponent = showNextScene ? STORY_SCENES[nextSceneIndex] : null;

  // 电影宽荧幕比例 (2.35:1 letterbox)
  const letterboxHeight = Math.round(height * 0.08);
  const contentHeight = height - letterboxHeight * 2;

  return (
    <div style={{ width, height, background: "#000000", position: "relative", overflow: "hidden" }}>
      {/* 音频 */}
      <Audio src={staticFile("Project_77.mp3")} />

      {/* 内容区域 */}
      <div style={{
        position: "absolute", top: letterboxHeight, left: 0,
        width, height: contentHeight, overflow: "hidden",
      }}>
        {/* 当前场景 */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          opacity: fadeOutProgress > 0 ? 1 - fadeOutProgress : 1,
        }}>
          <SceneComponent frame={frame} sceneFrame={sceneFrame} width={width} height={contentHeight} />
        </div>

        {/* 下一个场景 */}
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

        {/* 文字覆盖 */}
        <TextOverlay moments={TEXT_MOMENTS} frame={frame} width={width} height={contentHeight} />

        {/* 场景标题卡片 */}
        {TITLE_CARDS.map((tc, i) => {
          const meta = SCENE_META[tc.sceneIndex];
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

        {/* VHS 复古效果 */}
        <VhsOverlay frame={frame} width={width} height={contentHeight} transitionIntensity={transitionIntensity * 0.5} />
      </div>

      {/* 电影黑边 (上) */}
      <div style={{
        position: "absolute", top: 0, left: 0, width: "100%", height: letterboxHeight,
        background: "#000000", zIndex: 90,
      }} />

      {/* 电影黑边 (下) */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, width: "100%", height: letterboxHeight,
        background: "#000000", zIndex: 90,
      }} />

      {/* 底部极简场景进度条 */}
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

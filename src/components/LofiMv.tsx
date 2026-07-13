import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  Audio,
  staticFile,
  interpolate,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { VhsOverlay } from "./VhsOverlay";
import { SCENES } from "./LofiScenes";
import { PixelSprite, SPRITES } from "./PixelSprite";
import type { SpriteDef } from "./PixelSprite";

const { fontFamily } = loadFont();

const SCENE_DURATION_FRAMES = 300;
const TRANSITION_FRAMES = 15;

// ============================================================
// 动态文字数据（全英文）
// ============================================================
interface TextItem {
  startFrame: number;
  endFrame: number;
  text: string;
  animation: "fade" | "glow" | "float" | "neon" | "slide" | "typewriter" | "scale" | "glitch";
  position: "center" | "top" | "bottom" | [number, number];
  color: string;
  fontSize: number;
}

const TEXT_SEQUENCE: TextItem[] = [
  { startFrame: 60, endFrame: 180, text: "Midnight Radio", animation: "glow", position: "center", color: "#ffd4a8", fontSize: 42 },
  { startFrame: 240, endFrame: 420, text: "Late Night Vibes", animation: "typewriter", position: "center", color: "#c8e0ff", fontSize: 32 },
  { startFrame: 450, endFrame: 600, text: "Memories", animation: "float", position: "center", color: "#ffb8d4", fontSize: 44 },
  { startFrame: 660, endFrame: 840, text: "Lost in the Rain", animation: "fade", position: "bottom", color: "#a8d8ea", fontSize: 28 },
  { startFrame: 960, endFrame: 1140, text: "Geometric Dreams", animation: "slide", position: "center", color: "#ffe66d", fontSize: 34 },
  { startFrame: 1260, endFrame: 1440, text: "Aurora Lights", animation: "glow", position: "top", color: "#7bed9f", fontSize: 38 },
  { startFrame: 1560, endFrame: 1740, text: "City Never Sleeps", animation: "neon", position: "center", color: "#ff6b9d", fontSize: 36 },
  { startFrame: 1860, endFrame: 2040, text: "Ocean Waves", animation: "float", position: "bottom", color: "#45b7d1", fontSize: 34 },
  { startFrame: 2160, endFrame: 2340, text: "Floating Away", animation: "scale", position: "center", color: "#c490f0", fontSize: 38 },
  { startFrame: 2460, endFrame: 2640, text: "Abstract Feelings", animation: "glitch", position: "center", color: "#ff8c42", fontSize: 34 },
  { startFrame: 2760, endFrame: 2940, text: "Neon Nights", animation: "neon", position: "center", color: "#ff4080", fontSize: 42 },
  { startFrame: 3060, endFrame: 3300, text: "Good Night", animation: "fade", position: "center", color: "#ffe0c0", fontSize: 40 },
];

// ============================================================
// 每场景像素角色配置
// ============================================================
interface CharConfig {
  sprite: SpriteDef;
  /** 屏幕百分比位置 [x%, y%] */
  x: number;
  y: number;
  color: string;
  accentColor?: string;
  pixelSize?: number;
  /** animation type */
  anim: "idle" | "walk" | "lookUp" | "float" | "meditate" | "walkRight" | "walkLeft" | "bounce" | "sitIdle" | "flyAcross";
  flipX?: boolean;
  /** 动画速度倍率 */
  speedMul?: number;
}

const CHARACTERS_PER_SCENE: Record<number, CharConfig[]> = {
  // Scene 0: Sunset — 人站在山坡上看日落 + 猫
  0: [
    { sprite: SPRITES.PERSON_STAND, x: 32, y: 62, color: "#1a0a2e", anim: "idle", pixelSize: 5 },
    { sprite: SPRITES.CAT_SIT, x: 28, y: 66, color: "#2a1a3e", anim: "sitIdle", pixelSize: 4 },
  ],
  // Scene 1: Starfield — 人仰望星空
  1: [
    { sprite: SPRITES.PERSON_STAND, x: 48, y: 58, color: "#d0d8ff", anim: "lookUp", pixelSize: 5 },
    { sprite: SPRITES.STAR, x: 62, y: 22, color: "#ffe8a0", accentColor: "#ffc040", anim: "float", pixelSize: 4 },
  ],
  // Scene 2: Rain — 打伞的人行走
  2: [
    { sprite: SPRITES.PERSON_UMBRELLA, x: 50, y: 52, color: "#a0c0e0", accentColor: "#4060a0", anim: "walkRight", pixelSize: 5 },
    { sprite: SPRITES.CAT_SIT, x: 75, y: 72, color: "#b0c8e0", anim: "sitIdle", pixelSize: 3 },
  ],
  // Scene 3: Geometric — 跳跃的人
  3: [
    { sprite: SPRITES.PERSON_STAND, x: 50, y: 50, color: "#ffcc80", accentColor: "#ff8040", anim: "bounce", pixelSize: 5 },
    { sprite: SPRITES.STAR, x: 25, y: 30, color: "#ffe66d", anim: "float", pixelSize: 3 },
    { sprite: SPRITES.HEART, x: 70, y: 65, color: "#ff6b9d", anim: "float", pixelSize: 3, speedMul: 0.7 },
  ],
  // Scene 4: Aurora — 打坐冥想的人
  4: [
    { sprite: SPRITES.PERSON_MEDITATE, x: 48, y: 68, color: "#c8ffe0", accentColor: "#60d0a0", anim: "meditate", pixelSize: 5 },
    { sprite: SPRITES.CAT_SIT, x: 38, y: 72, color: "#b0e8d0", anim: "sitIdle", pixelSize: 3 },
  ],
  // Scene 5: Night City — 人在街上行走
  5: [
    { sprite: SPRITES.PERSON_STAND, x: 40, y: 78, color: "#ffd0d0", anim: "walkRight", pixelSize: 5, speedMul: 0.5 },
    { sprite: SPRITES.CAT_SIT, x: 72, y: 82, color: "#ffe0c0", anim: "sitIdle", pixelSize: 3 },
    { sprite: SPRITES.MOON, x: 82, y: 8, color: "#ffe8c0", accentColor: "#ffd080", anim: "float", pixelSize: 4, speedMul: 0.3 },
  ],
  // Scene 6: Ocean — 海岸上的人 + 飞鸟
  6: [
    { sprite: SPRITES.PERSON_STAND, x: 42, y: 52, color: "#80c0e0", anim: "idle", pixelSize: 5 },
    { sprite: SPRITES.BIRD_FLY, x: 55, y: 22, color: "#d0e0f0", anim: "flyAcross", pixelSize: 3 },
    { sprite: SPRITES.BIRD_FLY2, x: 68, y: 28, color: "#c0d8e8", anim: "flyAcross", pixelSize: 3, speedMul: 0.8 },
  ],
  // Scene 7: Particles — 漂浮伸手的人
  7: [
    { sprite: SPRITES.PERSON_STAND, x: 50, y: 50, color: "#e0d0ff", accentColor: "#a080e0", anim: "float", pixelSize: 5 },
    { sprite: SPRITES.STAR, x: 30, y: 35, color: "#ffd0ff", anim: "float", pixelSize: 3, speedMul: 1.3 },
    { sprite: SPRITES.STAR, x: 68, y: 55, color: "#c0d0ff", anim: "float", pixelSize: 3, speedMul: 0.9 },
    { sprite: SPRITES.HEART, x: 45, y: 25, color: "#ffa0c0", anim: "float", pixelSize: 3, speedMul: 1.1 },
  ],
  // Scene 8: Abstract — 打坐冥想
  8: [
    { sprite: SPRITES.PERSON_MEDITATE, x: 48, y: 58, color: "#ffd0b0", accentColor: "#ff9050", anim: "meditate", pixelSize: 5 },
  ],
  // Scene 9: Synthwave — 人站在网格上
  9: [
    { sprite: SPRITES.PERSON_STAND, x: 50, y: 50, color: "#ff4080", accentColor: "#ff80a0", anim: "idle", pixelSize: 5 },
    { sprite: SPRITES.STAR, x: 25, y: 15, color: "#ff80c0", anim: "float", pixelSize: 3, speedMul: 1.5 },
    { sprite: SPRITES.STAR, x: 72, y: 18, color: "#ff60a0", anim: "float", pixelSize: 3, speedMul: 1.2 },
  ],
  // Scene 10: Fadeout — 人走远
  10: [
    { sprite: SPRITES.PERSON_STAND, x: 50, y: 55, color: "#c0b0a0", anim: "walkLeft", pixelSize: 4, speedMul: 0.4 },
  ],
};

// ============================================================
// 像素角色渲染组件
// ============================================================
const SceneCharacters: React.FC<{
  sceneIndex: number;
  sceneFrame: number;
  frame: number;
  width: number;
  height: number;
  opacity: number;
}> = ({ sceneIndex, sceneFrame, frame, width, height, opacity }) => {
  const chars = CHARACTERS_PER_SCENE[sceneIndex];
  if (!chars || chars.length === 0) return null;

  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 40, opacity }}>
      {chars.map((cfg, i) => {
        let offsetX = 0;
        let offsetY = 0;
        let extraScale = 1;
        let activeSprite = cfg.sprite;

        switch (cfg.anim) {
          case "idle":
            offsetY = Math.sin(frame * 0.03 + i) * 6;
            break;
          case "walkRight": {
            const speed = (cfg.speedMul ?? 1) * 0.3;
            const cycle = frame * speed;
            offsetX = (cycle % 200) - 50;
            offsetY = Math.sin(frame * 0.08 + i) * 3;
            activeSprite = Math.floor(frame * speed / 8) % 2 === 0 ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2;
            break;
          }
          case "walkLeft": {
            const speed = (cfg.speedMul ?? 1) * 0.3;
            const cycle = frame * speed;
            offsetX = -(cycle % 200) + 50;
            offsetY = Math.sin(frame * 0.08 + i) * 3;
            activeSprite = Math.floor(frame * speed / 8) % 2 === 0 ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2;
            break;
          }
          case "lookUp":
            offsetY = Math.sin(frame * 0.025) * 4;
            break;
          case "float":
            offsetY = Math.sin(frame * 0.02 * (cfg.speedMul ?? 1) + i * 2) * 15;
            offsetX = Math.cos(frame * 0.015 * (cfg.speedMul ?? 1) + i) * 8;
            break;
          case "meditate":
            extraScale = 1 + Math.sin(frame * 0.015) * 0.05;
            offsetY = Math.sin(frame * 0.02) * 3;
            break;
          case "bounce":
            offsetY = Math.abs(Math.sin(frame * 0.04 + i)) * 25;
            extraScale = 1 + Math.abs(Math.sin(frame * 0.04 + i)) * 0.08;
            break;
          case "sitIdle":
            offsetY = Math.sin(frame * 0.02 + i * 3) * 4;
            break;
          case "flyAcross": {
            const speed = (cfg.speedMul ?? 1) * 0.4;
            offsetX = ((frame * speed + i * 180) % 400) - 100;
            offsetY = Math.sin(frame * 0.04 + i * 3) * 12;
            activeSprite = Math.floor(frame * speed / 6) % 2 === 0 ? SPRITES.BIRD_FLY : SPRITES.BIRD_FLY2;
            break;
          }
        }

        const px = (cfg.x / 100) * width + offsetX;
        const py = (cfg.y / 100) * height + offsetY;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              transform: `translate(-50%, -50%) scale(${extraScale})`,
            }}
          >
            <PixelSprite
              sprite={activeSprite}
              pixelSize={cfg.pixelSize ?? 4}
              color={cfg.color}
              accentColor={cfg.accentColor}
              flipX={cfg.anim === "walkLeft" ? true : cfg.flipX}
            />
          </div>
        );
      })}
    </div>
  );
};

// ============================================================
// 文字动画组件
// ============================================================
const AnimatedText: React.FC<{
  item: TextItem;
  frame: number;
  width: number;
  height: number;
}> = ({ item, frame, width, height }) => {
  const { startFrame, endFrame, text, animation, position, color = "#ffffff", fontSize = 36 } = item;
  const localFrame = frame - startFrame;
  const durationFrames = endFrame - startFrame;
  const fadeInFrames = 30;
  const fadeOutFrames = 30;

  const opacity = interpolate(
    localFrame,
    [0, fadeInFrames, durationFrames - fadeOutFrames, durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (opacity <= 0) return null;

  const getPosition = () => {
    if (Array.isArray(position)) {
      return { left: `${position[0]}%`, top: `${position[1]}%`, transform: "translate(-50%, -50%)" };
    }
    switch (position) {
      case "top": return { left: "50%", top: "10%", transform: "translate(-50%, 0)" };
      case "bottom": return { left: "50%", bottom: "12%", transform: "translate(-50%, 0)" };
      default: return { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };
    }
  };

  const posStyle = getPosition();
  const baseStyle: React.CSSProperties = {
    position: "absolute",
    ...posStyle,
    color,
    fontSize,
    fontFamily,
    fontWeight: 400,
    whiteSpace: "nowrap",
    pointerEvents: "none",
    zIndex: 50,
    letterSpacing: animation === "neon" ? 6 : 3,
    imageRendering: "pixelated",
  };

  switch (animation) {
    case "fade":
      return <div style={{ ...baseStyle, opacity }}>{text}</div>;

    case "glow": {
      const glowPulse = 1 + Math.sin(frame * 0.03) * 0.25;
      return <div style={{ ...baseStyle, opacity, textShadow: `0 0 ${8 * glowPulse}px ${color}, 0 0 ${24 * glowPulse}px ${color}, 0 0 ${48 * glowPulse}px ${color}40` }}>{text}</div>;
    }

    case "float": {
      const floatY = Math.sin(frame * 0.02) * 10;
      return <div style={{ ...baseStyle, opacity, transform: `translate(-50%, calc(-50% + ${floatY}px))`, textShadow: `0 0 6px ${color}80` }}>{text}</div>;
    }

    case "neon": {
      const flicker = 0.7 + Math.sin(frame * 0.12) * 0.15 + Math.sin(frame * 0.33) * 0.08;
      return <div style={{ ...baseStyle, opacity, color: "white", textShadow: `0 0 ${7 * flicker}px ${color}, 0 0 ${20 * flicker}px ${color}, 0 0 ${40 * flicker}px ${color}, 0 0 ${70 * flicker}px ${color}50, 2px 2px 2px ${color}40` }}>{text}</div>;
    }

    case "slide": {
      const slideX = interpolate(localFrame, [0, 25], [60, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div style={{ ...baseStyle, opacity, transform: `translate(calc(-50% + ${slideX}px), -50%)`, textShadow: `0 0 8px ${color}60` }}>{text}</div>;
    }

    case "typewriter": {
      const visibleChars = Math.min(Math.floor(localFrame * 0.35), text.length);
      const cursor = Math.floor(frame / 15) % 2 === 0 && visibleChars < text.length;
      return <div style={{ ...baseStyle, opacity }}>{text.slice(0, visibleChars)}{cursor && <span style={{ opacity: 0.7 }}>|</span>}</div>;
    }

    case "scale": {
      const s = interpolate(localFrame, [0, 15], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div style={{ ...baseStyle, opacity, transform: `translate(-50%, -50%) scale(${s})`, textShadow: `0 0 ${12 * s}px ${color}70` }}>{text}</div>;
    }

    case "glitch": {
      const gx = (Math.sin(frame * 0.7) * 4 + Math.sin(frame * 1.2) * 2) * opacity;
      const rgb = Math.sin(frame * 0.45) * 3 * opacity;
      return (
        <>
          <div style={{ ...baseStyle, opacity: opacity * 0.5, color: "#ff0000", transform: `translate(calc(-50% + ${gx + rgb}px), -50%)`, filter: "blur(1px)" }}>{text}</div>
          <div style={{ ...baseStyle, opacity: opacity * 0.5, color: "#0088ff", transform: `translate(calc(-50% + ${gx - rgb}px), -50%)`, filter: "blur(1px)" }}>{text}</div>
          <div style={{ ...baseStyle, opacity, textShadow: `0 0 6px ${color}` }}>{text}</div>
        </>
      );
    }

    default:
      return <div style={{ ...baseStyle, opacity }}>{text}</div>;
  }
};

// ============================================================
// 主组件
// ============================================================
export const LofiMv: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const totalScenes = SCENES.length;

  const sceneIndex = Math.min(Math.floor(frame / SCENE_DURATION_FRAMES), totalScenes - 1);
  const sceneFrame = frame - sceneIndex * SCENE_DURATION_FRAMES;

  const fadeInProgress = sceneFrame < TRANSITION_FRAMES ? 1 - sceneFrame / TRANSITION_FRAMES : 0;
  const fadeOutProgress =
    sceneFrame >= SCENE_DURATION_FRAMES - TRANSITION_FRAMES
      ? (sceneFrame - (SCENE_DURATION_FRAMES - TRANSITION_FRAMES)) / TRANSITION_FRAMES
      : 0;
  const transitionIntensity = Math.max(fadeInProgress, fadeOutProgress);

  const SceneComponent = SCENES[sceneIndex];
  const showNextScene = fadeOutProgress > 0 && sceneIndex < totalScenes - 1;
  const NextSceneComponent = showNextScene ? SCENES[sceneIndex + 1] : null;

  const activeTexts = TEXT_SEQUENCE.filter((t) => frame >= t.startFrame && frame <= t.endFrame);

  return (
    <div style={{ width, height, background: "black", position: "relative", overflow: "hidden" }}>
      <Audio src={staticFile("Project_77.mp3")} />

      {/* 场景 */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: fadeOutProgress > 0 ? 1 - fadeOutProgress : 1 }}>
        <SceneComponent frame={frame} sceneFrame={sceneFrame} width={width} height={height} />
      </div>

      {NextSceneComponent && (
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: fadeOutProgress }}>
          <NextSceneComponent frame={frame} sceneFrame={sceneFrame - SCENE_DURATION_FRAMES} width={width} height={height} />
        </div>
      )}

      {/* 像素角色 */}
      <SceneCharacters sceneIndex={sceneIndex} sceneFrame={sceneFrame} frame={frame} width={width} height={height} opacity={fadeOutProgress > 0 ? 1 - fadeOutProgress : 1} />
      {showNextScene && NextSceneComponent && (
        <SceneCharacters sceneIndex={sceneIndex + 1} sceneFrame={sceneFrame - SCENE_DURATION_FRAMES} frame={frame} width={width} height={height} opacity={fadeOutProgress} />
      )}

      {/* 动态文字 */}
      {activeTexts.map((item) => (
        <AnimatedText key={item.text} item={item} frame={frame} width={width} height={height} />
      ))}

      {/* VHS 效果 */}
      <VhsOverlay frame={frame} width={width} height={height} transitionIntensity={transitionIntensity} />
    </div>
  );
};

import React from "react";

/**
 * VHS 复古电视效果叠加层
 * 包含：扫描线、色差、胶片噪点、暗角、信号干扰
 */

interface VhsOverlayProps {
  frame: number;
  /** 0-1 转场强度，用于场景切换时的额外干扰 */
  transitionIntensity?: number;
  width: number;
  height: number;
}

// 简单的伪随机数生成器（基于帧号产生固定的随机值）
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * 生成胶片噪点的 SVG 滤镜
 * 每帧使用不同的 seed 来产生动态噪点
 */
const NoiseSvg: React.FC<{ frame: number; width: number; height: number }> = ({
  frame,
  width,
  height,
}) => {
  const turbulenceSeed = frame % 1000;
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 10,
        opacity: 0.08,
        mixBlendMode: "overlay",
      }}
    >
      <defs>
        <filter id={`noise-${turbulenceSeed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="3"
            seed={turbulenceSeed}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      <rect
        width="100%"
        height="100%"
        filter={`url(#noise-${turbulenceSeed})`}
        opacity="0.6"
      />
    </svg>
  );
};

/**
 * 扫描线 - VHS 标志性的水平线条
 */
const Scanlines: React.FC<{ width: number; height: number; frame: number }> = ({
  width,
  height,
  frame,
}) => {
  // 扫描线轻微上下移动
  const offset = Math.sin(frame * 0.05) * 2;
  return (
    <div
      style={{
        position: "absolute",
        top: offset,
        left: 0,
        width,
        height,
        pointerEvents: "none",
        zIndex: 8,
        background: `repeating-linear-gradient(
          to bottom,
          transparent,
          transparent 2px,
          rgba(0, 0, 0, 0.06) 2px,
          rgba(0, 0, 0, 0.06) 4px
        )`,
      }}
    />
  );
};

/**
 * 粗扫描线（较宽的暗带，低频）
 */
const ThickScanlines: React.FC<{ width: number; height: number; frame: number }> = ({
  width,
  height,
  frame,
}) => {
  // 粗扫描线缓慢向下滚动
  const offset = (frame * 0.3) % 40;
  return (
    <div
      style={{
        position: "absolute",
        top: offset - 40,
        left: 0,
        width,
        height: height + 40,
        pointerEvents: "none",
        zIndex: 9,
        opacity: 0.03,
        background: `repeating-linear-gradient(
          to bottom,
          transparent,
          transparent 38px,
          rgba(255, 255, 255, 0.3) 38px,
          rgba(255, 255, 255, 0.3) 40px
        )`,
      }}
    />
  );
};

/**
 * 随机信号干扰线（偶尔出现的水平亮线/暗线）
 */
const TrackingLines: React.FC<{
  width: number;
  height: number;
  frame: number;
  intensity: number;
}> = ({ width, height, frame, intensity }) => {
  const lines: React.ReactNode[] = [];

  // 基于帧号生成 0-3 条随机干扰线
  for (let i = 0; i < 4; i++) {
    const seed = frame * 13 + i * 71;
    const rand = pseudoRandom(seed);
    if (rand < 0.3 + intensity * 0.4) {
      // 出现概率随 intensity 增加
      const y = pseudoRandom(seed + 1) * height;
      const lineHeight = 1 + pseudoRandom(seed + 2) * 3;
      const alpha = (0.1 + pseudoRandom(seed + 3) * 0.3) * (0.5 + intensity * 0.5);
      const isWhite = pseudoRandom(seed + 4) > 0.5;
      lines.push(
        <div
          key={`track-${i}`}
          style={{
            position: "absolute",
            left: -10,
            top: y,
            width: width + 20,
            height: lineHeight,
            background: isWhite
              ? `rgba(255,255,255,${alpha})`
              : `rgba(0,0,0,${alpha * 2})`,
          }}
        />
      );
    }
  }
  return <>{lines}</>;
};

/**
 * 色差效果 - RGB 通道轻微偏移
 * 这里用 box-shadow 模拟色差（较轻量）
 */
const ChromaticAberration: React.FC<{
  width: number;
  height: number;
  frame: number;
  intensity: number;
}> = ({ width, height, frame, intensity }) => {
  const baseShift = intensity * 3;
  const waveShift = Math.sin(frame * 0.1) * 0.5 * intensity;
  const shift = baseShift + waveShift;

  if (shift < 0.3) return null;

  return (
    <>
      {/* 红色通道偏移 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: -shift,
          width,
          height,
          pointerEvents: "none",
          zIndex: 6,
          borderRight: `${shift * 2}px solid rgba(255, 0, 0, 0.04)`,
        }}
      />
      {/* 蓝色通道偏移 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: shift,
          width,
          height,
          pointerEvents: "none",
          zIndex: 6,
          borderLeft: `${shift * 2}px solid rgba(0, 100, 255, 0.04)`,
        }}
      />
    </>
  );
};

/**
 * 暗角效果 - 四角变暗
 */
const Vignette: React.FC<{ width: number; height: number }> = ({
  width,
  height,
}) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      width,
      height,
      pointerEvents: "none",
      zIndex: 7,
      background: `radial-gradient(
        ellipse at center,
        transparent 55%,
        rgba(0, 0, 0, 0.35) 80%,
        rgba(0, 0, 0, 0.5) 100%
      )`,
    }}
  />
);


/**
 * 主 VHS 叠加组件
 */
export const VhsOverlay: React.FC<VhsOverlayProps> = ({
  frame,
  transitionIntensity = 0,
  width,
  height,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      {/* 扫描线 */}
      <Scanlines width={width} height={height} frame={frame} />
      <ThickScanlines width={width} height={height} frame={frame} />

      {/* 胶片噪点 */}
      <NoiseSvg frame={frame} width={width} height={height} />

      {/* 色差 */}
      <ChromaticAberration
        width={width}
        height={height}
        frame={frame}
        intensity={0.6 + transitionIntensity * 2}
      />

      {/* 信号干扰线 */}
      <TrackingLines
        width={width}
        height={height}
        frame={frame}
        intensity={transitionIntensity}
      />

      {/* 暗角 */}
      <Vignette width={width} height={height} />

      {/* 在转场时增加一层灰度闪烁 */}
      {transitionIntensity > 0.1 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width,
            height,
            pointerEvents: "none",
            zIndex: 12,
            background: `rgba(${
              180 + pseudoRandom(frame * 7) * 75
            }, ${180 + pseudoRandom(frame * 7 + 10) * 75}, ${
              180 + pseudoRandom(frame * 7 + 20) * 75
            }, ${transitionIntensity * 0.3})`,
          }}
        />
      )}
    </div>
  );
};

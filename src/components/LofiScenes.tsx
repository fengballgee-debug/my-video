import React from "react";

export interface SceneProps {
  frame: number;
  sceneFrame: number;
  width: number;
  height: number;
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ============================================================
// Scene 0: 🔥 日落天空 — 浓烈渐变 + 飘云 + 飞鸟 + 太阳光晕
// ============================================================
const SunsetScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const clouds = Array.from({ length: 8 }, (_, i) => ({
    y: 12 + i * 10,
    w: 140 + i * 35,
    h: 20 + i * 3,
    speed: 0.12 + i * 0.03,
    alpha: 0.18 - i * 0.015,
    hue: i < 4 ? "255,180,120" : "255,140,80",
    offset: i * 180,
  }));

  // 飞鸟
  const birds = Array.from({ length: 6 }, (_, i) => {
    const bx = ((frame * (0.6 + i * 0.1) + i * 300) % (width + 200)) - 100;
    const by = 60 + i * 35 + Math.sin(frame * 0.03 + i) * 20;
    const bw = 8 + i * 2;
    return { x: bx, y: by, w: bw };
  });

  return (
    <div
      style={{
        width, height,
        background: "linear-gradient(180deg, #1a0533 0%, #5c1a6e 15%, #c0392b 35%, #e8742a 50%, #f5a623 65%, #f7dc6f 80%, #d4a54a 100%)",
        position: "relative", overflow: "hidden",
      }}
    >
      {/* 太阳 */}
      <div style={{ position: "absolute", bottom: "15%", left: "50%", transform: "translateX(-50%)",
        width: 130, height: 130, borderRadius: "50%",
        background: "radial-gradient(circle, #fff7d4 0%, #ffe08a 20%, #f5a623 50%, rgba(245,166,35,0) 70%)",
        filter: "blur(3px)", opacity: 0.95,
      }} />
      {/* 太阳光芒 */}
      <div style={{ position: "absolute", bottom: "10%", left: "50%", transform: "translateX(-50%)",
        width: 300, height: 200, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 80%, rgba(255,200,80,0.25), transparent 70%)",
        filter: "blur(20px)",
      }} />

      {/* 云 */}
      {clouds.map((c, i) => (
        <div key={`c-${i}`} style={{ position: "absolute",
          top: `${c.y}%`,
          left: `${((frame * c.speed + c.offset) % (width + 400)) - 200}px`,
          width: c.w, height: c.h, borderRadius: "50%",
          background: `rgba(${c.hue},${c.alpha})`,
          filter: "blur(12px)",
        }} />
      ))}

      {/* 飞鸟 */}
      {birds.map((b, i) => (
        <svg key={`bird-${i}`} width={b.w * 3} height={b.w * 2}
          style={{ position: "absolute", left: b.x, top: b.y, opacity: 0.6 }}>
          <path d={`M 0,${b.w} Q ${b.w * 0.8},0 ${b.w * 1.5},${b.w * 0.8} Q ${b.w * 2.2},0 ${b.w * 3},${b.w}`}
            fill="none" stroke="#1a0a2e" strokeWidth="2" />
        </svg>
      ))}

      {/* 地面 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "10%",
        background: "linear-gradient(180deg, transparent, #1a0530)" }} />
    </div>
  );
};

// ============================================================
// Scene 1: ✨ 星空 — 浓密星星 + 彩色星云 + 流星 + 星座连线
// ============================================================
const StarfieldScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const panX = Math.sin(frame * 0.005) * 25;
  const panY = Math.cos(frame * 0.004) * 15;

  const stars = Array.from({ length: 120 }, (_, i) => {
    const sx = hash(i * 13 + 1) * width;
    const sy = hash(i * 17 + 1) * height;
    const sr = 0.8 + hash(i * 19 + 1) * 3.5;
    const twinkle = hash(i * 23 + 1);
    const alpha = 0.3 + Math.sin(frame * 0.025 + twinkle * Math.PI * 2) * 0.5 + 0.2;
    const hue = hash(i * 29 + 1) > 0.7 ? "180,200,255" : "255,255,240";
    return { x: sx, y: sy, r: sr, a: alpha, color: hue };
  });

  // 星座连线（缓慢浮现）
  const constellations = [
    [[0.15, 0.2], [0.22, 0.28], [0.3, 0.25], [0.25, 0.35]],
    [[0.6, 0.3], [0.68, 0.25], [0.75, 0.32], [0.72, 0.42], [0.65, 0.38]],
    [[0.35, 0.6], [0.42, 0.55], [0.5, 0.62], [0.45, 0.7]],
  ];
  const constellationAlpha = Math.min(1, frame / 120) * 0.5;

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #010118 0%, #0a1040 30%, #151850 60%, #1a1050 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 星云 */}
      <div style={{ position: "absolute", top: "15%", left: "25%", width: 350, height: 250, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(180,60,255,0.15) 0%, rgba(30,60,180,0.08) 40%, transparent 70%)",
        filter: "blur(35px)", transform: `translate(${panX * 0.5}px, ${panY * 0.3}px)` }} />
      <div style={{ position: "absolute", top: "35%", left: "55%", width: 280, height: 200, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(0,180,220,0.12) 0%, rgba(80,20,160,0.06) 40%, transparent 70%)",
        filter: "blur(30px)", transform: `translate(${panX * 0.3}px, ${panY * 0.5}px)` }} />

      {/* 星座连线 */}
      <svg width={width} height={height} style={{ position: "absolute", top: panY, left: panX }}>
        {constellations.map((pts, ci) => (
          <g key={`const-${ci}`} opacity={constellationAlpha}>
            {pts.slice(1).map((pt, pi) => (
              <line key={`cl-${ci}-${pi}`}
                x1={pts[pi][0] * width} y1={pts[pi][1] * height}
                x2={pt[0] * width} y2={pt[1] * height}
                stroke="rgba(200,200,255,0.3)" strokeWidth="0.5" strokeDasharray="2,3" />
            ))}
          </g>
        ))}
      </svg>

      {/* 星星 */}
      <svg width={width} height={height} style={{ position: "absolute", top: panY, left: panX }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r}
            fill={`rgba(${s.color},${s.a})`}
            style={{ filter: s.r > 2 ? `blur(${s.r * 0.3}px)` : undefined }} />
        ))}
      </svg>

      {/* 流星 */}
      {hash(Math.floor(frame / 80) * 42) > 0.55 && (
        <div style={{ position: "absolute",
          top: `${15 + hash(frame) * 45}%`,
          left: `${((frame * 2.5 + hash(frame * 3) * 200) % (width + 300)) - 150}px`,
          width: 80, height: 2,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), rgba(180,220,255,0.4), transparent)",
          transform: "rotate(-30deg)", filter: "blur(1px)", opacity: 0.7,
        }} />
      )}
    </div>
  );
};

// ============================================================
// Scene 2: 🌧️ 雨窗 — 浓密雨滴 + 水珠 + 闪电 + 雾气
// ============================================================
const RainScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const drops = Array.from({ length: 80 }, (_, i) => ({
    x: hash(i * 29 + 1) * width,
    speed: 2.5 + hash(i * 31 + 1) * 7,
    y: ((frame * (2.5 + hash(i * 31 + 1) * 7) * 0.7 + hash(i * 33 + 1) * height) % (height + 80)) - 40,
    len: 12 + hash(i * 37 + 1) * 28,
    alpha: 0.2 + hash(i * 41 + 1) * 0.4,
    w: 1 + hash(i * 45 + 1) * 1.5,
  }));

  const droplets = Array.from({ length: 20 }, (_, i) => ({
    x: hash(i * 43 + 1) * width,
    y: hash(i * 47 + 1) * height,
    r: 3 + hash(i * 53 + 1) * 10,
    drip: Math.sin(frame * 0.03 + i) * 3,
    alpha: 0.15 + hash(i * 59 + 1) * 0.3,
    grow: Math.sin(frame * 0.015 + i * 2) * 2,
  }));

  // 闪电
  const lightningFrame = hash(Math.floor(frame / 150) * 99);
  const showLightning = lightningFrame > 0.85 && (frame % 150) < 4;

  return (
    <div style={{ width, height,
      background: showLightning
        ? "linear-gradient(180deg, #3a4a6e 0%, #4a5a7e 50%, #3a4a6e 100%)"
        : "linear-gradient(180deg, #080c1a 0%, #0f1528 50%, #111a30 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 窗户光晕 */}
      <div style={{ position: "absolute", top: "10%", left: "18%", width: "64%", height: "75%", borderRadius: 30,
        background: "radial-gradient(ellipse at 50% 85%, rgba(255,160,60,0.12), rgba(255,100,30,0.05) 40%, transparent 65%)",
        filter: "blur(12px)" }} />

      {/* 雾气 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "20%",
        background: "linear-gradient(180deg, transparent, rgba(180,190,210,0.08))",
        filter: "blur(15px)" }} />

      {/* 雨滴 */}
      {drops.map((d, i) => (
        <div key={`drop-${i}`} style={{ position: "absolute", left: d.x, top: d.y,
          width: d.w, height: d.len,
          background: `rgba(190,210,240,${d.alpha})`,
          borderRadius: 2, filter: "blur(0.5px)",
        }} />
      ))}

      {/* 水珠 */}
      {droplets.map((d, i) => (
        <div key={`drip-${i}`} style={{ position: "absolute",
          left: d.x, top: d.y + d.drip,
          width: d.r * 2 + d.grow, height: d.r * 2 + d.grow,
          borderRadius: "50% 50% 50% 50% / 55% 55% 45% 45%",
          background: `rgba(170,200,230,${d.alpha})`,
          boxShadow: `inset -2px -2px 4px rgba(255,255,255,0.15), 0 0 ${d.r}px rgba(200,220,255,0.1)`,
          filter: "blur(0.8px)",
        }} />
      ))}

      {/* 窗框 */}
      <div style={{ position: "absolute", top: 0, left: "50%", width: 3, height: "100%", background: "rgba(0,0,0,0.25)" }} />
      <div style={{ position: "absolute", top: "50%", left: 0, width: "100%", height: 3, background: "rgba(0,0,0,0.25)" }} />

      {/* 闪电闪光 */}
      {showLightning && (
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(255,255,255,0.35)", zIndex: 50 }} />
      )}
    </div>
  );
};

// ============================================================
// Scene 3: 🔷 几何 — 多彩形状 + 旋转 + 缩放脉冲 + 发光
// ============================================================
const GeometricScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const shapes = [
    { type: "circle", x: 0.18, y: 0.25, s: 70, color: "#ff6b9d", speed: 0.35, delay: 0 },
    { type: "rect", x: 0.72, y: 0.4, s: 85, color: "#4ecdc4", speed: 0.28, delay: 1 },
    { type: "hex", x: 0.45, y: 0.65, s: 60, color: "#ffe66d", speed: 0.4, delay: 2 },
    { type: "circle", x: 0.6, y: 0.18, s: 50, color: "#a855f7", speed: 0.32, delay: 0.5 },
    { type: "tri", x: 0.3, y: 0.5, s: 65, color: "#ff8c42", speed: 0.38, delay: 1.5 },
    { type: "rect", x: 0.82, y: 0.7, s: 55, color: "#45b7d1", speed: 0.3, delay: 3 },
    { type: "circle", x: 0.12, y: 0.75, s: 40, color: "#f78fb3", speed: 0.45, delay: 2.5 },
    { type: "hex", x: 0.5, y: 0.38, s: 48, color: "#7bed9f", speed: 0.33, delay: 1 },
  ];

  return (
    <div style={{ width, height,
      background: "linear-gradient(160deg, #0a0a1e 0%, #16163a 30%, #0d1b2a 60%, #0a0a1e 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 背景光晕 */}
      <div style={{ position: "absolute", top: "-15%", left: "25%", width: "60%", height: "70%", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(100,60,200,0.08), rgba(30,100,200,0.04) 50%, transparent 70%)",
        filter: "blur(50px)",
        transform: `translate(${Math.sin(frame * 0.003) * 40}px, ${Math.cos(frame * 0.004) * 30}px)` }} />

      {shapes.map((shape, i) => {
        const fx = Math.sin(frame * 0.006 * shape.speed + shape.delay) * 55;
        const fy = Math.cos(frame * 0.005 * shape.speed + shape.delay) * 40;
        const rot = Math.sin(frame * 0.012 + shape.delay) * 25 + frame * 0.15 * shape.speed * (i % 2 === 0 ? 1 : -1);
        const scale = 1 + Math.sin(frame * 0.02 + shape.delay) * 0.12;
        const px = shape.x * width + fx;
        const py = shape.y * height + fy;
        const ss = shape.s * scale;
        const glow = `0 0 ${ss * 0.3}px ${shape.color}40`;

        if (shape.type === "circle") {
          return (
            <div key={i} style={{ position: "absolute", left: px - ss / 2, top: py - ss / 2,
              width: ss, height: ss, borderRadius: "50%",
              border: `3px solid ${shape.color}60`,
              background: `${shape.color}15`,
              boxShadow: glow, transform: `rotate(${rot}deg)`,
            }} />
          );
        }
        if (shape.type === "rect") {
          return (
            <div key={i} style={{ position: "absolute", left: px - ss / 2, top: py - ss * 0.35,
              width: ss, height: ss * 0.7, borderRadius: 10,
              border: `3px solid ${shape.color}50`,
              background: `${shape.color}12`,
              boxShadow: glow, transform: `rotate(${rot}deg)`,
            }} />
          );
        }
        if (shape.type === "hex") {
          const clipPath = `polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)`;
          return (
            <div key={i} style={{ position: "absolute", left: px - ss / 2, top: py - ss / 2,
              width: ss, height: ss, clipPath,
              border: `3px solid ${shape.color}50`,
              background: `${shape.color}12`,
              boxShadow: glow, transform: `rotate(${rot}deg)`,
            }} />
          );
        }
        // triangle
        return (
          <div key={i} style={{ position: "absolute", left: px - ss / 2, top: py - ss / 2,
            width: 0, height: 0,
            borderLeft: `${ss / 2}px solid transparent`,
            borderRight: `${ss / 2}px solid transparent`,
            borderBottom: `${ss}px solid ${shape.color}30`,
            filter: `drop-shadow(0 0 ${ss * 0.25}px ${shape.color}40)`,
            transform: `rotate(${rot}deg)`,
          }} />
        );
      })}
    </div>
  );
};

// ============================================================
// Scene 4: 🌌 极光 — 高饱和彩色光带 + 雪山 + 星星
// ============================================================
const AuroraScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const auroraColors = [
    ["rgba(0,255,150,0.12)", "rgba(0,200,200,0.07)"],
    ["rgba(180,40,255,0.11)", "rgba(255,60,180,0.06)"],
    ["rgba(0,180,255,0.1)", "rgba(0,255,200,0.05)"],
    ["rgba(255,200,0,0.06)", "rgba(255,100,0,0.04)"],
  ];

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #010615 0%, #020d24 35%, #031540 65%, #020d20 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 星星 */}
      {Array.from({ length: 50 }, (_, i) => {
        const sa = 0.25 + Math.sin(frame * 0.022 + i) * 0.25 + 0.15;
        return (
          <div key={`as-${i}`} style={{ position: "absolute",
            left: hash(i * 61 + 1) * width, top: hash(i * 67 + 1) * height * 0.55,
            width: 1.5 + hash(i * 73 + 1) * 2.5, height: 1.5 + hash(i * 73 + 1) * 2.5,
            borderRadius: "50%", background: "white", opacity: sa,
            boxShadow: sa > 0.6 ? "0 0 4px white" : undefined }} />
        );
      })}

      {/* 极光层 */}
      {auroraColors.map((colors, layer) => {
        const wave1 = Math.sin(frame * 0.004 + layer * 2.5) * 120;
        const wave2 = Math.cos(frame * 0.006 + layer * 1.8) * 80;
        const wave3 = Math.sin(frame * 0.007 + layer * 0.9) * 60;
        return (
          <svg key={layer} width={width} height={height * 0.5}
            style={{ position: "absolute", top: `${10 + layer * 14}%`, left: 0, opacity: 0.8 }}>
            <defs>
              <filter id={`aurora-blur-${layer}`}>
                <feGaussianBlur stdDeviation={35 + layer * 10} />
              </filter>
            </defs>
            <path d={`
              M -20,${120 + layer * 20}
              Q ${width * 0.2},${40 + wave1 * 0.3 + layer * 15}
                ${width * 0.5},${80 + wave2 * 0.2 + layer * 10}
              Q ${width * 0.75},${30 + wave3 * 0.4 + layer * 12}
                ${width + 20},${100 + layer * 15}
              L ${width + 20},${200 + layer * 15}
              L -20,${200 + layer * 15} Z
            `} fill={colors[0]} filter={`url(#aurora-blur-${layer})`} />
          </svg>
        );
      })}

      {/* 雪山 */}
      <svg width={width} height={height * 0.35}
        style={{ position: "absolute", bottom: "5%", left: 0 }}>
        <path d={`
          M 0,300
          L ${width * 0.08},80 L ${width * 0.18},160 L ${width * 0.25},50
          L ${width * 0.35},140 L ${width * 0.45},30 L ${width * 0.55},120
          L ${width * 0.65},70 L ${width * 0.78},150 L ${width * 0.9},60
          L ${width},110 L ${width},350 L 0,350 Z
        `} fill="#020d1a" opacity={0.9} />
      </svg>

      {/* 雪覆盖 */}
      <svg width={width} height={height * 0.35}
        style={{ position: "absolute", bottom: "5%", left: 0 }}>
        <path d={`
          M 0,300
          L ${width * 0.08},80 L ${width * 0.18},160 L ${width * 0.25},50
          L ${width * 0.35},140 L ${width * 0.45},30 L ${width * 0.55},120
          L ${width * 0.65},70 L ${width * 0.78},150 L ${width * 0.9},60
          L ${width},110 L ${width},350 L 0,350 Z
        `} fill="none" stroke="rgba(200,220,255,0.2)" strokeWidth="1.5"
          strokeDasharray="8,15" strokeLinecap="round" transform="translate(0, -5)" />
      </svg>

      {/* 地面 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "6%",
        background: "linear-gradient(180deg, transparent, #010610)" }} />
    </div>
  );
};

// ============================================================
// Scene 5: 🌃 城市夜景 — 霓虹招牌 + 车流 + 闪烁灯光
// ============================================================
const NightCityScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const buildings = [
    { x: 0.02, w: 0.12, h: 0.3, f: 5, c: 3, neon: "rgba(255,50,100,0.6)" },
    { x: 0.15, w: 0.1, h: 0.48, f: 8, c: 3, neon: "rgba(0,200,255,0.6)" },
    { x: 0.26, w: 0.08, h: 0.28, f: 4, c: 2 },
    { x: 0.36, w: 0.15, h: 0.58, f: 10, c: 4, neon: "rgba(255,200,0,0.5)" },
    { x: 0.53, w: 0.1, h: 0.42, f: 7, c: 3 },
    { x: 0.65, w: 0.12, h: 0.35, f: 6, c: 3, neon: "rgba(255,50,200,0.5)" },
    { x: 0.79, w: 0.09, h: 0.52, f: 9, c: 3 },
    { x: 0.9, w: 0.07, h: 0.3, f: 5, c: 2 },
  ];

  const windows: React.ReactNode[] = [];
  buildings.forEach((b, bi) => {
    for (let f = 0; f < b.f; f++) {
      for (let c = 0; c < b.c; c++) {
        const lit = hash(bi * 100 + f * 10 + c + Math.floor(frame / 25) * 7) > 0.25;
        if (lit) {
          const wx = (b.x + 0.005 + c * (b.w - 0.01) / b.c) * width;
          const wy = height * (1 - b.h) + (f * b.h * height) / b.f + 3;
          const ww = (b.w * width) / b.c - 5;
          const wh = (b.h * height) / b.f - 5;
          const hue = hash(bi * 50 + f) > 0.5 ? "255,200,120" : "180,200,255";
          windows.push(
            <div key={`w-${bi}-${f}-${c}`} style={{ position: "absolute", left: wx, top: wy,
              width: ww, height: wh,
              background: `rgba(${hue},${0.4 + hash(bi * 50 + f + c) * 0.5})`,
              borderRadius: 1,
              boxShadow: `0 0 ${ww * 0.5}px rgba(${hue},0.3)` }} />
          );
        }
      }
    }
  });

  // 车流
  const cars: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const cx = ((frame * (1.5 + i * 0.3) + i * 200) % (width + 100)) - 50;
    const cy = height * 0.92 + hash(i * 79 + 1) * height * 0.04;
    const isRed = i % 2 === 0;
    cars.push(
      <div key={`car-${i}`} style={{ position: "absolute", left: cx, top: cy,
        width: 8, height: 3, borderRadius: 1,
        background: isRed ? "rgba(255,60,40,0.7)" : "rgba(255,200,100,0.6)",
        boxShadow: `0 0 4px ${isRed ? "rgba(255,60,40,0.6)" : "rgba(255,200,100,0.4)"}`,
        filter: "blur(0.5px)" }} />
    );
  }

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #020618 0%, #0a1230 35%, #141e42 65%, #1a1a32 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 月亮 */}
      <div style={{ position: "absolute", top: "6%", right: "16%", width: 55, height: 55, borderRadius: "50%",
        background: "radial-gradient(circle at 55% 35%, #ffe7c0 0%, #f0d090 50%, #c89060 80%, transparent 70%)",
        filter: "blur(2px)", opacity: 0.85 }} />
      <div style={{ position: "absolute", top: "3%", right: "8%", width: 220, height: 220, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,220,150,0.06), transparent 70%)", filter: "blur(25px)" }} />

      {/* 霓虹招牌（楼顶） */}
      {buildings.filter(b => b.neon).map((b, bi) => (
        <div key={`neon-${bi}`} style={{ position: "absolute",
          left: b.x * width, top: height * (1 - b.h) - 8,
          width: b.w * width, height: 6,
          background: b.neon,
          boxShadow: `0 0 12px ${b.neon}, 0 0 24px ${b.neon}`,
          filter: "blur(1px)", opacity: 0.7 + Math.sin(frame * 0.05 + bi) * 0.3,
        }} />
      ))}

      {/* 窗户 */}
      {windows}

      {/* 建筑剪影 */}
      {buildings.map((b, bi) => (
        <div key={`b-${bi}`} style={{ position: "absolute", bottom: 0, left: b.x * width,
          width: b.w * width, height: b.h * height, background: "#080c1c" }} />
      ))}

      {/* 车流 */}
      {cars}

      {/* 道路 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "7%",
        background: "linear-gradient(180deg, #080c18, #040810)" }} />
    </div>
  );
};

// ============================================================
// Scene 6: 🌊 海洋 — 多层波浪 + 浪花 + 月光反射 + 海鸟
// ============================================================
const OceanScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const waveColors = [
    "rgba(20,50,120,0.5)", "rgba(25,70,150,0.45)",
    "rgba(20,90,170,0.4)", "rgba(25,110,190,0.35)",
    "rgba(30,130,200,0.3)",
  ];

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #1a1a3e 0%, #162045 30%, #0d2850 55%, #0a1a38 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 星星 */}
      {Array.from({ length: 35 }, (_, i) => (
        <div key={`os-${i}`} style={{ position: "absolute",
          left: hash(i * 77 + 1) * width, top: hash(i * 83 + 1) * height * 0.35,
          width: hash(i * 91 + 1) * 2.5 + 1, height: hash(i * 91 + 1) * 2.5 + 1,
          borderRadius: "50%", background: "white",
          opacity: 0.15 + Math.sin(frame * 0.022 + i) * 0.15 + 0.1 }} />
      ))}

      {/* 月亮 + 倒影 */}
      <div style={{ position: "absolute", top: "7%", right: "12%", width: 40, height: 40, borderRadius: "50%",
        background: "radial-gradient(circle, #f5e6c8 0%, #e0d0a0 60%, transparent 70%)",
        filter: "blur(1.5px)", opacity: 0.8 }} />
      <div style={{ position: "absolute", top: "35%", right: "8%", width: 6, height: 150,
        background: "linear-gradient(180deg, rgba(255,220,150,0.1), rgba(255,220,150,0.03), transparent)",
        borderRadius: "50%", filter: "blur(5px)" }} />

      {/* 海鸟 */}
      {[0, 1, 2].map((_, i) => {
        const bx = ((frame * 0.4 + i * 350) % (width + 200)) - 100;
        const by = 15 + i * 8 + Math.sin(frame * 0.02 + i) * 10;
        return (
          <svg key={`seabird-${i}`} width={16} height={10}
            style={{ position: "absolute", left: bx, top: `${by}%`, opacity: 0.35 }}>
            <path d="M 0,8 Q 5,0 8,5 Q 11,0 16,8" fill="none" stroke="white" strokeWidth="1.5" />
          </svg>
        );
      })}

      {/* 波浪 */}
      {waveColors.map((color, w) => {
        const offset = Math.sin(frame * 0.012 + w * 1.3) * 25 + Math.cos(frame * 0.008 + w) * 15;
        const yPos = 38 + w * 15;
        return (
          <svg key={`wave-${w}`} width={width} height={100}
            style={{ position: "absolute", top: `${yPos}%`, left: offset, opacity: 0.7 - w * 0.1 }}>
            <path d={`
              M -50,50
              Q ${width * 0.15},${15 - w * 5} ${width * 0.3},45
              Q ${width * 0.5},${65 + w * 3} ${width * 0.55},42
              Q ${width * 0.75},${10 - w * 6} ${width + 50},48
              L ${width + 50},110 L -50,110 Z
            `} fill={color} />
            {/* 浪尖白沫 */}
            <path d={`
              M -50,50
              Q ${width * 0.15},${15 - w * 5} ${width * 0.3},45
              Q ${width * 0.5},${65 + w * 3} ${width * 0.55},42
              Q ${width * 0.75},${10 - w * 6} ${width + 50},48
            `} fill="none" stroke="rgba(200,220,255,0.2)" strokeWidth="1.5" />
          </svg>
        );
      })}
    </div>
  );
};

// ============================================================
// Scene 7: ✨ 粒子 — 发光粒子 + 连线 + 多色
// ============================================================
const ParticlesScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const particles = Array.from({ length: 50 }, (_, i) => {
    const seed = i * 89 + 1;
    const baseX = hash(seed) * width;
    const baseY = hash(seed + 10) * height;
    const spX = (hash(seed + 20) - 0.5) * 0.5;
    const spY = (hash(seed + 30) - 0.5) * 0.4;
    const size = 2.5 + hash(seed + 40) * 7;
    const alpha = 0.3 + hash(seed + 50) * 0.55;
    const hue = hash(seed + 60) * 360;
    return { baseX, baseY, spX, spY, size, alpha, hue,
      px: ((baseX + frame * spX) % (width + 120)) - 60,
      py: ((baseY + frame * spY) % (height + 120)) - 60,
    };
  });

  // 连线（近距离粒子之间）
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].px - particles[j].px;
      const dy = particles[i].py - particles[j].py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        const alpha = (1 - dist / 100) * 0.15;
        lines.push(
          <line key={`${i}-${j}`} x1={particles[i].px} y1={particles[i].py}
            x2={particles[j].px} y2={particles[j].py}
            stroke={`rgba(255,255,255,${alpha})`} strokeWidth="0.5" />
        );
      }
    }
  }

  return (
    <div style={{ width, height,
      background: "linear-gradient(160deg, #060618 0%, #0c1028 50%, #080c22 100%)",
      position: "relative", overflow: "hidden",
    }}>
      <svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        {lines}
      </svg>
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.px, top: p.py,
          width: p.size, height: p.size, borderRadius: "50%",
          background: `hsla(${p.hue}, 70%, 65%, ${p.alpha})`,
          filter: `blur(${p.size * 0.3}px)`,
          boxShadow: `0 0 ${p.size * 3}px hsla(${p.hue}, 80%, 60%, ${p.alpha * 0.6}),
                      0 0 ${p.size * 1.5}px hsla(${p.hue}, 60%, 70%, ${p.alpha * 0.4})` }} />
      ))}
    </div>
  );
};

// ============================================================
// Scene 8: 🎨 抽象 — 大块流动色 + 形态变化
// ============================================================
const AbstractScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const blobs = [
    { x: 0.2, y: 0.3, s: 250, color: "rgba(220,70,120,0.15)", sp: 0.55 },
    { x: 0.65, y: 0.45, s: 300, color: "rgba(60,140,240,0.14)", sp: 0.5 },
    { x: 0.4, y: 0.7, s: 220, color: "rgba(180,50,200,0.13)", sp: 0.65 },
    { x: 0.75, y: 0.2, s: 260, color: "rgba(50,200,150,0.12)", sp: 0.6 },
    { x: 0.1, y: 0.6, s: 200, color: "rgba(240,140,40,0.13)", sp: 0.45 },
    { x: 0.5, y: 0.15, s: 230, color: "rgba(100,60,255,0.12)", sp: 0.58 },
  ];

  return (
    <div style={{ width, height,
      background: "linear-gradient(145deg, #06061a 0%, #12122e 40%, #0a0a24 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {blobs.map((blob, i) => {
        const ox = Math.sin(frame * 0.003 * blob.sp + i * 2.2) * 100;
        const oy = Math.cos(frame * 0.004 * blob.sp + i * 1.7) * 80;
        const sc = 1 + Math.sin(frame * 0.005 + i * 1.5) * 0.2 + Math.cos(frame * 0.007 + i) * 0.1;
        const rx = Math.sin(frame * 0.002 + i) * 15;
        return (
          <div key={i} style={{ position: "absolute",
            left: blob.x * width - (blob.s * sc) / 2 + ox,
            top: blob.y * height - (blob.s * sc) / 2 + oy,
            width: blob.s * sc, height: blob.s * sc,
            borderRadius: `${40 + rx}% ${60 - rx}% ${55 + rx}% ${45 - rx}% / ${50 + rx}% ${45 - rx}% ${60 - rx}% ${55 + rx}%`,
            background: blob.color, filter: "blur(45px)",
          }} />
        );
      })}
    </div>
  );
};

// ============================================================
// Scene 9: 🟣 Synthwave — 霓虹网格 + 切割太阳 + 扫描线
// ============================================================
const SynthwaveScene: React.FC<SceneProps> = ({ frame, width, height }) => {
  const horizonY = height * 0.55;
  const sunSliceOffset = Math.sin(frame * 0.02) * 3;

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #0a0020 0%, #1a0050 22%, #4a0030 48%, #ff2060 55%, #ff6b35 68%, #1a0030 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 背景星星 */}
      {Array.from({ length: 40 }, (_, i) => (
        <div key={`ss-${i}`} style={{ position: "absolute",
          left: hash(i * 101 + 1) * width, top: hash(i * 107 + 1) * height * 0.45,
          width: 1.5, height: 1.5, borderRadius: "50%",
          background: "white", opacity: 0.15 + hash(i * 113 + 1) * 0.25 }} />
      ))}

      {/* 太阳 */}
      <div style={{ position: "absolute", bottom: height - horizonY - 35, left: "50%",
        transform: `translateX(-50%) translateY(${sunSliceOffset}px)`,
        width: 160, height: 80, borderRadius: "50% 50% 0 0",
        background: "linear-gradient(180deg, #fff8c0 0%, #ffe040 30%, #ff8020 80%, #cc3000 100%)",
        boxShadow: "0 0 60px rgba(255,120,20,0.3), 0 0 120px rgba(255,80,20,0.15)",
        filter: "blur(3px)", opacity: 0.95,
      }} />
      {/* 太阳下方直线切割 */}
      <div style={{ position: "absolute", bottom: height - horizonY - 32, left: 0,
        width: "100%", height: 4,
        background: "rgba(255,255,255,0.2)", filter: "blur(1px)" }} />

      {/* 太阳光晕 */}
      <div style={{ position: "absolute", bottom: height - horizonY - 15, left: "50%",
        transform: "translateX(-50%)",
        width: 350, height: 140, borderRadius: "50% 50% 0 0",
        background: "radial-gradient(ellipse at 50% 100%, rgba(255,80,30,0.25), transparent 70%)",
        filter: "blur(25px)" }} />

      {/* 网格透视 */}
      <div style={{ position: "absolute", bottom: height - horizonY, left: 0, width: "100%", height: horizonY, overflow: "hidden" }}>
        {/* 水平线 */}
        {Array.from({ length: 18 }, (_, i) => {
          const t = i / 17;
          const y = horizonY * (t * t * 0.9);
          return (
            <div key={`hl-${i}`} style={{ position: "absolute", bottom: y,
              left: `${((1 - t) * 42)}%`, width: `${t * 100 + 15}%`, height: 1,
              background: `rgba(255,40,80,${0.12 - t * 0.1})` }} />
          );
        })}
        {/* 竖线 */}
        {Array.from({ length: 25 }, (_, i) => {
          const x = (i - 12) / 12;
          const sx = 50 + x * 65;
          return (
            <div key={`vl-${i}`} style={{ position: "absolute", left: `${sx}%`, bottom: 0,
              width: 1, height: `${horizonY * 0.85}px`,
              background: `linear-gradient(to bottom, rgba(255,40,80,0.2), transparent)`,
              transform: `scaleX(${1 - Math.abs(x) * 0.75})`, transformOrigin: "bottom" }} />
          );
        })}
      </div>

      {/* 山脉 */}
      <svg width={width} height={height - horizonY + 50}
        style={{ position: "absolute", bottom: height - horizonY - 6, left: 0 }}>
        <path d={`
          M 0,200
          L ${width * 0.08},70 L ${width * 0.2},140 L ${width * 0.32},35
          L ${width * 0.48},120 L ${width * 0.58},45 L ${width * 0.72},130
          L ${width * 0.85},55 L ${width},90 L ${width},250 L 0,250 Z
        `} fill="#0a0025" opacity={0.85} />
      </svg>
    </div>
  );
};

// ============================================================
// Scene 10: 🌑 渐暗结尾 — 粒子消散 + 暗色收束
// ============================================================
const FadeoutScene: React.FC<SceneProps> = ({ sceneFrame, frame, width, height }) => {
  const progress = Math.min(sceneFrame / 250, 1);
  const darkness = 1 - Math.pow(1 - progress, 3);

  // 渐散的粒子
  const particles = Array.from({ length: 25 }, (_, i) => {
    const angle = hash(i * 97 + 1) * Math.PI * 2;
    const dist = hash(i * 103 + 1) * 300;
    const px = width / 2 + Math.cos(angle) * dist * (1 - darkness) * 0.7;
    const py = height / 2 + Math.sin(angle) * dist * (1 - darkness) * 0.7;
    return { x: px, y: py, r: 1.5 + hash(i * 109 + 1) * 3, a: (1 - darkness) * 0.4 };
  });

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #020108 0%, #050515 50%, #010108 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* 中心光晕缩小 */}
      <div style={{ position: "absolute", top: "50%", left: "50%",
        transform: `translate(-50%, -50%)`,
        width: 200 * (1 - darkness), height: 200 * (1 - darkness), borderRadius: "50%",
        background: "radial-gradient(circle, rgba(80,30,15,0.15), transparent 70%)",
        filter: "blur(40px)", opacity: 1 - darkness,
      }} />

      {/* 粒子 */}
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r, height: p.r, borderRadius: "50%",
          background: `rgba(180,150,120,${p.a})`,
          filter: "blur(2px)" }} />
      ))}

      {/* 黑暗覆盖 */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
        background: `rgba(0,0,0,${darkness * 0.85})` }} />
    </div>
  );
};

// ============================================================
// 导出
// ============================================================
export const SCENES: React.FC<SceneProps>[] = [
  SunsetScene, StarfieldScene, RainScene, GeometricScene,
  AuroraScene, NightCityScene, OceanScene, ParticlesScene,
  AbstractScene, SynthwaveScene, FadeoutScene,
];

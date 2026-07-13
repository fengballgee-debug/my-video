import React from "react";
import { interpolate } from "remotion";
import { PixelSprite, SPRITES } from "./PixelSprite";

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

/* ─────────────────────────────────────────────
   SCENE 0 ─ DIGITAL DAWN · 数字黎明 (0–180 frames, 6s)
   A synthwave sun rising over a neon grid horizon.
   ───────────────────────────────────────────── */
const DigitalDawnScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const horizonY = height * 0.58;
  const progress = interpolate(sceneFrame, [0, 180], [0, 1], { extrapolateRight: "clamp" });
  const sunRise = interpolate(sceneFrame, [0, 90, 180], [0, 0.55, 1], { extrapolateRight: "clamp" });
  const sunY = horizonY - sunRise * height * 0.35;
  const sunGlow = 1 + Math.sin(frame * 0.02) * 0.08;
  const gridAlpha = interpolate(sceneFrame, [20, 180], [0.05, 0.45], { extrapolateRight: "clamp" });

  // Stars that fade out as sun rises
  const stars = Array.from({ length: 60 }, (_, i) => ({
    x: hash(i * 211 + 1) * width,
    y: hash(i * 223 + 1) * height * 0.5,
    r: 1 + hash(i * 227 + 1) * 2,
    twinkle: 0.3 + Math.sin(frame * 0.03 + i * 1.7) * 0.3,
    alpha: (1 - sunRise) * (0.3 + hash(i * 229 + 1) * 0.7),
  }));

  // Grid lines
  const gridLines: React.ReactNode[] = [];
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const y = horizonY + t * t * (height - horizonY);
    gridLines.push(
      <div key={`gh-${i}`} style={{
        position: "absolute", left: 0, top: y,
        width: "100%", height: 1,
        background: `linear-gradient(90deg, transparent 0%, rgba(255,60,130,${gridAlpha * (0.3 + t * 0.7)}) 50%, transparent 100%)`,
      }} />
    );
  }

  // Sun rays
  const rays = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * Math.PI * 2,
    len: 80 + Math.sin(frame * 0.04 + i) * 25,
    alpha: sunRise * (0.15 + Math.sin(frame * 0.03 + i) * 0.08),
  }));

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${Math.round(2 + progress * 18)},${Math.round(2 + progress * 10)},${Math.round(8 + progress * 38)}) 0%,
        rgb(${Math.round(15 + progress * 40)},${Math.round(5 + progress * 20)},${Math.round(30 + progress * 55)}) 35%,
        rgb(${Math.round(60 + sunRise * 120)},${Math.round(10 + sunRise * 25)},${Math.round(30 + sunRise * 70)}) 60%,
        rgb(${Math.round(8 + sunRise * 20)},${Math.round(2 + sunRise * 5)},${Math.round(15 + sunRise * 30)}) 85%)`,
      position: "relative", overflow: "hidden" }}>
      {/* Stars */}
      {stars.map((s, i) => (
        <div key={`star-${i}`} style={{ position: "absolute", left: s.x, top: s.y,
          width: s.r * 2, height: s.r * 2, borderRadius: "50%",
          background: `rgba(255,255,255,${s.alpha * s.twinkle})`,
          boxShadow: s.twinkle > 0.7 ? `0 0 ${s.r * 3}px rgba(255,255,255,${s.alpha * 0.4})` : undefined }} />
      ))}
      {/* Sun glow */}
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 400 * sunRise * sunGlow, height: 400 * sunRise * sunGlow, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,180,40,0.3) 0%, rgba(255,80,20,0.12) 35%, rgba(200,30,60,0.04) 60%, transparent 75%)",
        filter: "blur(30px)", opacity: sunRise }} />
      {/* Sun disc */}
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 160 * sunRise, height: 160 * sunRise, borderRadius: "50%",
        background: "linear-gradient(180deg, #fff8c0 0%, #ffe040 30%, #ff8020 65%, #cc2800 100%)",
        boxShadow: `0 0 ${60 * sunRise}px rgba(255,100,20,${0.6 * sunRise}), 0 0 ${120 * sunRise}px rgba(255,60,10,${0.3 * sunRise})`,
        opacity: sunRise, filter: "blur(2px)" }} />
      {/* Sun rays */}
      {rays.map((r, i) => (
        <div key={`ray-${i}`} style={{ position: "absolute", left: cx, top: sunY,
          width: 2, height: r.len * sunRise,
          background: `linear-gradient(0deg, rgba(255,200,80,${r.alpha}), transparent)`,
          transform: `rotate(${r.angle}rad)`, transformOrigin: "0 0", filter: "blur(1.5px)" }} />
      ))}
      {/* Horizon line */}
      <div style={{ position: "absolute", top: horizonY, left: 0, width: "100%", height: 2,
        background: `linear-gradient(90deg, transparent 0%, rgba(255,100,80,${0.3 + sunRise * 0.5}) 30%, rgba(255,255,200,${0.4 + sunRise * 0.6}) 50%, rgba(255,100,80,${0.3 + sunRise * 0.5}) 70%, transparent 100%)`,
        filter: "blur(1px)", zIndex: 3 }} />
      {/* Grid below horizon */}
      <div style={{ position: "absolute", top: horizonY, left: 0, width: "100%", height: height - horizonY, overflow: "hidden" }}>
        {gridLines}
      </div>
      {/* Horizon glow */}
      <div style={{ position: "absolute", left: cx, top: horizonY,
        width: 500 * sunRise, height: 40, borderRadius: "50%",
        background: `radial-gradient(ellipse at 50% 0%, rgba(255,150,40,${0.3 * sunRise}), transparent 70%)`,
        filter: "blur(15px)", transform: "translate(-50%, -50%)", zIndex: 2 }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 1 ─ NEON BOULEVARD · 霓虹大道 (180–840, 22s)
   Walking through a neon-drenched cyberpunk city.
   ───────────────────────────────────────────── */
const NeonBoulevardScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const horizonY = height * 0.55;
  const walkX = width * 0.15 + sceneFrame * 1.4;
  const walkCycle = Math.floor(sceneFrame / 10) % 2 === 0;

  // Neon signs
  const signs = [
    { x: 0.18, y: 0.25, w: 70, h: 24, color: "#ff2d55", glow: "#ff6080", text: "NEON" },
    { x: 0.55, y: 0.32, w: 90, h: 22, color: "#00e5ff", glow: "#40f0ff", text: "DREAM" },
    { x: 0.78, y: 0.20, w: 65, h: 26, color: "#ffea00", glow: "#fff060", text: "夜" },
    { x: 0.35, y: 0.18, w: 80, h: 20, color: "#d040ff", glow: "#e080ff", text: "CITY" },
  ];

  // Buildings silhouette
  const buildings = [
    { x: 0, w: 0.15, h: 0.4 },
    { x: 0.13, w: 0.1, h: 0.55 },
    { x: 0.22, w: 0.12, h: 0.35 },
    { x: 0.33, w: 0.08, h: 0.5 },
    { x: 0.4, w: 0.14, h: 0.45 },
    { x: 0.53, w: 0.1, h: 0.38 },
    { x: 0.62, w: 0.13, h: 0.52 },
    { x: 0.74, w: 0.09, h: 0.42 },
    { x: 0.82, w: 0.11, h: 0.48 },
    { x: 0.9, w: 0.1, h: 0.36 },
  ];

  // Floating particles
  const particles = Array.from({ length: 30 }, (_, i) => {
    const hue = [330, 190, 50, 280, 30][i % 5];
    return {
      x: ((hash(i * 311 + 1) * width + frame * (0.15 + hash(i * 313) * 0.3)) % (width + 60)) - 30,
      y: hash(i * 317 + 1) * height * 0.6,
      r: 1.5 + hash(i * 331 + 1) * 3,
      alpha: 0.15 + hash(i * 337 + 1) * 0.4,
      hue,
      pulse: Math.sin(frame * 0.05 + i) * 0.3 + 0.7,
    };
  });

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #0a0018 0%, #150030 30%, #2a0048 55%, #3d1050 75%, #1a0028 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Buildings */}
      {buildings.map((b, i) => (
        <div key={`bld-${i}`} style={{ position: "absolute",
          left: `${b.x * 100}%`, bottom: `${(1 - horizonY / height) * 100}%`,
          width: `${b.w * 100}%`, height: `${b.h * 100}%`,
          background: `linear-gradient(180deg, #0d0020 0%, #080018 100%)`,
          borderTop: `1px solid rgba(255,60,120,${0.1 + hash(i * 101) * 0.15})` }} />
      ))}
      {/* Neon signs */}
      {signs.map((s, i) => (
        <div key={`sign-${i}`} style={{ position: "absolute",
          left: `${s.x * 100}%`, top: `${s.y * 100}%`,
          width: s.w, height: s.h,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 5 }}>
          <div style={{
            color: s.color, fontSize: 16, fontFamily: "monospace",
            letterSpacing: 3, fontWeight: "bold",
            textShadow: `0 0 ${8 + Math.sin(frame * 0.05 + i) * 3}px ${s.glow}, 0 0 ${20 + Math.sin(frame * 0.05 + i) * 8}px ${s.glow}60, 0 0 ${40}px ${s.glow}30`,
          }}>{s.text}</div>
        </div>
      ))}
      {/* Road/ground */}
      <div style={{ position: "absolute", top: horizonY, left: 0, width: "100%", height: height - horizonY,
        background: "linear-gradient(180deg, #0a0020 0%, #050015 100%)" }} />
      {/* Horizon glow */}
      <div style={{ position: "absolute", left: cx, top: horizonY, transform: "translate(-50%, -50%)",
        width: 600, height: 50, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 0%, rgba(255,40,100,0.25), transparent 70%)",
        filter: "blur(15px)" }} />
      {/* Particles */}
      {particles.map((p, i) => (
        <div key={`pt-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 90%, 60%, ${p.alpha * p.pulse})`,
          boxShadow: `0 0 ${p.r * 3}px hsla(${p.hue}, 90%, 60%, ${p.alpha * p.pulse * 0.5})`,
          filter: "blur(0.5px)", zIndex: 4 }} />
      ))}
      {/* Character walking */}
      <div style={{ position: "absolute", left: walkX, top: horizonY - 10, transform: "translate(-50%, -50%)", zIndex: 10,
        filter: "drop-shadow(0 0 8px rgba(255,60,130,0.4))" }}>
        <PixelSprite sprite={walkCycle ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2}
          pixelSize={6} color="#ff4070" accentColor="#ff80a0" lightColor="#ffc0d0" />
      </div>
      {/* Ground shadow */}
      <div style={{ position: "absolute", left: walkX, top: horizonY + 8, transform: "translate(-50%, -50%)",
        width: 18, height: 5, borderRadius: "50%", background: "rgba(0,0,0,0.4)", filter: "blur(2px)", zIndex: 9 }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 2 ─ GEOMETRIC DREAMS · 几何梦境 (840–1500, 22s)
   Abstract geometric shapes pulse and evolve.
   ───────────────────────────────────────────── */
const GeometricDreamsScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;

  // Rotating geometric rings
  const rings = [0, 1, 2, 3, 4].map(i => {
    const angle = frame * (0.3 + i * 0.15) * (i % 2 === 0 ? 1 : -1);
    const radius = 80 + i * 55;
    const hue = (frame * 0.5 + i * 60) % 360;
    return { angle, radius, hue, alpha: 0.25 + Math.sin(frame * 0.03 + i) * 0.1 };
  });

  // Floating geometric shapes
  const shapes = Array.from({ length: 25 }, (_, i) => ({
    x: cx + Math.sin(frame * 0.01 + i * 1.3) * 250 + Math.cos(frame * 0.015 + i) * 100,
    y: cy + Math.cos(frame * 0.012 + i * 1.7) * 200 + Math.sin(frame * 0.008 + i) * 80,
    size: 8 + hash(i * 401) * 30,
    rotation: frame * (0.5 + hash(i * 409) * 2),
    hue: (frame * 0.3 + i * 40) % 360,
    alpha: 0.2 + hash(i * 419) * 0.4,
    type: Math.floor(hash(i * 421) * 3), // 0: square, 1: triangle, 2: hexagon
  }));

  // Central pulsing geometry
  const centralPulse = 1 + Math.sin(frame * 0.04) * 0.1 + Math.sin(frame * 0.07) * 0.05;

  return (
    <div style={{ width, height,
      background: "linear-gradient(135deg, #020010 0%, #0a0028 30%, #100020 60%, #050015 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Central glow */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 300 * centralPulse, height: 300 * centralPulse, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(100,60,200,0.15) 0%, rgba(60,20,150,0.06) 40%, transparent 70%)",
        filter: "blur(40px)" }} />
      {/* Rotating rings */}
      {rings.map((ring, i) => (
        <div key={`ring-${i}`} style={{ position: "absolute", left: cx, top: cy,
          width: ring.radius * 2, height: ring.radius * 2,
          borderRadius: "50%", border: `1.5px solid hsla(${ring.hue}, 80%, 60%, ${ring.alpha})`,
          transform: `translate(-50%, -50%) rotate(${ring.angle}deg)`,
          boxShadow: `0 0 15px hsla(${ring.hue}, 80%, 60%, ${ring.alpha * 0.3}), inset 0 0 15px hsla(${ring.hue}, 80%, 60%, ${ring.alpha * 0.15})` }} />
      ))}
      {/* Central geometry */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${frame * 0.2}deg)` }}>
        <div style={{ width: 60 * centralPulse, height: 60 * centralPulse,
          background: "linear-gradient(135deg, rgba(200,100,255,0.5), rgba(100,200,255,0.3))",
          clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
          filter: "blur(1px)" }} />
      </div>
      <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${-frame * 0.15}deg)` }}>
        <div style={{ width: 35 * centralPulse, height: 35 * centralPulse,
          border: "2px solid rgba(255,255,255,0.4)",
          transform: "rotate(45deg)", filter: "blur(0.5px)" }} />
      </div>
      {/* Floating shapes */}
      {shapes.map((s, i) => {
        const clipPaths = [
          "polygon(50% 0%, 100% 100%, 0% 100%)",
          "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        ];
        return (
          <div key={`shape-${i}`} style={{ position: "absolute", left: s.x, top: s.y,
            width: s.size, height: s.size,
            background: `hsla(${s.hue}, 70%, 55%, ${s.alpha})`,
            clipPath: clipPaths[s.type],
            transform: `translate(-50%, -50%) rotate(${s.rotation}deg)`,
            boxShadow: `0 0 ${s.size}px hsla(${s.hue}, 70%, 55%, ${s.alpha * 0.4})`,
            filter: "blur(0.5px)" }} />
        );
      })}
      {/* Particle stream */}
      {Array.from({ length: 40 }, (_, i) => {
        const t = (sceneFrame * 0.5 + i * 80) % 600 / 600;
        const pY = t * height;
        const pX = cx + Math.sin(t * Math.PI * 8 + i) * 200 * (1 - t);
        return (
          <div key={`stream-${i}`} style={{ position: "absolute", left: pX, top: pY,
            width: 2, height: 2, borderRadius: "50%",
            background: `hsla(${(t * 360 + i * 30) % 360}, 80%, 60%, ${0.5 * (1 - Math.abs(t - 0.5) * 2)})`,
            boxShadow: `0 0 4px hsla(${(t * 360 + i * 30) % 360}, 80%, 60%, 0.3)` }} />
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 3 ─ ETHEREAL INTERLUDE · 空灵间奏 (1500–2160, 22s)
   Floating through a cosmic, dreamlike void.
   ───────────────────────────────────────────── */
const EtherealInterludeScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;
  const driftX = Math.sin(frame * 0.005) * 40 + Math.cos(frame * 0.003) * 20;
  const driftY = Math.cos(frame * 0.004) * 30 + Math.sin(frame * 0.006) * 15;

  // Nebula clouds
  const nebulae = [
    { x: 0.3, y: 0.4, s: 350, c1: "rgba(60,20,140,0.08)", c2: "rgba(20,20,120,0.04)" },
    { x: 0.65, y: 0.5, s: 400, c1: "rgba(20,80,180,0.07)", c2: "rgba(10,30,100,0.03)" },
    { x: 0.5, y: 0.3, s: 300, c1: "rgba(120,30,160,0.06)", c2: "rgba(40,10,80,0.03)" },
  ];

  // Trailing lights
  const trails = Array.from({ length: 8 }, (_, i) => {
    const seed = i * 131;
    const baseX = cx + Math.sin(frame * 0.008 + seed) * 300;
    const baseY = cy + Math.cos(frame * 0.006 + seed) * 200;
    return Array.from({ length: 12 }, (_, j) => ({
      x: baseX + Math.sin(frame * 0.01 + j * 0.5) * j * 12,
      y: baseY + Math.cos(frame * 0.01 + j * 0.5) * j * 8,
      r: 2.5 - j * 0.18,
      alpha: 0.5 - j * 0.04,
      hue: (frame * 0.2 + i * 45) % 360,
    }));
  });

  return (
    <div style={{ width, height,
      background: "linear-gradient(160deg, #020415 0%, #0a0830 25%, #100a28 55%, #060820 80%, #020415 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Nebulae */}
      {nebulae.map((n, i) => (
        <div key={`neb-${i}`} style={{ position: "absolute",
          left: `${n.x * 100}%`, top: `${n.y * 100}%`,
          width: n.s, height: n.s, borderRadius: "50%",
          background: `radial-gradient(ellipse, ${n.c1} 0%, ${n.c2} 40%, transparent 70%)`,
          filter: "blur(50px)",
          transform: `translate(-50%, -50%) translate(${driftX * (i + 1) * 0.3}px, ${driftY * (i + 1) * 0.2}px)` }} />
      ))}
      {/* Star field */}
      {Array.from({ length: 80 }, (_, i) => {
        const sx = ((hash(i * 501 + 1) * width + driftX * 0.3) % (width + 30)) - 15;
        const sy = ((hash(i * 503 + 1) * height + driftY * 0.2) % (height + 30)) - 15;
        const twinkle = 0.3 + Math.sin(frame * (0.015 + i * 0.003) + i) * 0.35;
        const warm = hash(i * 509) > 0.55;
        return (
          <div key={`star-${i}`} style={{ position: "absolute", left: sx, top: sy,
            width: twinkle > 0.55 ? 2.5 : 1.5, height: twinkle > 0.55 ? 2.5 : 1.5, borderRadius: "50%",
            background: warm ? `rgba(255,220,180,${twinkle})` : `rgba(200,210,255,${twinkle})`,
            boxShadow: twinkle > 0.6 ? `0 0 ${twinkle * 4}px rgba(${warm ? '255,220,180' : '200,210,255'},0.4)` : undefined }} />
        );
      })}
      {/* Trail lights */}
      {trails.map((trail, ti) =>
        trail.map((t, j) => (
          <div key={`t-${ti}-${j}`} style={{ position: "absolute", left: t.x, top: t.y,
            width: t.r * 2, height: t.r * 2, borderRadius: "50%",
            background: `hsla(${t.hue}, 70%, 65%, ${t.alpha})`,
            boxShadow: `0 0 ${t.r * 3}px hsla(${t.hue}, 70%, 65%, ${t.alpha * 0.5})`,
            filter: "blur(0.5px)" }} />
        ))
      )}
      {/* Central ethereal light */}
      <div style={{ position: "absolute", left: cx, top: cy,
        transform: `translate(calc(-50% + ${driftX * 0.5}px), calc(-50% + ${driftY * 0.5}px))`,
        width: 200, height: 200, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(140,160,255,0.08) 0%, rgba(80,100,200,0.03) 50%, transparent 70%)",
        filter: "blur(30px)" }} />
      {/* Floating character */}
      <div style={{ position: "absolute",
        left: `calc(50% + ${driftX * 0.4}px)`, top: `calc(52% + ${driftY * 0.4}px)`,
        transform: `translate(-50%, -50%) rotate(${Math.sin(frame * 0.003) * 4}deg)`,
        filter: "drop-shadow(0 0 15px rgba(150,180,255,0.25))" }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={5}
          color="rgba(200,210,240,0.5)" accentColor="rgba(160,180,220,0.35)" lightColor="rgba(230,240,255,0.4)" />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 4 ─ ASCENSION · 飞升 (2160–2700, 18s)
   Energy builds — rising particles, intensifying light.
   ───────────────────────────────────────────── */
const AscensionScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const progress = interpolate(sceneFrame, [0, 540], [0, 1], { extrapolateRight: "clamp" });

  // Rising energy particles
  const particles = Array.from({ length: 80 }, (_, i) => {
    const seed = i * 521;
    const columnX = cx + (hash(seed + 1) - 0.5) * width * 0.7;
    const speed = 0.4 + hash(seed + 3) * 1.2;
    const yProgress = ((sceneFrame * speed + hash(seed + 5) * 1000) % 1000) / 1000;
    const hue = 260 + hash(seed + 7) * 100;
    return {
      x: columnX + Math.sin(sceneFrame * 0.02 + i) * 30,
      y: height - yProgress * height * 1.1,
      r: 1.5 + hash(seed + 9) * 3.5 * (1 - yProgress * 0.5),
      alpha: (0.2 + hash(seed + 11) * 0.5) * (1 - yProgress * 0.4) * progress,
      hue,
    };
  });

  // Light beams from center
  const beams = Array.from({ length: 6 }, (_, i) => ({
    angle: (i / 6) * Math.PI * 2 + frame * 0.008,
    alpha: progress * (0.12 + Math.sin(frame * 0.04 + i) * 0.05),
    width: 2 + i * 0.5,
  }));

  // Central energy core
  const corePulse = 1 + Math.sin(frame * 0.06) * 0.2 + Math.sin(frame * 0.13) * 0.1;

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${Math.round(2 + progress * 15)},${Math.round(2 + progress * 10)},${Math.round(8 + progress * 30)}) 0%,
        rgb(${Math.round(10 + progress * 20)},${Math.round(5 + progress * 15)},${Math.round(25 + progress * 50)}) 50%,
        rgb(${Math.round(30 + progress * 100)},${Math.round(10 + progress * 80)},${Math.round(80 + progress * 120)}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      {/* Central energy orb */}
      <div style={{ position: "absolute", left: cx, top: "50%", transform: "translate(-50%, -50%)",
        width: 200 * corePulse * progress, height: 200 * corePulse * progress, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(200,180,255,0.4) 25%, rgba(100,120,255,0.15) 55%, transparent 75%)",
        filter: "blur(15px)", opacity: progress }} />
      {/* Light beams */}
      {beams.map((b, i) => (
        <div key={`beam-${i}`} style={{ position: "absolute", left: cx, top: "50%",
          width: b.width * progress, height: 250 * progress,
          background: `linear-gradient(0deg, rgba(200,180,255,${b.alpha}), transparent 90%)`,
          transform: `rotate(${b.angle}rad)`, transformOrigin: "0 0", filter: "blur(2px)" }} />
      ))}
      {/* Rising particles */}
      {particles.map((p, i) => (
        <div key={`ep-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 80%, 65%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 3}px hsla(${p.hue}, 80%, 65%, ${p.alpha * 0.5})` }} />
      ))}
      {/* Character being lifted */}
      <div style={{ position: "absolute", left: cx, top: `${52 - progress * 35}%`,
        transform: "translate(-50%, -50%)",
        filter: `drop-shadow(0 0 ${20 * progress}px rgba(255,255,255,${progress * 0.6}))`,
        opacity: progress }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={6}
          color={`rgba(255,${Math.round(220 - progress * 100)},${Math.round(255 - progress * 100)},${progress})`}
          accentColor={`rgba(255,${Math.round(200 - progress * 100)},${Math.round(240 - progress * 100)},${progress * 0.8})`}
          lightColor={`rgba(255,255,255,${progress})`} />
      </div>
      {/* Vignette for depth */}
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,${0.3 + progress * 0.2}) 100%)`,
        pointerEvents: "none" }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 5 ─ THE PEAK · 巅峰 (2700–3240, 18s)
   Maximum intensity — full color spectrum explosion.
   ───────────────────────────────────────────── */
const ThePeakScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;
  const burst = interpolate(sceneFrame, [0, 15, 60, 200], [0, 0.05, 0.4, 1], { extrapolateRight: "clamp" });
  const sustain = interpolate(sceneFrame, [200, 540], [1, 0.7], { extrapolateRight: "clamp" });
  const intensity = burst * sustain;

  // Explosion particles
  const particles = Array.from({ length: 150 }, (_, i) => {
    const angle = hash(i * 601 + 1) * Math.PI * 2;
    const speed = 1 + hash(i * 607 + 1) * 8;
    const dist = intensity * speed * 180;
    const verticalBias = (hash(i * 613 + 1) - 0.5) * 0.6;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist - intensity * 80 + verticalBias * dist * 0.4,
      r: (1.2 + hash(i * 617 + 1) * 5) * intensity,
      hue: hash(i * 619 + 1) * 360,
      alpha: intensity * (0.3 + hash(i * 623 + 1) * 0.7),
      trailLen: 4 + hash(i * 629) * 8,
    };
  });

  // Shockwave rings
  const rings = [0, 1, 2, 3].map(i => {
    const delay = i * 20;
    const progress = interpolate(sceneFrame, [delay, delay + 200], [0, 1.8], { extrapolateRight: "clamp" });
    return { progress, alpha: Math.max(0, 0.6 - progress * 0.4) * sustain };
  });

  // Flash overlay
  const flashAlpha = interpolate(sceneFrame, [0, 8, 20], [0, 0.9, 0], { extrapolateRight: "clamp" });

  return (
    <div style={{ width, height, background: "#000005", position: "relative", overflow: "hidden" }}>
      {/* Initial flash */}
      {flashAlpha > 0.01 && (
        <div style={{ position: "absolute", inset: 0,
          background: `rgba(255,255,255,${flashAlpha})`, zIndex: 25, pointerEvents: "none" }} />
      )}
      {/* Shockwave rings */}
      {rings.map((ring, i) => (
        <div key={`ring-${i}`} style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
          width: ring.progress * 700, height: ring.progress * 700, borderRadius: "50%",
          border: `2px solid rgba(255,255,255,${ring.alpha})`,
          boxShadow: `0 0 40px rgba(255,255,255,${ring.alpha * 0.4}), inset 0 0 40px rgba(255,255,255,${ring.alpha * 0.2})` }} />
      ))}
      {/* Central explosion light */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 600 * intensity, height: 600 * intensity, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,240,200,0.5) 20%, rgba(255,140,60,0.2) 45%, rgba(100,60,200,0.08) 65%, rgba(20,40,255,0.03) 80%, transparent 100%)",
        filter: `blur(${10 - intensity * 8}px)` }} />
      {/* Particles */}
      {particles.map((p, i) => (
        <div key={`ep-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 85%, 60%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 4}px hsla(${p.hue}, 85%, 60%, ${p.alpha * 0.5}), 0 0 ${p.r * 10}px hsla(${p.hue}, 75%, 55%, ${p.alpha * 0.2})`,
          filter: "blur(0.3px)" }} />
      ))}
      {/* Character silhouette in light */}
      <div style={{ position: "absolute", left: cx, top: `${50 - intensity * 30}%`,
        transform: "translate(-50%, -50%)",
        filter: `drop-shadow(0 0 ${intensity * 30}px rgba(255,255,255,${intensity}))`,
        opacity: intensity }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={7}
          color={`rgba(255,255,255,${Math.min(1, intensity * 1.5)})`}
          accentColor={`rgba(255,220,180,${Math.min(1, intensity * 1.2)})`} />
      </div>
      {/* Color overlay for vibrancy */}
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,10,${0.3 + (1 - sustain) * 0.5}) 100%)`,
        pointerEvents: "none", zIndex: 15 }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 6 ─ NEON SUNSET · 霓虹日落 (3240–3800, 18.6s)
   Peaceful conclusion — warm colors, gentle fade.
   ───────────────────────────────────────────── */
const NeonSunsetScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const horizonY = height * 0.62;
  const totalFrames = 560;
  const progress = interpolate(sceneFrame, [0, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const fadeProgress = interpolate(sceneFrame, [totalFrames * 0.6, totalFrames], [0, 1], { extrapolateRight: "clamp" });

  // Walking character that walks into the distance
  const walkX = cx + progress * width * 0.55;
  const characterScale = 1 - progress * 0.6;
  const characterAlpha = 1 - fadeProgress;
  const walkCycle = Math.floor(sceneFrame / 15) % 2 === 0;

  // Warm floating embers
  const embers = Array.from({ length: 30 }, (_, i) => ({
    x: cx - 80 + hash(i * 701 + 1) * 160 + Math.sin(frame * 0.02 + i) * 25,
    y: height * 0.75 - hash(i * 703 + 1) * height * 0.5 - progress * height * 0.4,
    r: 1.5 + hash(i * 709 + 1) * 3.5 * (1 - progress * 0.5),
    alpha: (1 - fadeProgress) * (0.2 + hash(i * 719 + 1) * 0.5),
    hue: 30 + hash(i * 727 + 1) * 25,
    wobble: Math.sin(frame * 0.03 + i * 2) * 15,
  }));

  // Sun
  const sunY = horizonY + 10;
  const sunGlow = 1 + Math.sin(frame * 0.015) * 0.05;

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${Math.round(30 - progress * 28)},${Math.round(12 - progress * 10)},${Math.round(50 - progress * 46)}) 0%,
        rgb(${Math.round(100 - progress * 95)},${Math.round(30 - progress * 25)},${Math.round(80 - progress * 72)}) 30%,
        rgb(${Math.round(200 - fadeProgress * 190)},${Math.round(80 - fadeProgress * 70)},${Math.round(70 - fadeProgress * 60)}) 55%,
        rgb(${Math.round(240 - fadeProgress * 230)},${Math.round(160 - fadeProgress * 150)},${Math.round(150 - fadeProgress * 140)}) 80%,
        rgb(${Math.round(15 - fadeProgress * 14)},${Math.round(6 - fadeProgress * 5)},${Math.round(20 - fadeProgress * 18)}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      {/* Sun */}
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 200 * sunGlow, height: 200 * sunGlow, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,220,100,0.25), rgba(255,150,50,0.1) 40%, transparent 70%)",
        filter: "blur(25px)", opacity: 1 - fadeProgress }} />
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 100, height: 100, borderRadius: "50%",
        background: "radial-gradient(circle at 45% 45%, #fff8e0 0%, #ffe8a0 30%, #f5a040 65%, #e07020 100%)",
        boxShadow: "0 0 40px rgba(255,150,50,0.3)",
        filter: "blur(1.5px)", opacity: 1 - fadeProgress }} />
      {/* Horizon glow */}
      <div style={{ position: "absolute", left: cx, top: horizonY, transform: "translate(-50%, -50%)",
        width: 500, height: 60, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 0%, rgba(255,180,80,0.2), transparent 70%)",
        filter: "blur(20px)", opacity: 1 - fadeProgress }} />
      {/* Embers */}
      {embers.map((e, i) => (
        <div key={`emb-${i}`} style={{ position: "absolute", left: e.x + e.wobble, top: e.y,
          width: e.r * 2, height: e.r * 2, borderRadius: "50%",
          background: `hsla(${e.hue}, 85%, 60%, ${e.alpha})`,
          boxShadow: `0 0 ${e.r * 3}px hsla(${e.hue}, 80%, 55%, ${e.alpha * 0.4})`,
          filter: "blur(0.5px)", zIndex: 5 }} />
      ))}
      {/* Mountain silhouettes */}
      <svg width={width} height={height * 0.3} style={{ position: "absolute", bottom: `${height - horizonY - 5}px`, left: 0, opacity: 0.3 }}>
        <path d={`M0,400 L${width*0.1},80 L${width*0.2},140 L${width*0.35},40 L${width*0.5},120 L${width*0.65},30 L${width*0.8},100 L${width*0.9},50 L${width},90 L${width},400Z`}
          fill="#150830" />
      </svg>
      {/* Walking character */}
      <div style={{ position: "absolute", left: walkX, top: horizonY - 5,
        transform: `translate(-50%, -50%) scale(${characterScale})`,
        opacity: characterAlpha, zIndex: 10,
        filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))" }}>
        <PixelSprite sprite={walkCycle ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2}
          pixelSize={5}
          color={`rgba(${Math.round(70 - progress * 65)},${Math.round(30 - progress * 25)},${Math.round(40 - progress * 35)},${characterAlpha})`}
          accentColor={`rgba(${Math.round(50 - progress * 45)},${Math.round(20 - progress * 16)},${Math.round(30 - progress * 26)},${characterAlpha})`} />
      </div>
      {/* Darkening vignette at end */}
      {fadeProgress > 0 && (
        <div style={{ position: "absolute", inset: 0,
          background: `radial-gradient(ellipse at 50% 70%, transparent 30%, rgba(0,0,0,${fadeProgress * 0.9}) 90%)`,
          pointerEvents: "none", zIndex: 15 }} />
      )}
      {/* Final pixel spark */}
      {fadeProgress > 0.7 && fadeProgress < 1 && (
        <div style={{ position: "absolute", left: cx, top: "48%", transform: "translate(-50%, -50%)",
          width: 5, height: 5, borderRadius: "50%",
          background: `rgba(255,200,100,${(1 - fadeProgress) * 5})`,
          boxShadow: `0 0 10px rgba(255,200,100,${(1 - fadeProgress) * 4})`, zIndex: 20 }} />
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   EXPORT
   ───────────────────────────────────────────── */
export const NEON_DREAM_SCENES = [
  DigitalDawnScene,    // 0: Digital Dawn
  NeonBoulevardScene,  // 1: Neon Boulevard
  GeometricDreamsScene,// 2: Geometric Dreams
  EtherealInterludeScene, // 3: Ethereal Interlude
  AscensionScene,      // 4: Ascension
  ThePeakScene,        // 5: The Peak
  NeonSunsetScene,     // 6: Neon Sunset
];

export const SCENE_NAMES = [
  "Digital Dawn", "Neon Boulevard", "Geometric Dreams",
  "Ethereal Interlude", "Ascension", "The Peak", "Neon Sunset",
];

export interface SceneMeta {
  nameEn: string;
  nameZh: string;
  startFrame: number;
  endFrame: number;
  emotion: string;
  palette: string[];
}

export const NEON_SCENE_META: SceneMeta[] = [
  { nameEn: "Digital Dawn", nameZh: "数字黎明", startFrame: 0, endFrame: 180, emotion: "希望 · Hope", palette: ["#020a28", "#ff8020", "#ffe040"] },
  { nameEn: "Neon Boulevard", nameZh: "霓虹大道", startFrame: 180, endFrame: 840, emotion: "探索 · Exploration", palette: ["#0a0018", "#ff2d55", "#00e5ff"] },
  { nameEn: "Geometric Dreams", nameZh: "几何梦境", startFrame: 840, endFrame: 1500, emotion: "迷幻 · Psychedelic", palette: ["#020010", "#c864ff", "#64c8ff"] },
  { nameEn: "Ethereal Interlude", nameZh: "空灵间奏", startFrame: 1500, endFrame: 2160, emotion: "宁静 · Tranquility", palette: ["#020415", "#a0b8ff", "#3c148c"] },
  { nameEn: "Ascension", nameZh: "飞升", startFrame: 2160, endFrame: 2700, emotion: "振奋 · Uplifting", palette: ["#020820", "#c8b4ff", "#ffffff"] },
  { nameEn: "The Peak", nameZh: "巅峰", startFrame: 2700, endFrame: 3240, emotion: "狂喜 · Ecstasy", palette: ["#000005", "#ffffff", "#ff8c3c"] },
  { nameEn: "Neon Sunset", nameZh: "霓虹日落", startFrame: 3240, endFrame: 3800, emotion: "圆满 · Fulfillment", palette: ["#1e0a32", "#f5a040", "#ffe8a0"] },
];

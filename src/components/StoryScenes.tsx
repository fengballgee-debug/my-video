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
   SCENE 0 ─ BIRTH · 诞生 (0–90 frames, 3s)
   ───────────────────────────────────────────── */
const BirthScene: React.FC<SceneProps> = ({ sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;
  const progress = interpolate(sceneFrame, [0, 55, 90], [0, 1, 1], { extrapolateRight: "clamp" });
  const starPulse = 1 + Math.sin(sceneFrame * 0.15) * 0.3 * progress;
  const starScale = interpolate(sceneFrame, [0, 20, 50], [0.3, 1.2, 1], { extrapolateRight: "clamp" });

  const particleCount = 30;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = hash(i * 13 + 1) * Math.PI * 2;
    const baseDist = 40 + hash(i * 17 + 1) * 100;
    const dist = baseDist * progress;
    const drift = Math.sin(sceneFrame * 0.02 + i) * 15;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist - progress * 50 + drift,
      r: (1.5 + hash(i * 19 + 1) * 3) * (1 - progress * 0.3),
      hue: 30 + hash(i * 23 + 1) * 30,
      alpha: (1 - progress * 0.5) * (0.5 + hash(i * 29 + 1) * 0.5),
    };
  });

  const rayCount = 8;
  const rays = Array.from({ length: rayCount }, (_, i) => ({
    angle: (i / rayCount) * Math.PI * 2,
    length: 60 + Math.sin(sceneFrame * 0.1 + i) * 30,
    alpha: (0.15 + Math.sin(sceneFrame * 0.08 + i) * 0.1) * progress,
  }));

  return (
    <div style={{ width, height, background: "radial-gradient(ellipse at 50% 50%, #020818 0%, #010108 100%)", position: "relative", overflow: "hidden" }}>
      {Array.from({ length: 25 }, (_, i) => (
        <div key={`bg-${i}`} style={{ position: "absolute",
          left: `${hash(i * 91 + 1) * 100}%`, top: `${hash(i * 97 + 1) * 100}%`,
          width: 1, height: 1, borderRadius: "50%",
          background: `rgba(255,255,255,${0.1 + hash(i * 101 + 1) * 0.3})`,
          opacity: 1 - progress * 0.7 }} />
      ))}
      {rays.map((r, i) => (
        <div key={`ray-${i}`} style={{ position: "absolute", left: cx, top: cy,
          width: 2, height: r.length * starPulse,
          background: `linear-gradient(0deg, rgba(255,220,150,${r.alpha}), transparent)`,
          transform: `rotate(${r.angle}rad)`, transformOrigin: "0 0",
          filter: "blur(2px)" }} />
      ))}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
        width: 350 * starPulse * starScale, height: 350 * starPulse * starScale, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,240,200,0.2) 0%, rgba(255,180,80,0.06) 35%, rgba(100,60,200,0.03) 60%, transparent 75%)",
        filter: "blur(25px)", opacity: progress }} />
      <div style={{ position: "absolute", left: "50%", top: "50%",
        transform: `translate(-50%, -50%) scale(${starScale * starPulse})`, opacity: progress }}>
        <PixelSprite sprite={SPRITES.STAR} pixelSize={8} color="#ffe8a0" accentColor="#ffc040" lightColor="#fff8e0" />
      </div>
      {particles.map((p, i) => (
        <div key={`p-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 90%, 65%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 2}px hsla(${p.hue}, 90%, 60%, ${p.alpha * 0.5})`,
          filter: "blur(0.5px)" }} />
      ))}
      {progress > 0.45 && (
        <div style={{ position: "absolute", left: "50%", top: `${58 + (1 - progress) * 25}%`,
          transform: "translate(-50%, -50%)", opacity: Math.min(1, (progress - 0.45) * 3) }}>
          <div style={{ filter: "blur(2px)", marginBottom: -3 }}>
            <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={6}
              color={`rgba(255,210,160,${(progress - 0.45) * 2})`}
              accentColor={`rgba(255,180,120,${(progress - 0.45) * 1.5})`} />
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 1 ─ GOLDEN AGE · 金色时代 (90–420, 11s)
   ───────────────────────────────────────────── */
const GoldenAgeScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const walkX = (sceneFrame * 0.85) % (width + 240) - 120;
  const walkCycle = sceneFrame % 20 < 10;
  const sunGlow = 1 + Math.sin(frame * 0.015) * 0.08;
  const horizonY = height * 0.68;

  const birds = Array.from({ length: 5 }, (_, i) => ({
    x: ((frame * (0.4 + i * 0.12) + i * 350) % (width + 200)) - 100,
    y: 10 + i * 7 + Math.sin(frame * 0.025 + i * 2) * 12,
    scale: 0.7 + i * 0.2,
    anim: Math.floor(frame / 8 + i) % 2,
  }));

  const dust = Array.from({ length: 20 }, (_, i) => ({
    x: ((hash(i * 131 + 1) * width + frame * 0.15 * hash(i * 137 + 1)) % (width + 40)) - 20,
    y: ((hash(i * 139 + 1) * height * 0.7 + frame * 0.08 * hash(i * 143 + 1)) % (height * 0.7)),
    r: 1 + hash(i * 149 + 1) * 2.5,
    alpha: 0.2 + hash(i * 151 + 1) * 0.4,
  }));

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #1a0533 0%, #3d1060 12%, #7a2050 28%, #c04030 46%, #e8782a 58%, #f5a623 70%, #fadc7a 84%, #d4a54a 100%)",
      position: "relative", overflow: "hidden" }}>
      {dust.map((d, i) => (
        <div key={`dust-${i}`} style={{ position: "absolute", left: d.x, top: d.y,
          width: d.r * 2, height: d.r * 2, borderRadius: "50%",
          background: `rgba(255,220,160,${d.alpha})`, filter: "blur(1px)", zIndex: 3 }} />
      ))}
      {[0.06, 0.1, 0.15].map((speed, li) =>
        Array.from({ length: 4 }, (_, i) => (
          <div key={`c${li}-${i}`} style={{ position: "absolute",
            left: `${((frame * speed * (i + 1) + i * 280) % (width + 400)) - 200}px`,
            top: `${8 + li * 7}%`,
            width: 180 + li * 30 + i * 30, height: 28 + i * 5, borderRadius: "50%",
            background: `rgba(255,200,140,${0.18 - li * 0.04})`,
            filter: `blur(${16 - li * 2}px)`, zIndex: 0 }} />
        ))
      )}
      <svg width={width} height={height * 0.35} style={{ position: "absolute", bottom: `${horizonY - 5}%`, left: 0, opacity: 0.35 }}>
        <path d={`M0,400 L${width*0.08},120 L${width*0.16},200 L${width*0.25},80 L${width*0.35},170 L${width*0.45},60 L${width*0.55},150 L${width*0.68},40 L${width*0.78},140 L${width*0.9},70 L${width},110 L${width},400Z`} fill="#2a1045" />
      </svg>
      <svg width={width} height={height * 0.35} style={{ position: "absolute", bottom: `${horizonY - 2}%`, left: 0, opacity: 0.25 }}>
        <path d={`M0,400 L${width*0.08},120 L${width*0.16},200 L${width*0.25},80 L${width*0.35},170 L${width*0.45},60 L${width*0.55},150 L${width*0.68},40 L${width*0.78},140 L${width*0.9},70 L${width},110 L${width},400Z`} fill="#1a0830" />
      </svg>
      <div style={{ position: "absolute", bottom: `${horizonY - 15}%`, left: "50%", transform: "translateX(-50%)", zIndex: 1 }}>
        <div style={{ width: 300 * sunGlow, height: 300 * sunGlow, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,220,120,0.25) 0%, rgba(255,160,60,0.1) 40%, transparent 70%)",
          filter: "blur(30px)", position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }} />
        <div style={{ width: 130, height: 130, borderRadius: "50%",
          background: "radial-gradient(circle at 45% 45%, #fffbe0 0%, #ffe08a 20%, #f5a623 55%, #e07020 100%)",
          filter: "blur(2px)" }} />
      </div>
      <div style={{ position: "absolute", bottom: `${horizonY - 20}%`, left: "50%", transform: "translateX(-50%)",
        width: 500, height: 100, borderRadius: "50%", zIndex: 2,
        background: "radial-gradient(ellipse at 50% 30%, rgba(255,180,80,0.15), transparent 70%)", filter: "blur(15px)" }} />
      {birds.map((b, i) => (
        <div key={`bird-${i}`} style={{ position: "absolute", left: b.x, top: `${b.y}%`,
          transform: `scale(${b.scale})`, opacity: 0.55, zIndex: 4 }}>
          <PixelSprite sprite={b.anim === 0 ? SPRITES.BIRD_FLY : SPRITES.BIRD_FLY2} pixelSize={3} color="#1a0a2e" />
        </div>
      ))}
      <div style={{ position: "absolute", left: walkX, top: `${horizonY + 5}%`, transform: "translate(-50%, -50%)", zIndex: 5 }}>
        <PixelSprite sprite={walkCycle ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2} pixelSize={7} color="#2a1040" accentColor="#1a0828" />
      </div>
      <div style={{ position: "absolute", left: walkX, top: `${horizonY + 11}%`, transform: "translate(-50%, -50%)", zIndex: 4,
        width: 20, height: 6, borderRadius: "50%", background: "rgba(0,0,0,0.2)", filter: "blur(2px)" }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 2 ─ FADING · 褪色 (420–840, 14s)
   ───────────────────────────────────────────── */
const FadingScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const totalFrames = 420;
  const fadeProgress = interpolate(sceneFrame, [40, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const saturation = 1 - fadeProgress;
  const brightness = 1 - fadeProgress * 0.6;
  const contrast = 1 + fadeProgress * 0.3;
  const walkSpeed = 0.85 - fadeProgress * 0.65;
  const walkX = (sceneFrame * walkSpeed) % (width + 200) - 100;
  const walkAnimSpeed = 10 + fadeProgress * 20;

  const ash = Array.from({ length: 15 }, (_, i) => ({
    x: ((hash(i * 157 + 1) * width + frame * 0.2 * hash(i * 163 + 1)) % (width + 50)) - 25,
    y: ((hash(i * 167 + 1) * height + frame * 0.4 * (1 + fadeProgress * 2)) % (height + 30)) - 15,
    r: 2 + hash(i * 173 + 1) * 4 * fadeProgress,
    alpha: fadeProgress * (0.3 + hash(i * 179 + 1) * 0.4),
    wobble: Math.sin(frame * 0.03 + i) * 20 * fadeProgress,
  }));

  const r1 = Math.round(26 - fadeProgress * 22);
  const g1 = Math.round(5 - fadeProgress * 4);
  const b1 = Math.round(51 - fadeProgress * 43);
  const midR = Math.round(92 - fadeProgress * 78);
  const midG = Math.round(32 - fadeProgress * 24);
  const midB = Math.round(48 - fadeProgress * 35);
  const botR = Math.round(200 - fadeProgress * 180);
  const botG = Math.round(57 - fadeProgress * 40);
  const botB = Math.round(43 - fadeProgress * 32);

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg, rgb(${r1},${g1},${b1}) 0%, rgb(${midR},${midG},${midB}) 40%, rgb(${botR},${botG},${botB}) 75%, rgb(${botR-30},${botG-10},${botB-10}) 100%)`,
      position: "relative", overflow: "hidden",
      filter: `saturate(${saturation}) brightness(${brightness}) contrast(${contrast})` }}>
      <div style={{ position: "absolute", bottom: `${12 + fadeProgress * 22}%`, left: "45%", transform: "translateX(-50%)",
        width: 140 * (1 - fadeProgress * 0.7), height: 140 * (1 - fadeProgress * 0.7), borderRadius: "50%",
        background: `radial-gradient(circle, rgba(200,160,120,${1-fadeProgress}) 0%, rgba(100,60,30,${1-fadeProgress*0.7}) 50%, transparent 72%)`,
        filter: `blur(${3 + fadeProgress * 8}px)`, opacity: 1 - fadeProgress * 0.85 }} />
      {ash.map((a, i) => (
        <div key={`ash-${i}`} style={{ position: "absolute", left: a.x + a.wobble, top: a.y,
          width: a.r, height: a.r, borderRadius: "50%",
          background: `rgba(180,170,160,${a.alpha})`, filter: "blur(1px)", zIndex: 5 }} />
      ))}
      {Array.from({ length: 3 }, (_, i) => (
        <div key={`cloud-${i}`} style={{ position: "absolute",
          left: `${((frame * 0.08 * (i+1) + i * 300) % (width + 400)) - 200}px`,
          top: `${15 + i * 10}%`, width: 200 + i * 40, height: 25, borderRadius: "50%",
          background: `rgba(180,175,170,${0.12 - fadeProgress * 0.1})`,
          filter: `blur(${14 + fadeProgress * 5}px)`, zIndex: 1 }} />
      ))}
      <div style={{ position: "absolute", left: walkX, top: `${height * 0.72 + fadeProgress * 10}%`,
        transform: "translate(-50%, -50%)", opacity: 1 - fadeProgress * 0.3, zIndex: 3 }}>
        <PixelSprite sprite={sceneFrame % walkAnimSpeed < walkAnimSpeed / 2 ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2}
          pixelSize={6}
          color={`rgb(${42-fadeProgress*35},${16-fadeProgress*12},${64-fadeProgress*56})`}
          accentColor={`rgb(${30-fadeProgress*25},${10-fadeProgress*8},${50-fadeProgress*42})`} />
      </div>
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${fadeProgress*0.6}) 100%)`,
        zIndex: 10, pointerEvents: "none" }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 3 ─ THE VOID · 虚空 (840–1260, 14s)
   ───────────────────────────────────────────── */
const VoidScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const lampX = width / 2;
  const lampY = height * 0.28;
  const groundY = height * 0.78;
  const lampGlow = 0.55 + Math.sin(frame * 0.07) * 0.15 + Math.sin(frame * 0.13) * 0.08 + Math.sin(frame * 0.31) * 0.05;
  const lightning = Math.sin(frame * 0.017) > 0.92 ? 0.08 : 0;

  // Build rain drops
  const rainDrops: React.ReactNode[] = [];
  const rainLayers = [
    { count: 40, speed: 2.5, alpha: 0.14, len: 18 },
    { count: 25, speed: 4, alpha: 0.1, len: 12 },
    { count: 15, speed: 6, alpha: 0.06, len: 8 },
  ];
  for (let li = 0; li < rainLayers.length; li++) {
    const layer = rainLayers[li];
    for (let i = 0; i < layer.count; i++) {
      const seed = li * 1000 + i;
      const rx = hash(seed * 29 + 1) * width;
      const ry = ((sceneFrame * layer.speed * 0.9 + hash(seed * 33 + 1) * height) % (height + 100)) - 50;
      const rw = 0.8 + hash(seed * 45 + 1) * 1.2;
      const rh = layer.len * (0.6 + hash(seed * 37 + 1) * 0.8);
      const ra = layer.alpha * (0.6 + hash(seed * 41 + 1) * 0.8);
      rainDrops.push(
        <div key={`rain-${li}-${i}`} style={{ position: "absolute", left: rx, top: ry,
          width: rw, height: rh, background: `rgba(140,175,215,${ra})`,
          borderRadius: 2, filter: "blur(0.3px)", zIndex: 8 }} />
      );
    }
  }

  return (
    <div style={{ width, height, background: "linear-gradient(180deg, #020610 0%, #040c1c 35%, #061020 70%, #081428 100%)", position: "relative", overflow: "hidden" }}>
      {lightning > 0 && (
        <div style={{ position: "absolute", inset: 0, background: `rgba(200,210,230,${lightning})`, zIndex: 1, pointerEvents: "none" }} />
      )}
      <div style={{ position: "absolute", left: 0, bottom: `${height - groundY - 8}%`, width: "100%", height: "15%",
        background: "linear-gradient(180deg, transparent, rgba(8,12,24,0.4), rgba(6,10,18,0.6))", filter: "blur(15px)", zIndex: 2 }} />
      <div style={{ position: "absolute", left: lampX, top: lampY, width: 260, height: 260, borderRadius: "50%", transform: "translate(-50%, -50%)",
        background: `radial-gradient(circle, rgba(255,200,110,${0.12*lampGlow}) 0%, rgba(255,150,50,${0.05*lampGlow}) 35%, rgba(200,120,30,${0.02*lampGlow}) 55%, transparent 72%)`,
        filter: "blur(18px)", zIndex: 3 }} />
      <div style={{ position: "absolute", left: lampX, top: lampY, width: 80, height: height * 0.4, transform: "translateX(-50%)",
        background: `linear-gradient(180deg, rgba(255,200,110,${0.08*lampGlow}), rgba(255,150,50,${0.03*lampGlow}) 50%, transparent 100%)`,
        clipPath: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)", filter: "blur(10px)", zIndex: 3 }} />
      <div style={{ position: "absolute", left: lampX, top: `${lampY - 28}%`, width: 3, height: "28%",
        background: "linear-gradient(180deg, rgba(50,50,60,0.6) 0%, rgba(30,30,40,0.8) 100%)", transform: "translateX(-50%)", zIndex: 4 }} />
      <div style={{ position: "absolute", left: lampX, top: `${lampY - 28}%`, width: 16, height: 4,
        background: "rgba(50,50,60,0.5)", borderRadius: 2, transform: "translateX(-50%)", zIndex: 4 }} />
      <div style={{ position: "absolute", left: lampX, top: lampY, transform: "translate(-50%, -50%)",
        width: 14, height: 10, borderRadius: 3, background: `rgba(255,225,160,${0.75*lampGlow})`,
        boxShadow: `0 0 20px rgba(255,200,100,${0.4*lampGlow}), 0 0 40px rgba(255,180,80,${0.25*lampGlow}), 0 0 80px rgba(255,160,40,${0.1*lampGlow})`,
        zIndex: 5 }} />
      <div style={{ position: "absolute", left: lampX, top: groundY, transform: "translate(-50%, -50%)",
        width: 200, height: 35, borderRadius: "50%",
        background: `radial-gradient(ellipse, rgba(255,200,100,${0.06*lampGlow}) 0%, rgba(255,170,80,${0.02*lampGlow}) 50%, transparent 70%)`,
        filter: "blur(6px)", zIndex: 6 }} />
      {rainDrops}
      <div style={{ position: "absolute", left: lampX, top: `${groundY + 2}%`, transform: "translate(-50%, -50%)", zIndex: 7,
        filter: `drop-shadow(0 0 6px rgba(255,200,120,${0.08*lampGlow}))` }}>
        <PixelSprite sprite={SPRITES.PERSON_MEDITATE} pixelSize={7}
          color="rgba(170,155,140,0.75)" accentColor="rgba(190,170,150,0.55)" darkColor="rgba(130,120,110,0.65)" />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 4 ─ THE SPARK · 火花 (1260–1650, 13s)
   ───────────────────────────────────────────── */
const SparkScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const totalFrames = 390;
  const progress = interpolate(sceneFrame, [0, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const cx = width / 2;
  const sparkSize = interpolate(sceneFrame, [0, 100, 280], [2, 10, 35], { extrapolateRight: "clamp" });
  const sparkAlpha = interpolate(sceneFrame, [0, 50, 180], [0, 0.5, 1], { extrapolateRight: "clamp" });
  const sparkY = height * (0.33 - progress * 0.06);
  const colorReturn = interpolate(progress, [0.15, 0.65], [0, 1], { extrapolateRight: "clamp" });
  const rainCount = Math.round(45 * (1 - progress * 0.75));

  const rain = Array.from({ length: rainCount }, (_, i) => ({
    x: hash(i * 29 + 1) * width,
    y: ((sceneFrame * (1.2 + hash(i * 33 + 1) * 2.5) + hash(i * 33 + 1) * height) % (height + 80)) - 40,
    len: 6 + hash(i * 37 + 1) * 14,
    alpha: (0.06 + hash(i * 41 + 1) * 0.12) * (1 - progress * 0.8),
  }));

  const glowParticles = Array.from({ length: 20 }, (_, i) => {
    const angle = hash(i * 63 + 1) * Math.PI * 2;
    const dist = sparkSize * 2 + hash(i * 67 + 1) * sparkSize * 3;
    return {
      x: cx + Math.cos(angle) * dist,
      y: sparkY + Math.sin(angle) * dist,
      r: 1.5 + hash(i * 71 + 1) * 3,
      alpha: sparkAlpha * (0.3 + hash(i * 73 + 1) * 0.4),
    };
  });

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${2+colorReturn*10},${6+colorReturn*18},${16+colorReturn*35}) 0%,
        rgb(${5+colorReturn*18},${13+colorReturn*30},${31+colorReturn*45}) 45%,
        rgb(${5+colorReturn*12},${16+colorReturn*25},${32+colorReturn*40}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: cx, top: sparkY, transform: "translate(-50%, -50%)",
        width: sparkSize * 16, height: sparkSize * 16, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(255,250,220,${sparkAlpha*0.3}) 0%, rgba(255,210,130,${sparkAlpha*0.15}) 30%, rgba(255,160,70,${sparkAlpha*0.05}) 60%, transparent 75%)`,
        filter: "blur(20px)" }} />
      {progress > 0.2 && (
        <div style={{ position: "absolute", left: cx, top: sparkY,
          width: sparkSize * 0.6, height: height * 0.4 * (progress - 0.2) * 1.25, transform: "translateX(-50%)",
          background: `linear-gradient(180deg, rgba(255,245,200,${sparkAlpha*0.35}), rgba(255,200,100,${sparkAlpha*0.1}) 60%, transparent 100%)`,
          clipPath: "polygon(0% 0%, 100% 0%, 85% 100%, 15% 100%)", filter: "blur(6px)" }} />
      )}
      <div style={{ position: "absolute", left: cx, top: sparkY, transform: "translate(-50%, -50%)",
        width: sparkSize * 3, height: sparkSize * 3, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(255,255,240,${sparkAlpha}) 0%, rgba(255,240,200,${sparkAlpha*0.7}) 30%, rgba(255,200,100,${sparkAlpha*0.3}) 70%, transparent 100%)`,
        boxShadow: `0 0 ${sparkSize*2}px rgba(255,245,220,${sparkAlpha}), 0 0 ${sparkSize*5}px rgba(255,200,100,${sparkAlpha*0.5})` }} />
      {glowParticles.map((p, i) => (
        <div key={`gp-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `rgba(255,${220+hash(i)*35},${150+hash(i+1)*50},${p.alpha})`, filter: "blur(1px)" }} />
      ))}
      {rain.map((d, i) => (
        <div key={`rain-${i}`} style={{ position: "absolute", left: d.x, top: d.y,
          width: 0.8, height: d.len, background: `rgba(150,180,215,${d.alpha})`, borderRadius: 2 }} />
      ))}
      <div style={{ position: "absolute", left: cx, top: `${73 + (1 - Math.min(progress * 2.5, 1)) * 5}%`,
        transform: "translate(-50%, -50%)", opacity: 0.75 + colorReturn * 0.25 }}>
        {progress < 0.4 ? (
          <PixelSprite sprite={SPRITES.PERSON_MEDITATE} pixelSize={6}
            color={`rgb(${180+colorReturn*70},${150+colorReturn*50},${135+colorReturn*70})`}
            accentColor={`rgb(${200+colorReturn*50},${170+colorReturn*40},${150+colorReturn*55})`} />
        ) : (
          <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={6}
            color={`rgb(${195+colorReturn*60},${170+colorReturn*45},${145+colorReturn*65})`}
            accentColor={`rgb(${220+colorReturn*35},${190+colorReturn*35},${165+colorReturn*50})`} />
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 5 ─ THE TEST · 考验 (1650–2100, 15s)
   ───────────────────────────────────────────── */
const TestScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const lightY = height * 0.32;
  const flickerRaw = 0.5 + Math.sin(frame * 0.11) * 0.3 + Math.sin(frame * 0.31) * 0.15 + Math.sin(frame * 0.57) * 0.08 + Math.sin(frame * 0.83) * 0.04;
  const flicker = Math.max(0.08, Math.min(1, flickerRaw));
  const lightSize = 15 + flicker * 30;
  const lightAlpha = 0.25 + flicker * 0.75;
  const warmCold = flicker;
  const skySplit = 0.48 + Math.sin(frame * 0.025) * 0.04;

  const struggleParticles = Array.from({ length: 25 }, (_, i) => {
    const angle = hash(i * 61 + 1) * Math.PI * 2;
    const dist = 25 + hash(i * 67 + 1) * 80 * flicker;
    return {
      x: cx + Math.cos(angle) * dist,
      y: lightY + Math.sin(angle) * dist + 20,
      r: 1 + hash(i * 71 + 1) * 3 * flicker,
      hue: warmCold > 0.5 ? 30 + hash(i) * 30 : 200 + hash(i) * 40,
      alpha: flicker * (0.4 + hash(i * 73 + 1) * 0.5),
    };
  });

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${4+warmCold*22},${8+warmCold*32},${18+warmCold*45}) 0%,
        rgb(${12+warmCold*18},${22+warmCold*28},${38+warmCold*30}) ${skySplit*100}%,
        rgb(${2+warmCold*6},${6+warmCold*12},${14+warmCold*18}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: `${skySplit*100}%`, left: 0, width: "100%", height: 2,
        background: `linear-gradient(90deg, transparent 0%, rgba(255,${180+warmCold*75},${100+warmCold*100},${0.2+warmCold*0.3}) 30%, rgba(255,${180+warmCold*75},${100+warmCold*100},${0.2+warmCold*0.3}) 70%, transparent 100%)`,
        filter: `blur(${2-flicker*1.5}px)` }} />
      <div style={{ position: "absolute", left: cx, top: lightY, transform: "translate(-50%, -50%)",
        width: lightSize * 10, height: lightSize * 10, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(255,250,220,${lightAlpha*0.35}) 0%, rgba(255,200,100,${lightAlpha*0.15}) 35%, rgba(255,100,30,${lightAlpha*0.04}) 65%, transparent 75%)`,
        filter: "blur(14px)" }} />
      <div style={{ position: "absolute", left: cx, top: lightY, transform: "translate(-50%, -50%)",
        width: lightSize * 2.5, height: lightSize * 2.5, borderRadius: "50%",
        background: `rgba(255,252,230,${lightAlpha})`,
        boxShadow: `0 0 ${lightSize*2}px rgba(255,245,210,${lightAlpha}), 0 0 ${lightSize*5}px rgba(255,200,100,${lightAlpha*0.45})` }} />
      <div style={{ position: "absolute", left: cx, top: lightY,
        width: lightSize * 0.4 + flicker * 8, height: height * 0.35 * flicker, transform: "translateX(-50%)",
        background: `linear-gradient(180deg, rgba(255,250,220,${lightAlpha*0.3}), rgba(255,200,100,${lightAlpha*0.08}) 70%, transparent)`,
        clipPath: `polygon(${10-flicker*8}% 0%, ${90+flicker*8}% 0%, 100% 100%, 0% 100%)`, filter: "blur(5px)" }} />
      {struggleParticles.map((p, i) => (
        <div key={`sp-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 80%, 60%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r*2}px hsla(${p.hue}, 80%, 60%, ${p.alpha*0.4})` }} />
      ))}
      <div style={{ position: "absolute", left: cx, top: `${65 - flicker * 3}%`, transform: "translate(-50%, -50%)",
        filter: "drop-shadow(0 10px 8px rgba(0,0,0,0.3))" }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={6}
          color={`rgb(${175+warmCold*70},${145+warmCold*50},${125+warmCold*60})`}
          accentColor={`rgb(${200+warmCold*50},${165+warmCold*40},${145+warmCold*50})`} />
      </div>
      <div style={{ position: "absolute", left: cx, top: `${58 - flicker * 6}%`,
        transform: "translate(-50%, -50%)", opacity: flicker * 0.7 }}>
        <PixelSprite sprite={SPRITES.HEART} pixelSize={4}
          color={`rgba(255,${180+warmCold*75},${120+warmCold*80},${0.25+flicker*0.55})`}
          accentColor={`rgba(255,${200+warmCold*55},${150+warmCold*60},${0.2+flicker*0.4})`} />
      </div>
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${0.2+(1-flicker)*0.4}) 100%)`,
        pointerEvents: "none", zIndex: 10 }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 6 ─ ASCENSION · 飞升 (2100–2370, 9s)
   ───────────────────────────────────────────── */
const AscensionScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;
  const burst = interpolate(sceneFrame, [0, 12, 45, 140], [0, 0.08, 0.6, 1], { extrapolateRight: "clamp" });
  const sustain = interpolate(sceneFrame, [140, 270], [1, 0.8], { extrapolateRight: "clamp" });

  const shockwaveRings = [0, 1, 2].map(i => {
    const delay = i * 15;
    const ringProgress = interpolate(sceneFrame, [delay, delay + 120], [0, 1.5], { extrapolateRight: "clamp" });
    return { ringProgress, alpha: Math.max(0, 0.5 - ringProgress * 0.4) };
  });

  const particles = Array.from({ length: 120 }, (_, i) => {
    const angle = hash(i * 79 + 1) * Math.PI * 2;
    const verticalBias = (hash(i * 83 + 1) - 0.5) * 0.8;
    const speed = 1.5 + hash(i * 89 + 1) * 7;
    const dist = burst * speed * 130;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist - burst * 60 + verticalBias * dist * 0.3,
      r: (1.2 + hash(i * 97 + 1) * 5) * burst * sustain,
      hue: hash(i * 101 + 1) * 360,
      alpha: burst * sustain * (0.4 + hash(i * 103 + 1) * 0.6),
    };
  });

  const shards = Array.from({ length: 20 }, (_, i) => {
    const angle = hash(i * 113 + 1) * Math.PI * 2;
    const len = 30 + hash(i * 117 + 1) * 80;
    return {
      angle,
      x: cx + Math.cos(angle) * len * burst,
      y: cy + Math.sin(angle) * len * burst,
      width: 2 + hash(i * 119 + 1) * 4,
      height: 1 + hash(i * 121 + 1) * 2,
      rotation: hash(i * 127 + 1) * 180,
      alpha: burst * sustain * (0.5 + hash(i * 131 + 1) * 0.5),
    };
  });

  return (
    <div style={{ width, height, background: "#000008", position: "relative", overflow: "hidden" }}>
      {shockwaveRings.map((ring, i) => (
        <div key={`ring-${i}`} style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
          width: ring.ringProgress * 600, height: ring.ringProgress * 600, borderRadius: "50%",
          border: `2px solid rgba(255,255,255,${ring.alpha})`,
          boxShadow: `0 0 30px rgba(255,255,255,${ring.alpha*0.3}), inset 0 0 30px rgba(255,255,255,${ring.alpha*0.2})`,
          filter: "blur(1px)" }} />
      ))}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 500 * burst, height: 500 * burst, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,220,0.5) 25%, rgba(255,200,100,0.15) 55%, rgba(100,160,255,0.05) 75%, transparent 100%)",
        filter: `blur(${8 - burst * 6}px)` }} />
      {particles.map((p, i) => (
        <div key={`ep-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 80%, 60%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r*4}px hsla(${p.hue}, 80%, 60%, ${p.alpha*0.5}), 0 0 ${p.r*8}px hsla(${p.hue}, 70%, 55%, ${p.alpha*0.2})`,
          filter: "blur(0.5px)" }} />
      ))}
      {shards.map((s, i) => (
        <div key={`shard-${i}`} style={{ position: "absolute", left: s.x, top: s.y,
          width: s.width, height: s.height, background: `rgba(255,255,255,${s.alpha})`,
          transform: `rotate(${s.rotation}deg)`, filter: "blur(1px)" }} />
      ))}
      <div style={{ position: "absolute", left: cx, bottom: cy,
        width: 80 * burst, height: height * 0.55 * burst, transform: "translateX(-50%)",
        background: "linear-gradient(0deg, rgba(255,255,255,0.9), rgba(255,220,255,0.5) 30%, rgba(150,200,255,0.25) 60%, transparent 100%)",
        filter: "blur(5px)" }} />
      {burst > 0.15 && (
        <div style={{ position: "absolute", left: cx, top: `${50 - burst * 35}%`,
          transform: "translate(-50%, -50%)",
          filter: `drop-shadow(0 0 ${burst*20}px rgba(255,255,255,${burst}))` }}>
          <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={7}
            color={`rgba(255,255,255,${Math.min(1, burst * 1.6)})`}
            accentColor={`rgba(255,230,160,${Math.min(1, burst * 1.3)})`} />
        </div>
      )}
      {sceneFrame < 8 && (
        <div style={{ position: "absolute", inset: 0,
          background: `rgba(255,255,255,${interpolate(sceneFrame, [0, 8], [1, 0])})`, zIndex: 20 }} />
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 7 ─ COSMIC DRIFT · 宇宙漂流 (2370–2610, 8s)
   ───────────────────────────────────────────── */
const CosmicDriftScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const driftX = Math.sin(frame * 0.007) * 35 + Math.cos(frame * 0.005) * 15;
  const driftY = Math.cos(frame * 0.006) * 25 + Math.sin(frame * 0.004) * 15;
  const rotation = Math.sin(frame * 0.003) * 3;

  const nebulae = [
    { x: 0.28, y: 0.38, s: 320, c1: "rgba(180,50,200,0.1)", c2: "rgba(50,50,220,0.05)" },
    { x: 0.62, y: 0.55, s: 380, c1: "rgba(30,200,170,0.08)", c2: "rgba(70,30,200,0.04)" },
    { x: 0.48, y: 0.28, s: 280, c1: "rgba(255,130,30,0.07)", c2: "rgba(200,30,100,0.04)" },
    { x: 0.72, y: 0.35, s: 220, c1: "rgba(100,180,255,0.06)", c2: "rgba(30,80,180,0.03)" },
  ];

  const shootingStars = Array.from({ length: 3 }, (_, i) => {
    const phase = ((frame + i * 1000) * 0.02 + i * 300) % 800;
    return { phase, active: phase < 40 };
  });

  return (
    <div style={{ width, height,
      background: "linear-gradient(155deg, #020618 0%, #0a1240 28%, #180a38 55%, #0a0522 80%, #020615 100%)",
      position: "relative", overflow: "hidden" }}>
      {nebulae.map((n, i) => (
        <div key={`neb-${i}`} style={{ position: "absolute", left: `${n.x*100}%`, top: `${n.y*100}%`,
          width: n.s, height: n.s, borderRadius: "50%",
          background: `radial-gradient(ellipse, ${n.c1} 0%, ${n.c2} 40%, transparent 70%)`,
          filter: "blur(45px)",
          transform: `translate(-50%, -50%) translate(${driftX*(i+1)*0.4}px, ${driftY*(i+1)*0.3}px)` }} />
      ))}
      {[80, 50, 20].map((count, li) =>
        Array.from({ length: count }, (_, i) => {
          const sx = ((hash(i * 97 + li * 1000) * width + driftX * (0.15 * (li + 1)) * 3) % (width + 40)) - 20;
          const sy = ((hash(i * 103 + li * 1000) * height + driftY * (0.15 * (li + 1)) * 2) % (height + 40)) - 20;
          const twinkle = 0.3 + Math.sin(frame * (0.02 + li * 0.01) + i * 1.7) * 0.3 + 0.3;
          const isWarm = hash(i * 109 + li * 1000) > 0.6;
          const rgb = isWarm ? "255,220,180" : "200,210,255";
          const size = [1.2, 2, 3][li];
          return (
            <div key={`s${li}-${i}`} style={{ position: "absolute", left: sx, top: sy,
              width: size, height: size, borderRadius: "50%",
              background: `rgba(${rgb},${twinkle})`,
              boxShadow: twinkle > 0.65 ? `0 0 ${size*2}px rgba(${rgb},0.4)` : undefined }} />
          );
        })
      )}
      {shootingStars.map((ss, i) => ss.active && (
        <div key={`shoot-${i}`} style={{ position: "absolute", left: `${20 + i * 25}%`, top: `${8 + i * 12}%`,
          width: 60, height: 1.5,
          background: `linear-gradient(90deg, transparent, rgba(255,255,255,${0.7 - ss.phase/40*0.7}) 40%, rgba(255,255,255,0.9) 100%)`,
          transform: `rotate(-25deg) translateX(${ss.phase * 5}px)`, filter: "blur(0.5px)" }} />
      ))}
      <div style={{ position: "absolute", left: `${48 + driftX * 0.25}%`, top: `${46 + driftY * 0.25}%`,
        transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        filter: "drop-shadow(0 0 12px rgba(180,200,255,0.3))" }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={6}
          color="rgba(220,225,255,0.65)" accentColor="rgba(170,200,255,0.45)" lightColor="rgba(240,245,255,0.5)" />
      </div>
      {Array.from({ length: 15 }, (_, i) => (
        <div key={`dust-${i}`} style={{ position: "absolute",
          left: `${((hash(i*151)*width + driftX*0.2*(i+1))%(width+30))-15}px`,
          top: `${((hash(i*157)*height + driftY*0.15*(i+1))%(height+30))-15}px`,
          width: 1.5, height: 1.5, borderRadius: "50%",
          background: "rgba(200,210,255,0.2)", filter: "blur(1px)" }} />
      ))}
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 8 ─ NEON SURGE · 霓虹浪潮 (2610–2790, 6s)
   ───────────────────────────────────────────── */
const NeonSurgeScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const horizonY = height * 0.52;
  const cx = width / 2;
  const sunPulse = 1 + Math.sin(frame * 0.06) * 0.05;
  const sunY = horizonY - 2 + Math.sin(frame * 0.03) * 4;

  const neonParticles = Array.from({ length: 30 }, (_, i) => {
    const color = i % 3 === 0 ? "0,220,255" : i % 3 === 1 ? "255,60,140" : "255,200,40";
    return {
      x: ((hash(i * 181 + 1) * width + frame * (0.2 + hash(i * 191 + 1) * 0.4)) % (width + 60)) - 30,
      y: hash(i * 193 + 1) * height * 0.55,
      r: 1.5 + hash(i * 197 + 1) * 3.5,
      alpha: 0.25 + hash(i * 199 + 1) * 0.5,
      color,
    };
  });

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #0a0020 0%, #180040 18%, #3a0028 44%, #ff1850 54%, #ff6b30 65%, #1a0030 85%, #0a0018 100%)",
      position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", bottom: `${height - sunY}px`, left: "50%", transform: "translateX(-50%)",
        width: 240 * sunPulse, height: 240 * sunPulse, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,120,30,0.3) 0%, rgba(255,50,10,0.1) 40%, transparent 70%)",
        filter: "blur(25px)" }} />
      <div style={{ position: "absolute", bottom: `${height - sunY - 45}px`, left: "50%", transform: "translateX(-50%)",
        width: 180, height: 90, borderRadius: "50% 50% 0 0",
        background: "linear-gradient(180deg, #fff8c0 0%, #ffe040 22%, #ff8020 60%, #cc2800 100%)",
        boxShadow: "0 0 90px rgba(255,80,20,0.5), 0 -20px 60px rgba(255,200,40,0.25), 0 0 150px rgba(255,40,10,0.2)",
        filter: "blur(1.5px)" }} />
      <div style={{ position: "absolute", bottom: `${height - horizonY - 2}px`, left: 0, width: "100%", height: 3,
        background: "linear-gradient(90deg, transparent 0%, rgba(255,100,40,0.4) 25%, rgba(255,255,255,0.5) 50%, rgba(255,100,40,0.4) 75%, transparent 100%)",
        filter: "blur(1px)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: `${height - horizonY}px`, overflow: "hidden" }}>
        {Array.from({ length: 20 }, (_, i) => {
          const t = i / 19;
          const yOffset = (frame * 0.8) % (height * 0.3);
          return (
            <div key={`hg-${i}`} style={{ position: "absolute",
              bottom: `${height - horizonY - (horizonY + t * t * (height - horizonY) - yOffset * (1 - t))}px`,
              left: `${(1 - t) * 40}%`, width: `${t * 100 + 20}%`,
              height: 1 + t * 1.5, background: `rgba(255,40,100,${0.18 - t * 0.15})`,
              filter: i < 3 ? `blur(${2 - i * 0.5}px)` : undefined }} />
          );
        })}
        {Array.from({ length: 25 }, (_, i) => {
          const xNorm = (i - 12) / 12;
          return (
            <div key={`vg-${i}`} style={{ position: "absolute", left: cx + xNorm * width * 0.55, bottom: 0,
              width: 1, height: `${(height - horizonY) * 0.85}px`,
              background: `linear-gradient(0deg, rgba(255,40,100,${0.15 - Math.abs(xNorm)*0.13}), transparent 90%)` }} />
          );
        })}
      </div>
      <div style={{ position: "absolute", bottom: `${height - horizonY - 10}px`, left: "50%", transform: "translateX(-50%)",
        width: 100, height: 15, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 0%, rgba(255,100,50,0.3), transparent 70%)", filter: "blur(8px)" }} />
      {neonParticles.map((p, i) => (
        <div key={`np-${i}`} style={{ position: "absolute", left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `rgba(${p.color},${p.alpha})`,
          boxShadow: `0 0 ${p.r*3}px rgba(${p.color},${p.alpha*0.5})`, filter: "blur(0.5px)" }} />
      ))}
      <div style={{ position: "absolute", left: cx, top: `${sunY - 1}%`, transform: "translate(-50%, -50%)",
        filter: "drop-shadow(0 0 10px rgba(255,50,120,0.3))" }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={7} color="#ff3070" accentColor="#ff80b0" lightColor="#ffc0d0" />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 9 ─ HOMECOMING · 归途 (2790–3150, 12s)
   ───────────────────────────────────────────── */
const HomecomingScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const totalFrames = 360;
  const horizonY = height * 0.72;
  const walkX = width * 0.15 + sceneFrame * 1.6;
  const walkCycle = sceneFrame % 18 < 9;

  const lookBackStart = totalFrames * 0.52;
  const lookBackEnd = lookBackStart + 90;
  const isLookingBack = sceneFrame > lookBackStart && sceneFrame < lookBackEnd;
  const lookBackProgress = isLookingBack
    ? Math.min(1, (sceneFrame - lookBackStart) / 30) * (1 - Math.max(0, (sceneFrame - lookBackEnd + 30) / 30))
    : 0;

  const dustMotes = Array.from({ length: 25 }, (_, i) => ({
    x: ((hash(i * 211 + 1) * width + frame * 0.12 * hash(i * 223 + 1)) % (width + 40)) - 20,
    y: ((hash(i * 227 + 1) * height * 0.5 + frame * 0.06 * hash(i * 229 + 1)) % (height * 0.6)),
    r: 2 + hash(i * 233 + 1) * 4,
    alpha: 0.2 + hash(i * 239 + 1) * 0.35,
    hue: 35 + hash(i * 241 + 1) * 20,
  }));

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #1a0a30 0%, #3d1850 25%, #b05038 50%, #e89850 68%, #f5d490 82%, #c89860 100%)",
      position: "relative", overflow: "hidden" }}>
      {dustMotes.map((d, i) => (
        <div key={`dm-${i}`} style={{ position: "absolute", left: d.x, top: d.y,
          width: d.r, height: d.r, borderRadius: "50%",
          background: `hsla(${d.hue}, 80%, 65%, ${d.alpha})`, filter: "blur(1px)", zIndex: 3 }} />
      ))}
      <div style={{ position: "absolute", bottom: `${height - horizonY + 12}%`, left: "53%", transform: "translateX(-50%)", zIndex: 1 }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
          width: 280, height: 280, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,220,120,0.2), rgba(255,160,60,0.08) 40%, transparent 70%)",
          filter: "blur(30px)" }} />
        <div style={{ width: 110, height: 110, borderRadius: "50%",
          background: "radial-gradient(circle at 45% 45%, #fff8e0 0%, #ffe8a0 25%, #f5a040 60%, #e07020 100%)",
          filter: "blur(2.5px)" }} />
      </div>
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
        background: "radial-gradient(ellipse at 53% 78%, rgba(255,200,100,0.12), transparent 55%)",
        filter: "blur(25px)", zIndex: 2, pointerEvents: "none" }} />
      <svg width={width} height={height * 0.28} style={{ position: "absolute", bottom: `${horizonY - 4}%`, left: 0, opacity: 0.35, zIndex: 2 }}>
        <path d={`M0,400 L${width*0.12},90 L${width*0.24},170 L${width*0.38},55 L${width*0.52},140 L${width*0.7},45 L${width*0.82},130 L${width},80 L${width},400Z`} fill="#2a1045" />
      </svg>
      <svg width={width} height={height * 0.28} style={{ position: "absolute", bottom: `${horizonY - 2}%`, left: 0, opacity: 0.25, zIndex: 2 }}>
        <path d={`M0,400 L${width*0.12},90 L${width*0.24},170 L${width*0.38},55 L${width*0.52},140 L${width*0.7},45 L${width*0.82},130 L${width},80 L${width},400Z`} fill="#1a0830" />
      </svg>
      <div style={{ position: "absolute", bottom: "8%", left: "10%", width: "80%", height: "4%",
        background: "linear-gradient(180deg, rgba(80,35,15,0.3), rgba(50,20,10,0.45))",
        borderRadius: "50%", transform: "perspective(200px) rotateX(8deg)", zIndex: 4 }} />
      <div style={{ position: "absolute", left: walkX, top: `${horizonY + 6}%`, transform: "translate(-50%, -50%)", zIndex: 5 }}>
        <PixelSprite sprite={walkCycle ? SPRITES.PERSON_WALK1 : SPRITES.PERSON_WALK2}
          pixelSize={6} color="#3a1a28" accentColor="#2a1020" />
      </div>
      <div style={{ position: "absolute", left: walkX, top: `${horizonY + 12}%`, transform: "translate(-50%, -50%)", zIndex: 4,
        width: 16, height: 5, borderRadius: "50%", background: "rgba(0,0,0,0.18)", filter: "blur(1.5px)" }} />
      {isLookingBack && lookBackProgress > 0 && (
        <div style={{ position: "absolute", left: walkX + 35, top: `${horizonY - 2}%`, opacity: lookBackProgress, zIndex: 6 }}>
          <PixelSprite sprite={SPRITES.HEART} pixelSize={5} color="#ff7090" accentColor="#ff4060" lightColor="#ffa0b5" />
        </div>
      )}
      <div style={{ position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, transparent 55%, rgba(20,5,0,0.2) 100%)",
        pointerEvents: "none", zIndex: 10 }} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   SCENE 10 ─ PEACE · 安宁 (3150–3244, 3.1s)
   ───────────────────────────────────────────── */
const PeaceScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const totalFrames = 94;
  const cx = width / 2;
  const fadeProgress = interpolate(sceneFrame, [25, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const walkX = cx + fadeProgress * width * 0.55;
  const scale = 1 - fadeProgress * 0.65;
  const characterAlpha = 1 - fadeProgress;

  const embers = Array.from({ length: 15 }, (_, i) => {
    const seed = i * 251;
    return {
      x: cx - 60 + hash(seed + 1) * 120 + Math.sin(frame * 0.02 + i) * 20,
      y: height * 0.8 - hash(seed + 2) * height * 0.5 - fadeProgress * height * 0.6,
      r: 1.5 + hash(seed + 3) * 3 * (1 - fadeProgress * 0.5),
      alpha: (1 - fadeProgress) * (0.3 + hash(seed + 4) * 0.5),
      hue: 35 + hash(seed + 5) * 20,
    };
  });

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${26-fadeProgress*24},${10-fadeProgress*8},${48-fadeProgress*44}) 0%,
        rgb(${68-fadeProgress*64},${30-fadeProgress*26},${78-fadeProgress*70}) 50%,
        rgb(${226-fadeProgress*214},${148-fadeProgress*138},${140-fadeProgress*130}) 82%,
        rgb(${200-fadeProgress*190},${152-fadeProgress*142},${96-fadeProgress*88}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      {embers.map((e, i) => (
        <div key={`emb-${i}`} style={{ position: "absolute", left: e.x, top: e.y,
          width: e.r * 2, height: e.r * 2, borderRadius: "50%",
          background: `hsla(${e.hue}, 85%, 60%, ${e.alpha})`,
          boxShadow: `0 0 ${e.r*3}px hsla(${e.hue}, 80%, 55%, ${e.alpha*0.4})`,
          filter: "blur(0.5px)", zIndex: 3 }} />
      ))}
      <div style={{ position: "absolute", bottom: "24%", left: "56%", transform: "translateX(-50%)",
        width: 90 * (1 - fadeProgress), height: 90 * (1 - fadeProgress), borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,240,200,0.55), rgba(255,170,60,0.25) 50%, transparent 70%)",
        filter: "blur(4px)", opacity: 1 - fadeProgress, zIndex: 1 }} />
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at ${50+fadeProgress*30}% ${70+fadeProgress*20}%, transparent 35%, rgba(0,0,0,${fadeProgress*0.85}) 85%)`,
        pointerEvents: "none", zIndex: 10 }} />
      <div style={{ position: "absolute", left: walkX, top: `${height * 0.78}%`,
        transform: `translate(-50%, -50%) scale(${scale})`, opacity: characterAlpha, zIndex: 5 }}>
        <PixelSprite sprite={SPRITES.PERSON_STAND} pixelSize={5}
          color={`rgba(${60-fadeProgress*55},${30-fadeProgress*25},${40-fadeProgress*35},${characterAlpha})`}
          accentColor={`rgba(${40-fadeProgress*36},${20-fadeProgress*16},${30-fadeProgress*26},${characterAlpha})`} />
      </div>
      {fadeProgress > 0.85 && (
        <div style={{ position: "absolute", left: cx, top: "50%", transform: "translate(-50%, -50%)",
          width: 4, height: 4, borderRadius: "50%",
          background: `rgba(255,200,100,${(1-fadeProgress)*5})`,
          boxShadow: `0 0 8px rgba(255,200,100,${(1-fadeProgress)*3})`, zIndex: 12 }} />
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   EXPORT
   ───────────────────────────────────────────── */
export const STORY_SCENES = [
  BirthScene, GoldenAgeScene, FadingScene, VoidScene, SparkScene,
  TestScene, AscensionScene, CosmicDriftScene, NeonSurgeScene,
  HomecomingScene, PeaceScene,
];

export const SCENE_NAMES = [
  "Birth", "Golden Age", "Fading", "The Void", "The Spark",
  "The Test", "Ascension", "Cosmic Drift", "Neon Surge",
  "Homecoming", "Peace",
];

export interface SceneMeta {
  nameEn: string;
  nameZh: string;
  startFrame: number;
  endFrame: number;
  emotion: string;
  palette: string[];
}

export const SCENE_META: SceneMeta[] = [
  { nameEn: "Birth", nameZh: "诞生", startFrame: 0, endFrame: 90, emotion: "神秘 · Mystery", palette: ["#010108", "#ffe8a0", "#ffc040"] },
  { nameEn: "Golden Age", nameZh: "金色时代", startFrame: 90, endFrame: 420, emotion: "希望 · Hope", palette: ["#1a0533", "#f5a623", "#fadc7a"] },
  { nameEn: "Fading", nameZh: "褪色", startFrame: 420, endFrame: 840, emotion: "失落 · Loss", palette: ["#2a1040", "#7a7a7a", "#404040"] },
  { nameEn: "The Void", nameZh: "虚空", startFrame: 840, endFrame: 1260, emotion: "孤独 · Solitude", palette: ["#020610", "#a0b8d0", "#ffe0a0"] },
  { nameEn: "The Spark", nameZh: "火花", startFrame: 1260, endFrame: 1650, emotion: "希望 · Hope Returns", palette: ["#0a1a30", "#fff0c0", "#ffc060"] },
  { nameEn: "The Test", nameZh: "考验", startFrame: 1650, endFrame: 2100, emotion: "挣扎 · Struggle", palette: ["#0a1525", "#ffd080", "#1040a0"] },
  { nameEn: "Ascension", nameZh: "飞升", startFrame: 2100, endFrame: 2370, emotion: "狂喜 · Ecstasy", palette: ["#000008", "#ffffff", "#ff60a0"] },
  { nameEn: "Cosmic Drift", nameZh: "宇宙漂流", startFrame: 2370, endFrame: 2610, emotion: "敬畏 · Awe", palette: ["#020618", "#b4c0ff", "#c830c8"] },
  { nameEn: "Neon Surge", nameZh: "霓虹浪潮", startFrame: 2610, endFrame: 2790, emotion: "活力 · Vitality", palette: ["#0a0020", "#ff2060", "#00dcff"] },
  { nameEn: "Homecoming", nameZh: "归途", startFrame: 2790, endFrame: 3150, emotion: "圆满 · Fulfillment", palette: ["#1a0a30", "#f5d490", "#e89850"] },
  { nameEn: "Peace", nameZh: "安宁", startFrame: 3150, endFrame: 3244, emotion: "安详 · Serenity", palette: ["#050510", "#ffe0c0", "#000000"] },
];

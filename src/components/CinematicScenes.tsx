import React from "react";
import { interpolate } from "remotion";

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

/* ═══════════════════════════════════════════════════════════
   SCENE 0 — AURORA · 极光 (0–180 frames, 6s)
   Gentle light emerging from darkness. Soft aurora waves.
   ═══════════════════════════════════════════════════════════ */
const AuroraScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const progress = interpolate(sceneFrame, [0, 180], [0, 1], { extrapolateRight: "clamp" });

  // Aurora ribbons
  const ribbons = Array.from({ length: 5 }, (_, i) => {
    const offsetY = 15 + i * 12;
    const amplitude = 60 + i * 30;
    const frequency = 0.003 + i * 0.001;
    const speed = 0.4 + i * 0.15;
    const hue = 180 + i * 40;
    return { offsetY, amplitude, frequency, speed, hue };
  });

  // Soft floating light motes
  const motes = Array.from({ length: 40 }, (_, i) => ({
    x: (hash(i * 71) * 1.2 - 0.1) * width,
    y: hash(i * 73) * height * 0.7,
    r: 2 + hash(i * 79) * 8,
    alpha: (0.1 + hash(i * 83) * 0.3) * progress,
    driftX: Math.sin(frame * 0.008 + i) * 30,
    driftY: Math.cos(frame * 0.006 + i) * 20,
    hue: 190 + hash(i * 89) * 60,
  }));

  return (
    <div style={{ width, height,
      background: "radial-gradient(ellipse at 50% 100%, #010a18 0%, #000510 60%, #000208 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Aurora ribbons */}
      <svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0, opacity: progress * 0.7 }}>
        <defs>
          {ribbons.map((r, i) => (
            <linearGradient key={`g-${i}`} id={`aurora-grad-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={`hsla(${r.hue}, 90%, 55%, 0)`} />
              <stop offset="25%" stopColor={`hsla(${r.hue}, 90%, 55%, 0.25)`} />
              <stop offset="50%" stopColor={`hsla(${r.hue + 30}, 85%, 65%, 0.35)`} />
              <stop offset="75%" stopColor={`hsla(${r.hue}, 90%, 55%, 0.25)`} />
              <stop offset="100%" stopColor={`hsla(${r.hue}, 90%, 55%, 0)`} />
            </linearGradient>
          ))}
        </defs>
        {ribbons.map((r, i) => {
          const pathY = (r.offsetY / 100) * height;
          let d = `M0,${pathY} `;
          for (let x = 0; x <= width; x += 4) {
            const y = pathY + Math.sin(x * r.frequency + frame * 0.02 * r.speed) * r.amplitude
              + Math.sin(x * r.frequency * 2.3 + frame * 0.015 * r.speed) * r.amplitude * 0.4;
            d += `L${x},${y} `;
          }
          return <path key={`ribbon-${i}`} d={d} fill="none" stroke={`url(#aurora-grad-${i})`}
            strokeWidth={25 + i * 8} strokeLinecap="round" filter="blur(12px)" opacity={0.8} />;
        })}
      </svg>
      {/* Light motes */}
      {motes.map((m, i) => (
        <div key={`mote-${i}`} style={{ position: "absolute",
          left: m.x + m.driftX, top: m.y + m.driftY,
          width: m.r * 2, height: m.r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${m.hue}, 80%, 70%, ${m.alpha}) 0%, transparent 70%)`,
          filter: "blur(3px)" }} />
      ))}
      {/* Central glow emerging */}
      <div style={{ position: "absolute", left: "50%", top: "65%", transform: "translate(-50%, -50%)",
        width: 400 * progress, height: 120 * progress, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 50%, rgba(100,180,220,0.12) 0%, transparent 70%)",
        filter: "blur(40px)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 1 — FLOW · 流光 (180–840, 22s)
   Fluid ribbons of color flowing and intertwining elegantly.
   ═══════════════════════════════════════════════════════════ */
const FlowScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;

  // Flowing ribbon streams
  const streams = Array.from({ length: 8 }, (_, i) => {
    const hue = (frame * 0.4 + i * 45) % 360;
    const offsetX = (i - 3.5) * 120;
    const waveAmplitude = 80 + i * 25;
    const waveFreq = 0.004 + i * 0.0008;
    return { hue, offsetX, waveAmplitude, waveFreq };
  });

  // Floating orbs
  const orbs = Array.from({ length: 20 }, (_, i) => ({
    x: cx + Math.sin(frame * 0.012 + i * 1.2) * 350 + Math.cos(frame * 0.008 + i) * 150,
    y: cy + Math.cos(frame * 0.01 + i * 1.5) * 280 + Math.sin(frame * 0.009 + i) * 120,
    r: 12 + hash(i * 131) * 50,
    hue: (frame * 0.3 + i * 50) % 360,
    alpha: 0.06 + hash(i * 137) * 0.1,
    pulse: 1 + Math.sin(frame * 0.02 + i) * 0.2,
  }));

  return (
    <div style={{ width, height,
      background: "linear-gradient(135deg, #020610 0%, #0a0a28 30%, #060a20 60%, #020615 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Background orbs */}
      {orbs.map((o, i) => (
        <div key={`orb-${i}`} style={{ position: "absolute",
          left: o.x, top: o.y,
          width: o.r * 2 * o.pulse, height: o.r * 2 * o.pulse, borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${o.hue}, 80%, 60%, ${o.alpha}) 0%, transparent 70%)`,
          filter: "blur(20px)", transform: "translate(-50%, -50%)" }} />
      ))}
      {/* Flowing ribbon SVG */}
      <svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        <defs>
          {streams.map((s, i) => (
            <linearGradient key={`g-${i}`} id={`flow-grad-${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={`hsla(${s.hue}, 90%, 60%, 0)`} />
              <stop offset="30%" stopColor={`hsla(${s.hue}, 90%, 60%, 0.35)`} />
              <stop offset="50%" stopColor={`hsla(${s.hue + 20}, 85%, 70%, 0.45)`} />
              <stop offset="70%" stopColor={`hsla(${s.hue}, 90%, 60%, 0.35)`} />
              <stop offset="100%" stopColor={`hsla(${s.hue}, 90%, 60%, 0)`} />
            </linearGradient>
          ))}
        </defs>
        {streams.map((s, i) => {
          let d = "";
          for (let y = 0; y <= height; y += 3) {
            const x = cx + s.offsetX
              + Math.sin(y * s.waveFreq + frame * 0.015 * (1 + i * 0.2)) * s.waveAmplitude
              + Math.cos(y * s.waveFreq * 1.7 + frame * 0.01 * (1 + i * 0.15)) * s.waveAmplitude * 0.5;
            d += (y === 0 ? "M" : "L") + `${x},${y} `;
          }
          return <path key={`stream-${i}`} d={d} fill="none" stroke={`url(#flow-grad-${i})`}
            strokeWidth={3 + i * 0.8} strokeLinecap="round" filter="blur(4px)" />;
        })}
      </svg>
      {/* Central lens flare */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 300, height: 300, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(180,200,255,0.08) 0%, rgba(100,140,240,0.03) 50%, transparent 70%)",
        filter: "blur(35px)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 2 — PULSE · 律动 (840–1500, 22s)
   Concentric rings and particles pulsing with rhythmic energy.
   ═══════════════════════════════════════════════════════════ */
const PulseScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;

  // Pulsing concentric rings
  const rings = Array.from({ length: 6 }, (_, i) => {
    const baseRadius = 50 + i * 70;
    const pulse = 1 + Math.sin(frame * 0.03 + i * 0.8) * 0.15 + Math.sin(frame * 0.05 + i) * 0.1;
    const rotation = frame * (0.2 + i * 0.1) * (i % 2 === 0 ? 1 : -1);
    const hue = (frame * 0.4 + i * 50) % 360;
    return { baseRadius, pulse, rotation, hue };
  });

  // Energy particles orbiting
  const particles = Array.from({ length: 60 }, (_, i) => {
    const ringIndex = Math.floor(hash(i * 151) * rings.length);
    const ring = rings[ringIndex];
    const angle = (frame * 0.01 + hash(i * 157) * Math.PI * 2);
    const orbitRadius = ring.baseRadius * ring.pulse + hash(i * 163) * 25;
    return {
      x: cx + Math.cos(angle) * orbitRadius,
      y: cy + Math.sin(angle) * orbitRadius * 0.7,
      r: 2 + hash(i * 167) * 4,
      hue: ring.hue + hash(i * 173) * 40,
      alpha: 0.3 + hash(i * 179) * 0.5,
    };
  });

  return (
    <div style={{ width, height,
      background: "radial-gradient(ellipse at 50% 50%, #0a0a20 0%, #040410 60%, #020208 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* Rings */}
      {rings.map((ring, i) => (
        <div key={`ring-${i}`} style={{ position: "absolute",
          left: cx, top: cy,
          width: ring.baseRadius * 2 * ring.pulse, height: ring.baseRadius * 2 * ring.pulse,
          borderRadius: "50%",
          border: `1px solid hsla(${ring.hue}, 80%, 55%, ${0.08 + i * 0.02})`,
          transform: `translate(-50%, -50%) rotate(${ring.rotation}deg)`,
          boxShadow: `0 0 ${20 + i * 5}px hsla(${ring.hue}, 80%, 55%, ${0.03 + i * 0.01})` }} />
      ))}
      {/* Particles */}
      {particles.map((p, i) => (
        <div key={`pt-${i}`} style={{ position: "absolute",
          left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 85%, 60%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 4}px hsla(${p.hue}, 85%, 60%, ${p.alpha * 0.6})`,
          filter: "blur(0.3px)" }} />
      ))}
      {/* Center glow */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 180, height: 180, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(140,160,255,0.12) 0%, rgba(80,100,220,0.04) 50%, transparent 75%)",
        filter: "blur(20px)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 3 — BREATHE · 呼吸 (1500–2160, 22s)
   Slow, elegant light falling like underwater rays. Deep peace.
   ═══════════════════════════════════════════════════════════ */
const BreatheScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;

  // God rays from above
  const rays = Array.from({ length: 5 }, (_, i) => {
    const angle = -15 + i * 7.5;
    const sway = Math.sin(frame * 0.008 + i * 1.3) * 5;
    return { angle: angle + sway, alpha: 0.04 + i * 0.015 };
  });

  // Falling light particles — slow, elegant
  const drops = Array.from({ length: 50 }, (_, i) => ({
    x: cx + (hash(i * 191) - 0.5) * width * 0.8,
    y: ((hash(i * 193) * height + sceneFrame * (0.3 + hash(i * 197) * 0.5)) % (height + 100)) - 50,
    r: 1.5 + hash(i * 199) * 2.5,
    alpha: 0.1 + hash(i * 211) * 0.3,
    hue: 200 + hash(i * 223) * 40,
    wobble: Math.sin(frame * 0.015 + i * 2) * 15,
  }));

  return (
    <div style={{ width, height,
      background: "linear-gradient(180deg, #010a18 0%, #020e20 40%, #030f24 70%, #020c1a 100%)",
      position: "relative", overflow: "hidden" }}>
      {/* God rays */}
      {rays.map((r, i) => (
        <div key={`ray-${i}`} style={{ position: "absolute",
          left: `${50 + r.angle}%`, top: "-5%",
          width: 3, height: "110%",
          background: `linear-gradient(180deg, rgba(160,200,240,${r.alpha * 1.5}) 0%, rgba(140,180,220,${r.alpha}) 40%, transparent 100%)`,
          transform: `rotate(${r.angle}deg)`, transformOrigin: "50% 0%",
          filter: "blur(8px)" }} />
      ))}
      {/* Falling light drops */}
      {drops.map((d, i) => (
        <div key={`drop-${i}`} style={{ position: "absolute",
          left: d.x + d.wobble, top: d.y,
          width: d.r * 2, height: d.r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${d.hue}, 70%, 65%, ${d.alpha}) 0%, transparent 60%)`,
          filter: "blur(2px)" }} />
      ))}
      {/* Subtle central light */}
      <div style={{ position: "absolute", left: cx, top: "55%", transform: "translate(-50%, -50%)",
        width: 500, height: 300, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 50%, rgba(100,150,200,0.06) 0%, transparent 70%)",
        filter: "blur(40px)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 4 — RISE · 上升 (2160–2700, 18s)
   Energy building upward — light beams intensifying, particles rising.
   ═══════════════════════════════════════════════════════════ */
const RiseScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const progress = interpolate(sceneFrame, [0, 540], [0, 1], { extrapolateRight: "clamp" });

  // Rising light columns
  const columns = Array.from({ length: 7 }, (_, i) => {
    const colX = cx + (i - 3) * 120;
    const colHeight = 200 + progress * 400 + Math.sin(frame * 0.02 + i) * 40;
    const hue = 220 + i * 20;
    return { x: colX, h: colHeight, hue, alpha: progress * (0.15 + i * 0.03) };
  });

  // Rising energy particles
  const particles = Array.from({ length: 80 }, (_, i) => {
    const colIndex = Math.floor(hash(i * 241) * 7);
    const colCenter = cx + (colIndex - 3) * 120;
    return {
      x: colCenter + (hash(i * 251) - 0.5) * 80,
      y: height - ((sceneFrame * (0.5 + hash(i * 257) * 1.2) + hash(i * 263) * 600) % (height + 200)),
      r: 1.5 + hash(i * 269) * 3.5,
      alpha: (0.2 + hash(i * 271) * 0.5) * progress,
      hue: 210 + hash(i * 277) * 80,
    };
  });

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${Math.round(2 + progress * 10)},${Math.round(4 + progress * 15)},${Math.round(12 + progress * 40)}) 0%,
        rgb(${Math.round(4 + progress * 15)},${Math.round(8 + progress * 25)},${Math.round(20 + progress * 60)}) 50%,
        rgb(${Math.round(15 + progress * 120)},${Math.round(15 + progress * 100)},${Math.round(40 + progress * 160)}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      {/* Light columns */}
      {columns.map((c, i) => (
        <div key={`col-${i}`} style={{ position: "absolute",
          left: c.x, bottom: 0,
          width: 30 + progress * 20, height: c.h,
          background: `linear-gradient(0deg,
            hsla(${c.hue}, 80%, 60%, ${c.alpha}) 0%,
            hsla(${c.hue}, 70%, 55%, ${c.alpha * 0.6}) 40%,
            transparent 100%)`,
          filter: "blur(15px)", transform: "translateX(-50%)" }} />
      ))}
      {/* Rising particles */}
      {particles.map((p, i) => (
        <div key={`ep-${i}`} style={{ position: "absolute",
          left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 80%, 65%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 5}px hsla(${p.hue}, 80%, 65%, ${p.alpha * 0.5})` }} />
      ))}
      {/* Intense center glow */}
      <div style={{ position: "absolute", left: cx, top: "60%", transform: "translate(-50%, -50%)",
        width: 300 * progress, height: 300 * progress, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,220,255,0.2) 0%, rgba(120,160,240,0.08) 50%, transparent 80%)",
        filter: "blur(25px)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 5 — BLOOM · 绽放 (2700–3240, 18s)
   Full explosion of color and light. Maximum visual beauty.
   ═══════════════════════════════════════════════════════════ */
const BloomScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const cy = height / 2;
  const burst = interpolate(sceneFrame, [0, 12, 50, 160], [0, 0.03, 0.35, 1], { extrapolateRight: "clamp" });
  const sustain = interpolate(sceneFrame, [160, 540], [1, 0.6], { extrapolateRight: "clamp" });
  const intensity = burst * sustain;

  // Explosion particles — full spectrum
  const particles = Array.from({ length: 200 }, (_, i) => {
    const angle = hash(i * 281) * Math.PI * 2;
    const speed = 1.5 + hash(i * 283) * 10;
    const dist = intensity * speed * 200;
    const verticalBias = (hash(i * 293) - 0.5) * 0.5;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist - intensity * 70 + verticalBias * dist * 0.3,
      r: (2 + hash(i * 307) * 6) * intensity,
      hue: hash(i * 311) * 360,
      alpha: intensity * (0.3 + hash(i * 313) * 0.7),
    };
  });

  // Bokeh orbs in foreground
  const bokeh = Array.from({ length: 15 }, (_, i) => ({
    x: hash(i * 331) * width,
    y: hash(i * 337) * height,
    r: 15 + hash(i * 347) * 60,
    alpha: intensity * (0.04 + hash(i * 349) * 0.08),
    hue: hash(i * 353) * 360,
  }));

  // Shockwave
  const shockwaveRadius = burst * 800;
  const shockwaveAlpha = Math.max(0, 0.5 - burst * 0.5) * sustain;

  // Flash
  const flash = interpolate(sceneFrame, [0, 6, 15], [0, 0.85, 0], { extrapolateRight: "clamp" });

  return (
    <div style={{ width, height, background: "#000108", position: "relative", overflow: "hidden" }}>
      {/* Initial flash */}
      {flash > 0.01 && (
        <div style={{ position: "absolute", inset: 0,
          background: `rgba(255,255,255,${flash})`, zIndex: 25, pointerEvents: "none" }} />
      )}
      {/* Central bloom */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
        width: 700 * intensity, height: 700 * intensity, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,240,220,0.5) 15%, rgba(255,150,60,0.2) 40%, rgba(120,60,240,0.06) 60%, rgba(20,60,255,0.02) 80%, transparent 100%)",
        filter: `blur(${12 - intensity * 10}px)` }} />
      {/* Shockwave */}
      {shockwaveAlpha > 0.01 && (
        <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%, -50%)",
          width: shockwaveRadius, height: shockwaveRadius, borderRadius: "50%",
          border: `2px solid rgba(255,255,255,${shockwaveAlpha})`,
          boxShadow: `0 0 50px rgba(255,255,255,${shockwaveAlpha * 0.3})` }} />
      )}
      {/* Particles */}
      {particles.map((p, i) => (
        <div key={`ep-${i}`} style={{ position: "absolute",
          left: p.x, top: p.y,
          width: p.r * 2, height: p.r * 2, borderRadius: "50%",
          background: `hsla(${p.hue}, 85%, 60%, ${p.alpha})`,
          boxShadow: `0 0 ${p.r * 5}px hsla(${p.hue}, 85%, 60%, ${p.alpha * 0.6}), 0 0 ${p.r * 12}px hsla(${p.hue}, 75%, 55%, ${p.alpha * 0.25})`,
          filter: "blur(0.3px)" }} />
      ))}
      {/* Bokeh foreground */}
      {bokeh.map((b, i) => (
        <div key={`bokeh-${i}`} style={{ position: "absolute",
          left: b.x, top: b.y,
          width: b.r * 2, height: b.r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${b.hue}, 80%, 65%, ${b.alpha}) 0%, transparent 65%)`,
          filter: "blur(12px)" }} />
      ))}
      {/* Depth vignette */}
      <div style={{ position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,8,${0.2 + (1 - sustain) * 0.5}) 100%)`,
        pointerEvents: "none", zIndex: 15 }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   SCENE 6 — DRIFT · 归途 (3240–3800, 18.6s)
   Gentle settling. Warm golden light. Peaceful resolution.
   ═══════════════════════════════════════════════════════════ */
const DriftScene: React.FC<SceneProps> = ({ frame, sceneFrame, width, height }) => {
  const cx = width / 2;
  const horizonY = height * 0.65;
  const totalFrames = 560;
  const progress = interpolate(sceneFrame, [0, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const fadeToBlack = interpolate(sceneFrame, [totalFrames * 0.55, totalFrames], [0, 1], { extrapolateRight: "clamp" });

  // Warm light motes drifting down
  const motes = Array.from({ length: 40 }, (_, i) => ({
    x: cx - 200 + hash(i * 401) * 400 + Math.sin(frame * 0.01 + i) * 40,
    y: height * 0.3 + hash(i * 409) * height * 0.5 - progress * height * 0.3,
    r: 2 + hash(i * 419) * 5 * (1 - progress * 0.4),
    alpha: (1 - fadeToBlack) * (0.15 + hash(i * 421) * 0.4),
    hue: 30 + hash(i * 433) * 25,
    wobble: Math.sin(frame * 0.02 + i * 2.1) * 20,
  }));

  // Setting sun
  const sunY = horizonY + 5;
  const sunGlow = 1 + Math.sin(frame * 0.012) * 0.04;

  return (
    <div style={{ width, height,
      background: `linear-gradient(180deg,
        rgb(${Math.round(15 - progress * 13)},${Math.round(8 - progress * 6)},${Math.round(30 - progress * 26)}) 0%,
        rgb(${Math.round(80 - fadeToBlack * 75)},${Math.round(25 - fadeToBlack * 22)},${Math.round(60 - fadeToBlack * 54)}) 30%,
        rgb(${Math.round(180 - fadeToBlack * 175)},${Math.round(70 - fadeToBlack * 65)},${Math.round(50 - fadeToBlack * 44)}) 55%,
        rgb(${Math.round(220 - fadeToBlack * 215)},${Math.round(150 - fadeToBlack * 145)},${Math.round(120 - fadeToBlack * 114)}) 80%,
        rgb(${Math.round(8 - fadeToBlack * 7)},${Math.round(4 - fadeToBlack * 3)},${Math.round(15 - fadeToBlack * 13)}) 100%)`,
      position: "relative", overflow: "hidden" }}>
      {/* Sun */}
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 250 * sunGlow, height: 250 * sunGlow, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,200,100,0.2) 0%, rgba(255,140,40,0.08) 40%, transparent 70%)",
        filter: "blur(30px)", opacity: 1 - fadeToBlack }} />
      <div style={{ position: "absolute", left: cx, top: sunY, transform: "translate(-50%, -50%)",
        width: 120, height: 120, borderRadius: "50%",
        background: "radial-gradient(circle at 45% 45%, #fff8e0 0%, #ffe8a0 25%, #f5a040 60%, #e07020 100%)",
        filter: "blur(1.5px)", opacity: 1 - fadeToBlack,
        boxShadow: "0 0 60px rgba(255,140,40,0.25)" }} />
      {/* Horizon glow */}
      <div style={{ position: "absolute", left: cx, top: horizonY, transform: "translate(-50%, -50%)",
        width: 600, height: 80, borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 0%, rgba(255,160,60,0.15), transparent 70%)",
        filter: "blur(25px)", opacity: 1 - fadeToBlack }} />
      {/* Warm motes */}
      {motes.map((m, i) => (
        <div key={`mote-${i}`} style={{ position: "absolute",
          left: m.x + m.wobble, top: m.y,
          width: m.r * 2, height: m.r * 2, borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${m.hue}, 85%, 60%, ${m.alpha}) 0%, transparent 60%)`,
          filter: "blur(2px)", zIndex: 5 }} />
      ))}
      {/* Distant mountains (silhouette) */}
      <svg width={width} height={height * 0.3} style={{ position: "absolute", bottom: `${height - horizonY - 4}px`, left: 0, opacity: 0.18 * (1 - fadeToBlack) }}>
        <path d={`M0,400 L${width*0.1},90 L${width*0.22},160 L${width*0.38},45 L${width*0.5},130 L${width*0.7},35 L${width*0.82},110 L${width},55 L${width},400Z`}
          fill="#0a0520" />
      </svg>
      {/* Final vignette */}
      {fadeToBlack > 0 && (
        <div style={{ position: "absolute", inset: 0,
          background: `radial-gradient(ellipse at 50% 75%, transparent 25%, rgba(0,0,0,${fadeToBlack * 0.9}) 90%)`,
          pointerEvents: "none", zIndex: 15 }} />
      )}
      {/* Last spark */}
      {fadeToBlack > 0.7 && fadeToBlack < 1 && (
        <div style={{ position: "absolute", left: cx, top: "45%", transform: "translate(-50%, -50%)",
          width: 6, height: 6, borderRadius: "50%",
          background: `rgba(255,200,100,${(1 - fadeToBlack) * 4})`,
          boxShadow: `0 0 12px rgba(255,200,100,${(1 - fadeToBlack) * 3})`, zIndex: 20 }} />
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   EXPORT
   ═══════════════════════════════════════════════════════════ */
export const CINEMATIC_SCENES = [
  AuroraScene,   // 0
  FlowScene,     // 1
  PulseScene,    // 2
  BreatheScene,  // 3
  RiseScene,     // 4
  BloomScene,    // 5
  DriftScene,    // 6
];

export const SCENE_NAMES = [
  "Aurora", "Flow", "Pulse", "Breathe", "Rise", "Bloom", "Drift",
];

export interface SceneMeta {
  nameEn: string;
  nameZh: string;
  startFrame: number;
  endFrame: number;
  emotion: string;
  palette: string[];
}

export const CINEMATIC_SCENE_META: SceneMeta[] = [
  { nameEn: "Aurora", nameZh: "极光", startFrame: 0, endFrame: 180, emotion: "静谧 · Tranquility", palette: ["#010a18", "#64b4dc", "#a0d8f0"] },
  { nameEn: "Flow", nameZh: "流光", startFrame: 180, endFrame: 840, emotion: "流淌 · Flowing", palette: ["#020610", "#8090e0", "#c0a0ff"] },
  { nameEn: "Pulse", nameZh: "律动", startFrame: 840, endFrame: 1500, emotion: "节奏 · Rhythm", palette: ["#040410", "#90a0f0", "#ffffff"] },
  { nameEn: "Breathe", nameZh: "呼吸", startFrame: 1500, endFrame: 2160, emotion: "深息 · Stillness", palette: ["#010a18", "#a0c8e0", "#6088b0"] },
  { nameEn: "Rise", nameZh: "上升", startFrame: 2160, endFrame: 2700, emotion: "振奋 · Uplifting", palette: ["#020c20", "#c8dcff", "#ffffff"] },
  { nameEn: "Bloom", nameZh: "绽放", startFrame: 2700, endFrame: 3240, emotion: "绚烂 · Blossom", palette: ["#000108", "#ffffff", "#ff8c3c"] },
  { nameEn: "Drift", nameZh: "归途", startFrame: 3240, endFrame: 3800, emotion: "安详 · Serenity", palette: ["#0f081e", "#f5a040", "#ffe8a0"] },
];

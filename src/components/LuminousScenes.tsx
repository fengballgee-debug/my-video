import React, { useMemo } from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useAudioFrame } from "./AudioAnalyzer";
import * as THREE from "three";

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface SceneProps {}

/* ─────────────────────────────────────────────
   Procedural glow texture
   ───────────────────────────────────────────── */
function createGlowTexture(size: number, innerColor: string, outerColor: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(0.15, innerColor);
  gradient.addColorStop(0.5, outerColor);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return c;
}

let _glowTexA: THREE.CanvasTexture | null = null;
function getGlowTextureA(): THREE.Texture {
  if (!_glowTexA) {
    _glowTexA = new THREE.CanvasTexture(createGlowTexture(128, "#ffffff", "#4488ff"));
    _glowTexA.needsUpdate = true;
  }
  return _glowTexA;
}

let _glowTexB: THREE.CanvasTexture | null = null;
function getGlowTextureB(): THREE.Texture {
  if (!_glowTexB) {
    _glowTexB = new THREE.CanvasTexture(createGlowTexture(128, "#ffffff", "#ff8844"));
    _glowTexB.needsUpdate = true;
  }
  return _glowTexB;
}

/* ════════════════════════════════════════════
   SCENE 0 — AWAKENING (0–180 frames)
   ════════════════════════════════════════════ */
const Awakening3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();
  const progress = interpolate(frame, [0, 180], [0, 1], { extrapolateRight: "clamp" });
  const scale = 0.3 + progress * 1.2 + audio.bass * 0.3;
  const emissiveIntensity = progress * (0.5 + audio.energy * 0.8);

  const ringParticles = useMemo(() => {
    const count = 200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = hash(i * 7) * Math.PI * 2;
      const radius = 1.8 + hash(i * 11) * 0.6;
      const y = (hash(i * 13) - 0.5) * 0.8;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      const c = new THREE.Color().setHSL(0.55 + hash(i * 17) * 0.15, 0.9, 0.6 + hash(i * 19) * 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#000208" }}>
      <ambientLight intensity={0.05} />
      <pointLight position={[0, 0, 0]} intensity={2 * progress} color="#88bbff" distance={8} />
      <mesh scale={[scale, scale, scale]}>
        <icosahedronGeometry args={[0.5, 4]} />
        <meshStandardMaterial color="#aaccff" emissive="#4488ff" emissiveIntensity={emissiveIntensity} roughness={0.2} metalness={0.3} />
      </mesh>
      <mesh scale={[scale * 1.3, scale * 1.3, scale * 1.3]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial color="#88bbff" transparent opacity={0.08 * progress} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ringParticles.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[ringParticles.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.04} vertexColors transparent opacity={progress * 0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 1 — CRYSTAL REALM (180–750 frames)
   ════════════════════════════════════════════ */
const CrystalRealm3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();

  const crystals = useMemo(() => {
    const items: { pos: [number, number, number]; rotSpeed: number; size: number; hue: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const theta = hash(i * 23) * Math.PI * 2;
      const phi = hash(i * 29) * Math.PI * 0.5;
      const r = 3 + hash(i * 31) * 3;
      items.push({
        pos: [Math.cos(theta) * Math.cos(phi) * r, Math.sin(phi) * r * 0.7, Math.sin(theta) * Math.cos(phi) * r],
        rotSpeed: 0.3 + hash(i * 37) * 1.2,
        size: 0.2 + hash(i * 41) * 0.4,
        hue: 0.55 + hash(i * 43) * 0.25,
      });
    }
    return items;
  }, []);

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#010615" }}>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={3 + audio.bass * 2} color="#c0c8ff" distance={10} />
      <pointLight position={[3, 1, -2]} intensity={1.5} color="#ff6688" distance={6} />
      <mesh rotation={[frame * 0.01, frame * 0.015, 0]}>
        <icosahedronGeometry args={[0.6, 2]} />
        <meshStandardMaterial color="#ddeeff" emissive="#6688cc" emissiveIntensity={0.4 + audio.mid * 0.6} roughness={0.15} metalness={0.5} />
      </mesh>
      {crystals.map((c, i) => {
        const orbitAngle = frame * 0.008 * c.rotSpeed + hash(i * 47) * Math.PI * 2;
        const x = c.pos[0] * Math.cos(orbitAngle) - c.pos[2] * Math.sin(orbitAngle);
        const z = c.pos[0] * Math.sin(orbitAngle) + c.pos[2] * Math.cos(orbitAngle);
        const col = new THREE.Color().setHSL(c.hue, 0.8, 0.5 + audio.energy * 0.3);
        return (
          <mesh key={i} position={[x, c.pos[1], z]} rotation={[frame * 0.02 * c.rotSpeed, frame * 0.03 * c.rotSpeed, 0]}>
            <octahedronGeometry args={[c.size, 1]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3 + audio.bass * 0.5} roughness={0.2} metalness={0.4} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 2 — PARTICLE SEA (750–1500 frames)
   ════════════════════════════════════════════ */
const ParticleSea3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();

  const particles = useMemo(() => {
    const count = 3000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = hash(i * 53) * Math.PI * 2;
      const phi = Math.acos(2 * hash(i * 59) - 1);
      const r = 2 + hash(i * 61) * 6;
      pos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r;
      pos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
      const c = new THREE.Color().setHSL(hash(i * 67) * 0.4 + 0.55, 0.8, 0.5 + hash(i * 71) * 0.5);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#020410" }}>
      <ambientLight intensity={0.08} />
      <points rotation={[frame * 0.003, frame * 0.005, frame * 0.002]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[particles.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06 + audio.energy * 0.04} vertexColors transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} map={getGlowTextureA()} />
      </points>
      <mesh scale={[0.3 + audio.bass * 0.5, 0.3 + audio.bass * 0.5, 0.3 + audio.bass * 0.5]}>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.3 + audio.energy * 0.5} />
      </mesh>
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 3 — STILL DEPTHS (1500–2100 frames)
   ════════════════════════════════════════════ */
const StillDepths3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();

  const drops = useMemo(() => {
    const count = 400;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (hash(i * 73) - 0.5) * 10;
      pos[i * 3 + 1] = hash(i * 79) * 8 - 4;
      pos[i * 3 + 2] = (hash(i * 83) - 0.5) * 6;
      const c = new THREE.Color().setHSL(0.55 + hash(i * 89) * 0.1, 0.7, 0.4 + hash(i * 97) * 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const dropSpeed = 0.3 + audio.energy * 0.3;

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#010a18" }}>
      <fog attach="fog" args={["#010a18", 2, 12]} />
      <ambientLight intensity={0.05} />
      <pointLight position={[0, 3, 0]} intensity={1.5} color="#6688aa" distance={8} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[
            (() => {
              const p = new Float32Array(drops.positions);
              for (let i = 0; i < p.length / 3; i++) {
                p[i * 3 + 1] = ((p[i * 3 + 1] - frame * dropSpeed * (0.5 + hash(i * 101) * 1)) % 8 + 8) % 8 - 4;
              }
              return p;
            })(),
            3,
          ]} />
          <bufferAttribute attach="attributes-color" args={[drops.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} vertexColors transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh position={[0, -1, 0]}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial color="#3366aa" transparent opacity={0.04 + audio.energy * 0.03} />
      </mesh>
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 4 — ASCENSION VORTEX (2100–2700)
   ════════════════════════════════════════════ */
const AscensionVortex3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();
  const sceneFrame = frame - 2100;
  const progress = interpolate(sceneFrame, [0, 600], [0, 1], { extrapolateRight: "clamp" });

  const particles = useMemo(() => {
    const count = 2000;
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 8 + hash(i * 103) * 1.5;
      const radius = (1 - t) * 3 + hash(i * 107) * 0.5;
      base[i * 3] = Math.cos(angle) * radius;
      base[i * 3 + 1] = t * 8 - 3;
      base[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return base;
  }, []);

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#030818" }}>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 3 * progress, 0]} intensity={4 * progress} color="#ddeeff" distance={10} />
      <points rotation={[0, frame * 0.015, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[
            (() => {
              const p = new Float32Array(particles);
              for (let i = 0; i < p.length / 3; i++) {
                const speed = 0.5 + audio.energy * 2;
                p[i * 3 + 1] = ((p[i * 3 + 1] + frame * 0.02 * speed * (1 + (p.length / 3 - i) / (p.length / 3) * 0.5)) % 8 + 8) % 8 - 3;
              }
              return p;
            })(),
            3,
          ]} />
        </bufferGeometry>
        <pointsMaterial size={0.04 + audio.energy * 0.05} color="#c8d8ff" transparent opacity={0.5 + progress * 0.4} blending={THREE.AdditiveBlending} depthWrite={false} map={getGlowTextureA()} />
      </points>
      <mesh position={[0, -1.5 + progress * 5, 0]} scale={[0.5 + audio.bass * 0.8, 0.5 + audio.bass * 0.8, 0.5 + audio.bass * 0.8]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={progress * (0.6 + audio.energy * 0.4)} />
      </mesh>
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 5 — SUPERNOVA (2700–3300 frames)
   ════════════════════════════════════════════ */
const Supernova3D: React.FC = () => {
  const frame = useCurrentFrame();
  const audio = useAudioFrame();
  const sceneFrame = frame - 2700;
  const burst = interpolate(sceneFrame, [0, 15, 60, 200], [0, 0.05, 0.5, 1], { extrapolateRight: "clamp" });
  const sustain = interpolate(sceneFrame, [200, 600], [1, 0.5], { extrapolateRight: "clamp" });
  const intensity = burst * sustain;

  const particles = useMemo(() => {
    const count = 4000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = hash(i * 113) * Math.PI * 2;
      const phi = Math.acos(2 * hash(i * 127) - 1);
      const r = 0.1 + hash(i * 131) * 8;
      pos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r;
      pos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
      const c = new THREE.Color().setHSL(hash(i * 137) * 0.65, 1, 0.5 + hash(i * 139) * 0.5);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const flashOpacity = interpolate(sceneFrame, [0, 6, 15], [0, 1, 0], { extrapolateRight: "clamp" });

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#000105" }}>
      <ambientLight intensity={0.2 * intensity} />
      <pointLight position={[0, 0, 0]} intensity={10 * intensity} color="#ffffff" distance={15} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[
            (() => {
              const p = new Float32Array(particles.positions);
              for (let i = 0; i < p.length / 3; i++) {
                const s = intensity * (1.5 + audio.bass * 2);
                p[i * 3] *= s; p[i * 3 + 1] *= s; p[i * 3 + 2] *= s;
              }
              return p;
            })(),
            3,
          ]} />
          <bufferAttribute attach="attributes-color" args={[particles.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06 * intensity + audio.energy * 0.04} vertexColors transparent opacity={intensity * 0.8} blending={THREE.AdditiveBlending} depthWrite={false} map={getGlowTextureB()} />
      </points>
      {flashOpacity > 0.01 && (
        <mesh>
          <planeGeometry args={[20, 20]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={flashOpacity * 0.85} depthTest={false} depthWrite={false} />
        </mesh>
      )}
    </ThreeCanvas>
  );
};

/* ════════════════════════════════════════════
   SCENE 6 — STARDUST (3300–3800 frames)
   ════════════════════════════════════════════ */
const Stardust3D: React.FC = () => {
  const frame = useCurrentFrame();
  const sceneFrame = frame - 3300;
  const totalFrames = 500;
  const progress = interpolate(sceneFrame, [0, totalFrames], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(sceneFrame, [totalFrames * 0.5, totalFrames], [0, 1], { extrapolateRight: "clamp" });

  const particles = useMemo(() => {
    const count = 1500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (hash(i * 151) - 0.5) * 8;
      pos[i * 3 + 1] = hash(i * 157) * 6 - 1;
      pos[i * 3 + 2] = (hash(i * 163) - 0.5) * 5;
      const c = new THREE.Color().setHSL(0.08 + hash(i * 167) * 0.12, 0.9, 0.5 + hash(i * 173) * 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  return (
    <ThreeCanvas width={1920} height={1080} style={{ background: "#030610" }}>
      <fog attach="fog" args={["#030610", 3, 10]} />
      <ambientLight intensity={0.3 * (1 - fadeOut)} />
      <pointLight position={[2, 1, 2]} intensity={3 * (1 - fadeOut)} color="#ffaa66" distance={8} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[
            (() => {
              const p = new Float32Array(particles.positions);
              for (let i = 0; i < p.length / 3; i++) {
                p[i * 3 + 1] -= progress * 1.5 * (0.5 + hash(i * 179) * 1);
                p[i * 3] += Math.sin(frame * 0.01 + i) * (1 - fadeOut) * 0.02;
              }
              return p;
            })(),
            3,
          ]} />
          <bufferAttribute attach="attributes-color" args={[particles.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06 * (1 - fadeOut)} vertexColors transparent opacity={0.7 * (1 - fadeOut)} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh scale={[0.4 * (1 - fadeOut), 0.4 * (1 - fadeOut), 0.4 * (1 - fadeOut)]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshBasicMaterial color="#ffcc88" transparent opacity={0.5 * (1 - fadeOut)} />
      </mesh>
    </ThreeCanvas>
  );
};

/* ─────────────────────────────────────────────
   EXPORT
   ───────────────────────────────────────────── */
export const LUMINOUS_SCENES_3D = [
  Awakening3D, CrystalRealm3D, ParticleSea3D,
  StillDepths3D, AscensionVortex3D, Supernova3D, Stardust3D,
];

export const SCENE_NAMES = [
  "Awakening", "Crystal Realm", "Particle Sea",
  "Still Depths", "Ascension Vortex", "Supernova", "Stardust",
];

export interface SceneMeta {
  nameEn: string;
  nameZh: string;
  startFrame: number;
  endFrame: number;
  emotion: string;
  palette: string[];
}

export const LUMINOUS_SCENE_META: SceneMeta[] = [
  { nameEn: "Awakening", nameZh: "觉醒", startFrame: 0, endFrame: 180, emotion: "诞生 · Genesis", palette: ["#000208", "#88bbff", "#ffffff"] },
  { nameEn: "Crystal Realm", nameZh: "晶域", startFrame: 180, endFrame: 750, emotion: "探索 · Discovery", palette: ["#010615", "#c0c8ff", "#ff6688"] },
  { nameEn: "Particle Sea", nameZh: "粒子海", startFrame: 750, endFrame: 1500, emotion: "流动 · Fluidity", palette: ["#020410", "#88aaff", "#ffffff"] },
  { nameEn: "Still Depths", nameZh: "静谧深渊", startFrame: 1500, endFrame: 2100, emotion: "沉思 · Contemplation", palette: ["#010a18", "#6688aa", "#3366aa"] },
  { nameEn: "Ascension Vortex", nameZh: "上升漩涡", startFrame: 2100, endFrame: 2700, emotion: "攀升 · Ascension", palette: ["#030818", "#ddeeff", "#c8d8ff"] },
  { nameEn: "Supernova", nameZh: "超新星", startFrame: 2700, endFrame: 3300, emotion: "爆发 · Eruption", palette: ["#000105", "#ffffff", "#ff8844"] },
  { nameEn: "Stardust", nameZh: "归尘", startFrame: 3300, endFrame: 3800, emotion: "安宁 · Serenity", palette: ["#030610", "#ffaa66", "#ffcc88"] },
];

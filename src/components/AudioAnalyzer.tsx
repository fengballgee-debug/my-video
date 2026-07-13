import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

/* ─────────────────────────────────────────────
   Audio Data Context
   ───────────────────────────────────────────── */
export interface AudioFrameData {
  /** Low frequency band (20-250Hz) — kick drums, bass */
  bass: number;
  /** Mid frequency band (250-2000Hz) — vocals, instruments */
  mid: number;
  /** High frequency band (2000-20000Hz) — cymbals, hi-hats, texture */
  treble: number;
  /** Overall RMS energy (0-1) */
  energy: number;
  /** True when a beat/transient is detected this frame */
  isBeat: boolean;
  /** Raw frequency spectrum array (32 bands) */
  spectrum: number[];
  /** Raw waveform amplitude (-1 to 1) */
  waveform: number;
  /** Beat intensity for spring-driven animations */
  beatIntensity: number;
}

const DEFAULT_AUDIO: AudioFrameData = {
  bass: 0, mid: 0, treble: 0, energy: 0, isBeat: false,
  spectrum: new Array(32).fill(0), waveform: 0, beatIntensity: 0,
};

const AudioContext = createContext<AudioFrameData>(DEFAULT_AUDIO);

export const useAudioFrame = () => useContext(AudioContext);

/* ─────────────────────────────────────────────
   Beat Detection State (module-level for history)
   ───────────────────────────────────────────── */
const energyHistory: number[] = [];

function detectBeat(currentEnergy: number, frame: number): { isBeat: boolean; intensity: number } {
  energyHistory.push(currentEnergy);
  // Keep last ~45 frames (1.5s at 30fps)
  if (energyHistory.length > 45) energyHistory.shift();

  if (energyHistory.length < 8) return { isBeat: false, intensity: 0 };

  // Compute local average excluding recent frames
  const recent = energyHistory.slice(-4);
  const older = energyHistory.slice(0, -4);
  const localAvg = older.reduce((a, b) => a + b, 0) / older.length;
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;

  // Beat if recent energy significantly exceeds local average
  const threshold = localAvg * 1.35;
  const isBeat = recentAvg > threshold && currentEnergy > 0.15;
  const intensity = isBeat ? Math.min(1, (recentAvg - localAvg) / Math.max(localAvg, 0.01)) : 0;

  return { isBeat, intensity };
}

/* ─────────────────────────────────────────────
   Audio Analyzer Provider
   ───────────────────────────────────────────── */
export const AudioAnalyzer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioData = useAudioData(staticFile("Project_76.mp3"));

  const audioFrame = useMemo((): AudioFrameData => {
    if (!audioData) return DEFAULT_AUDIO;

    try {
      // Frequency spectrum with 64 bands for better resolution
      const spectrum = visualizeAudio({
        fps,
        frame,
        audioData,
        numberOfSamples: 64,
        smoothing: true,
        optimizeFor: "speed",
      });

      if (!spectrum || spectrum.length === 0) return DEFAULT_AUDIO;

      // Apply logarithmic scaling for more musical frequency distribution
      const scaledSpectrum = spectrum.map((v) => {
        if (v <= 0) return 0;
        const db = 20 * Math.log10(v);
        return Math.max(0, Math.min(1, (db + 60) / 60));
      });

      // Bass: first 25% of bins (~20-250Hz in log scale)
      const bassBins = scaledSpectrum.slice(0, 16);
      const bass = bassBins.reduce((s, v) => s + v, 0) / bassBins.length;

      // Mid: 25%-60% of bins (~250-2000Hz)
      const midBins = scaledSpectrum.slice(16, 38);
      const mid = midBins.reduce((s, v) => s + v, 0) / midBins.length;

      // Treble: 60%-100% of bins (~2000-20000Hz)
      const trebleBins = scaledSpectrum.slice(38, 64);
      const treble = trebleBins.reduce((s, v) => s + v, 0) / trebleBins.length;

      // Overall energy
      const energy = (bass * 0.5 + mid * 0.3 + treble * 0.2);

      // Beat detection
      const { isBeat, intensity: beatIntensity } = detectBeat(energy, frame);

      // Waveform (use mid-band average as proxy)
      const waveform = bass - mid * 0.3;

      return {
        bass: Math.max(0, Math.min(1, bass)),
        mid: Math.max(0, Math.min(1, mid)),
        treble: Math.max(0, Math.min(1, treble)),
        energy: Math.max(0, Math.min(1, energy)),
        isBeat,
        spectrum: scaledSpectrum,
        waveform: Math.max(-1, Math.min(1, waveform)),
        beatIntensity,
      };
    } catch {
      return DEFAULT_AUDIO;
    }
  }, [audioData, frame, fps]);

  if (!audioData) {
    return <div style={{ color: "white", fontFamily: "sans-serif", padding: 40 }}>Loading audio data…</div>;
  }

  return (
    <AudioContext.Provider value={audioFrame}>
      {children}
    </AudioContext.Provider>
  );
};

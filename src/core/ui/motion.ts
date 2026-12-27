import type { CSSProperties } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const SPRING_SNAPPY = { damping: 28, stiffness: 150, mass: 0.8 } as const;
export const SPRING_SMOOTH = { damping: 32, stiffness: 105, mass: 0.95 } as const;

export interface Reveal {
  progress: number;
  opacity: number;
  translateY: number;
  scale: number;
}

/**
 * Spring reveal that starts at `atFrame` (local frame of the parent Sequence).
 * Frame 0 of the scene is always fully visible when atFrame <= 0.
 */
export const useReveal = (atFrame = 0, config = SPRING_SMOOTH): Reveal => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - atFrame;
  const progress = local <= 0 ? 0 : spring({ frame: local, fps, config });

  return {
    progress,
    opacity: interpolate(progress, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
    translateY: interpolate(progress, [0, 1], [14, 0]),
    scale: interpolate(progress, [0, 1], [0.992, 1]),
  };
};

/** Writes a reveal into inline style props for a card. */
export const revealStyle = (reveal: Reveal): CSSProperties => ({
  opacity: reveal.opacity,
  transform: `translateY(${reveal.translateY}px) scale(${reveal.scale})`,
  filter: reveal.progress < 0.98 ? `blur(${(1 - reveal.progress) * 3.5}px)` : undefined,
});

/** Default stagger for progressive item lists. */
export const staggerAt = (index: number, start = 8, gap = 12): number => start + index * gap;

/**
 * Crisp Swiss Motion easing (no overshoot, no spring, no bounce).
 * Matches cubic-bezier(.7, 0, .2, 1) from Lemo-Opuscar's Swiss Motion spec.
 */
export const easeSwiss = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Progress 0..1 from `atFrame` over `durationInFrames`, with optional easing. */
export const useProgress = (
  atFrame = 0,
  durationInFrames = 18,
  mode: 'swiss' | 'linear' = 'swiss',
): number => {
  const frame = useCurrentFrame();
  const raw = durationInFrames <= 0 ? (frame >= atFrame ? 1 : 0) : (frame - atFrame) / durationInFrames;
  const clamped = Math.min(1, Math.max(0, raw));
  return mode === 'linear' ? clamped : easeSwiss(clamped);
};

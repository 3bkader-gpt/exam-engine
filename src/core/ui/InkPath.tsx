import React from 'react';
import { useProgress } from './motion';

/** Drafting line conventions borrowed from technical Blueprint specs. */
export type LineStyle = 'solid' | 'center' | 'hidden' | 'phantom';

const DASH_PATTERN: Record<LineStyle, string | undefined> = {
  solid: undefined,
  center: '18 6 4 6',
  hidden: '8 6',
  phantom: '22 6 4 6 4 6',
};

export interface InkPathProps {
  /** SVG path `d` attribute. */
  d: string;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  lineStyle?: LineStyle;
  /** Local frame where the draw-on begins. */
  atFrame?: number;
  /** Number of frames to complete the stroke draw-on. */
  durationInFrames?: number;
  /** 'swiss' (snappy ease) or 'linear' (constant drafting speed). */
  easing?: 'swiss' | 'linear';
  /** Normalized length override (defaults to SVG pathLength="1"). */
  opacity?: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  strokeLinejoin?: 'round' | 'miter' | 'bevel';
}

/**
 * Progressive SVG stroke reveal using `pathLength={1}` so no DOM measurement
 * is needed during headless Remotion rendering.
 *
 * Designed for Blueprint / Color-Coded Mechanism / Chalkboard diagrams
 * (circuits, coils, free-body vectors, curves, geometric proofs).
 */
export const InkPath: React.FC<InkPathProps> = ({
  d,
  stroke = 'currentColor',
  strokeWidth = 2.5,
  fill = 'none',
  lineStyle = 'solid',
  atFrame = 0,
  durationInFrames = 24,
  easing = 'swiss',
  opacity = 1,
  strokeLinecap = 'round',
  strokeLinejoin = 'round',
}) => {
  const progress = useProgress(atFrame, durationInFrames, easing);
  if (progress <= 0) return null;

  const isSolid = lineStyle === 'solid';

  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      opacity={opacity}
      pathLength={isSolid ? 1 : undefined}
      strokeDasharray={isSolid ? 1 : DASH_PATTERN[lineStyle]}
      strokeDashoffset={isSolid ? 1 - progress : undefined}
      style={
        !isSolid
          ? {
              opacity: opacity * Math.min(1, progress * 1.4),
            }
          : undefined
      }
    />
  );
};

/** Optional drafting coordinate axes or crosshairs for technical SVG diagrams. */
export const DraftingGridOverlay: React.FC<{
  width: number;
  height: number;
  step?: number;
  stroke?: string;
  opacity?: number;
}> = ({ width, height, step = 40, stroke = 'currentColor', opacity = 0.14 }) => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= width; x += step) {
    const major = x % (step * 4) === 0;
    lines.push(
      <line
        key={`v-${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={height}
        stroke={stroke}
        strokeWidth={major ? 1 : 0.6}
        opacity={major ? opacity * 1.6 : opacity}
      />,
    );
  }
  for (let y = 0; y <= height; y += step) {
    const major = y % (step * 4) === 0;
    lines.push(
      <line
        key={`h-${y}`}
        x1={0}
        y1={y}
        x2={width}
        y2={y}
        stroke={stroke}
        strokeWidth={major ? 1 : 0.6}
        opacity={major ? opacity * 1.6 : opacity}
      />,
    );
  }
  return <g aria-hidden="true">{lines}</g>;
};

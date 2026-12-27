import React from 'react';
import { useExam } from '../context';
import { useProgress } from './motion';

export type ChalkMarkVariant = 'underline' | 'circle' | 'bracket';

export interface ChalkHighlightProps {
  children: React.ReactNode;
  variant?: ChalkMarkVariant;
  color?: string;
  atFrame?: number;
  durationInFrames?: number;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

/**
 * Hand-drawn chalk/marker emphasis (underline, circle, or box bracket)
 * drawn stroke-by-stroke behind or under formulas and final results.
 * Inspired by Lemo-Opuscar's Chalkboard & Whiteboard Explainer stations.
 */
export const ChalkHighlight: React.FC<ChalkHighlightProps> = ({
  children,
  variant = 'underline',
  color,
  atFrame = 0,
  durationInFrames = 18,
  strokeWidth = 3,
  style,
}) => {
  const { theme } = useExam();
  const stroke = color ?? theme.palette.accent;
  const progress = useProgress(atFrame, durationInFrames, 'swiss');

  const path =
    variant === 'underline'
      ? 'M 2 9 C 28 6, 72 11, 98 7'
      : variant === 'circle'
        ? 'M 14 6 C 42 1, 86 2, 95 18 C 101 34, 88 46, 52 46 C 18 46, 3 38, 6 20 C 8 9, 19 5, 29 5'
        : 'M 4 4 L 96 4 L 96 44 L 4 44 Z';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: variant === 'underline' ? '0 4px 6px 4px' : '4px 14px',
        ...style,
      }}
    >
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
      {progress > 0 && (
        <svg
          aria-hidden="true"
          viewBox={variant === 'underline' ? '0 0 100 14' : '0 0 100 50'}
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: variant === 'underline' ? 'auto 0 0 0' : 0,
            width: '100%',
            height: variant === 'underline' ? 12 : '100%',
            overflow: 'visible',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          <path
            d={path}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - progress}
            opacity={0.92}
          />
        </svg>
      )}
    </span>
  );
};

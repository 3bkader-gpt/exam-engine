import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { useProgress } from './motion';

/** Fixed semantic subsystem hues from Lemo-Opuscar's Color-Coded Mechanism spec. */
export const MECHANISM_HUES = {
  energy: '#E6B94F',       // warm yellow — input / voltage / applied force
  transmission: '#79B09F', // grey-green — linkage / circuit path / velocity
  control: '#8A97D4',      // grey-violet — constraint / damping / feedback
  accent: '#E8472A',       // signal red-orange — active focus / trap
} as const;

export type MechanismRole = keyof typeof MECHANISM_HUES;

export interface CalloutPinProps {
  /** Anchor point on the diagram/image (percentage 0..100). */
  x: number;
  y: number;
  /** Label placement point (percentage 0..100). Defaults to slight offset from anchor. */
  labelX?: number;
  labelY?: number;
  /** Balloon index / code, e.g. 1, 2, 'A'. */
  code: string | number;
  /** Short technical label shown beside the balloon. */
  label: string;
  /** Optional subtitle / formula hint. */
  detail?: string;
  /** Subsystem colour role or custom CSS hex. */
  role?: MechanismRole;
  color?: string;
  atFrame?: number;
}

/**
 * Color-coded leader line + numbered balloon + label overlay.
 * Works over SVG diagrams, exam `crops/` images, or full-bleed boards.
 */
export const CalloutPin: React.FC<CalloutPinProps> = ({
  x,
  y,
  labelX,
  labelY,
  code,
  label,
  detail,
  role = 'accent',
  color,
  atFrame = 0,
}) => {
  const { theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const progress = useProgress(atFrame, 16, 'swiss');
  if (progress <= 0) return null;

  const pinColor = color ?? MECHANISM_HUES[role];
  const lx = labelX ?? Math.min(86, Math.max(14, x + (x > 55 ? -18 : 18)));
  const ly = labelY ?? Math.min(88, Math.max(12, y - 12));

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0 }}
      >
        <line
          x1={x}
          y1={y}
          x2={lx}
          y2={ly}
          stroke={pinColor}
          strokeWidth={0.35}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
        />
      </svg>

      {/* Anchor dot on the exact target feature */}
      <div
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          width: 14,
          height: 14,
          borderRadius: '50%',
          backgroundColor: pinColor,
          border: `2px solid ${p.bg}`,
          transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * progress})`,
          opacity: Math.min(1, progress * 1.4),
          boxShadow: `0 0 0 4px ${pinColor}33`,
        }}
      />

      {/* Numbered balloon + label card */}
      <div
        style={{
          position: 'absolute',
          left: `${lx}%`,
          top: `${ly}%`,
          transform: `translate(-50%, -50%) translateY(${(1 - progress) * 8}px)`,
          opacity: progress,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          backgroundColor: p.surface,
          border: `1.5px solid ${pinColor}`,
          borderRadius: theme.radius,
          padding: '6px 12px 6px 10px',
          boxShadow: `0 12px 26px -14px ${p.shadow}`,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 26,
            height: 26,
            borderRadius: 999,
            backgroundColor: pinColor,
            color: '#111418',
            fontFamily: FONTS.mono,
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          {d(code)}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: p.ink, lineHeight: 1.25 }}>
            {label}
          </span>
          {detail && (
            <span style={{ fontSize: 13, fontWeight: 500, color: p.inkSoft, lineHeight: 1.2 }}>
              {detail}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

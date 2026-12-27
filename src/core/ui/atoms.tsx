import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from './MathText';

/** Small numbered chip used for questions and steps. */
export const NumberChip: React.FC<{
  value: string | number;
  size?: number;
  tone?: 'accent' | 'paper' | 'trap' | 'ok';
}> = ({ value, size = 40, tone = 'accent' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const map = {
    accent: { bg: p.accent, fg: p.bg },
    paper: { bg: p.paperInk, fg: p.paper },
    trap: { bg: p.trap, fg: p.bg },
    ok: { bg: p.ok, fg: p.bg },
  } as const;
  const colors = map[tone];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: size,
        height: size,
        padding: `0 ${size * 0.22}px`,
        borderRadius: theme.radius,
        background: `linear-gradient(145deg, ${colors.bg}, ${colors.bg}CC)`,
        boxShadow: `0 10px 22px -12px ${p.shadow}, inset 0 1px 0 rgba(255,255,255,0.35)`,
        color: colors.fg,
        fontFamily: FONTS.mono,
        fontSize: size * 0.48,
        fontWeight: 700,
        fontVariantNumeric: 'tabular-nums',
        flexShrink: 0,
      }}
    >
      {d(value)}
    </span>
  );
};

/** Muted meta pill: «٧ أسئلة» و «٢ ساعات». */
export const MetaPill: React.FC<{ children: React.ReactNode; tone?: 'muted' | 'accent' }> = ({
  children,
  tone = 'muted',
}) => {
  const { theme } = useExam();
  const p = theme.palette;
  return (
    <span
      style={{
        fontSize: 17,
        fontWeight: 700,
        borderRadius: 6,
        padding: '6px 14px',
        color: tone === 'accent' ? p.accent : p.inkSoft,
        backgroundColor: tone === 'accent' ? p.accentTint : p.surfaceAlt,
        border: `1px solid ${tone === 'accent' ? p.accentBorder : p.border}`,
      }}
    >
      {children}
    </span>
  );
};

/** Monochrome warning triangle, drawn in the theme trap colour. */
export const TrapIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M8 1.8 15 14H1L8 1.8Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8 6.2v3.4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="8" cy="11.7" r="0.95" fill={color} />
  </svg>
);

/** Monochrome repeat arrows for the «repeated question» badge. */
export const RepeatIcon: React.FC<{ size?: number; color?: string }> = ({ size = 15, color }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M3.1 6.4A5 5 0 0 1 12.4 4.8" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12.9 9.6A5 5 0 0 1 3.6 11.2" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12.8 2.2v2.8H10M3.2 13.8v-2.8H6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Trap callout with a hard left accent bar. */
export const TrapCallout: React.FC<{
  text: string;
  label: string;
  compact?: boolean;
}> = ({ text, label, compact = false }) => {
  const { theme } = useExam();
  const p = theme.palette;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        gap: 14,
        backgroundColor: p.trapTint,
        border: `1px solid ${p.trapBorder}`,
        borderRadius: theme.radius,
        padding: compact ? '10px 16px' : '14px 20px',
      }}
    >
      <div style={{ width: 4, backgroundColor: p.trap, borderRadius: 2 }} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <span
          style={{
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 0.3,
            color: p.trap,
            whiteSpace: 'nowrap',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <TrapIcon size={17} color={p.trap} /> {label}
        </span>
        <MathText
          text={text}
          fontSize={compact ? 19 : 21}
          lineHeight={1.55}
          color={p.inkSoft}
          style={{ fontWeight: 500 }}
        />
      </div>
    </div>
  );
};

/** «سؤال متكرر» badge. */
export const RepeatBadge: React.FC<{ label: string }> = ({ label }) => {
  const { theme } = useExam();
  const p = theme.palette;
  return (
    <span
      style={{
        fontSize: 16,
        fontWeight: 800,
        color: p.accentAlt,
        border: `1px dashed ${p.accentBorder}`,
        borderRadius: 999,
        padding: '5px 13px',
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
      }}
    >
      <RepeatIcon size={15} color={p.accentAlt} /> {label}
    </span>
  );
};

/** Panel with a consistent border/shadow treatment. */
export const Panel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  variant?: 'surface' | 'paper' | 'quiet';
  dir?: 'rtl' | 'ltr';
}> = ({ children, style, variant = 'surface', dir }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const variants = {
    surface: { background: `linear-gradient(165deg, ${p.surface}, ${p.surfaceAlt})`, border: `1px solid ${p.border}`, color: p.ink },
    paper: { background: `linear-gradient(165deg, ${p.paper}, ${p.surfaceAlt})`, border: `1px solid ${p.paperBorder}`, color: p.paperInk },
    quiet: { background: `linear-gradient(165deg, ${p.surfaceAlt}, ${p.bgSubtle})`, border: `1px solid ${p.border}`, color: p.ink },
  } as const;

  return (
    <div
      dir={dir}
      style={{
        borderRadius: theme.radius,
        boxShadow: `0 30px 60px -32px ${p.shadow}, 0 8px 20px -14px ${p.shadow}, inset 0 1px 0 rgba(255,255,255,0.55)`,
        boxSizing: 'border-box',
        ...variants[variant],
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Thin rule with an accent tick at the start edge. */
export const RuleTicks: React.FC<{ width?: number | string }> = ({ width = '100%' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width }}>
      <div style={{ width: 46, height: 3, backgroundColor: p.accent }} />
      <div style={{ flex: 1, height: 1, backgroundColor: p.border }} />
    </div>
  );
};

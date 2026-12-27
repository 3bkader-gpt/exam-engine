import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from '../ui/MathText';
import { RuleTicks } from '../ui/atoms';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { focusOpacity, focusStateOf, useActiveIndex, useFocusSettle } from '../ui/focus';
import { useCurrentFrame } from 'remotion';
import type { ExamCoverProps } from './types';

/**
 * Opening frame of an exam paper: eyebrow strip, large title, paper metadata
 * and a compact stat row. Reject big empty hero layouts; the meta carries the weight.
 */
export const ExamCover: React.FC<ExamCoverProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const base = props.atFrame ?? 0;

  const eyebrow = useReveal(base, undefined);
  const title = useReveal(base + 4);
  const subtitle = useReveal(base + 12);
  const meta = useReveal(base + 20);
  const stats = useReveal(base + 34);
  const frame = useCurrentFrame();
  const metaAts = props.meta.map((row, i) => row.atFrame ?? staggerAt(i, base + 24, 7));
  const statAts = (props.stats ?? []).map((stat, i) => stat.atFrame ?? base + 34 + i * 10);
  const activeCoverItem = useActiveIndex([...metaAts, ...statAts]);
  const settle = useFocusSettle();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, height: '100%', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...revealStyle(eyebrow) }}>
        <span style={{ width: 34, height: 2, backgroundColor: p.accent }} />
        <span
          style={{
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: config.examLanguage === 'ar' ? 0 : 3,
            color: p.accent,
            textTransform: config.examLanguage === 'en' ? 'uppercase' : 'none',
          }}
        >
          {props.eyebrow}
        </span>
      </div>

      <div style={{ maxWidth: 1500, ...revealStyle(title) }}>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: props.title.length > 44 ? 74 : 88,
            fontWeight: 900,
            lineHeight: 1.2,
            letterSpacing: config.examLanguage === 'ar' ? 0 : -1,
          }}
        >
          {d(props.title)}
        </div>
      </div>

      <div style={{ maxWidth: 1240, ...revealStyle(subtitle) }}>
        <MathText text={props.subtitle} fontSize={28} lineHeight={1.6} color={p.inkSoft} />
      </div>

      <div style={{ marginTop: 4, ...revealStyle(meta) }}>
        <RuleTicks width={980} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '16px 40px',
          maxWidth: 1240,
        }}
      >
        {props.meta.map((row, index) => {
          const reveal = useReveal(metaAts[index]);
          const state = focusStateOf(index, activeCoverItem, metaAts[index], frame);
          return (
            <div
              key={row.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                borderTop: `2px solid ${state === 'active' ? p.accentAlt : p.border}`,
                paddingTop: 10,
                ...revealStyle(reveal),
                opacity: state === 'future' ? 0.45 : reveal.opacity * focusOpacity(state, settle),
                filter: state === 'future' ? undefined : revealStyle(reveal).filter,
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: p.inkMuted }}>{row.label}</span>
              <span style={{ fontSize: 24, fontWeight: 700, color: p.ink }}>{d(row.value)}</span>
            </div>
          );
        })}
      </div>

      {props.stats && props.stats.length > 0 && (
        <div
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 6,
            ...revealStyle(stats),
          }}
        >
          {props.stats.map((stat, index) => {
            const statReveal = useReveal(statAts[index]);
            const statState = focusStateOf(props.meta.length + index, activeCoverItem, statAts[index], frame);
            return (
            <div
              key={stat.label}
              style={{
                ...revealStyle(statReveal),
                display: 'flex',
                alignItems: 'baseline',
                gap: 10,
                padding: '10px 18px',
                borderRadius: theme.radius,
                backgroundColor: index === 0 ? p.accentTint : p.surface,
                border: `1.5px solid ${statState === 'active' ? p.accentAlt : index === 0 ? p.accentBorder : p.border}`,
                opacity: statState === 'future' ? 0.4 : statReveal.opacity * focusOpacity(statState, settle),
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 34,
                  fontWeight: 700,
                  color: index === 0 ? p.accent : p.ink,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {d(stat.value)}
              </span>
              <span style={{ fontSize: 17, fontWeight: 600, color: p.inkSoft }}>{stat.label}</span>
            </div>
            );
          })}
        </div>
      )}

      {props.footerNote && (
        <div style={{ fontSize: 19, color: p.inkMuted, marginTop: 6 }}>{d(props.footerNote)}</div>
      )}
    </div>
  );
};

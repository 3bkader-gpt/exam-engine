import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText, Tex } from '../ui/MathText';
import { useProgress } from '../ui/motion';
import { focusOpacity, focusStateOf, useActiveIndex, useFocusSettle } from '../ui/focus';
import { useCurrentFrame } from 'remotion';
import type { SwissSummaryProps } from './types';

/**
 * Station 06 — Graphic & Type (Swiss Motion Graphics).
 * Strict grid, zero overshoot/spring, crisp clip-reveals driven by `easeSwiss`,
 * and one signal accent colour. Ideal for law-summary sheets, formula
 * comparisons, and clean section openers.
 */
export const SwissSummary: React.FC<SwissSummaryProps> = ({
  eyebrow,
  title,
  subtitle,
  items,
  columns = 2,
  footerNote,
  atFrame = 0,
}) => {
  const { config, theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const headProgress = useProgress(atFrame, 16, 'swiss');
  const ruleProgress = useProgress(atFrame + 4, 18, 'linear');
  const footerProgress = useProgress(atFrame + 18 + items.length * 8, 14, 'swiss');

  const safeCols = Math.min(3, Math.max(1, columns));
  const frame = useCurrentFrame();
  const itemAts = items.map((it, i) => it.atFrame ?? atFrame + 10 + i * 10);
  const activeItem = useActiveIndex(itemAts);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        minHeight: 0,
        gap: 24,
      }}
    >
      {/* Top Swiss typographic header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {eyebrow && (
          <div style={{ overflow: 'hidden' }}>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                color: p.accent,
                letterSpacing: 1.4,
                textTransform: 'uppercase',
                transform: `translateY(${(1 - headProgress) * 110}%)`,
              }}
            >
              {d(eyebrow)}
            </div>
          </div>
        )}

        <div style={{ overflow: 'hidden' }}>
          <h1
            style={{
              margin: 0,
              fontFamily: FONTS.display,
              fontSize: 56,
              fontWeight: 800,
              color: p.ink,
              lineHeight: 1.12,
              letterSpacing: -0.8,
              transform: `translateY(${(1 - headProgress) * 105}%)`,
            }}
          >
            {d(title)}
          </h1>
        </div>

        {subtitle && (
          <div style={{ overflow: 'hidden' }}>
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                color: p.inkSoft,
                transform: `translateY(${(1 - headProgress) * 100}%)`,
              }}
            >
              <MathText text={subtitle} fontSize={22} color={p.inkSoft} />
            </div>
          </div>
        )}

        {/* Razor-sharp Swiss baseline rule */}
        <div
          style={{
            marginTop: 8,
            height: 2,
            width: `${ruleProgress * 100}%`,
            backgroundColor: p.ink,
            alignSelf: config.direction === 'ltr' ? 'flex-start' : 'flex-end',
          }}
        />
      </div>

      {/* Modular Swiss grid of laws / comparisons */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
          gap: 18,
          alignContent: 'center',
        }}
      >
        {items.map((item, idx) => (
          <SwissGridCell key={idx} item={item} index={idx} baseFrame={atFrame + 10} state={focusStateOf(idx, activeItem, itemAts[idx], frame)} />
        ))}
      </div>

      {/* Optional footnote strip */}
      {footerNote && (
        <div
          style={{
            borderTop: `1px solid ${p.borderStrong}`,
            paddingTop: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: footerProgress,
            transform: `translateY(${(1 - footerProgress) * 10}px)`,
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 600, color: p.inkSoft }}>
            <MathText text={footerNote} fontSize={18} color={p.inkSoft} />
          </span>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              color: p.accent,
            }}
          >
            {d(`${items.length}`)}
          </span>
        </div>
      )}
    </div>
  );
};

const SwissGridCell: React.FC<{
  item: SwissSummaryProps['items'][number];
  index: number;
  baseFrame: number;
  state?: 'future' | 'active' | 'past';
}> = ({ item, index, baseFrame, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const prog = useProgress(item.atFrame ?? baseFrame + index * 10, 14, 'swiss');
  const settle = useFocusSettle();
  const isHighlight = Boolean(item.highlight);

  return (
    <div
      style={{
        overflow: 'hidden',
        borderTop: `3px solid ${state === 'active' ? p.accentAlt : isHighlight ? p.accent : p.borderStrong}`,
        backgroundColor: isHighlight ? p.accentTint : p.surface,
        padding: '22px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        opacity: state === 'future' ? 0.34 : prog > 0 ? focusOpacity(state, settle) : 0,
        clipPath: state === 'future' ? undefined : `inset(0 0 ${(1 - prog) * 100}% 0)`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 34,
            fontWeight: 800,
            color: isHighlight ? p.accent : p.ink,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {d(item.index ?? String(index + 1).padStart(2, '0'))}
        </span>
        {item.tag && (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 20,
              fontWeight: 700,
              color: isHighlight ? p.accent : p.inkSoft,
              letterSpacing: 0.4,
            }}
          >
            {d(item.tag)}
          </span>
        )}
      </div>

      <div style={{ fontSize: 29, fontWeight: 800, color: p.ink, lineHeight: 1.42 }}>
        {d(item.label)}
      </div>

      {item.tex && (
        <div
          style={{
            padding: '10px 12px',
            backgroundColor: p.bgSubtle,
            borderInlineStart: `3px solid ${isHighlight ? p.accent : p.ink}`,
            color: p.ink,
            overflowX: 'hidden',
          }}
        >
          <Tex tex={item.tex} display fontSize={26} />
        </div>
      )}

      {item.note && (
        <MathText text={item.note} fontSize={22} lineHeight={1.5} color={p.inkSoft} />
      )}
    </div>
  );
};

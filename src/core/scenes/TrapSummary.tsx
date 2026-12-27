import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from '../ui/MathText';
import { Panel, TrapIcon } from '../ui/atoms';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { uiLabels } from '../labels';
import { focusOpacity, focusStateOf, useActiveIndex, useFocusSettle } from '../ui/focus';
import { useCurrentFrame } from 'remotion';
import type { TrapSummaryProps } from './types';

/** Closing recap of the exam traps. */
export const TrapSummary: React.FC<TrapSummaryProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const frame = useCurrentFrame();
  const trapAts = props.traps.map((t, i) => t.atFrame ?? staggerAt(i, base + 10, 12));
  const activeTrap = useActiveIndex(trapAts);
  const settle = useFocusSettle();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, height: '100%', justifyContent: 'center' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 6,
          ...revealStyle(useReveal(base)),
        }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 1,
            color: p.trap,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <TrapIcon size={19} color={p.trap} /> {labels.recap}
        </span>
        <div style={{ fontFamily: FONTS.display, fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>
          {d(props.title)}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          flex: 1,
          minHeight: 0,
          alignContent: 'stretch',
          gridTemplateColumns: `repeat(${props.traps.length <= 2 ? Math.max(1, props.traps.length) : props.traps.length <= 4 ? 2 : 3}, minmax(0, 1fr))`,
          gap: 20,
        }}
      >
        {props.traps.map((trap, index) => {
          const reveal = useReveal(trapAts[index]);
          const state = focusStateOf(index, activeTrap, trapAts[index], frame);
          const spanFull = props.traps.length === 3 && index === 2;
          return (
            <Panel
              key={trap.code}
              style={{
                padding: '30px 32px',
                justifyContent: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                gridColumn: spanFull ? '1 / -1' : undefined,
                borderTop: `4px solid ${state === 'active' ? p.accentAlt : p.trap}`,
                ...revealStyle(reveal),
                opacity: state === 'future' ? 0.34 : reveal.opacity * focusOpacity(state, settle),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: FONTS.mono, fontSize: 24, fontWeight: 800, color: p.trap }}>
                  {d(trap.code)}
                </span>
                <span style={{ fontSize: 26, fontWeight: 800, color: p.ink }}>{d(trap.title)}</span>
              </div>
              <MathText text={trap.body} fontSize={30} lineHeight={1.55} color={p.inkSoft} />
            </Panel>
          );
        })}
      </div>

      {props.closing && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            backgroundColor: p.accentTint,
            border: `1px solid ${p.accentBorder}`,
            borderRadius: theme.radius,
            padding: '18px 24px',
            ...revealStyle(useReveal(base + 70)),
          }}
        >
          <span style={{ width: 32, height: 3, backgroundColor: p.accent }} />
          <span style={{ fontSize: 26, fontWeight: 700 }}>{d(props.closing)}</span>
        </div>
      )}
    </div>
  );
};

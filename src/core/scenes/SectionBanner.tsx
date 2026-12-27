import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from '../ui/MathText';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import type { SectionBannerProps } from './types';

/** Transition divider between exam parts. Oversized ghost numeral behind the title. */
export const SectionBanner: React.FC<SectionBannerProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const base = props.atFrame ?? 0;
  const title = useReveal(base + 4);
  const items = useReveal(base + 16);

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 56 }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 260,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            fontFamily: FONTS.mono,
            fontSize: 250,
            fontWeight: 700,
            color: p.accent,
            opacity: 0.12,
            lineHeight: 1,
          }}
        >
          {d(props.index)}
        </span>
        <span
          style={{
            position: 'relative',
            fontFamily: FONTS.mono,
            fontSize: 96,
            fontWeight: 700,
            color: p.accent,
            lineHeight: 1,
            borderBottom: `6px solid ${p.accent}`,
            paddingBottom: 6,
          }}
        >
          {d(props.index)}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, ...revealStyle(title) }}>
        <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: 3, color: p.inkMuted }}>
          {config.examLanguage === 'en' ? 'SECTION' : 'القسم'}
        </span>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 66,
            fontWeight: 800,
            lineHeight: 1.25,
            maxWidth: 1180,
          }}
        >
          {d(props.title)}
        </div>
        {props.subtitle && (
          <MathText text={props.subtitle} fontSize={26} color={p.inkSoft} style={{ maxWidth: 1100 }} />
        )}
      </div>

      {props.bullets && props.bullets.length > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: -110,
            display: 'flex',
            gap: 14,
            flexWrap: 'wrap',
            ...revealStyle(items),
          }}
        >
          {props.bullets.map((bullet, index) => {
            const reveal = useReveal(staggerAt(index, base + 20, 9));
            return (
              <span
                key={bullet}
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: p.inkSoft,
                  backgroundColor: p.surface,
                  border: `1px solid ${p.border}`,
                  borderInlineStart: `3px solid ${p.accent}`,
                  borderRadius: 6,
                  padding: '10px 18px',
                  ...revealStyle(reveal),
                }}
              >
                {d(bullet)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

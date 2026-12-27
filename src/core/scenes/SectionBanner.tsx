import React from 'react';
import { Check } from 'lucide-react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from '../ui/MathText';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { focusOpacity, focusStateOf, useActiveIndex, useFocusSettle } from '../ui/focus';
import { useCurrentFrame } from 'remotion';
import type { SectionBannerProps } from './types';

/**
 * Chapter divider: ghost numeral, title, topic bullets, and an archival
 * roadmap (done / current / next index tabs) so viewers always know
 * where they are in a long video.
 */
export const SectionBanner: React.FC<SectionBannerProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const base = props.atFrame ?? 0;
  const title = useReveal(base + 4);
  const items = useReveal(base + 16);
  const frame = useCurrentFrame();
  const bulletAts = (props.bullets ?? []).map((b, i) =>
    typeof b === 'string' ? base + 20 + i * 9 : b.atFrame ?? base + 20 + i * 9,
  );
  const activeBullet = useActiveIndex(bulletAts);
  const settle = useFocusSettle();

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        height: '100%',
        gap: 44,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 56 }}>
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
              opacity: 0.1,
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
              borderBottom: `6px solid ${p.accentAlt}`,
              paddingBottom: 6,
            }}
          >
            {d(props.index)}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, ...revealStyle(title) }}>
          <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: 3, color: p.inkMuted }}>
            {config.examLanguage === 'en' ? 'SECTION' : 'الفصل'}
          </span>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.25,
              maxWidth: 1240,
            }}
          >
            {d(props.title)}
          </div>
          {props.subtitle && (
            <MathText text={props.subtitle} fontSize={28} color={p.inkSoft} style={{ maxWidth: 1140 }} />
          )}
        </div>
      </div>

      {props.bullets && props.bullets.length > 0 && (
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', ...revealStyle(items) }}>
          {props.bullets.map((rawBullet, index) => {
            const bullet = typeof rawBullet === 'string' ? { text: rawBullet } : rawBullet;
            const reveal = useReveal(bulletAts[index]);
            const state = focusStateOf(index, activeBullet, bulletAts[index], frame);
            return (
              <span
                key={bullet.text}
                style={{
                  fontSize: 23,
                  fontWeight: 700,
                  color: p.inkSoft,
                  backgroundColor: p.surface,
                  border: `1px solid ${p.border}`,
                  borderInlineStart: `4px solid ${state === 'active' ? p.accentAlt : p.accent}`,
                  borderRadius: 6,
                  padding: '12px 22px',
                  ...revealStyle(reveal),
                  opacity: state === 'future' ? 0.45 : reveal.opacity * focusOpacity(state, settle),
                  filter: state === 'future' ? undefined : revealStyle(reveal).filter,
                }}
              >
                {d(bullet.text)}
              </span>
            );
          })}
        </div>
      )}

      {props.roadmap && props.roadmap.length > 0 && (
        <div style={{ display: 'flex', gap: 16, ...revealStyle(items) }}>
          {props.roadmap.map((stop) => (
            <div
              key={stop.label}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '18px 24px',
                borderRadius: theme.radius,
                border: `1.5px solid ${stop.state === 'current' ? p.accentAlt : p.border}`,
                backgroundColor: stop.state === 'current' ? p.accentTint : p.surface,
                opacity: stop.state === 'next' ? 0.55 : 1,
              }}
            >
              {stop.state === 'done' && <Check size={26} strokeWidth={2.4} color={p.accent} />}
              <span
                style={{
                  fontSize: 25,
                  fontWeight: stop.state === 'current' ? 900 : 700,
                  color: stop.state === 'current' ? p.ink : p.inkSoft,
                }}
              >
                {stop.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

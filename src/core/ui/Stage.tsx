import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useExam } from '../context';
import { FONTS } from '../theme/fonts';
import type { Motif } from '../theme/types';
import type { SceneCallout } from '../types';
import { useDigits } from '../context';

const motifBackground = (motif: Motif, gridSize: number, gridLine: string): React.CSSProperties => {
  switch (motif) {
    case 'grid':
      return {
        backgroundImage: `linear-gradient(to right, ${gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      };
    case 'blueprint':
      return {
        backgroundImage: `linear-gradient(to right, ${gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${gridLine} 1px, transparent 1px), linear-gradient(to right, ${gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: `${gridSize}px ${gridSize}px, ${gridSize}px ${gridSize}px, ${gridSize * 5}px ${gridSize * 5}px, ${gridSize * 5}px ${gridSize * 5}px`,
      };
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${gridLine} 1.25px, transparent 1.25px)`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      };
    case 'rules':
      return {
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${gridSize - 1}px, ${gridLine} ${gridSize - 1}px, ${gridLine} ${gridSize}px)`,
      };
    case 'chalkboard':
      return {
        backgroundImage: `radial-gradient(ellipse 85% 75% at 50% 42%, rgba(255,255,255,0.035) 0%, transparent 72%), repeating-linear-gradient(to bottom, transparent 0px, transparent ${gridSize * 2 - 1}px, ${gridLine} ${gridSize * 2 - 1}px, ${gridLine} ${gridSize * 2}px)`,
      };
    case 'whiteboard':
      return {
        backgroundImage: `linear-gradient(122deg, transparent 0%, transparent 38%, rgba(255,255,255,0.14) 50%, transparent 62%, transparent 100%), radial-gradient(${gridLine} 1px, transparent 1px)`,
        backgroundSize: `100% 100%, ${gridSize}px ${gridSize}px`,
      };
    case 'light-table':
      return {
        backgroundImage: `radial-gradient(ellipse 78% 74% at 50% 50%, rgba(255,255,255,0.10) 0%, transparent 70%), linear-gradient(to right, ${gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: `100% 100%, ${gridSize}px ${gridSize}px, ${gridSize}px ${gridSize}px`,
      };
    case 'swiss':
      return {
        backgroundImage: `linear-gradient(to right, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: `${Math.max(120, gridSize * 4)}px 100%`,
      };
    default:
      return {};
  }
};

/** Static, seeded paper grain. No per-frame SVG recompute. */
const Grain: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none', zIndex: 60 }}>
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <filter id="exam-engine-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={3} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#exam-engine-grain)" />
    </svg>
  </div>
);

export interface StageProps {
  sectionLabel?: string;
  counter?: string;
  modeTag?: string;
  hideChrome?: boolean;
  /** Local emphasis-pulse frames for long narration stretches. */
  beats?: number[];
  /** Timed narration phrases shown in the bottom callout bar. */
  callouts?: SceneCallout[];
  children: React.ReactNode;
}

/**
 * 1920x1080 stage: page colour, background motif, grain, header strip and progress rail.
 * Direction comes from the subject config, so RTL and LTR subjects share one layout.
 */
export const Stage: React.FC<StageProps> = ({
  sectionLabel,
  counter,
  modeTag,
  hideChrome = false,
  beats,
  callouts,
  children,
}) => {
  const { config, theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(1, Math.max(0, (frame + 1) / durationInFrames));
  // Emphasis pulse: a soft accent ring expands from the header tick at each
  // beat, so long narration stretches keep a visible rhythm.
  const lastBeat = (beats ?? []).filter((beat) => beat <= frame).pop();
  const beatAge = lastBeat === undefined ? Infinity : frame - lastBeat;
  const beatProgress = Math.min(1, beatAge / 30);
  const shownCallouts = (callouts ?? []).filter((c) => c.atFrame <= frame);
  const activeCallout = shownCallouts[shownCallouts.length - 1];
  const calloutAge = activeCallout ? frame - activeCallout.atFrame : Infinity;
  const calloutIn = Math.min(1, calloutAge / 9);
  const calloutTone =
    activeCallout?.tone === 'warn' ? p.trap : activeCallout?.tone === 'ok' ? p.ok : p.accent;

  return (
    <div
      dir={config.direction}
      style={{
        width: 1920,
        height: 1080,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        backgroundColor: p.bg,
        color: p.ink,
        fontFamily: FONTS.body,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* KaTeX display blocks carry a large default margin; it wastes sheet height. */}
      <style>{'.katex-display{margin:0.12em 0 !important;}'}</style>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          ...motifBackground(theme.motif, theme.gridSize, p.gridLine),
          opacity: 1,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(720px 460px at ${72 + Math.sin(frame / 140) * 7}% ${16 + Math.cos(frame / 170) * 5}%, ${p.accent}26, transparent 68%), radial-gradient(640px 420px at ${14 + Math.cos(frame / 160) * 6}% ${86 + Math.sin(frame / 150) * 4}%, ${p.accentAlt}22, transparent 68%)`,
        }}
      />
      {(() => {
        const ghostMatch = (sectionLabel ?? '').match(/[0-9\u0660-\u0669]{1,2}/)?.[0];
        const ghost = ghostMatch && parseInt(ghostMatch.replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)), 10) <= 20 ? ghostMatch : undefined;
        return ghost ? (
          <div
            style={{
              position: 'absolute',
              zIndex: 1,
              bottom: -70,
              insetInlineEnd: 6,
              fontFamily: FONTS.mono,
              fontSize: 430,
              fontWeight: 700,
              lineHeight: 1,
              color: p.accent,
              opacity: 0.055,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            {ghost}
          </div>
        ) : null;
      })()}
      {theme.grain > 0 && theme.motif !== 'swiss' && <Grain opacity={theme.grain} />}

      {theme.motif === 'chalkboard' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: `10px solid ${p.borderStrong}`,
            boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.06), inset 0 18px 42px -28px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {theme.motif === 'light-table' && (
        <div
          style={{
            position: 'absolute',
            inset: 28,
            border: `1px solid ${p.borderStrong}`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {/* Corner registration ticks like an archival light table */}
          <div style={{ position: 'absolute', top: -1, left: -1, width: 22, height: 2, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', top: -1, left: -1, width: 2, height: 22, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', top: -1, right: -1, width: 22, height: 2, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', top: -1, right: -1, width: 2, height: 22, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', bottom: -1, left: -1, width: 22, height: 2, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', bottom: -1, left: -1, width: 2, height: 22, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', bottom: -1, right: -1, width: 22, height: 2, backgroundColor: p.accent }} />
          <div style={{ position: 'absolute', bottom: -1, right: -1, width: 2, height: 22, backgroundColor: p.accent }} />
        </div>
      )}

      {theme.motif === 'manuscript' && (
        <div
          style={{
            position: 'absolute',
            inset: 34,
            border: `2px solid ${p.borderStrong}`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <div style={{ position: 'absolute', inset: 7, border: `1px solid ${p.gridLine}` }} />
        </div>
      )}

      {!hideChrome && (
        <div
          dir={config.chromeLanguage === 'ar' ? 'rtl' : config.direction}
          style={{
            position: 'relative',
            zIndex: 5,
            height: 78,
            flexShrink: 0,
            padding: '0 64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${p.border}`,
            backgroundColor: p.bgSubtle,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', width: 12, height: 26 }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: p.accent,
                  borderRadius: 2,
                }}
              />
              {beatAge < 30 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: -6 - beatProgress * 16,
                    border: `2px solid ${p.accent}`,
                    borderRadius: 8,
                    opacity: 0.65 * (1 - beatProgress),
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>
            <span style={{ fontSize: 21, fontWeight: 800, letterSpacing: 0.2 }}>
              {config.shortLabel}
            </span>
            {sectionLabel && (
              <>
                <span style={{ width: 1, height: 22, backgroundColor: p.borderStrong }} />
                <span style={{ fontSize: 19, fontWeight: 500, color: p.inkSoft }}>{sectionLabel}</span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {modeTag && (
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: p.accent,
                  backgroundColor: p.accentTint,
                  border: `1px solid ${p.accentBorder}`,
                  borderRadius: 6,
                  padding: '5px 13px',
                }}
              >
                {modeTag}
              </span>
            )}
            {counter && (
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 17,
                  fontWeight: 600,
                  color: p.inkSoft,
                  backgroundColor: p.surface,
                  border: `1px solid ${p.border}`,
                  borderRadius: 6,
                  padding: '5px 13px',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {d(counter)}
              </span>
            )}
          </div>
        </div>
      )}

      {beatAge < 36 && (
        <div
          style={{
            position: 'absolute',
            zIndex: 6,
            top: 78,
            height: 3,
            width: `${beatProgress * 100}%`,
            backgroundColor: p.accentAlt,
            opacity: 0.85 * (1 - beatProgress),
            marginLeft: config.direction === 'ltr' ? 0 : 'auto',
            marginRight: config.direction === 'ltr' ? 'auto' : 0,
            left: config.direction === 'ltr' ? 0 : undefined,
            right: config.direction === 'ltr' ? undefined : 0,
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          zIndex: 4,
          flex: 1,
          padding: callouts?.length ? '26px 64px 118px 64px' : '26px 64px 42px 64px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'stretch',
          minHeight: 0,
        }}
      >
        {children}
      </div>

      {activeCallout && (
        <div
          style={{
            position: 'absolute',
            zIndex: 7,
            left: 64,
            right: 64,
            bottom: 34,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              maxWidth: 1500,
              padding: '12px 26px',
              backgroundColor: p.surface,
              border: `2px solid ${calloutTone}`,
              borderRadius: Math.max(8, theme.radius + 6),
              boxShadow: `0 14px 34px -16px ${p.shadow}`,
              opacity: calloutIn,
              transform: `translateY(${(1 - calloutIn) * 26}px) scale(${0.96 + calloutIn * 0.04})`,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: calloutTone,
                flexShrink: 0,
                transform: `scale(${1 + Math.max(0, 1 - calloutAge / 18) * 0.9})`,
              }}
            />
            <span style={{ fontSize: 30, fontWeight: 800, color: p.ink, lineHeight: 1.35 }}>
              {activeCallout.text}
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 17,
                fontWeight: 700,
                color: calloutTone,
                fontVariantNumeric: 'tabular-nums',
                flexShrink: 0,
              }}
            >
              {d(String(shownCallouts.length))}/{d(String(callouts?.length ?? 0))}
            </span>
          </div>
        </div>
      )}

      {!hideChrome && (
        <div
          style={{
            position: 'absolute',
            zIndex: 5,
            left: 64,
            right: 64,
            bottom: 20,
            height: 4,
            backgroundColor: p.border,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              backgroundColor: p.accent,
              marginLeft: config.direction === 'ltr' ? 0 : 'auto',
              marginRight: config.direction === 'ltr' ? 'auto' : 0,
            }}
          />
        </div>
      )}
    </div>
  );
};

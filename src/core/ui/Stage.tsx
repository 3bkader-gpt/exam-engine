import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useExam } from '../context';
import { FONTS } from '../theme/fonts';
import type { Motif } from '../theme/types';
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

export interface ChapterSegment {
  index: number;
  label: string;
  from: number;
  to: number;
}

export interface StageProps {
  sectionLabel?: string;
  counter?: string;
  modeTag?: string;
  hideChrome?: boolean;
  /** Local emphasis frames; rendered as one slow, soft header tick fade. */
  beats?: number[];
  /** Absolute frame this scene starts at, for true global progress. */
  sceneFrom?: number;
  /** Total frames of the whole timeline. */
  totalFrames?: number;
  /** Chapter segments for the segmented progress rail. */
  chapters?: ChapterSegment[];
  /** Current chapter (1-based) for the archival index tab. */
  chapterIndex?: number;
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
  sceneFrom = 0,
  totalFrames,
  chapters,
  chapterIndex,
  children,
}) => {
  const { config, theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // Global progress across the whole video, not just this scene.
  const globalFrame = sceneFrom + frame;
  const total = totalFrames ?? sceneFrom + durationInFrames;
  const progress = Math.min(1, Math.max(0, (globalFrame + 1) / total));
  // Beat: one slow fade of the header tick. No expanding rings, no pulsing.
  const lastBeat = (beats ?? []).filter((beat) => beat <= frame).pop();
  const beatAge = lastBeat === undefined ? Infinity : frame - lastBeat;
  const beatFade = beatAge < 45 ? 1 - beatAge / 45 : 0;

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
          background: `radial-gradient(760px 480px at ${72 + Math.sin(frame / 420) * 4}% ${16 + Math.cos(frame / 480) * 3}%, ${p.accent}14, transparent 68%), radial-gradient(680px 440px at ${14 + Math.cos(frame / 460) * 3}% ${86 + Math.sin(frame / 440) * 2}%, ${p.accentAlt}12, transparent 68%)`,
        }}
      />
      {(() => {
        const ghost = chapterIndex !== undefined ? String(chapterIndex) : undefined;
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
              opacity: 0.045,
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
            <div
              style={{
                width: 12,
                height: 26,
                backgroundColor: beatFade > 0 ? p.accentAlt : p.accent,
                opacity: 0.75 + beatFade * 0.25,
                borderRadius: 2,
              }}
            />
            {chapterIndex !== undefined && (
              <span
                dir="ltr"
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: 1,
                  color: p.bg,
                  backgroundColor: p.accent,
                  borderRadius: 4,
                  padding: '4px 10px',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                KM-{String(chapterIndex).padStart(2, '0')}
              </span>
            )}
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


      <div
        style={{
          position: 'relative',
          zIndex: 4,
          flex: 1,
          padding: '26px 64px 58px 64px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'stretch',
          minHeight: 0,
        }}
      >
        {children}
      </div>

      {!hideChrome && (
        <div
          style={{
            position: 'absolute',
            zIndex: 5,
            left: 64,
            right: 64,
            bottom: 16,
            display: 'flex',
            gap: 10,
            direction: 'rtl',
          }}
        >
          {(chapters && chapters.length > 0
            ? chapters
            : [{ index: 1, label: '', from: 0, to: total }]
          ).map((segment) => {
            const segProgress = Math.min(
              1,
              Math.max(0, (globalFrame - segment.from) / Math.max(1, segment.to - segment.from)),
            );
            const isCurrent = chapterIndex === segment.index;
            return (
              <div key={segment.index} style={{ flex: segment.to - segment.from, minWidth: 0 }}>
                <div
                  style={{
                    height: 5,
                    backgroundColor: p.border,
                    borderRadius: 99,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${segProgress * 100}%`,
                      height: '100%',
                      backgroundColor: isCurrent ? p.accentAlt : p.accent,
                      marginLeft: 'auto',
                    }}
                  />
                </div>
                {segment.label && (
                  <div
                    style={{
                      marginTop: 5,
                      fontSize: 14,
                      fontWeight: isCurrent ? 800 : 600,
                      color: isCurrent ? p.ink : p.inkMuted,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {segment.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

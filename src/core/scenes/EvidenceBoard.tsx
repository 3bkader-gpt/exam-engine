import React from 'react';
import { Img, staticFile } from 'remotion';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText } from '../ui/MathText';
import { CalloutPin } from '../ui/CalloutPin';
import { Panel, TrapCallout, MetaPill } from '../ui/atoms';
import { useReveal, revealStyle } from '../ui/motion';
import type { EvidenceBoardProps } from './types';

/**
 * Station 14 — Instruments & Evidence (Archive Light Table / Engineering Briefing Board).
 * Displays cropped original exam papers (`crops/` relative to `_exam-engine/public/`)
 * with colour-coded callout pins, source metadata stamp, and structured briefing notes.
 */
export const EvidenceBoard: React.FC<EvidenceBoardProps> = ({
  title,
  sourceTag,
  image,
  caption,
  pins = [],
  notes = [],
  verdict,
  trap,
  atFrame = 0,
}) => {
  const { config, theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const head = useReveal(atFrame);
  const frameReveal = useReveal(atFrame + 4);
  const isRtl = config.direction === 'rtl';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, height: '100%', minHeight: 0 }}>
      {/* Header strip */}
      <div
        style={{
          ...revealStyle(head),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 6, height: 34, backgroundColor: p.accent, borderRadius: 2 }} />
          <h2
            style={{
              margin: 0,
              fontFamily: FONTS.display,
              fontSize: 34,
              fontWeight: 800,
              color: p.ink,
              lineHeight: 1.2,
            }}
          >
            {title}
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {sourceTag && <MetaPill tone="accent">{d(sourceTag)}</MetaPill>}
          {verdict && (
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: p.trap,
                border: `2px solid ${p.trap}`,
                borderRadius: 4,
                padding: '4px 12px',
                transform: isRtl ? 'rotate(-2deg)' : 'rotate(2deg)',
                letterSpacing: 0.4,
              }}
            >
              {d(verdict)}
            </span>
          )}
        </div>
      </div>

      {/* Main split: light-table crop (wide) + briefing notes (narrow) */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: notes.length > 0 ? 'minmax(0, 1.55fr) minmax(0, 0.9fr)' : '1fr',
          gap: 24,
        }}
      >
        {/* Pinned archival crop on the light table */}
        <Panel
          variant="paper"
          style={{
            ...revealStyle(frameReveal),
            position: 'relative',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          {/* Corner registration marks */}
          <div style={{ position: 'absolute', top: 10, left: 10, width: 14, height: 14, borderTop: `2px solid ${p.paperBorder}`, borderLeft: `2px solid ${p.paperBorder}` }} />
          <div style={{ position: 'absolute', top: 10, right: 10, width: 14, height: 14, borderTop: `2px solid ${p.paperBorder}`, borderRight: `2px solid ${p.paperBorder}` }} />
          <div style={{ position: 'absolute', bottom: 10, left: 10, width: 14, height: 14, borderBottom: `2px solid ${p.paperBorder}`, borderLeft: `2px solid ${p.paperBorder}` }} />
          <div style={{ position: 'absolute', bottom: 10, right: 10, width: 14, height: 14, borderBottom: `2px solid ${p.paperBorder}`, borderRight: `2px solid ${p.paperBorder}` }} />

          <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
            <Img
              src={staticFile(image)}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: Math.max(2, theme.radius - 2),
                boxShadow: `0 16px 36px -18px ${p.shadow}`,
              }}
            />
            {pins.map((pin, idx) => (
              <CalloutPin
                key={`${pin.code}-${idx}`}
                x={pin.x}
                y={pin.y}
                labelX={pin.labelX}
                labelY={pin.labelY}
                code={pin.code}
                label={pin.label}
                detail={pin.detail}
                role={pin.role}
                color={pin.color}
                atFrame={pin.atFrame ?? atFrame + 16 + idx * 14}
              />
            ))}
          </div>

          {caption && (
            <div
              style={{
                marginTop: 10,
                fontSize: 15,
                fontWeight: 600,
                color: p.paperInk,
                opacity: 0.72,
                fontFamily: FONTS.mono,
              }}
            >
              {d(caption)}
            </div>
          )}
        </Panel>

        {/* Briefing notes column */}
        {notes.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
            {notes.map((note, idx) => (
              <EvidenceNoteCard key={idx} note={note} index={idx} baseFrame={atFrame + 10} />
            ))}
            {trap && (
              <div style={{ marginTop: 'auto' }}>
                <TrapCallout label={isRtl ? 'تنبيه' : 'TRAP'} text={trap} compact />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const EvidenceNoteCard: React.FC<{
  note: NonNullable<EvidenceBoardProps['notes']>[number];
  index: number;
  baseFrame: number;
}> = ({ note, index, baseFrame }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const rev = useReveal(note.atFrame ?? baseFrame + index * 12);

  return (
    <Panel
      variant="surface"
      style={{
        ...revealStyle(rev),
        padding: '14px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        borderInlineStart: `4px solid ${p.accent}`,
      }}
    >
      {note.label && (
        <span style={{ fontSize: 15, fontWeight: 800, color: p.accent, letterSpacing: 0.2 }}>
          {d(note.label)}
        </span>
      )}
      <MathText text={note.text} fontSize={20} lineHeight={1.55} color={p.inkSoft} />
    </Panel>
  );
};

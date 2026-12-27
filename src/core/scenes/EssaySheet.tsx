import React from 'react';
import { useExam, useDigits } from '../context';
import { MathText, Num } from '../ui/MathText';
import { NumberChip, Panel } from '../ui/atoms';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { uiLabels } from '../labels';
import type { EssaySheetProps } from './types';

/** Essay question + progressive rubric points, for theory-heavy papers. */
export const EssaySheet: React.FC<EssaySheetProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, height: '100%', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...revealStyle(useReveal(base)) }}>
        <NumberChip value={props.questionNumber} size={48} />
        <span style={{ fontSize: 25, fontWeight: 800 }}>
          {labels.question} <Num value={props.questionNumber} />
        </span>
        {props.marks && (
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 17,
              fontWeight: 700,
              color: p.inkSoft,
              border: `1px solid ${p.border}`,
              borderRadius: 6,
              padding: '4px 11px',
            }}
          >
            {d(props.marks)} {labels.marks}
          </span>
        )}
      </div>

      <Panel
        style={{
          padding: '24px 28px',
          borderInlineStart: `5px solid ${p.accent}`,
          ...revealStyle(useReveal(base + 5)),
        }}
      >
        <MathText text={props.prompt} fontSize={31} lineHeight={1.55} style={{ fontWeight: 700 }} />
      </Panel>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(props.rubric.length, 3)}, minmax(0, 1fr))`,
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {props.rubric.map((block, blockIndex) => {
          const reveal = useReveal(block.atFrame ?? base + 16 + blockIndex * 8);
          return (
            <Panel
              key={block.title}
              style={{
                padding: '26px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                ...revealStyle(reveal),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: p.accent }} />
                <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.35 }}>{d(block.title)}</span>
              </div>
              <div style={{ height: 1, backgroundColor: p.border }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {block.points.map((point, pointIndex) => {
                  const pointReveal = useReveal(point.atFrame ?? staggerAt(pointIndex, base + 26 + blockIndex * 6, 9));
                  return (
                    <div
                      key={pointIndex}
                      style={{ display: 'flex', gap: 9, alignItems: 'flex-start', ...revealStyle(pointReveal) }}
                    >
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: 17,
                          fontWeight: 700,
                          color: p.accent,
                          minWidth: 18,
                          marginTop: 4,
                        }}
                      >
                        {d(pointIndex + 1)}
                      </span>
                      <MathText
                        text={point.text}
                        fontSize={21}
                        lineHeight={1.65}
                        color={p.inkSoft}
                        style={{ fontWeight: 500 }}
                      />
                    </div>
                  );
                })}
              </div>
            </Panel>
          );
        })}
      </div>

      {props.modelAnswer && (
        <Panel variant="paper" style={{ padding: '20px 26px', ...revealStyle(useReveal(base + 88)) }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <span
              style={{
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 1,
                color: p.accent,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: 4,
                padding: '3px 10px',
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              {labels.modelAnswer}
            </span>
            <MathText text={props.modelAnswer} fontSize={22} lineHeight={1.6} style={{ fontWeight: 500 }} />
          </div>
        </Panel>
      )}
    </div>
  );
};

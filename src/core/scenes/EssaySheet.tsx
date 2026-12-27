import React from 'react';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText, Num } from '../ui/MathText';
import { NumberChip, Panel } from '../ui/atoms';
import { revealStyle, useReveal } from '../ui/motion';
import { uiLabels } from '../labels';
import type { EssaySheetProps, RubricBlock } from './types';

const RubricPoint: React.FC<{ text: string; index: number; atFrame: number }> = ({ text, index, atFrame }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const reveal = useReveal(atFrame);
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', ...revealStyle(reveal) }}>
      <NumberChip value={index + 1} size={44} />
      <MathText text={text} fontSize={29} lineHeight={1.6} color={p.inkSoft} style={{ fontWeight: 600 }} />
    </div>
  );
};

const RubricPanel: React.FC<{ block: RubricBlock; index: number; base: number; single: boolean }> = ({
  block,
  index,
  base,
  single,
}) => {
  const { theme } = useExam();
  const p = theme.palette;
  const reveal = useReveal(block.atFrame ?? base + 18 + index * 14);
  return (
    <Panel
      style={{
        padding: '30px 34px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        borderTop: `8px solid ${p.accent}`,
        minHeight: 0,
        ...revealStyle(reveal),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <NumberChip value={index + 1} size={50} />
        <span style={{ fontFamily: FONTS.display, fontSize: 36, fontWeight: 900, lineHeight: 1.35 }}>{block.title}</span>
      </div>
      <div style={{ height: 1, backgroundColor: p.border }} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: single && block.points.length > 3 ? '1fr 1fr' : '1fr',
          gap: '22px 36px',
          alignContent: 'space-evenly',
          flex: 1,
        }}
      >
        {block.points.map((point, pointIndex) => (
          <RubricPoint
            key={pointIndex}
            text={point.text}
            index={pointIndex}
            atFrame={point.atFrame ?? base + 34 + index * 14 + pointIndex * 24}
          />
        ))}
      </div>
    </Panel>
  );
};

/**
 * Essay question + organised rubric.
 *
 * Redesigned to fill the stage: the prompt stays pinned at the top as the
 * context, rubric groups stretch over the remaining height with numbered
 * points a student can copy into a notebook in the same order, and the model
 * answer closes the scene instead of floating in the middle.
 */
export const EssaySheet: React.FC<EssaySheetProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const headerReveal = useReveal(base);
  const promptReveal = useReveal(base + 6);
  const answerReveal = useReveal(base + 110);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...revealStyle(headerReveal) }}>
        <NumberChip value={props.questionNumber} size={52} />
        <span style={{ fontFamily: FONTS.display, fontSize: 34, fontWeight: 900 }}>
          {labels.question} <Num value={props.questionNumber} />
        </span>
        <span
          style={{
            fontSize: 19,
            fontWeight: 900,
            color: p.accent,
            backgroundColor: p.accentTint,
            border: `1px solid ${p.accentBorder}`,
            borderRadius: 999,
            padding: '6px 16px',
          }}
        >
          {labels.rubric}
        </span>
        {props.marks && (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 19,
              fontWeight: 700,
              color: p.inkSoft,
              border: `1px solid ${p.border}`,
              borderRadius: 6,
              padding: '5px 13px',
              marginInlineStart: 'auto',
            }}
          >
            {d(props.marks)} {labels.marks}
          </span>
        )}
      </div>

      <Panel
        style={{
          padding: '28px 36px',
          borderInlineStart: `9px solid ${p.accent}`,
          ...revealStyle(promptReveal),
        }}
      >
        <MathText text={props.prompt} fontSize={40} lineHeight={1.55} style={{ fontWeight: 800 }} />
      </Panel>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(Math.max(props.rubric.length, 1), 3)}, minmax(0, 1fr))`,
          gap: 22,
          alignItems: 'stretch',
          flex: 1,
          minHeight: 0,
        }}
      >
        {props.rubric.map((block, blockIndex) => (
          <RubricPanel
            key={block.title}
            block={block}
            index={blockIndex}
            base={base}
            single={props.rubric.length === 1}
          />
        ))}
      </div>

      {props.modelAnswer && (
        <Panel
          variant="paper"
          style={{ padding: '24px 32px', display: 'flex', gap: 20, alignItems: 'center', ...revealStyle(answerReveal) }}
        >
          <span
            style={{
              fontSize: 19,
              fontWeight: 900,
              color: p.accent,
              border: `1.5px solid ${p.accentBorder}`,
              backgroundColor: p.accentTint,
              borderRadius: 999,
              padding: '7px 18px',
              flexShrink: 0,
            }}
          >
            {labels.modelAnswer}
          </span>
          <MathText text={props.modelAnswer} fontSize={30} lineHeight={1.6} color={p.paperInk} style={{ fontWeight: 700 }} />
        </Panel>
      )}
    </div>
  );
};

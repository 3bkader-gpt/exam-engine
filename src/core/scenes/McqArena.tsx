import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText, Num, Tex } from '../ui/MathText';
import { NumberChip, Panel, RepeatBadge, TrapCallout } from '../ui/atoms';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { uiLabels } from '../labels';
import type { McqArenaProps } from './types';

/**
 * Multiple-choice / true-false card with progressive option reveal,
 * answer highlight, trap callout and a short rationale strip.
 */
export const McqArena: React.FC<McqArenaProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const labels = uiLabels(config.examLanguage);
  const frame = useCurrentFrame();
  const base = props.atFrame ?? 0;
  const answerAt = props.answerAtFrame ?? base + 96;
  const answered = frame >= answerAt;

  const head = useReveal(base);
  const prompt = useReveal(base + 5);
  const hasSide = Boolean(props.rationale || props.trap);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, height: '100%', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...revealStyle(head) }}>
        <NumberChip value={props.questionNumber} size={52} />
        <span style={{ fontSize: 26, fontWeight: 800 }}>
          {labels.question} <Num value={props.questionNumber} />
        </span>
        {props.marks && (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              color: p.inkSoft,
              border: `1px solid ${p.border}`,
              borderRadius: 6,
              padding: '5px 12px',
            }}
          >
            {d(props.marks)} {labels.marks}
          </span>
        )}
        {props.repeated && <RepeatBadge label={labels.repeated} />}
      </div>

      <div style={{ ...revealStyle(prompt) }}>
        <MathText text={props.prompt} fontSize={38} lineHeight={1.55} style={{ fontWeight: 700, maxWidth: 1680 }} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 16,
        }}
      >
        {props.options.map((option, index) => {
          const reveal = useReveal(staggerAt(index, base + 12, 10));
          const isCorrect = option.key === props.correctKey;
          const lit = answered && isCorrect;

          return (
            <Panel
              key={option.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '18px 22px',
                minHeight: 104,
                backgroundColor: lit ? p.okTint : p.surface,
                border: `1px solid ${lit ? p.okBorder : p.border}`,
                borderInlineStart: `4px solid ${lit ? p.ok : p.borderStrong}`,
                ...revealStyle(reveal),
              }}
            >
              <NumberChip value={option.key} size={44} tone={lit ? 'ok' : 'paper'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                {option.tex ? (
                  <Tex tex={option.tex} fontSize={30} color={lit ? p.ok : p.ink} />
                ) : (
                  <MathText text={option.label} fontSize={27} lineHeight={1.5} />
                )}
              </div>
              {lit && (
                <span style={{ fontSize: 26, fontWeight: 900, color: p.ok, flexShrink: 0 }}>✓</span>
              )}
            </Panel>
          );
        })}
      </div>

      {hasSide && (
        <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
          {props.rationale && (
            <Panel
              variant={theme.mode === 'dark' ? 'surface' : 'paper'}
              style={{
                flex: 1,
                padding: '18px 22px',
                display: 'flex',
                gap: 14,
                alignItems: 'flex-start',
                ...(theme.mode === 'dark'
                  ? {
                      border: `1px solid ${p.border}`,
                      borderInlineStart: `3px solid ${p.accent}`,
                    }
                  : {}),
                ...revealStyle(useReveal(answerAt)),
              }}
            >
              <span
                style={{
                  fontSize: 17,
                  fontWeight: 900,
                  color: p.accent,
                  border: `1px solid ${p.accentBorder}`,
                  borderRadius: 4,
                  padding: '3px 9px',
                  flexShrink: 0,
                  marginTop: 3,
                }}
              >
                {config.examLanguage === 'en' ? 'WHY' : 'لماذا'}
              </span>
              <MathText text={props.rationale} fontSize={23} lineHeight={1.55} />
            </Panel>
          )}
          {props.trap && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'stretch', ...revealStyle(useReveal(answerAt + 8)) }}>
              <TrapCallout text={props.trap} label={labels.trap} compact />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { useExam, useDigits } from '../context';
import { FONTS } from '../theme/fonts';
import { MathText, Num, Tex } from '../ui/MathText';
import { NumberChip, Panel, TrapIcon } from '../ui/atoms';
import { revealStyle, staggerAt, useReveal } from '../ui/motion';
import { uiLabels } from '../labels';
import type { MathBoardProps } from './types';

const PaneHeader: React.FC<{
  label: string;
  ink: string;
  rule: string;
  accent: string;
  right?: React.ReactNode;
}> = ({ label, ink, rule, accent, right }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingBottom: 12,
      borderBottom: `1px solid ${rule}`,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 22, height: 3, backgroundColor: accent }} />
      <span style={{ fontSize: 22, fontWeight: 800, color: ink }}>{label}</span>
    </div>
    {right}
  </div>
);

/**
 * Exam solution board.
 *
 * layout "dual" (mandatory for specialization subjects 01-06):
 *   pane 1 = reasoning / scratchpad (right in RTL, left in LTR)
 *   pane 2 = exam answer sheet, only the full-mark lines the student writes
 *
 * When the paper is English and the explanation is Arabic, the panes swap so the
 * Arabic reasoning sits on the right and the English exam sheet on the left.
 *
 * `examMode: 'written'` keeps every graded step on the sheet. Four or more
 * sheet lines switch the pane to a compact density so a full proof still fits.
 */
export const MathBoard: React.FC<MathBoardProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const expLang = config.explanationLanguage ?? config.examLanguage;
  const labels = uiLabels(expLang);
  /** The answer sheet is written in the language of the exam paper itself. */
  const paperLabels = uiLabels(config.examLanguage);
  const chromeLabels = uiLabels(config.chromeLanguage ?? config.examLanguage);
  const base = props.atFrame ?? 0;
  const dual = (props.layout ?? config.defaultMathBoardLayout ?? 'single') === 'dual';
  const reversed = config.direction === 'ltr' && expLang === 'ar';
  const examMode = props.examMode ?? 'written';
  const dense = (props.answerLines ?? []).length >= 4;
  const manySteps = (props.reasoning ?? []).length >= 5;
  /** Seven or more steps need a tighter density, or the last step collides with the trap box. */
  const veryMany = (props.reasoning ?? []).length >= 7;
  const frame = useCurrentFrame();
  /** Math MCQ layout: real exam choices on one pane, quick solution on the other. */
  const mcqLayout = examMode === 'mcq' && Boolean(props.options && props.options.length > 0);
  const answered = frame >= (props.revealAtFrame ?? base + 70);

  const rs = theme.reasoningSurface;
  const rInk = rs?.ink ?? p.ink;
  const rSoft = rs?.inkSoft ?? p.inkSoft;
  const rMuted = rs?.inkMuted ?? p.inkMuted;
  const rBorder = rs?.border ?? p.border;
  const rAccent = rs?.accent ?? p.accent;
  const rTrap = rs?.trap ?? p.trap;
  const rTrapTint = rs ? `color-mix(in srgb, ${rTrap} 16%, transparent)` : p.trapTint;
  const rTrapBorder = rs ? `color-mix(in srgb, ${rTrap} 55%, transparent)` : p.trapBorder;
  const reasoningDir = expLang === 'ar' ? 'rtl' : 'ltr';
  const chromeDir = (config.chromeLanguage ?? config.examLanguage) === 'ar' ? 'rtl' : config.direction;

  const head = useReveal(base);
  const promptReveal = useReveal(base + 5);

  const questionTag = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <NumberChip value={props.questionNumber} size={44} />
      <span style={{ fontSize: 24, fontWeight: 800 }}>
        {chromeLabels.question} <Num value={props.questionNumber} />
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
            padding: '4px 11px',
          }}
        >
          {d(props.marks)} {chromeLabels.marks}
        </span>
      )}
      <span
        style={{
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 0.6,
          color: p.accentAlt,
          border: `1px dashed ${p.accentBorder}`,
          borderRadius: 999,
          padding: '4px 12px',
          whiteSpace: 'nowrap',
        }}
      >
        {examMode === 'mcq' ? labels.modeMcq : labels.modeWritten}
      </span>
    </div>
  );

  const reasoningPane = (
    <Panel
      dir={reasoningDir}
      style={{
        flex: 1,
        minWidth: 0,
        padding: '22px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: veryMany ? 6 : manySteps ? 12 : 16,
        overflow: 'hidden',
        backgroundColor: rs?.bg ?? p.surface,
        border: `1px solid ${rBorder}`,
        color: rInk,
      }}
    >
      <PaneHeader label={labels.reasoning} ink={rInk} rule={rBorder} accent={rAccent} />
      <div dir="ltr" style={{ ...revealStyle(promptReveal) }}>
        {props.promptImage ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 6,
              padding: 8,
              border: `1px solid ${rBorder}`,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile(props.promptImage)}
              style={{ maxWidth: '100%', maxHeight: 155, objectFit: 'contain' }}
            />
          </div>
        ) : (
          <MathText
            text={props.prompt}
            fontSize={veryMany ? 21 : manySteps ? 23 : dual ? 25 : 26}
            lineHeight={1.5}
            style={{ fontWeight: 700, color: rInk }}
          />
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: veryMany ? 5 : manySteps ? 10 : dual ? 12 : 16,
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {props.reasoning.map((step, index) => {
          const reveal = useReveal(step.atFrame ?? staggerAt(index, base + 18, 16));
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
                ...revealStyle(reveal),
              }}
            >
              <span
                style={{
                  width: 27,
                  height: 27,
                  flexShrink: 0,
                  borderRadius: 4,
                  backgroundColor: p.accentTint,
                  border: `1px solid ${p.accentBorder}`,
                  color: rAccent,
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 3,
                }}
              >
                {d(index + 1)}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                {step.label && (
                  <MathText
                    text={step.label}
                    fontSize={veryMany ? 15 : manySteps ? 18 : 20}
                    lineHeight={1.4}
                    color={rMuted}
                    style={{ fontWeight: 700, marginBottom: 2 }}
                  />
                )}
                {step.text && (
                  <MathText
                    text={step.text}
                    fontSize={veryMany ? 17 : manySteps ? 20 : 22}
                    lineHeight={1.5}
                    color={rSoft}
                  />
                )}
                {step.tex && (
                  <Tex tex={step.tex} display fontSize={veryMany ? 19 : manySteps ? 23 : 26} color={rInk} />
                )}
                {step.formulas && step.formulas.length > 0 && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        step.formulas.length > 1 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    {step.formulas.map((formula, formulaIndex) => (
                      <div
                        key={formulaIndex}
                        style={{
                          border: `1px solid ${rBorder}`,
                          borderRadius: 4,
                          padding: '6px 10px',
                          backgroundColor: 'rgba(128,128,128,0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {formula.label && (
                          <MathText
                            text={formula.label}
                            fontSize={16}
                            lineHeight={1.3}
                            color={rMuted}
                            style={{ fontWeight: 700 }}
                          />
                        )}
                        <Tex tex={formula.tex} display fontSize={veryMany ? 19 : 23} color={rInk} />
                      </div>
                    ))}
                  </div>
                )}
                {step.givens && step.givens.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                    {step.givens.map((given, givenIndex) => (
                      <span
                        key={givenIndex}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'baseline',
                          gap: 10,
                          border: `1px solid ${rBorder}`,
                          borderInlineStart: `3px solid ${rAccent}`,
                          borderRadius: 4,
                          padding: veryMany ? '3px 9px' : '5px 12px',
                          backgroundColor: 'rgba(128,128,128,0.06)',
                        }}
                      >
                        {given.label && (
                          <MathText
                            text={given.label}
                            fontSize={17}
                            lineHeight={1.3}
                            color={rMuted}
                            style={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                          />
                        )}
                        <Tex tex={given.math} fontSize={veryMany ? 18 : 24} color={rInk} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {renderTraps()}
    </Panel>
  );

  function renderTraps(colors?: { tint: string; border: string; accent: string; ink: string }) {
    if (!props.traps || props.traps.length === 0) return null;
    const tint = colors?.tint ?? rTrapTint;
    const border = colors?.border ?? rTrapBorder;
    const accent = colors?.accent ?? rTrap;
    const ink = colors?.ink ?? rSoft;
    return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        marginTop: 'auto',
        flexShrink: 0,
      }}
    >
      {props.traps.map((trap, index) => {
        const reveal = useReveal(trap.atFrame ?? base + 24);
        return (
          <div
            key={index}
            style={{
              display: 'flex',
              gap: 10,
              backgroundColor: tint,
              border: `1px solid ${border}`,
              borderInlineStart: `3px solid ${accent}`,
              borderRadius: 6,
              padding: '10px 14px',
              ...revealStyle(reveal),
            }}
          >
            <span
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: accent,
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <TrapIcon size={17} color={accent} /> {labels.trap}
            </span>
            <MathText text={trap.text} fontSize={20} lineHeight={1.5} color={ink} />
          </div>
        );
      })}
    </div>
    );
  }

  const answerPane = (
    <Panel
      dir={config.examLanguage === 'ar' ? 'rtl' : 'ltr'}
      variant="paper"
      style={{
        flex: 1,
        minWidth: 0,
        padding: dense ? '18px 24px' : '22px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: dense ? 10 : 16,
        overflow: 'hidden',
        boxShadow: `0 26px 46px -32px ${p.shadow}`,
        border: `1px solid ${p.paperBorder}`,
      }}
    >
      <PaneHeader
        label={paperLabels.answerSheet}
        ink={p.paperInk}
        rule={p.paperRule}
        accent={p.accent}
        right={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {props.sheetPage && (
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: p.paperInk,
                  backgroundColor: p.accentTint,
                  border: `1px solid ${p.accentBorder}`,
                  borderRadius: 999,
                  padding: '3px 11px',
                  whiteSpace: 'nowrap',
                }}
              >
                {paperLabels.sheet} {d(props.sheetPage.current)} / {d(props.sheetPage.total)}
              </span>
            )}
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: p.accent,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: 999,
                padding: '3px 10px',
                whiteSpace: 'nowrap',
              }}
            >
              {paperLabels.fullMarks}
            </span>
          </div>
        }
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: dense ? 8 : 14,
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {props.answerLines.map((line, index) => {
          const reveal = useReveal(line.atFrame ?? staggerAt(index, base + 24, 14));
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: dense ? 10 : 12,
                alignItems: 'flex-start',
                ...revealStyle(reveal),
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: dense ? 16 : 17,
                  fontWeight: 700,
                  color: p.accent,
                  minWidth: dense ? 18 : 20,
                  marginTop: dense ? 2 : 3,
                }}
              >
                {d(index + 1)}.
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                {line.label && (
                  <MathText
                    text={line.label}
                    fontSize={dense ? 16 : 18}
                    lineHeight={1.35}
                    style={{ fontWeight: 700, marginBottom: 1, color: p.accent }}
                  />
                )}
                {line.text && (
                  <MathText text={line.text} fontSize={dense ? 20 : 22} lineHeight={1.45} />
                )}
                {line.tex && (
                  <Tex
                    tex={line.tex}
                    display
                    fontSize={dense ? 22 : 26}
                    color={p.paperInk}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 'auto',
          flexShrink: 0,
          ...revealStyle(useReveal(props.finalAnswer.atFrame ?? base + 96)),
        }}
      >
        <div
          style={{
            border: `3px solid ${p.accent}`,
            borderRadius: 4,
            padding: dense ? '10px 18px' : '14px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            backgroundColor: 'rgba(0,0,0,0.02)',
          }}
        >
          {props.selectedChoice && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: 0.6, color: p.accentAlt }}>
                {paperLabels.selected}
              </span>
              <span
                style={{
                  minWidth: 26,
                  height: 26,
                  padding: '0 7px',
                  borderRadius: 4,
                  backgroundColor: p.accentAlt,
                  color: p.paper,
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {d(props.selectedChoice.letter)}
              </span>
              {props.selectedChoice.label && (
                <MathText text={props.selectedChoice.label} fontSize={19} lineHeight={1.4} />
              )}
            </div>
          )}
          <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.6, color: p.accent }}>
            {props.finalAnswer.label ?? paperLabels.fullMarks}
          </span>
          {props.finalAnswer.tex ? (
            <Tex tex={props.finalAnswer.tex} fontSize={dense ? 32 : 38} color={p.paperInk} />
          ) : (
            <MathText
              text={props.finalAnswer.text ?? ''}
              fontSize={dense ? 26 : 30}
              lineHeight={1.4}
              style={{ fontWeight: 800, textAlign: 'center' }}
            />
          )}
        </div>
      </div>
    </Panel>
  );

  /** Math MCQ: the real question and its choices, exactly as on the paper. */
  const mcqQuestionPane = (
    <Panel
      dir={reasoningDir}
      style={{
        flex: 1,
        minWidth: 0,
        padding: '22px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        overflow: 'hidden',
        backgroundColor: p.surface,
        border: `1px solid ${p.border}`,
        color: p.ink,
      }}
    >
      <PaneHeader
        label={labels.questionChoices}
        ink={p.ink}
        rule={p.border}
        accent={p.accent}
      />
      {props.promptImage ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            padding: 10,
            border: `1px solid ${p.border}`,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Img
            src={staticFile(props.promptImage)}
            style={{ maxWidth: '100%', maxHeight: 260, objectFit: 'contain' }}
          />
        </div>
      ) : (
        <MathText
          text={props.prompt}
          fontSize={30}
          lineHeight={1.5}
          style={{ fontWeight: 700, color: p.ink }}
        />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {(props.options ?? []).map((option, index) => {
          const reveal = useReveal(staggerAt(index, base + 10, 10));
          const lit = answered && option.isCorrect;
          const dim = answered && !option.isCorrect;
          return (
            <div
              key={option.letter}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 18px',
                borderRadius: theme.radius,
                backgroundColor: lit ? p.okTint : p.surfaceAlt,
                border: `1px solid ${lit ? p.okBorder : p.border}`,
                borderInlineStart: `4px solid ${lit ? p.ok : p.borderStrong}`,
                opacity: dim ? 0.5 : 1,
                ...revealStyle(reveal),
              }}
            >
              <span
                style={{
                  minWidth: 34,
                  height: 34,
                  padding: '0 8px',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: lit ? p.ok : p.bg,
                  color: lit ? p.bg : p.inkSoft,
                  border: `1px solid ${lit ? p.ok : p.border}`,
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                {d(option.letter)}
              </span>
              <MathText
                text={option.text}
                fontSize={24}
                lineHeight={1.45}
                style={{ flex: 1, minWidth: 0, color: lit ? p.ok : p.ink }}
              />
              {lit && <span style={{ fontSize: 26, fontWeight: 900, color: p.ok }}>✓</span>}
            </div>
          );
        })}
      </div>

      {renderTraps({ tint: p.trapTint, border: p.trapBorder, accent: p.trap, ink: p.inkSoft })}
    </Panel>
  );

  /** Math MCQ: the short derivation on the paper card, with the chosen letter. */
  const mcqSolutionPane = (
    <Panel
      dir={config.examLanguage === 'ar' ? 'rtl' : 'ltr'}
      variant="paper"
      style={{
        flex: 1,
        minWidth: 0,
        padding: '22px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        overflow: 'hidden',
        boxShadow: `0 26px 46px -32px ${p.shadow}`,
        border: `1px solid ${p.paperBorder}`,
      }}
    >
      <PaneHeader
        label={labels.quickSolution}
        ink={p.paperInk}
        rule={p.paperRule}
        accent={p.accent}
        right={
          props.sheetPage ? (
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: p.paperInk,
                backgroundColor: p.accentTint,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: 999,
                padding: '3px 11px',
                whiteSpace: 'nowrap',
              }}
            >
              {paperLabels.sheet} {d(props.sheetPage.current)} / {d(props.sheetPage.total)}
            </span>
          ) : undefined
        }
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {props.reasoning.map((step, index) => {
          const reveal = useReveal(step.atFrame ?? staggerAt(index, base + 20, 12));
          return (
            <div
              key={index}
              style={{ display: 'flex', gap: 10, alignItems: 'flex-start', ...revealStyle(reveal) }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  flexShrink: 0,
                  borderRadius: 4,
                  backgroundColor: p.accentTint,
                  border: `1px solid ${p.accentBorder}`,
                  color: p.accent,
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                }}
              >
                {d(index + 1)}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                {step.label && (
                  <MathText
                    text={step.label}
                    fontSize={17}
                    lineHeight={1.4}
                    style={{ fontWeight: 700, color: p.accent, marginBottom: 1 }}
                  />
                )}
                {step.text && <MathText text={step.text} fontSize={20} lineHeight={1.45} />}
                {step.tex && <Tex tex={step.tex} display fontSize={24} color={p.paperInk} />}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 'auto',
          flexShrink: 0,
          ...revealStyle(useReveal(props.finalAnswer.atFrame ?? base + 80)),
        }}
      >
        <div
          style={{
            border: `3px solid ${p.accent}`,
            borderRadius: 4,
            padding: '14px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.6, color: p.accent }}>
            {props.finalAnswer.label ?? paperLabels.fullMarks}
          </span>
          {props.finalAnswer.tex ? (
            <Tex tex={props.finalAnswer.tex} fontSize={34} color={p.paperInk} />
          ) : (
            <MathText
              text={props.finalAnswer.text ?? ''}
              fontSize={28}
              lineHeight={1.4}
              style={{ fontWeight: 800, textAlign: 'center' }}
            />
          )}
          {props.selectedChoice && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: p.accentAlt }}>
                {labels.answer}:
              </span>
              <span
                style={{
                  minWidth: 26,
                  height: 26,
                  padding: '0 8px',
                  borderRadius: 4,
                  backgroundColor: p.accentAlt,
                  color: p.paper,
                  fontFamily: FONTS.mono,
                  fontSize: 17,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {d(props.selectedChoice.letter)}
              </span>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1, minHeight: 0 }}>
      <div
        dir={chromeDir}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          ...revealStyle(head),
        }}
      >
        {questionTag}
        <span style={{ fontSize: 16, fontWeight: 600, color: p.inkMuted }}>
          {dual ? (expLang === 'ar' ? 'شرح  |  ورقة إجابة' : 'Reasoning  |  Answer sheet') : ''}
        </span>
      </div>

      {dual ? (
        <div
          style={{
            display: 'flex',
            flexDirection: reversed ? 'row-reverse' : 'row',
            gap: 22,
            flex: 1,
            minHeight: 0,
            alignItems: 'stretch',
          }}
        >
          {mcqLayout ? mcqQuestionPane : reasoningPane}
          {mcqLayout ? mcqSolutionPane : answerPane}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, minHeight: 0 }}>
          {reasoningPane}
          {answerPane}
        </div>
      )}
    </div>
  );
};

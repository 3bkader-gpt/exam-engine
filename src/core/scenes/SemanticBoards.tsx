import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useExam, useDigits } from '../context';
import { uiLabels } from '../labels';
import { FONTS } from '../theme/fonts';
import { toWestern } from '../format/digits';
import { MathText } from '../ui/MathText';
import { NumberChip, Panel, TrapCallout } from '../ui/atoms';
import { revealStyle, useProgress, useReveal } from '../ui/motion';
import { focusOpacity, focusStateOf, ramp, useActiveFocus, useActiveIndex, useFocusSettle, type FocusState } from '../ui/focus';
import { getLength, getPointAtLength } from '@remotion/paths';
import { fitText } from '@remotion/layout-utils';
import { Check } from 'lucide-react';

/**
 * Focus-aware reveal style: future items ghosted (roadmap), active item
 * full opacity, past items readable but receded. Calm ramps only.
 */
const focusStyle = (
  state: FocusState,
  reveal: ReturnType<typeof useReveal>,
  settle = 0,
): React.CSSProperties => {
  if (state === 'future') {
    return { opacity: 0.34, transform: 'translateY(6px)', filter: 'blur(1.5px)' };
  }
  const base = revealStyle(reveal);
  return {
    ...base,
    opacity: reveal.opacity * focusOpacity(state, settle),
    transform: `${base.transform ?? ''} scale(${state === 'active' ? 1.008 : 1})`,
  };
};
import type {
  ComparisonBoardProps,
  DefinitionBoardProps,
  ProcessBoardProps,
  PyramidBoardProps,
  SemanticPoint,
  ThinkQuestionProps,
  TimelineBoardProps,
  TreeBoardProps,
} from './types';

/**
 * Semantic scenes for theory-heavy material.
 *
 * The old essay sheet forced every idea into identical cards in the middle of
 * the stage. These boards instead give each kind of meaning its own layout —
 * definition, branching tree, timeline, comparison table and think-question —
 * while reusing the subject theme, fonts and motion, so the visual identity
 * stays exactly the subject's own. Every board fills the stage height and
 * keeps its title/context on screen for the whole scene.
 */

const Eyebrow: React.FC<{ text: string; tone?: 'accent' | 'trap' | 'ok' }> = ({ text, tone = 'accent' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const colors = {
    accent: { color: p.accent, bg: p.accentTint, border: p.accentBorder },
    trap: { color: p.trap, bg: p.trapTint, border: p.trapBorder },
    ok: { color: p.ok, bg: p.okTint, border: p.okBorder },
  }[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignSelf: 'flex-start',
        fontSize: 19,
        fontWeight: 900,
        letterSpacing: 0.4,
        color: colors.color,
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 999,
        padding: '7px 18px',
      }}
    >
      {text}
    </span>
  );
};

const BoardTitle: React.FC<{ eyebrow: string; title: string; subtitle?: string; atFrame?: number }> = ({
  eyebrow,
  title,
  subtitle,
  atFrame = 0,
}) => {
  const { theme } = useExam();
  const p = theme.palette;
  const reveal = useReveal(atFrame);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, ...revealStyle(reveal) }}>
      <Eyebrow text={eyebrow} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 26, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: FONTS.display, fontSize: 58, fontWeight: 900, lineHeight: 1.2 }}>{title}</span>
        {subtitle && <span style={{ fontSize: 27, fontWeight: 600, color: p.inkSoft }}>{subtitle}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 72 + reveal.progress * 90, height: 5, background: `linear-gradient(90deg, ${p.accent}, ${p.accentAlt})`, borderRadius: 99 }} />
        <div style={{ flex: 1, height: 1, backgroundColor: p.border }} />
      </div>
    </div>
  );
};

const PointRow: React.FC<{
  point: SemanticPoint;
  index: number;
  fallbackAtFrame: number;
  fontSize?: number;
  state?: FocusState;
}> = ({ point, index, fallbackAtFrame, fontSize = 30, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = point.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();
  return (
    <Panel
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        padding: '22px 28px',
        borderInlineStart: state === 'active' ? `7px solid ${p.accentAlt}` : undefined,
        ...focusStyle(state, reveal, settle),
      }}
    >
      <NumberChip value={index + 1} size={54} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {point.title && <div style={{ fontSize: fontSize + 2, fontWeight: 900 }}>{point.title}</div>}
        <MathText text={point.text} fontSize={fontSize} lineHeight={1.55} color={p.inkSoft} style={{ fontWeight: 600 }} />
      </div>
    </Panel>
  );
};


/** Trap callout that only appears when the narration reaches it. */
const TimedTrap: React.FC<{ text: string; label: string; atFrame?: number }> = ({ text, label, atFrame = 0 }) => {
  const reveal = useReveal(atFrame);
  if (reveal.progress <= 0) return null;
  return (
    <div style={revealStyle(reveal)}>
      <TrapCallout text={text} label={label} />
    </div>
  );
};

/** Definition: the term stays huge and visible, points are numbered beside it. */
export const DefinitionBoard: React.FC<DefinitionBoardProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const points = props.points ?? [];
  const termReveal = useReveal(base);
  const frame = useCurrentFrame();
  const activePoint = useActiveIndex(points.map((pt, i) => pt.atFrame ?? base + 24 + i * 26));
  const keywords = (props.keywords ?? []).map((k, i) =>
    typeof k === 'string' ? { text: k, atFrame: base + 30 + i * 20 } : { text: k.text, atFrame: k.atFrame ?? base + 30 + i * 20 },
  );
  const activeKeyword = keywords.reduce((acc, k, i) => (frame >= k.atFrame ? i : acc), -1);
  const settle = useFocusSettle();
  const termFontSize = Math.min(
    84,
    fitText({ text: props.term, withinWidth: 780, fontFamily: FONTS.display, fontWeight: 900 }).fontSize,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, height: '100%' }}>
      <div style={{ display: 'flex', gap: 28, flex: 1, minHeight: 0 }}>
        <Panel
          variant="paper"
          style={{
            flex: 1.05,
            padding: '40px 44px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            borderTop: `10px solid ${p.accent}`,
            ...revealStyle(termReveal),
          }}
        >
          <Eyebrow text={props.eyebrow ?? labels.definition} />
          <div style={{ fontFamily: FONTS.display, fontSize: termFontSize, fontWeight: 900, lineHeight: 1.18, color: p.paperInk }}>
            {props.term}
          </div>
          <MathText text={props.definition} fontSize={44} lineHeight={1.65} color={p.paperInk} style={{ fontWeight: 600 }} />
          {keywords.length > 0 && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 'auto' }}>
              {keywords.map((keyword, i) => {
                const state: FocusState = frame < keyword.atFrame ? 'future' : i === activeKeyword ? 'active' : 'past';
                return (
                  <span
                    key={keyword.text}
                    style={{
                      fontSize: 27,
                      fontWeight: 800,
                      color: state === 'active' ? p.bg : p.accent,
                      border: `1.5px solid ${state === 'active' ? p.accentAlt : p.accentBorder}`,
                      backgroundColor: state === 'active' ? p.accent : p.accentTint,
                      borderRadius: 999,
                      padding: '10px 24px',
                      opacity: focusOpacity(state, settle),
                    }}
                  >
                    {keyword.text}
                  </span>
                );
              })}
            </div>
          )}
        </Panel>

        {points.length > 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, minHeight: 0 }}>
            <div style={{ fontSize: 30, fontWeight: 900 }}>{labels.keyPoints}</div>
            {points.map((point, index) => (
              <PointRow
                key={index}
                point={point}
                index={index}
                fallbackAtFrame={base + 24 + index * 26}
                state={focusStateOf(index, activePoint, point.atFrame ?? base + 24 + index * 26, frame)}
              />
            ))}
          </div>
        )}
      </div>

      {(props.example || props.trap) && (
        <div style={{ display: 'flex', gap: 20 }}>
          {props.example && (
            <Panel variant="quiet" style={{ flex: 1, padding: '18px 26px', display: 'flex', gap: 16, alignItems: 'center' }}>
              <Eyebrow text={labels.example} tone="ok" />
              <MathText text={props.example} fontSize={27} lineHeight={1.55} style={{ fontWeight: 600 }} />
            </Panel>
          )}
          {props.trap && (
            <div style={{ flex: 1 }}>
              <TimedTrap text={props.trap} label={labels.trap} atFrame={props.trapAtFrame ?? base} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const BranchCard: React.FC<{
  branch: TreeBoardProps['branches'][number];
  index: number;
  fallbackAtFrame: number;
  state?: FocusState;
}> = ({ branch, index, fallbackAtFrame, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = branch.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();
  const tones = [p.accent, p.accentAlt, p.ok, p.trap];
  const tone = tones[index % tones.length];
  const points = branch.points ?? [];
  const hasPoints = points.length > 0;
  return (
    <Panel
      style={{
        flex: 1,
        padding: hasPoints ? '30px 32px' : '44px 30px',
        minHeight: hasPoints ? undefined : 220,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: hasPoints ? 'flex-start' : 'center',
        gap: hasPoints ? 16 : 0,
        borderTop: `9px solid ${state === 'active' ? p.accentAlt : tone}`,
        ...focusStyle(state, reveal, settle),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <NumberChip value={index + 1} size={50} />
        <div>
          <div style={{ fontFamily: FONTS.display, fontSize: hasPoints ? 42 : 40, fontWeight: 900, lineHeight: 1.25 }}>{branch.title}</div>
          {branch.subtitle && <div style={{ fontSize: 23, fontWeight: 700, color: tone }}>{branch.subtitle}</div>}
        </div>
      </div>
      {hasPoints && (
        <>
          <div style={{ height: 1, backgroundColor: p.border }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1, justifyContent: 'space-evenly' }}>
            {points.map((point, pointIndex) => (
              <BranchPoint key={pointIndex} point={point} index={pointIndex} fallbackAtFrame={fallbackAtFrame + 18 + pointIndex * 20} />
            ))}
          </div>
        </>
      )}
    </Panel>
  );
};

const BranchPoint: React.FC<{ point: SemanticPoint; index: number; fallbackAtFrame: number }> = ({
  point,
  index,
  fallbackAtFrame,
}) => {
  const { theme } = useExam();
  const p = theme.palette;
  const d = useDigits();
  const frame = useCurrentFrame();
  const at = point.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const state: FocusState = frame < at ? 'future' : 'past';
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', ...focusStyle(state === 'future' ? 'future' : 'active', reveal, 0), opacity: state === 'future' ? 0.34 : reveal.opacity }}>
      <span style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 800, color: p.accent, marginTop: 5 }}>
        {d(index + 1)}
      </span>
      <div>
        {point.title && <span style={{ fontSize: 29, fontWeight: 900 }}>{point.title} — </span>}
        <MathText
          text={point.text}
          fontSize={32}
          lineHeight={1.6}
          color={p.inkSoft}
          style={{ fontWeight: 600, display: 'inline' }}
        />
      </div>
    </div>
  );
};

/** Branching tree: one root concept, connected branches, numbered sub-points. */
export const TreeBoard: React.FC<TreeBoardProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const branches = props.branches.slice(0, 4);
  const draw = useProgress(base + 14, 42);
  const rootReveal = useReveal(base);
  const frame = useCurrentFrame();
  const width = 1792;
  const centers = branches.map((_, i) => width - ((i + 0.5) * width) / branches.length);
  const branchAts = branches.map((b, i) => b.atFrame ?? base + 34 + i * 30);
  const active = useActiveFocus(branchAts);
  // Token travels root -> active branch along the connector path.
  const tokenPath =
    active.index >= 0
      ? `M ${width / 2} 0 V 52 H ${centers[active.index]} V 104`
      : `M ${width / 2} 0 V 52`;
  const tokenProgress = ramp(frame, active.since, 20);
  const tokenPoint = getPointAtLength(tokenPath, getLength(tokenPath) * tokenProgress);

  const allEmpty = branches.every((b) => (b.points?.length ?? 0) === 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <BoardTitle eyebrow={props.eyebrow ?? labels.tree} title={props.title} subtitle={props.subtitle} atFrame={base} />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          justifyContent: allEmpty ? 'center' : 'flex-start',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: allEmpty ? 0 : 26, ...revealStyle(rootReveal) }}>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 52,
              fontWeight: 900,
              color: p.bg,
              backgroundColor: p.accent,
              borderRadius: theme.radius + 8,
              padding: '22px 84px',
              boxShadow: `0 24px 48px -26px ${p.shadow}`,
            }}
          >
            {props.root ?? props.title}
          </div>
        </div>
        <svg width="100%" height="104" viewBox={`0 0 ${width} 104`} preserveAspectRatio="none" style={{ flexShrink: 0 }}>
          <path
            d={`M ${width / 2} 0 V 52 M ${Math.min(...centers)} 52 H ${Math.max(...centers)} ${centers
              .map((x) => `M ${x} 52 V 104`)
              .join(' ')}`}
            fill="none"
            stroke={p.accent}
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 * (1 - draw)}
          />
          {active.index >= 0 && (
            <circle cx={tokenPoint.x} cy={tokenPoint.y} r={11} fill={p.accentAlt} stroke={p.bg} strokeWidth={4} />
          )}
        </svg>
        <div style={{ display: 'flex', gap: 24, flex: allEmpty ? '0 0 auto' : 1, minHeight: 0 }}>
          {branches.map((branch, index) => (
            <BranchCard
              key={branch.title}
              branch={branch}
              index={index}
              fallbackAtFrame={base + 34 + index * 30}
              state={focusStateOf(index, active.index, branchAts[index], frame)}
            />
          ))}
        </div>
      </div>
      {props.trap && (
        <div style={{ marginTop: 20 }}>
          <TimedTrap text={props.trap} label={labels.trap} atFrame={props.trapAtFrame ?? base} />
        </div>
      )}
    </div>
  );
};

const TimelineCard: React.FC<{
  event: TimelineBoardProps['events'][number];
  index: number;
  fallbackAtFrame: number;
  state?: FocusState;
}> = ({ event, index, fallbackAtFrame, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = event.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();
  const above = index % 2 === 0;
  const cardOpacity = state === 'future' ? 0.34 : reveal.opacity * focusOpacity(state, settle);
  return (
    <div style={{ flex: 1, position: 'relative', opacity: cardOpacity }}>
      <Panel
        style={{
          position: 'absolute',
          top: above ? 0 : undefined,
          bottom: above ? undefined : 0,
          right: 0,
          left: 0,
          padding: '34px 34px',
          minHeight: 310,
          borderTop: `8px solid ${state === 'active' ? p.accentAlt : p.accent}`,
          transform: `translateY(${state === 'future' ? 6 : reveal.translateY}px)`,
        }}
      >
        {/* Years are always western numerals, never spelled out and never converted. */}
        <div
          dir="ltr"
          style={{
            fontFamily: FONTS.mono,
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.1,
            color: p.accent,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {toWestern(event.year)}
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.35, marginTop: 10 }}>{event.title}</div>
        {event.body && (
          <MathText text={event.body} fontSize={31} lineHeight={1.55} color={p.inkSoft} style={{ fontWeight: 600, marginTop: 8 }} />
        )}
      </Panel>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          right: '50%',
          transform: 'translate(50%, -50%)',
          width: state === 'active' ? 40 : 30,
          height: state === 'active' ? 40 : 30,
          borderRadius: '50%',
          backgroundColor: state === 'active' ? p.accentAlt : p.accent,
          border: `7px solid ${p.bg}`,
          zIndex: 2,
        }}
      />
    </div>
  );
};

/** Historical timeline: numeric years on a drawn line, events alternating. */
export const TimelineBoard: React.FC<TimelineBoardProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const events = props.events.slice(0, 5);
  const draw = useProgress(base + 12, 70);
  const frame = useCurrentFrame();
  const eventAts = events.map((e, i) => e.atFrame ?? base + 30 + i * 34);
  const active = useActiveFocus(eventAts);
  // Playhead glides to the active event's position on the line (RTL: first
  // event at the right). Slow ramp, no jitter.
  const playheadTarget = active.index >= 0 ? (active.index + 0.5) / events.length : 0;
  const playhead = playheadTarget * ramp(frame, active.since, 24) +
    (active.index > 0 ? ((active.index - 0.5) / events.length) * (1 - ramp(frame, active.since, 24)) : 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <BoardTitle eyebrow={props.eyebrow ?? labels.timeline} title={props.title} subtitle={props.subtitle} atFrame={base} />
      <div style={{ position: 'relative', flex: 1, marginTop: 30, minHeight: 0 }}>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: 10,
            left: 10,
            height: 6,
            transform: 'translateY(-50%)',
            backgroundColor: p.border,
            borderRadius: 99,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: 10,
            width: `calc(${(draw * 100).toFixed(2)}% - 20px)`,
            height: 6,
            transform: 'translateY(-50%)',
            backgroundColor: p.accent,
            borderRadius: 99,
          }}
        />
        {active.index >= 0 && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              right: `calc(${playhead * 100}% - 9px)`,
              transform: 'translateY(-50%)',
              width: 18,
              height: 18,
              borderRadius: '50%',
              backgroundColor: p.accentAlt,
              border: `4px solid ${p.bg}`,
              zIndex: 3,
            }}
          />
        )}
        <div style={{ display: 'flex', gap: 26, height: '100%' }}>
          {events.map((event, index) => (
            <TimelineCard
              key={`${event.year}-${index}`}
              event={event}
              index={index}
              fallbackAtFrame={base + 30 + index * 34}
              state={focusStateOf(index, active.index, eventAts[index], frame)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ComparisonRowView: React.FC<{
  row: ComparisonBoardProps['rows'][number];
  index: number;
  columns: number;
  fallbackAtFrame: number;
  state?: FocusState;
}> = ({ row, index, columns, fallbackAtFrame, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = row.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();
  return (
    <div
      style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: `0.85fr repeat(${columns}, 1fr)`,
        gap: 18,
        ...focusStyle(state, reveal, settle),
      }}
    >
      <Panel
        variant="quiet"
        style={{ padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 16, borderInlineStart: `6px solid ${state === 'active' ? p.accentAlt : p.accent}` }}
      >
        <NumberChip value={index + 1} size={46} />
        <span style={{ fontSize: 31, fontWeight: 900, lineHeight: 1.4 }}>{row.label}</span>
      </Panel>
      {row.cells.map((cell, cellIndex) => (
        <Panel key={cellIndex} style={{ padding: '22px 26px', display: 'flex', alignItems: 'center' }}>
          <MathText text={cell} fontSize={34} lineHeight={1.55} color={p.inkSoft} style={{ fontWeight: 600 }} />
        </Panel>
      ))}
    </div>
  );
};

/** Comparison table: fixed column headers, numbered criterion rows. */
export const ComparisonBoard: React.FC<ComparisonBoardProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const headerReveal = useReveal(base + 12);
  const frame = useCurrentFrame();
  const rowAts = props.rows.map((r, i) => r.atFrame ?? base + 30 + i * 32);
  const activeRow = useActiveIndex(rowAts);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, height: '100%' }}>
      <BoardTitle eyebrow={props.eyebrow ?? labels.comparison} title={props.title} subtitle={props.subtitle} atFrame={base} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `0.85fr repeat(${props.columns.length}, 1fr)`,
          gap: 18,
          ...revealStyle(headerReveal),
        }}
      >
        <div
          style={{
            padding: '20px 26px',
            fontSize: 26,
            fontWeight: 900,
            color: p.inkMuted,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {labels.criterion}
        </div>
        {props.columns.map((column, index) => (
          <div
            key={column.title}
            style={{
              padding: '20px 26px',
              borderRadius: theme.radius,
              backgroundColor: index % 2 === 0 ? p.accent : p.surfaceAlt,
              color: index % 2 === 0 ? p.bg : p.ink,
              borderBottom: index % 2 === 0 ? undefined : `5px solid ${p.accentAlt}`,
            }}
          >
            <div style={{ fontFamily: FONTS.display, fontSize: 40, fontWeight: 900, lineHeight: 1.25 }}>{column.title}</div>
            {column.subtitle && <div style={{ fontSize: 23, fontWeight: 700, opacity: 0.85 }}>{column.subtitle}</div>}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, minHeight: 0 }}>
        {props.rows.map((row, index) => (
          <ComparisonRowView
            key={row.label}
            row={row}
            index={index}
            columns={props.columns.length}
            fallbackAtFrame={base + 30 + index * 32}
            state={focusStateOf(index, activeRow, rowAts[index], frame)}
          />
        ))}
      </div>
      {props.trap && <TimedTrap text={props.trap} label={labels.trap} atFrame={props.trapAtFrame ?? base} />}
    </div>
  );
};

/**
 * Think-with-me question. The answer is not rendered at all until the
 * countdown finishes, so a pause can never leak it.
 */
export const ThinkQuestion: React.FC<ThinkQuestionProps> = (props) => {
  const { theme, config } = useExam();
  const p = theme.palette;
  const labels = uiLabels(config.examLanguage);
  const d = useDigits();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = props.atFrame ?? 0;
  const thinkStart = props.thinkStartAtFrame ?? base + 30;
  const thinkFrames = Math.max(1, Math.round((props.thinkSeconds ?? 4) * fps));
  const answerAt = props.answerAtFrame ?? thinkStart + thinkFrames;
  const revealed = frame >= answerAt;
  const elapsed = Math.max(0, frame - thinkStart);
  const remaining = Math.max(0, Math.ceil((answerAt - frame) / fps));
  const countdown = Math.min(1, Math.max(0, 1 - elapsed / Math.max(1, answerAt - thinkStart)));
  const promptReveal = useReveal(base);
  const answerReveal = useReveal(answerAt);
  const focus = useActiveFocus([answerAt]);

  return (
    <div style={{ display: 'flex', gap: 28, height: '100%' }}>
      <Panel
        style={{
          flex: 1.45,
          padding: '42px 46px',
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
          borderInlineStart: `10px solid ${p.trap}`,
          ...revealStyle(promptReveal),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Eyebrow text={props.eyebrow ?? labels.think} tone="trap" />
          {props.questionNumber !== undefined && (
            <span style={{ fontSize: 25, fontWeight: 800, color: p.inkSoft }}>
              {labels.question} {d(props.questionNumber)}
            </span>
          )}
        </div>
        <MathText text={props.prompt} fontSize={48} lineHeight={1.6} style={{ fontWeight: 800 }} />
        {props.options && props.options.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 'auto' }}>
            {props.options.map((option) => {
              const correct = revealed && props.correctKey === option.key;
              return (
                <div
                  key={option.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '18px 22px',
                    borderRadius: theme.radius,
                    border: `2px solid ${correct ? p.ok : p.border}`,
                    backgroundColor: correct ? p.okTint : p.surfaceAlt,
                    opacity: revealed && !correct ? 0.55 : 1,
                  }}
                >
                  <NumberChip value={option.key} size={46} tone={correct ? 'ok' : 'accent'} />
                  <MathText text={option.label} fontSize={29} lineHeight={1.45} style={{ fontWeight: 700 }} />
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel
        variant={revealed ? 'paper' : 'quiet'}
        style={{
          flex: 0.8,
          borderInlineStart: revealed && frame - focus.since < 45 ? `7px solid ${p.accentAlt}` : undefined,
          padding: '42px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 22,
        }}
      >
        {!revealed ? (
          <>
            <div style={{ fontSize: 30, fontWeight: 800, color: p.inkSoft }}>{labels.thinkHint}</div>
            <div
              dir="ltr"
              style={{
                fontFamily: FONTS.mono,
                fontSize: 190,
                fontWeight: 700,
                lineHeight: 1,
                color: p.trap,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {remaining}
            </div>
            <div style={{ width: '100%', height: 10, backgroundColor: p.border, borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${countdown * 100}%`, backgroundColor: p.trap, borderRadius: 99 }} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: p.inkMuted }}>{labels.answerHidden}</div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...revealStyle(answerReveal) }}>
            <Eyebrow text={labels.answer} tone="ok" />
            <MathText
              text={props.answer}
              fontSize={54}
              lineHeight={1.45}
              color={p.paperInk}
              style={{ fontWeight: 900, textAlign: 'center' }}
            />
            {props.rationale && (
              <MathText
                text={props.rationale}
                fontSize={29}
                lineHeight={1.6}
                color={p.paperInk}
                style={{ fontWeight: 600, textAlign: 'center' }}
              />
            )}
          </div>
        )}
      </Panel>
    </div>
  );
};

const PyramidLevelRow: React.FC<{
  level: PyramidBoardProps['levels'][number];
  index: number;
  total: number;
  fallbackAtFrame: number;
  state?: FocusState;
}> = ({ level, index, total, fallbackAtFrame, state = 'active' }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = level.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();
  const tones = [p.accent, p.accentAlt, p.ok, p.trap, p.accent];
  const tone = tones[index % tones.length];
  // Base level is widest; each higher level narrows.
  const width = 100 - (index * 58) / Math.max(1, total - 1);
  return (
    <div style={{ display: 'flex', gap: 30, flex: 1, minHeight: 0, ...focusStyle(state, reveal, settle) }}>
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'stretch' }}>
        <div
          style={{
            width: `${width}%`,
            background: `linear-gradient(160deg, ${tone}, ${tone}B8)`,
            filter: `drop-shadow(0 14px 18px ${p.shadow})`,
            color: p.bg,
            clipPath: 'polygon(6% 0, 94% 0, 100% 100%, 0 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px 70px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONTS.display, fontSize: 44, fontWeight: 900, lineHeight: 1.25 }}>{level.title}</div>
          {level.subtitle && <div style={{ fontSize: 22, fontWeight: 700, opacity: 0.9 }}>{level.subtitle}</div>}
        </div>
      </div>
      <Panel style={{ flex: 1.15, padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 20, borderInlineStart: state === 'active' ? `7px solid ${p.accentAlt}` : undefined }}>
        <NumberChip value={index + 1} size={50} />
        <MathText text={level.body} fontSize={30} lineHeight={1.6} color={p.inkSoft} style={{ fontWeight: 600 }} />
      </Panel>
    </div>
  );
};

/** Pyramid / hierarchy: stacked levels beside their numbered explanations. */
export const PyramidBoard: React.FC<PyramidBoardProps> = (props) => {
  const { config } = useExam();
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const levels = props.levels.slice(0, 5);
  const frame = useCurrentFrame();
  const levelAts = levels.map((l, i) => l.atFrame ?? base + 30 + i * 40);
  const activeLevel = useActiveIndex(levelAts);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, height: '100%' }}>
      <BoardTitle eyebrow={props.eyebrow ?? labels.pyramid} title={props.title} subtitle={props.subtitle} atFrame={base} />
      <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 14, flex: 1, minHeight: 0 }}>
        {levels.map((level, index) => (
          <PyramidLevelRow
            key={level.title}
            level={level}
            index={index}
            total={levels.length}
            fallbackAtFrame={base + 30 + index * 40}
            state={focusStateOf(index, activeLevel, levelAts[index], frame)}
          />
        ))}
      </div>
      {props.trap && <TimedTrap text={props.trap} label={labels.trap} atFrame={props.trapAtFrame ?? base} />}
    </div>
  );
};

const ProcessStepCard: React.FC<{
  step: ProcessBoardProps['steps'][number];
  index: number;
  total: number;
  fallbackAtFrame: number;
  state?: FocusState;
  done?: boolean;
}> = ({ step, index, total, fallbackAtFrame, state = 'active', done = false }) => {
  const { theme } = useExam();
  const p = theme.palette;
  const at = step.atFrame ?? fallbackAtFrame;
  const reveal = useReveal(at);
  const settle = useFocusSettle();

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'stretch', gap: 14, minWidth: 0 }}>
      <Panel
        style={{
          flex: 1,
          padding: '34px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 20,
          borderTop: `9px solid ${state === 'active' ? p.accentAlt : p.accent}`,
          ...focusStyle(state, reveal, settle),
        }}
      >
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: '50%',
            background: done
              ? p.accent
              : `linear-gradient(150deg, ${p.accent}, ${p.accentAlt})`,
            boxShadow: `0 12px 24px -14px ${p.shadow}`,
            color: p.bg,
            fontFamily: FONTS.display,
            fontSize: 46,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {done ? <Check size={48} strokeWidth={2.4} /> : index + 1}
        </div>
        <div style={{ fontFamily: FONTS.display, fontSize: 40, fontWeight: 900, lineHeight: 1.35 }}>{step.title}</div>
        {step.body && (
          <MathText text={step.body} fontSize={28} lineHeight={1.6} color={p.inkSoft} style={{ fontWeight: 600, textAlign: 'center' }} />
        )}
      </Panel>
      {index < total - 1 && (
        <div
          aria-hidden="true"
          style={{
            alignSelf: 'center',
            fontSize: 54,
            fontWeight: 900,
            color: p.accent,
            transform: 'scaleX(-1)',
            flexShrink: 0,
          }}
        >
          ➜
        </div>
      )}
    </div>
  );
};

/** Ordered process: numbered steps flowing in reading direction with arrows. */
export const ProcessBoard: React.FC<ProcessBoardProps> = (props) => {
  const { config } = useExam();
  const labels = uiLabels(config.examLanguage);
  const base = props.atFrame ?? 0;
  const steps = props.steps.slice(0, 6);
  const frame = useCurrentFrame();
  const stepAts = steps.map((st, i) => st.atFrame ?? base + 30 + i * 40);
  const activeStep = useActiveIndex(stepAts);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30, height: '100%' }}>
      <BoardTitle eyebrow={props.eyebrow ?? labels.process} title={props.title} subtitle={props.subtitle} atFrame={base} />
      <div style={{ display: 'flex', gap: 14, flex: 1, minHeight: 0, alignItems: 'stretch' }}>
        {steps.map((step, index) => (
          <ProcessStepCard
            key={step.title}
            step={step}
            index={index}
            total={steps.length}
            fallbackAtFrame={base + 30 + index * 40}
            state={focusStateOf(index, activeStep, stepAts[index], frame)}
            done={index + 1 < steps.length ? frame >= stepAts[index + 1] : frame >= stepAts[index] + 90}
          />
        ))}
      </div>
      {props.trap && <TimedTrap text={props.trap} label={labels.trap} atFrame={props.trapAtFrame ?? base} />}
    </div>
  );
};

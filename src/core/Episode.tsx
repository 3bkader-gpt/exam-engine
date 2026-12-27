import React from 'react';
import { Sequence, interpolate, useCurrentFrame } from 'remotion';
import { ExamProvider, useExam } from './context';
import type { ExamSceneSpec, SubjectConfig, TimelineSpec } from './types';
import type { SubjectTheme } from './theme/types';
import { Stage, type ChapterSegment } from './ui/Stage';
import { FocusProvider } from './ui/focus';
import {
  ExamCover,
  SectionBanner,
  McqArena,
  MathBoard,
  EssaySheet,
  TrapSummary,
  EvidenceBoard,
  SwissSummary,
  DefinitionBoard,
  TreeBoard,
  TimelineBoard,
  ComparisonBoard,
  ThinkQuestion,
  PyramidBoard,
  ProcessBoard,
} from './scenes';

export interface ExamEpisodeProps {
  config: SubjectConfig;
  theme: SubjectTheme;
  timeline: TimelineSpec;
  [key: string]: unknown;
}

const SceneBody: React.FC<{ scene: ExamSceneSpec }> = ({ scene }) => (
  <>
    {scene.type === 'exam-cover' && <ExamCover {...scene.props} />}
    {scene.type === 'section-banner' && <SectionBanner {...scene.props} />}
    {scene.type === 'mcq-arena' && <McqArena {...scene.props} />}
    {scene.type === 'math-board' && <MathBoard {...scene.props} />}
    {scene.type === 'essay-sheet' && <EssaySheet {...scene.props} />}
    {scene.type === 'trap-summary' && <TrapSummary {...scene.props} />}
    {scene.type === 'evidence-board' && <EvidenceBoard {...scene.props} />}
    {scene.type === 'swiss-summary' && <SwissSummary {...scene.props} />}
    {scene.type === 'definition-board' && <DefinitionBoard {...scene.props} />}
    {scene.type === 'tree-board' && <TreeBoard {...scene.props} />}
    {scene.type === 'timeline-board' && <TimelineBoard {...scene.props} />}
    {scene.type === 'comparison-board' && <ComparisonBoard {...scene.props} />}
    {scene.type === 'think-question' && <ThinkQuestion {...scene.props} />}
    {scene.type === 'pyramid-board' && <PyramidBoard {...scene.props} />}
    {scene.type === 'process-board' && <ProcessBoard {...scene.props} />}
  </>
);

/**
 * Archival page-turn transition + very slow camera push, rendered inside
 * the scene's own Sequence so absolute timing (and audio sync) never
 * shifts: a soft paper wipe reveals the new board over 12 frames
 * (22 for chapter banners), then the frame pushes in by at most 1.8%
 * across the whole scene. Think/trap pattern interrupts hard-cut.
 * Eye-comfort: no shake, no bounce, no flash.
 */
const SceneFrame: React.FC<{
  scene: ExamSceneSpec;
  index: number;
  totalScenes: number;
  totalFrames: number;
  chapters: ChapterSegment[];
}> = ({ scene, index, totalScenes, totalFrames, chapters }) => {
  const frame = useCurrentFrame();
  const { theme } = useExam();
  const isBanner = scene.type === 'section-banner' || scene.type === 'exam-cover';
  const isInterrupt = scene.type === 'think-question' || scene.type === 'trap-summary';
  const wipeFrames = isInterrupt ? 0 : isBanner ? 22 : 12;
  const wipe =
    wipeFrames === 0
      ? 1
      : interpolate(frame, [0, wipeFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const wipeEased = wipe * wipe * (3 - 2 * wipe);
  const push = interpolate(frame, [0, Math.max(1, scene.durationInFrames)], [1, 1.018], {
    extrapolateRight: 'clamp',
  });
  const panX = interpolate(
    frame,
    [0, Math.max(1, scene.durationInFrames)],
    [0, index % 2 === 0 ? -10 : 10],
    { extrapolateRight: 'clamp' },
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: theme.palette.bg }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${push}) translateX(${panX}px)`,
          clipPath: `inset(0 0 0 ${(1 - wipeEased) * 100}%)`,
        }}
      >
        <Stage
          sectionLabel={scene.sectionLabel}
          counter={scene.counter ?? `${index + 1} / ${totalScenes}`}
          modeTag={scene.modeTag}
          beats={scene.beats}
          sceneFrom={scene.from}
          totalFrames={totalFrames}
          chapters={chapters}
          chapterIndex={scene.chapter?.index}
        >
          <FocusProvider marks={scene.focusMarks} durationInFrames={scene.durationInFrames}>
            <SceneBody scene={scene} />
          </FocusProvider>
        </Stage>
      </div>
      {wipeEased < 1 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${(1 - wipeEased) * 100}%`,
            width: 3,
            backgroundColor: 'rgba(196, 134, 40, 0.55)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

/** Chapter segments derived from scene chapter tags, for the progress rail. */
const chapterSegments = (timeline: TimelineSpec): ChapterSegment[] => {
  const segments: ChapterSegment[] = [];
  for (const scene of timeline.scenes) {
    if (!scene.chapter) continue;
    const existing = segments.find((s) => s.index === scene.chapter!.index);
    if (existing) {
      existing.to = Math.max(existing.to, scene.from + scene.durationInFrames);
    } else {
      segments.push({
        index: scene.chapter.index,
        label: scene.chapter.label,
        from: scene.from,
        to: scene.from + scene.durationInFrames,
      });
    }
  }
  return segments.sort((a, b) => a.index - b.index);
};

/**
 * Generic dispatcher: one component renders any subject's timeline.
 * Scene chrome (section label, counter, tag) lives on the scene itself.
 */
export const ExamEpisode: React.FC<ExamEpisodeProps> = ({ config, theme, timeline }) => {
  const chapters = chapterSegments(timeline);
  return (
    <ExamProvider config={config} theme={theme}>
      {timeline.scenes.map((scene, index) => (
        <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames}>
          <SceneFrame
            scene={scene}
            index={index}
            totalScenes={timeline.scenes.length}
            totalFrames={timeline.totalFrames}
            chapters={chapters}
          />
        </Sequence>
      ))}
    </ExamProvider>
  );
};

import React from 'react';
import { Sequence } from 'remotion';
import { ExamProvider } from './context';
import type { SubjectConfig, TimelineSpec } from './types';
import type { SubjectTheme } from './theme/types';
import { Stage } from './ui/Stage';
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

/**
 * Generic dispatcher: one component renders any subject's timeline.
 * Scene chrome (section label, counter, tag) lives on the scene itself.
 */
export const ExamEpisode: React.FC<ExamEpisodeProps> = ({ config, theme, timeline }) => (
  <ExamProvider config={config} theme={theme}>
    {timeline.scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames}>
        <Stage sectionLabel={scene.sectionLabel} counter={scene.counter} modeTag={scene.modeTag} beats={scene.beats} callouts={scene.callouts}>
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
        </Stage>
      </Sequence>
    ))}
  </ExamProvider>
);

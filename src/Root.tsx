import React from 'react';
import { Composition } from 'remotion';
import { ExamEpisode } from './core/Episode';
import { SUBJECTS } from './registry';

/**
 * One composition per subject, registered from the registry.
 * Timeline props come from each subject's data/sample.json.
 */
export const RemotionRoot: React.FC = () => (
  <>
    {SUBJECTS.map((subject) => (
      <Composition
        key={subject.compositionId}
        id={subject.compositionId}
        component={ExamEpisode}
        durationInFrames={subject.timeline.totalFrames}
        fps={subject.timeline.fps || 30}
        width={1920}
        height={1080}
        defaultProps={{
          config: subject.config,
          theme: subject.theme,
          timeline: subject.timeline,
        }}
      />
    ))}
  </>
);

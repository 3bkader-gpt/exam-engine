import React, { createContext, useContext } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { FocusMark } from '../types';

/**
 * Active-focus system for long narration.
 *
 * Every semantic board lists its items with reveal frames (`atFrame`). The
 * item whose reveal (or later focus revisit) most recently passed is the
 * active one: full opacity with a calm amber edge. Items already covered
 * stay readable at reduced opacity; items not yet reached are ghosted so
 * the viewer sees the roadmap without reading ahead. Focus moves with the
 * narration instead of the board sitting static after its reveals.
 *
 * Eye-comfort rules: opacity/edge changes only — no glow, no pulsing,
 * no scale bounce. Transitions are slow linear ramps over ~14 frames.
 */

const FocusContext = createContext<FocusMark[]>([]);
const SceneDurationContext = createContext<number | undefined>(undefined);

export const FocusProvider: React.FC<{
  marks?: FocusMark[];
  durationInFrames?: number;
  children: React.ReactNode;
}> = ({ marks, durationInFrames, children }) => (
  <SceneDurationContext.Provider value={durationInFrames}>
    <FocusContext.Provider value={marks ?? []}>{children}</FocusContext.Provider>
  </SceneDurationContext.Provider>
);

export type FocusState = 'future' | 'active' | 'past';

/** Index of the currently focused item, or -1 before the first reveal. */
export const useActiveIndex = (itemAtFrames: Array<number | undefined>): number => {
  const frame = useCurrentFrame();
  const marks = useContext(FocusContext);
  let active = -1;
  let activeAt = -Infinity;
  itemAtFrames.forEach((at, index) => {
    if (at !== undefined && at <= frame && at >= activeAt) {
      active = index;
      activeAt = at;
    }
  });
  for (const mark of marks) {
    if (mark.atFrame <= frame && mark.atFrame >= activeAt && mark.index < itemAtFrames.length) {
      active = mark.index;
      activeAt = mark.atFrame;
    }
  }
  return active;
};

/** Active item plus the frame it became active (for token travel / ramps). */
export const useActiveFocus = (
  itemAtFrames: Array<number | undefined>,
): { index: number; since: number } => {
  const frame = useCurrentFrame();
  const marks = useContext(FocusContext);
  let index = -1;
  let since = -Infinity;
  itemAtFrames.forEach((at, i) => {
    if (at !== undefined && at <= frame && at >= since) {
      index = i;
      since = at;
    }
  });
  for (const mark of marks) {
    if (mark.atFrame <= frame && mark.atFrame >= since && mark.index < itemAtFrames.length) {
      index = mark.index;
      since = mark.atFrame;
    }
  }
  return { index, since: since === -Infinity ? 0 : since };
};

export const focusStateOf = (
  index: number,
  activeIndex: number,
  atFrame: number | undefined,
  frame: number,
): FocusState => {
  if (atFrame !== undefined && frame < atFrame) return 'future';
  return index === activeIndex ? 'active' : 'past';
};

/**
 * Smooth 0..1 ramp during the final ~2.5s of a scene so every already-revealed
 * item settles back to full 1.0 opacity right before the page turn (without
 * flashing or revealing unreached future items).
 */
export const useFocusSettle = (holdBeforeEnd = 75, rampFrames = 18): number => {
  const frame = useCurrentFrame();
  const duration = useContext(SceneDurationContext);
  if (!duration || duration <= holdBeforeEnd + 45) return 0;
  return ramp(frame, duration - holdBeforeEnd, rampFrames);
};

/**
 * Opacity for a focus state. Pass `settle` (from `useFocusSettle`) to lift
 * already-revealed `past` items back to 1.0 in the scene's final hold.
 */
export const focusOpacity = (state: FocusState, settle = 0): number =>
  state === 'active' ? 1 : state === 'past' ? 0.76 + 0.24 * settle : 0.34;

/** Smooth 0..1 ramp starting at `atFrame` over `duration` frames. */
export const ramp = (frame: number, atFrame: number, duration = 14): number =>
  interpolate(frame, [atFrame, atFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

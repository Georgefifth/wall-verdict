import React from 'react';
import { Composition } from 'remotion';
import { Demo } from './Demo.jsx';
import timeline from './timeline.json';

export const RemotionRoot = () => (
  <Composition
    id="WallVerdictDemo"
    component={Demo}
    durationInFrames={timeline.frames}
    fps={timeline.fps}
    width={1920}
    height={1080}
  />
);

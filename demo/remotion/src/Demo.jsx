import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import {
  ThemeRoot,
  SceneTransition,
  FullBleedStage,
  PhotoOpening,
  CodePipelineSync,
  BenchmarkBars,
  CallbackClosing,
  CaptionBar,
} from './kit/primitives.jsx';
import { resolveTheme } from './kit/themes.js';
import './kit/primitives.css';
import timeline from './timeline.json';
import detected from '../../capture/detected-theme.json';

const theme = resolveTheme(detected, 'editorial-light', {
  bg: '#f4f1ea',
  surface: '#fcfbf8',
  ink: '#1b1a17',
  muted: '#6c675c',
  accent: '#14516b',
  accentSoft: '#dfe7ec',
  warn: '#8a5a12',
  warnSoft: '#f2e9dc',
  danger: '#a8322a',
  rule: '#ddd7c9',
  stageBg: '#1b1a17',
  stageInk: '#fcfbf8',
  fontDisplay: 'Georgia, "DejaVu Serif", serif',
  fontSans: '"DejaVu Sans", "Helvetica Neue", Arial, sans-serif',
  fontMono: '"DejaVu Sans Mono", monospace',
});

const CODE_LINES = [
  'export function pressureEnvelope(sd: number[], caps: number[], wet: number[] = []): number[] {',
  '  const mandatory = [0, ...wet, sd.length - 1].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b);',
  'let depth = 0, sd = films.outside, r = RSE;',
  'sd += layer.mm / 1000 * layer.material.mu;',
  'r += layer.mm / 1000 / layer.material.lambda;',
  'nodes.push({ depth, sd, temperature: outside.temperature + (room.temperature - outside.temperature) * r * u });',
  'const totalSd = sd + films.inside;',
  'const coords = nodes.map(n => n.sd);',
];

const ZOOM = {
  check: [
    { fromFrame: 40, toFrame: 260, scale: 1.22, originX: 50, originY: 38 },
    { fromFrame: 320, toFrame: null, scale: 1.15, originX: 50, originY: 62 },
  ],
  weather: [
    { fromFrame: 60, toFrame: 300, scale: 1.28, originX: 46, originY: 52 },
    { fromFrame: 420, toFrame: null, scale: 1.2, originX: 50, originY: 60 },
  ],
  compare: [
    { fromFrame: 60, toFrame: 330, scale: 1.2, originX: 50, originY: 55 },
    { fromFrame: 480, toFrame: null, scale: 1.18, originX: 50, originY: 70 },
  ],
};

const PILL = {
  check: { kicker: 'LIVE', text: 'One click: the verdict sentence, gauge and month strip' },
  weather: { kicker: 'LIVE', text: 'Typed weather re-solves offline; worked equations open' },
  compare: { kicker: 'LIVE', text: 'Same wall, insulation outside — side by side' },
};

function BeatView({ beat }) {
  switch (beat.id) {
    case 'hook':
      return (
        <PhotoOpening
          brand="Wall Verdict"
          kicker="STEM for Tomorrow 2026"
          headline="Will your wall get wet inside?"
          subline="Internal insulation can trap water where nobody can see it."
          image={staticFile('opening.jpg')}
          credit="Photo: John S Turner (CC BY-SA 2.0) via Openverse"
          durationFrames={beat.frames}
        />
      );
    case 'check':
    case 'weather':
    case 'compare':
      return (
        <FullBleedStage
          videoSrc={staticFile(`clip-${beat.segment}.mp4`)}
          zoomKeyframes={ZOOM[beat.id] || []}
          fastForwardWindows={beat.fastForwardWindows || []}
          topBar={{ brand: 'Wall Verdict', context: 'live · stem-for-tomorrow.vercel.app' }}
          cornerPill={PILL[beat.id]}
        />
      );
    case 'arch':
      return (
        <CodePipelineSync
          brand="Wall Verdict"
          kicker="How it works · real source"
          headline="Twelve monthly solves, entirely in your browser"
          steps={[
            { title: 'One click, no setup', detail: 'Example wall preloaded; nothing to install, no account, no keys' },
            { title: 'Series heat resistance', detail: 'R = d/λ per layer, ISO 6946 · src/lib/uvalue.ts' },
            { title: 'Monthly Glaser diffusion', detail: 'sd = μ·d vapour envelope, ISO 13788 · src/lib/glaser.ts' },
            { title: 'Surface screen + report', detail: 'fRsi ≥ 0.75 and Tsi ≥ 15 °C, every source printed' },
          ]}
          activeStepFrames={[0, Math.round(beat.frames * 0.28), Math.round(beat.frames * 0.52), Math.round(beat.frames * 0.78)]}
          codeFile="src/lib/glaser.ts"
          codeLines={CODE_LINES}
          highlightRanges={[[3, 3], [5, 5], [1, 4], [6, 8]]}
        />
      );
    case 'proof':
      return (
        <BenchmarkBars
          brand="Wall Verdict"
          kicker="Measured proof"
          headline="What backs the numbers on screen"
          bars={[
            { label: 'Unit tests passing (Vitest)', value: 137, displayValue: '137', isOurs: true, note: 'incl. published worked Glaser example' },
            { label: 'Materials with published sources', value: 17, displayValue: '17', note: 'source printed beside every row' },
            { label: 'External requests at runtime', value: 0.6, displayValue: '0', note: 'solver runs offline in the browser' },
          ]}
          limitations={[
            'A screening flag per ISO 13788 — not a WUFI result, not building-control approval',
            'Example climates are published long-term monthly means, not live weather',
          ]}
          sourceNote="npx vitest run · src/lib/presets.ts · src/lib/report.ts · evidence/premortem.md"
        />
      );
    case 'close':
      return (
        <CallbackClosing
          brand="Wall Verdict"
          headline="See which month your wall gets wet — before you build it."
          subline="Free, in the browser, with the method and its limits stated."
          delta={{
            beforeLabel: 'Before',
            beforeValue: 'Guesswork behind the plasterboard',
            afterLabel: 'After',
            afterValue: 'A month, a boundary, a sourced report',
          }}
          liveUrl="https://stem-for-tomorrow.vercel.app"
          repoUrl="https://github.com/Georgefifth/wall-verdict"
          footnote="AI coding agents (Qoder CLI) assisted the build — disclosed in the Acknowledgments."
        />
      );
    default:
      return null;
  }
}

export const Demo = () => {
  const { fps } = useVideoConfig();
  return (
    <ThemeRoot theme={theme}>
      <AbsoluteFill style={{ backgroundColor: theme.bg }}>
        <Audio src={staticFile('audio/mix.m4a')} />
        {timeline.beats.map((beat) => (
          <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
            <SceneTransition durationInFrames={beat.frames}>
              <BeatView beat={beat} />
            </SceneTransition>
          </Sequence>
        ))}
        <CaptionBar captions={timeline.captions} fps={fps} mode="slim-bottom" />
      </AbsoluteFill>
    </ThemeRoot>
  );
};

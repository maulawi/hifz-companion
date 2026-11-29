import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {MakhrajProps} from '../MakhrajLab';
import {Paper} from './kit';
import {SceneAlphabet, SceneCTA, SceneHeritage, SceneReveal, SceneSteps, SceneTheory3D, SceneTract} from './scenes';
import {MS_MUSIC, MS_SFX} from './sound';
import {MS_DURATION} from './theme';

/**
 * Makhraj Lab — Malay version (Bahasa Melayu). Bright editorial-kinetic style,
 * landscape and vertical. The supplied Malay voice-over is the master clock.
 */
export const MakhrajLabMS: React.FC<MakhrajProps> = ({url = '', music = true, sfx = true, voiceover = true}) => (
  <AbsoluteFill>
    <Paper />
    <SceneAlphabet />
    <SceneTract />
    <SceneReveal />
    <SceneTheory3D />
    <SceneSteps />
    <SceneHeritage />
    <SceneCTA url={url} />

    {voiceover ? <Audio src={staticFile('audio/makhraj/makhraj-voiceover-ms.mp3')} volume={1} /> : null}
    {music ? <Audio src={staticFile(MS_MUSIC.src)} volume={(f) => MS_MUSIC.volume(f)} /> : null}
    {sfx
      ? MS_SFX.map((c, i) => (
          <Sequence key={i} from={c.frame} durationInFrames={Math.min(180, MS_DURATION - c.frame)} name={`sfx ${c.sfx}`}>
            <Audio src={staticFile(`audio/sfx/${c.sfx}.wav`)} volume={c.volume} />
          </Sequence>
        ))
      : null}
  </AbsoluteFill>
);

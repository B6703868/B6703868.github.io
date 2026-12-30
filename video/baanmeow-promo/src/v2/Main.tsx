import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {s} from '../components/anim';
import {AT, SceneId, SFX, TOTAL, VO, VOICE} from './timeline';
import durations from './vo-durations.json';
import {Enter, VoCaps} from './ui';
import {Hook, Problem} from './Intro';
import {Brand, Free, Link, Read, Todo} from './Demos';
import {CatBreak, End, Reward} from './Outro';

const SCENES: {id: SceneId; C: React.FC; enter?: React.ComponentProps<typeof Enter>['kind']}[] = [
  {id: 'hook', C: Hook},
  {id: 'problem', C: Problem},
  {id: 'todo', C: Todo, enter: 'paper'},
  {id: 'free', C: Free, enter: 'whip'},
  {id: 'link', C: Link, enter: 'zoom'},
  {id: 'cat', C: CatBreak},
  {id: 'read', C: Read, enter: 'iris'},
  {id: 'brand', C: Brand, enter: 'drop'},
  {id: 'reward', C: Reward, enter: 'whip'},
  {id: 'end', C: End, enter: 'zoom'},
];
export const sceneRange = (i: number) => {
  const from = s(AT[SCENES[i].id]);
  return {from, len: (i + 1 < SCENES.length ? s(AT[SCENES[i + 1].id]) : s(TOTAL)) - from};
};

/** ระดับเพลง: หรี่ลงตอนมีเสียงพากย์ (ไล่ 0.2 วิ) */
const spoken = (sec: number) => {
  let k = 0;
  for (const [id, at] of VOICE ? VO : []) {
    const gap = Math.max(at - sec, sec - at - (durations as Record<string, number>)[id], 0);
    k = Math.max(k, 1 - gap / 0.2);
  }
  return k;
};

export const MainV2: React.FC = () => (
  <AbsoluteFill style={{background: '#FBF6EF'}}>
    {SCENES.map((sc, i) => {
      const {from, len} = sceneRange(i);
      const next = SCENES[i + 1];
      // ฉากก่อนหน้าค้างไว้ใต้ทรานซิชันของฉากถัดไป 14 เฟรม
      return (
        <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={len + (next?.enter ? 14 : 0)}>
          {sc.enter ? <Enter kind={sc.enter}><sc.C /></Enter> : <sc.C />}
        </Sequence>
      );
    })}
    <VoCaps />
    <Audio src={staticFile('v2/audio/music.wav')} volume={(f) => 0.55 - 0.33 * spoken(f / 60)} />
    {VOICE && VO.map(([id, at]) => <Sequence key={id} name={`vo-${id}`} from={s(at)}><Audio src={staticFile(`v2/vo/${id}.wav`)} /></Sequence>)}
    {SFX.map(([at, name, vol], i) => (
      <Sequence key={i} name={`sfx-${name}`} from={s(at)}><Audio src={staticFile(`v2/audio/sfx/${name}.wav`)} volume={vol * (spoken(at) > 0.5 ? 0.45 : 0.72)} /></Sequence>
    ))}
  </AbsoluteFill>
);

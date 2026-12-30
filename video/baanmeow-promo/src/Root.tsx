import React from 'react';
import {Composition, Folder} from 'remotion';
import './fonts';
import {Main, VIEWS} from './Main';
import {FPS, SCENES, TOTAL_SECONDS} from './content';

export const Root: React.FC = () => (
  <>
    <Composition id="BaanMeowPromo" component={Main} durationInFrames={TOTAL_SECONDS * FPS} fps={FPS} width={1080} height={1920} />
    <Folder name="scenes">
      {SCENES.map((sc) => (
        <Composition key={sc.id} id={`scene-${sc.id}`} component={VIEWS[sc.id]} durationInFrames={sc.seconds * FPS} fps={FPS} width={1080} height={1920} />
      ))}
    </Folder>
  </>
);

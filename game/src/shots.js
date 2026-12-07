// The screenshot scenes behind ?shot=start|play|lit|end. Each one plays the real
// rules forward from a fresh night with scripted clicks — oil into the lamp, the
// key into the cupboard, matches out of it, a flame, the climb — so every frame
// is one a player could really reach, and the same seed always gives the same
// frame. start shows the cottage as Edda finds it; play shows the puzzle half
// solved; lit shows the lamp burning; end shows the beam and the saved ship.
import { SCREEN_END, SCREEN_PLAY } from './world.js';

const LAMP = [603, 389];
const CUPBOARD = [982, 314];
const DOOR = [1194, 364];

const SCRIPTS = {
  start: [],
  play: [
    { item: 'oilcan', click: LAMP },
    { item: 'key', click: CUPBOARD },
    { click: CUPBOARD },
  ],
  lit: [
    { item: 'oilcan', click: LAMP },
    { item: 'key', click: CUPBOARD },
    { click: CUPBOARD },
    { item: 'matches', click: LAMP },
  ],
  end: [
    { item: 'oilcan', click: LAMP },
    { item: 'key', click: CUPBOARD },
    { click: CUPBOARD },
    { item: 'matches', click: LAMP },
    { click: DOOR },
  ],
};

/** Stage `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  const script = SCRIPTS[name] ?? SCRIPTS.start;
  world.stageForShot(script);
  const ended = world.state.screen === SCREEN_END;
  return { screen: ended ? SCREEN_END : SCREEN_PLAY };
}

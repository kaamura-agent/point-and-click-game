// The night itself: Edda's position and walk, the lamp and cupboard states, the
// inventory, the dialogue line, and the storm. Clicking a hotspot walks Edda to it
// and only then does the work — she never teleports. Using an item on a hotspot
// only works where the story says it should: oil goes in the lamp, the key opens
// the cupboard, matches light an oiled lamp. Anything else is refused in words.
import { DIALOGUE_Y, FLOOR_Y, HOTSPOTS, ITEMS, LINES, STEP, VIEW, WALK_SPEED } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// What one step can report, so the loop can announce and the autopilot can react.
export const EVENT_ARRIVED = 1;
export const EVENT_ENDED = 2;

const RAINDROPS = 90;

/** A fresh night: oil can and brass key already in Edda's pockets. */
export function createWorld(random) {
  const state = {
    random,
    time: 0,
    screen: SCREEN_TITLE,
    edda: { x: 640, y: FLOOR_Y, targetX: 640, walking: false, facing: 1, bob: 0 },
    lamp: 'dry', // dry -> oiled -> lit
    cupboard: 'locked', // locked -> unlocked -> open
    matchesTaken: false,
    inventory: [ITEMS.oilcan.id, ITEMS.key.id],
    selected: null, // inventory id, or null for plain looking
    dialogue: { speaker: 'Edda', text: LINES.intro },
    pending: null, // { kind: 'hotspot'|'floor', id, x } waiting for Edda to arrive
    ended: false,
    flash: 0, // lightning brightness, 0..1
    flashTimer: 4,
    beamAngle: -0.5,
    rain: [],
    hover: null,
  };
  for (let i = 0; i < RAINDROPS; i += 1) {
    state.rain.push({
      x: random.range(0, VIEW.width),
      y: random.range(0, VIEW.height),
      speed: random.range(420, 700),
      lean: random.range(0.12, 0.22),
      len: random.range(10, 22),
    });
  }
  return { state, reset, step, clickAt, hotspotAt, selectItem, stageForShot };
  function reset() {
    const fresh = createWorld(random);
    Object.assign(state, fresh.state);
    state.rain = fresh.state.rain;
  }

  // ---- clicking -----------------------------------------------------------
  function hotspotAt(x, y) {
    if (y > DIALOGUE_Y) return null;
    for (const key of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[key];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** A click in scene space: a hotspot queues a walk-and-act, bare floor just walks. */
  function clickAt(x, y) {
    if (state.ended || state.screen !== SCREEN_PLAY) return;
    const hot = hotspotAt(x, y);
    if (hot) {
      state.pending = { kind: 'hotspot', id: hot.id };
      walkTo(hot.standX);
    } else if (y < DIALOGUE_Y) {
      state.pending = { kind: 'floor', x: Math.max(60, Math.min(VIEW.width - 60, x)) };
      walkTo(state.pending.x);
    }
  }

  function walkTo(x) {
    state.edda.targetX = x;
    state.edda.walking = true;
    state.edda.facing = x >= state.edda.x ? 1 : -1;
  }

  function selectItem(id) {
    state.selected = state.selected === id ? null : id;
  }

  // ---- the puzzle, run when Edda arrives ----------------------------------
  function actOn(hot) {
    const used = state.selected;
    state.selected = null;
    switch (hot.id) {
      case 'lamp': {
        if (used === ITEMS.oilcan.id) {
          if (state.lamp === 'dry') { state.lamp = 'oiled'; say(LINES.lampOiled); }
          else say(LINES.lampLitAgain);
        } else if (used === ITEMS.matches.id) {
          if (state.lamp === 'dry') say(LINES.needOilFirst);
          else if (state.lamp === 'oiled') { state.lamp = 'lit'; say(LINES.lampLit); }
          else say(LINES.lampLitAgain);
        } else if (used) say(LINES.wrongItem);
        else if (state.lamp === 'dry') say(LINES.lampDry);
        else if (state.lamp === 'oiled') say(LINES.needMatchesFirst);
        else say(LINES.lampLitAgain);
        break;
      }
      case 'cupboard': {
        if (used === ITEMS.key.id) {
          if (state.cupboard === 'locked') {
            state.cupboard = 'unlocked';
            say(LINES.cupboardUnlocked);
          } else say(LINES.cupboardOpen);
        } else if (used) say(LINES.wrongItem);
        else if (state.cupboard === 'locked') say(LINES.cupboardKeyFirst);
        else if (state.cupboard === 'unlocked') {
          state.cupboard = 'open';
          state.matchesTaken = true;
          state.inventory.push(ITEMS.matches.id);
          say(LINES.cupboardUnlocked);
        } else say(LINES.cupboardOpen);
        break;
      }
      case 'door': {
        if (state.lamp === 'lit') {
          state.ended = true;
          state.screen = SCREEN_END;
          say(LINES.ending, 'Edda');
        } else say(LINES.doorDark);
        break;
      }
      case 'window': say(state.ended ? LINES.windowSaved : LINES.windowStorm); break;
      case 'cat': {
        if (state.lamp === 'lit') say(LINES.catLit, 'Salt');
        else if (state.lamp === 'oiled') say(LINES.catOiled, 'Salt');
        else say(LINES.catEarly, 'Salt');
        break;
      }
      case 'stove': say(state.lamp === 'lit' ? LINES.stoveLit : LINES.stoveCold); break;
      default: break;
    }
  }

  function say(text, speaker = 'Edda') {
    state.dialogue = { speaker, text };
  }

  // ---- stepping ------------------------------------------------------------
  function step(dt) {
    state.time += dt;
    let events = 0;
    // Rain falls and loops; lightning strikes on its own clock.
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      drop.x += drop.speed * drop.lean * dt;
      if (drop.y > VIEW.height) {
        drop.y = -20;
        drop.x = state.random.range(-40, VIEW.width);
      }
    }
    state.flashTimer -= dt;
    if (state.flashTimer <= 0) {
      state.flash = 0.85;
      state.flashTimer = state.random.range(5, 11);
    }
    state.flash = Math.max(0, state.flash - dt * 1.4);
    if (state.screen === SCREEN_END) {
      state.beamAngle += dt * 0.45;
      return events;
    }
    // Edda walks toward her target; arrival fires whatever she was sent to do.
    const e = state.edda;
    if (e.walking) {
      const distance = e.targetX - e.x;
      const stride = WALK_SPEED * dt;
      e.bob += dt * 11;
      if (Math.abs(distance) <= stride) {
        e.x = e.targetX;
        e.walking = false;
        e.bob = 0;
        events |= EVENT_ARRIVED;
        const job = state.pending;
        state.pending = null;
        if (job && job.kind === 'hotspot') actOn(HOTSPOTS[job.id]);
      } else {
        e.x += Math.sign(distance) * stride;
        e.facing = Math.sign(distance);
      }
    }
    return events;
  }

  // ---- deterministic scenes for screenshots --------------------------------
  // Runs the real rules forward with scripted clicks, so a shot is a frame a
  // player could really reach. `script` is a list of { wait, click, item } steps.
  function stageForShot(script) {
    reset();
    state.screen = SCREEN_PLAY;
    const queue = [...script];
    let idle = 0;
    for (let i = 0; i < 60 * 240 && (queue.length > 0 || state.pending || state.edda.walking); i += 1) {
      step(STEP);
      if (!state.pending && !state.edda.walking) {
        idle += 1;
        const next = queue[0];
        if (next && idle >= (next.wait ?? 30)) {
          queue.shift();
          idle = 0;
          if (next.item) selectItem(next.item);
          if (next.click) clickAt(next.click[0], next.click[1]);
        }
      } else idle = 0;
    }
    return state;
  }
}

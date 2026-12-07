// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play, and the ending outside.
//
// ?seed=N fixes the storm. ?shot=start|play|lit|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot. ?selftest=1 plays the whole night with scripted clicks and
// writes the result into #status, so a headless run can prove the puzzle solves.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// Exposed for headless playtests and debugging: the live world state.
window.__world = world;

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// Plays the night end to end with the same clicks a player would make, then
// reports every step: the puzzle is only done when the ending screen is reached.
function runSelftest() {
  world.state.screen = SCREEN_PLAY;
  const checks = [];
  const click = (x, y) => world.clickAt(x, y);
  const use = (item, x, y) => {
    world.selectItem(item);
    click(x, y);
  };
  const settle = () => {
    for (let i = 0; i < 60 * 20; i += 1) {
      world.step(STEP);
      if (!world.state.pending && !world.state.edda.walking) break;
    }
  };
  use('oilcan', 603, 389);
  settle();
  checks.push(['oil poured', world.state.lamp === 'oiled']);
  click(982, 314);
  settle();
  checks.push(['cupboard stays locked without key', world.state.cupboard === 'locked']);
  use('key', 982, 314);
  settle();
  checks.push(['cupboard unlocked with key', world.state.cupboard === 'unlocked']);
  click(982, 314);
  settle();
  checks.push(['matches taken', world.state.matchesTaken && world.state.inventory.includes('matches')]);
  use('matches', 603, 389);
  settle();
  checks.push(['lamp lit', world.state.lamp === 'lit']);
  click(1194, 364);
  settle();
  checks.push(['ending reached', world.state.screen === SCREEN_END && world.state.ended]);
  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  const result = {
    ok: failed.length === 0,
    seed,
    checks: Object.fromEntries(checks),
    failed,
    dialogue: world.state.dialogue.text,
    inventory: world.state.inventory,
  };
  status.textContent = `SELFTEST ${JSON.stringify(result)}`;
  document.title = result.ok ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  window.__shotReady = true;
  renderer.draw(world.state, world.state.screen, null);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    world.state.screen = SCREEN_PLAY;
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp and climb the tower before the Meridian reaches the rocks.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_END) {
        world.reset();
        world.state.screen = SCREEN_PLAY;
        screen = SCREEN_PLAY;
        announce('Playing. Light the lamp and climb the tower before the Meridian reaches the rocks.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      if (world.state.screen === SCREEN_END) screen = SCREEN_END;
    } else {
      // The title screen still lets the storm move behind the words.
      world.step(STEP);
      accumulator = 0;
    }
    renderer.draw(world.state, screen, input.mouse);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) accumulator = 0;
  });

  announce('The Last Light. Click to begin the night.');
  requestAnimationFrame(frame);
}

if (selftest) runSelftest();
else if (shot) runShot(shot);
else runGame();

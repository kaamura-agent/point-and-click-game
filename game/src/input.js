// Pointer and keyboard: where the mouse is in scene space, which hotspot it
// hovers (so the cursor can say what will answer), and which pocket is picked.
// Clicks in the inventory strip pick an item; clicks in the scene walk Edda.
import { INVENTORY_Y, VIEW } from './config.js';
import { SCREEN_END, SCREEN_PLAY } from './world.js';

export const ACTION_CONFIRM = 1;

export function createInput(canvas, world, hooks) {
  const mouse = { x: -1, y: -1, inside: false };
  let actions = 0;

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY_Y) return -1;
    const state = world.state;
    for (let i = 0; i < state.inventory.length; i += 1) {
      const sx = 120 + i * 92;
      if (x >= sx && x <= sx + 76 && y >= INVENTORY_Y + 10 && y <= INVENTORY_Y + 62) return i;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    const state = world.state;
    if (state.screen === SCREEN_PLAY && !state.ended) {
      const hot = world.hotspotAt(p.x, p.y);
      state.hover = hot;
      canvas.style.cursor = inventorySlotAt(p.x, p.y) >= 0 || hot ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    world.state.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(event);
    const state = world.state;
    if (state.screen === SCREEN_END) {
      actions |= ACTION_CONFIRM;
      return;
    }
    if (state.screen !== SCREEN_PLAY) {
      actions |= ACTION_CONFIRM;
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      world.selectItem(state.inventory[slot]);
      return;
    }
    world.clickAt(p.x, p.y);
  });

  document.addEventListener('keydown', (event) => {
    const state = world.state;
    if (event.key === 'Escape') {
      state.selected = null;
      return;
    }
    if (event.key >= '1' && event.key <= '3') {
      const index = Number(event.key) - 1;
      if (index < state.inventory.length) world.selectItem(state.inventory[index]);
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      actions |= ACTION_CONFIRM;
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.screen === SCREEN_END) {
      actions |= ACTION_CONFIRM;
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { mouse, takeActions };
}

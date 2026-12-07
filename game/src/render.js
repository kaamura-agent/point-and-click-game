// The painter: everything is drawn in canvas 2D, no images, no fonts loaded from
// anywhere. A warm cottage against a cold storm — gradients, plank lines and
// layered shapes give the scene its painted look. One function per thing drawn,
// so the picture stays readable at a glance when the screenshots are shrunk.
import { DIALOGUE_Y, FLOOR_Y, HOTSPOTS, INVENTORY_Y, ITEMS, LINES, PALETTE, VIEW } from './config.js';
import { SCREEN_END, SCREEN_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };

  function resize() {
    const w = canvas.clientWidth || VIEW.width;
    const h = canvas.clientHeight || VIEW.height;
    canvas.width = Math.round(w * window.devicePixelRatio);
    canvas.height = Math.round(h * window.devicePixelRatio);
    scale.x = canvas.width / VIEW.width;
    scale.y = canvas.height / VIEW.height;
  }

  function draw(state, screen, mouse) {
    // The canvas starts at 300x150 until sized: re-fit whenever the element or
    // the pixel ratio changed, so the scene always fills the window exactly.
    const wantW = Math.round((canvas.clientWidth || VIEW.width) * window.devicePixelRatio);
    const wantH = Math.round((canvas.clientHeight || VIEW.height) * window.devicePixelRatio);
    if (canvas.width !== wantW || canvas.height !== wantH) resize();
    ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
    if (screen === SCREEN_END) drawEnding(state);
    else drawCottage(state, screen, mouse);
  }

  // ---- the cottage ---------------------------------------------------------
  function drawCottage(state, screen, mouse) {
    drawWall(state);
    drawWindow(state);
    drawChart();
    drawCupboard(state);
    drawDoor(state);
    drawStove(state);
    drawCat(state);
    drawTable(state);
    drawLamp(state);
    drawRug();
    drawEdda(state);
    if (screen === SCREEN_TITLE) drawTitle();
    else {
      drawHover(state, mouse);
      drawDialogue(state);
      drawInventory(state);
    }
  }

  function drawWall(state) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    g.addColorStop(0, PALETTE.wallTop);
    g.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
    // Plank seams and knots, faint so the wall reads as wood, not flat colour.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 46; y < FLOOR_Y; y += 46) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (const [x, y, r] of [[700, 120, 7], [420, 260, 5], [1080, 90, 6], [180, 470, 5]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Floor: wide planks running away from the viewer.
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.height);
    fg.addColorStop(0, PALETTE.floorTop);
    fg.addColorStop(1, PALETTE.floorBottom);
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i <= 8; i += 1) {
      const x = (i / 8) * VIEW.width;
      ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x + (i - 4) * 14, VIEW.height); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, FLOOR_Y); ctx.lineTo(VIEW.width, FLOOR_Y); ctx.stroke();
    // Warm light from the lamp, once it burns.
    if (state.lamp === 'lit') {
      const glow = ctx.createRadialGradient(603, 380, 20, 603, 380, 420);
      glow.addColorStop(0, 'rgba(255,180,70,0.28)');
      glow.addColorStop(1, 'rgba(255,180,70,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    }
  }

  function drawWindow(state) {
    const w = HOTSPOTS.window;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + w.h);
    ctx.lineTo(w.x, w.y + 40);
    ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 34, w.x + w.w, w.y + 40);
    ctx.lineTo(w.x + w.w, w.y + w.h);
    ctx.closePath();
    ctx.clip();
    // Night sky, moon, sea.
    const sky = ctx.createLinearGradient(0, w.y, 0, w.y + 150);
    sky.addColorStop(0, PALETTE.nightSky);
    sky.addColorStop(1, '#1d3550');
    ctx.fillStyle = sky;
    ctx.fillRect(w.x, w.y, w.w, 170);
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath(); ctx.arc(w.x + 196, w.y + 42, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,238,245,0.25)';
    ctx.beginPath(); ctx.arc(w.x + 186, w.y + 36, 26, 0, Math.PI * 2); ctx.fill();
    const sea = ctx.createLinearGradient(0, w.y + 150, 0, w.y + w.h);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.seaDark);
    ctx.fillStyle = sea;
    ctx.fillRect(w.x, w.y + 150, w.w, w.h - 150);
    // Wave crests.
    ctx.strokeStyle = 'rgba(190,215,230,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const wy = w.y + 176 + i * 34;
      const phase = (state.time * 22 + i * 47) % 90;
      ctx.beginPath();
      for (let x = w.x - 20; x <= w.x + w.w + 20; x += 10) {
        const y = wy + Math.sin((x + phase) / 34) * 5;
        if (x === w.x - 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // The Meridian, far out, fighting the rocks — or turning away at the end.
    const shipX = state.lamp === 'lit' ? w.x + 128 : w.x + 108;
    const shipY = w.y + 214;
    ctx.fillStyle = '#0a0f16';
    ctx.beginPath();
    ctx.moveTo(shipX - 34, shipY); ctx.lineTo(shipX + 34, shipY);
    ctx.lineTo(shipX + 24, shipY + 12); ctx.lineTo(shipX - 24, shipY + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(shipX - 4, shipY - 26, 3, 26);
    ctx.fillRect(shipX + 8, shipY - 18, 3, 18);
    // Rain, streaking past the glass.
    ctx.strokeStyle = 'rgba(157,184,204,0.55)';
    ctx.lineWidth = 1.5;
    for (const drop of state.rain) {
      if (drop.x < w.x || drop.x > w.x + w.w || drop.y < w.y || drop.y > w.y + w.h) continue;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.len * drop.lean, drop.y + drop.len);
      ctx.stroke();
    }
    ctx.restore();
    // Frame, mullions and sill.
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + w.h); ctx.lineTo(w.x, w.y + 40);
    ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 34, w.x + w.w, w.y + 40);
    ctx.lineTo(w.x + w.w, w.y + w.h);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(w.x + w.w / 2, w.y + 6); ctx.lineTo(w.x + w.w / 2, w.y + w.h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w.x, w.y + 150); ctx.lineTo(w.x + w.w, w.y + 150); ctx.stroke();
    ctx.fillStyle = '#6b4e26';
    ctx.fillRect(w.x - 12, w.y + w.h, w.w + 24, 14);
    // Lightning wash over the whole room.
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(210,225,255,${(state.flash * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    }
  }

  function drawChart() {
    // A framed coast chart: the Meridian's route, inked in.
    ctx.fillStyle = '#3a2a16';
    ctx.fillRect(648, 96, 150, 104);
    ctx.fillStyle = '#e9dcc0';
    ctx.fillRect(656, 104, 134, 88);
    ctx.strokeStyle = '#5d4a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(660, 178); ctx.quadraticCurveTo(700, 130, 786, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(660, 186); ctx.quadraticCurveTo(720, 160, 786, 172);
    ctx.stroke();
    ctx.fillStyle = '#8a2f23';
    ctx.beginPath(); ctx.arc(700, 152, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a16';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('The Meridian', 664, 122);
  }

  function drawCupboard(state) {
    const c = HOTSPOTS.cupboard;
    const g = ctx.createLinearGradient(c.x, 0, c.x + c.w, 0);
    g.addColorStop(0, '#4a3018');
    g.addColorStop(0.5, '#5d3d1e');
    g.addColorStop(1, '#3a2410');
    ctx.fillStyle = g;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 3;
    ctx.strokeRect(c.x, c.y, c.w, c.h);
    ctx.beginPath(); ctx.moveTo(c.x + c.w / 2, c.y + 8); ctx.lineTo(c.x + c.w / 2, c.y + c.h - 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1.5;
    for (let y = c.y + 60; y < c.y + c.h; y += 60) {
      ctx.beginPath(); ctx.moveTo(c.x + 8, y); ctx.lineTo(c.x + c.w - 8, y); ctx.stroke();
    }
    // Brass handles, and the padlock while it is locked.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(c.x + c.w / 2 - 14, c.y + 250, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c.x + c.w / 2 + 14, c.y + 250, 6, 0, Math.PI * 2); ctx.fill();
    if (state.cupboard === 'locked') {
      ctx.fillStyle = '#c8b060';
      ctx.fillRect(c.x + c.w / 2 - 12, c.y + 236, 24, 20);
      ctx.strokeStyle = '#c8b060';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 236, 9, Math.PI, 0); ctx.stroke();
    }
    if (state.cupboard === 'open') {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(c.x + 14, c.y + 14, c.w / 2 - 22, c.h - 28);
      ctx.fillStyle = '#c8b060';
      ctx.fillRect(c.x + 30, c.y + 300, 40, 26);
    }
    ctx.fillStyle = '#c9b48a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('CUPBOARD', c.x + 52, c.y - 12);
  }

  function drawDoor(state) {
    const d = HOTSPOTS.door;
    const g = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
    g.addColorStop(0, '#3d2712');
    g.addColorStop(1, '#2a1a0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h);
    ctx.lineTo(d.x, d.y + 30);
    ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 22, d.x + d.w, d.y + 30);
    ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      const x = d.x + (i / 4) * d.w;
      ctx.beginPath(); ctx.moveTo(x, d.y + 10); ctx.lineTo(x, d.y + d.h); ctx.stroke();
    }
    // A round window in the door: black stairs, or lamplight when it burns.
    ctx.fillStyle = state.lamp === 'lit' ? '#ffcf7a' : '#05070c';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 110, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 110, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(d.x + 22, d.y + 300, 7, 0, Math.PI * 2); ctx.fill();
  }

  function drawStove(state) {
    const s = HOTSPOTS.stove;
    ctx.fillStyle = '#151312';
    ctx.fillRect(s.x + 18, s.y + 40, 130, 130);
    ctx.fillStyle = '#232020';
    ctx.fillRect(s.x + 18, s.y + 40, 130, 18);
    ctx.fillStyle = '#0c0a0a';
    ctx.fillRect(s.x + 60, s.y - 90, 46, 96);
    // Embers behind the grate.
    const ember = 0.55 + Math.sin(state.time * 3) * 0.2;
    ctx.fillStyle = `rgba(255,110,30,${ember.toFixed(2)})`;
    ctx.fillRect(s.x + 48, s.y + 96, 70, 40);
    ctx.strokeStyle = '#3a3633';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.moveTo(s.x + 48, s.y + 104 + i * 10); ctx.lineTo(s.x + 118, s.y + 104 + i * 10); ctx.stroke();
    }
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(s.x + 8, s.y + 170, 150, 14);
  }

  function drawCat(state) {
    const c = HOTSPOTS.cat;
    const x = c.x + 66;
    const y = c.y + 44;
    const breathe = Math.sin(state.time * 1.6) * 2;
    // A curled orange tabby: body, head, ears, tail, stripes.
    ctx.fillStyle = '#c97b2e';
    ctx.beginPath(); ctx.ellipse(x, y, 58, 26 + breathe, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 52, y - 6, 22, 15, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 36, y - 18); ctx.lineTo(x + 42, y - 34); ctx.lineTo(x + 52, y - 20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 56, y - 20); ctx.lineTo(x + 64, y - 34); ctx.lineTo(x + 70, y - 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5420';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + i * 16, y - 20); ctx.lineTo(x + i * 16, y - 2); ctx.stroke();
    }
    ctx.strokeStyle = '#c97b2e';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x - 44, y + 8, 22, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
    ctx.fillStyle = '#1c1206';
    ctx.beginPath(); ctx.arc(x + 58, y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
    // Her ear flicks now and then: she is listening, and she remembers.
    if ((state.time % 7) < 0.35) {
      ctx.fillStyle = '#c97b2e';
      ctx.beginPath(); ctx.moveTo(x + 36, y - 18); ctx.lineTo(x + 46, y - 40); ctx.lineTo(x + 54, y - 20); ctx.closePath(); ctx.fill();
    }
  }

  function drawTable(state) {
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(452, 452, 320, 16);
    ctx.fillStyle = '#33200e';
    ctx.fillRect(470, 468, 14, 92);
    ctx.fillRect(740, 468, 14, 92);
    ctx.fillStyle = '#6b4e26';
    ctx.fillRect(452, 452, 320, 5);
    // A chipped mug and the logbook, so the table is lived-in.
    ctx.fillStyle = '#7a4a2a';
    ctx.fillRect(700, 420, 30, 32);
    ctx.fillStyle = '#e9dcc0';
    ctx.fillRect(492, 432, 52, 20);
    ctx.strokeStyle = '#5d4a2a';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(498, 440); ctx.lineTo(538, 440); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(498, 446); ctx.lineTo(530, 446); ctx.stroke();
  }

  function drawLamp(state) {
    const x = 603;
    const y = 452;
    // Brass base, glass chimney, and the flame when it burns.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath(); ctx.ellipse(x, y, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
    const body = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    body.addColorStop(0, PALETTE.brassDark);
    body.addColorStop(0.5, PALETTE.brass);
    body.addColorStop(1, PALETTE.brassDark);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(x, y - 22, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(220,235,245,0.5)';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 46); ctx.lineTo(x - 8, y - 86);
    ctx.lineTo(x + 8, y - 86); ctx.lineTo(x + 12, y - 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (state.lamp === 'lit') {
      const flicker = Math.sin(state.time * 9) * 2 + Math.sin(state.time * 23) * 1.2;
      const glow = ctx.createRadialGradient(x, y - 66, 4, x, y - 66, 70);
      glow.addColorStop(0, 'rgba(255,190,90,0.55)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y - 66, 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(x, y - 92 + flicker);
      ctx.quadraticCurveTo(x + 9, y - 70, x, y - 56);
      ctx.quadraticCurveTo(x - 9, y - 70, x, y - 92 + flicker);
      ctx.fill();
      ctx.fillStyle = PALETTE.flameCore;
      ctx.beginPath(); ctx.ellipse(x, y - 66, 4.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    } else if (state.lamp === 'oiled') {
      ctx.fillStyle = 'rgba(20,14,4,0.85)';
      ctx.beginPath(); ctx.ellipse(x, y - 40, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawRug() {
    ctx.fillStyle = '#5d2320';
    ctx.beginPath(); ctx.ellipse(640, 640, 260, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(640, 640, 220, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(640, 640, 150, 13, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function drawEdda(state) {
    const e = state.edda;
    const bob = e.walking ? Math.abs(Math.sin(e.bob)) * 4 : Math.sin(state.time * 1.6) * 1.5;
    const x = e.x;
    const y = e.y - bob;
    const dir = e.facing;
    const swing = e.walking ? Math.sin(e.bob) * 10 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    // Legs, swinging as she walks.
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(-14 + swing, -34, 11, 34);
    ctx.fillRect(3 - swing, -34, 11, 34);
    // Oilskin coat, belted, with a red scarf: her silhouette at a glance.
    const coat = ctx.createLinearGradient(0, -150, 0, -30);
    coat.addColorStop(0, '#2e4a44');
    coat.addColorStop(1, '#1d2f2b');
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-20, -32); ctx.lineTo(-30, -108); ctx.lineTo(-18, -146);
    ctx.lineTo(18, -146); ctx.lineTo(30, -108); ctx.lineTo(20, -32);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-22, -78, 44, 8);
    ctx.beginPath(); ctx.moveTo(14, -78); ctx.lineTo(30, -58); ctx.lineTo(22, -54); ctx.lineTo(12, -72); ctx.closePath(); ctx.fill();
    // Arms: one swinging, one holding her skirt of the coat.
    ctx.fillStyle = '#243d37';
    ctx.fillRect(-30, -138 + swing * 0.4, 10, 52);
    ctx.fillRect(20, -138 - swing * 0.4, 10, 52);
    // Head, cap and the face that has watched this sea for forty years.
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath(); ctx.arc(0, -164, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e4a44';
    ctx.beginPath(); ctx.arc(0, -170, 17, Math.PI, 0); ctx.fill();
    ctx.fillRect(-19, -172, 40, 6);
    ctx.fillStyle = '#1c1206';
    ctx.beginPath(); ctx.arc(7, -164, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(2, -152); ctx.lineTo(10, -152); ctx.stroke();
    ctx.restore();
  }

  // ---- interface -------------------------------------------------------------
  function drawHover(state, mouse) {
    if (!mouse || state.screen !== 'play') return;
    const hot = state.hover;
    if (!hot) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,205,110,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(hot.x - 6, hot.y - 6, hot.w + 12, hot.h + 12);
    ctx.restore();
    const label = state.selected
      ? `Use ${ITEMS[state.selected].name} on ${hot.label}`
      : `${hot.verb} ${hot.label}`;
    ctx.font = 'bold 16px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(VIEW.width - tw - 28, mouse.x + 16));
    const ly = Math.max(8, mouse.y - 34);
    ctx.fillStyle = 'rgba(20,12,4,0.88)';
    ctx.fillRect(lx, ly, tw + 20, 26);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx, ly, tw + 20, 26);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, lx + 10, ly + 18);
  }

  function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
    return lines.slice(0, 2);
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, DIALOGUE_Y, VIEW.width, INVENTORY_Y - DIALOGUE_Y);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, DIALOGUE_Y); ctx.lineTo(VIEW.width, DIALOGUE_Y); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(state.dialogue.speaker, 24, DIALOGUE_Y + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px Georgia, serif';
    const lines = wrapText(state.dialogue.text, VIEW.width - 48);
    lines.forEach((line, i) => ctx.fillText(line, 24, DIALOGUE_Y + 52 + i * 24));
  }

  function drawInventory(state) {
    ctx.fillStyle = '#14100a';
    ctx.fillRect(0, INVENTORY_Y, VIEW.width, VIEW.height - INVENTORY_Y);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, INVENTORY_Y); ctx.lineTo(VIEW.width, INVENTORY_Y); ctx.stroke();
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('POCKETS', 24, INVENTORY_Y + 44);
    state.inventory.forEach((id, i) => {
      const x = 120 + i * 92;
      const y = INVENTORY_Y + 10;
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#3d2c12' : '#241a0e';
      ctx.fillRect(x, y, 76, 52);
      ctx.strokeStyle = selected ? PALETTE.flame : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      ctx.strokeRect(x, y, 76, 52);
      drawItemIcon(id, x + 24, y + 16);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + 38, y + 46);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Click a pocket, then click where to use it. 1 / 2 / 3 pick a pocket.', 560, INVENTORY_Y + 44);
  }

  function drawItemIcon(id, x, y) {
    if (id === 'oilcan') {
      ctx.fillStyle = '#8a8f96';
      ctx.fillRect(x - 2, y - 8, 22, 18);
      ctx.fillStyle = '#5d6167';
      ctx.fillRect(x + 16, y - 14, 12, 5);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(x + 4, y - 4, 8, 8);
    } else if (id === 'key') {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x + 4, y - 2, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 11, y - 2); ctx.lineTo(x + 26, y - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 22, y - 2); ctx.lineTo(x + 22, y + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 26, y - 2); ctx.lineTo(x + 26, y + 4); ctx.stroke();
    } else if (id === 'matches') {
      ctx.fillStyle = '#7a3a22';
      ctx.fillRect(x, y - 10, 24, 18);
      ctx.fillStyle = '#e9dcc0';
      ctx.fillRect(x + 3, y - 13, 3, 14);
      ctx.fillRect(x + 10, y - 13, 3, 14);
      ctx.fillRect(x + 17, y - 13, 3, 14);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(x + 2, y - 16, 5, 4);
      ctx.fillRect(x + 9, y - 16, 5, 4);
      ctx.fillRect(x + 16, y - 16, 5, 4);
    }
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(8,6,3,0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LAST LIGHT', VIEW.width / 2, 250);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A lighthouse keeper, one storm, and a lamp that must burn.', VIEW.width / 2, 296);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px Georgia, serif';
    ctx.fillText(LINES.titleHint, VIEW.width / 2, 360);
    ctx.textAlign = 'left';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('Click a place and Edda walks there. Click a pocket, then click where to use it.', 340, 400);
  }

  // ---- the ending: outside, the beam and the ship -----------------------------
  function drawEnding(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#060d18');
    sky.addColorStop(1, '#14273e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, 460);
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath(); ctx.arc(1080, 90, 24, 0, Math.PI * 2); ctx.fill();
    // Sea, heaving.
    const sea = ctx.createLinearGradient(0, 420, 0, VIEW.height);
    sea.addColorStop(0, '#1d3d52');
    sea.addColorStop(1, '#081826');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 420, VIEW.width, VIEW.height - 420);
    ctx.strokeStyle = 'rgba(190,215,230,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const wy = 450 + i * 44;
      const phase = (state.time * 26 + i * 61) % 110;
      ctx.beginPath();
      for (let x = -20; x <= VIEW.width + 20; x += 10) {
        const y = wy + Math.sin((x + phase) / 40) * 6;
        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // The Meridian, turning for home.
    const shipX = 880;
    const shipY = 520;
    ctx.fillStyle = '#05090e';
    ctx.beginPath();
    ctx.moveTo(shipX - 70, shipY); ctx.lineTo(shipX + 70, shipY);
    ctx.lineTo(shipX + 52, shipY + 24); ctx.lineTo(shipX - 52, shipY + 24);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(shipX - 8, shipY - 52, 6, 52);
    ctx.fillRect(shipX + 16, shipY - 36, 6, 36);
    ctx.fillStyle = '#ffcf7a';
    ctx.beginPath(); ctx.arc(shipX - 5, shipY - 56, 4, 0, Math.PI * 2); ctx.fill();
    // The tower and its sweeping beam.
    const tx = 300;
    ctx.fillStyle = '#c9c2b2';
    ctx.beginPath();
    ctx.moveTo(tx - 55, 460); ctx.lineTo(tx - 34, 150); ctx.lineTo(tx + 34, 150); ctx.lineTo(tx + 55, 460);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a2f23';
    ctx.fillRect(tx - 44, 380, 88, 16);
    ctx.fillRect(tx - 38, 280, 76, 16);
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(tx - 34, 108, 68, 42);
    ctx.fillStyle = '#ffcf7a';
    ctx.beginPath(); ctx.arc(tx, 129, 16, 0, Math.PI * 2); ctx.fill();
    const beam = ctx.createLinearGradient(tx, 129, tx + 700, 129 + Math.sin(state.beamAngle) * 220);
    beam.addColorStop(0, 'rgba(255,210,120,0.5)');
    beam.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = beam;
    ctx.save();
    ctx.translate(tx, 129);
    ctx.rotate(Math.sin(state.beamAngle) * 0.28 - 0.1);
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(760, -110); ctx.lineTo(760, 90); ctx.lineTo(0, 12);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // The words of the ending.
    ctx.fillStyle = 'rgba(8,6,3,0.78)';
    ctx.fillRect(0, 566, VIEW.width, 154);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Edda', 24, 600);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '22px Georgia, serif';
    const lines = wrapText(LINES.ending, VIEW.width - 48);
    lines.forEach((line, i) => ctx.fillText(line, 24, 632 + i * 28));
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(LINES.endingSub, 24, 692);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click to play the night again.', 980, 600);
  }

  return { draw, resize };
}

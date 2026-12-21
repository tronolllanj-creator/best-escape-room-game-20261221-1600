import { FIELD, PALETTE, FONT, ITEMS, MOONLIGHT_SHAFT_OPACITY } from './config.js';
import { HOTSPOTS } from './world.js';

export function drawGame(ctx, state) {
  state._hits = {};
  
  // Clear canvas
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  
  if (state.screen === 'title') {
    drawRoomBackground(ctx, state);
    drawOverlayDark(ctx, 0.75);
    drawTitleScreen(ctx, state);
  } else if (state.screen === 'escaped') {
    drawEscapedScreen(ctx, state);
  } else {
    drawRoomBackground(ctx, state);
    drawRoomObjects(ctx, state);
    drawTopHud(ctx, state);
    drawMessageBanner(ctx, state);
    drawInventoryBar(ctx, state);
    
    if (state.screen === 'clock') {
      drawOverlayDark(ctx, 0.72);
      drawClockZoom(ctx, state);
    } else if (state.screen === 'safe') {
      drawOverlayDark(ctx, 0.72);
      drawSafeZoom(ctx, state);
    } else if (state.screen === 'keypad') {
      drawOverlayDark(ctx, 0.72);
      drawKeypadZoom(ctx, state);
    } else {
      drawHoverTooltip(ctx, state);
    }
  }
}

function drawOverlayDark(ctx, alpha) {
  ctx.fillStyle = `rgba(4, 8, 14, ${alpha})`;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
}

function drawRoomBackground(ctx, state) {
  // Background wall teal-dark gradient
  const wallGrad = ctx.createLinearGradient(0, 52, 0, 408);
  wallGrad.addColorStop(0, '#10252b');
  wallGrad.addColorStop(1, '#1b3840');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 52, FIELD.w, 356);

  // Vertical wallpaper stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let x = 0; x < FIELD.w; x += 32) {
    ctx.fillRect(x, 52, 16, 356);
  }

  // Panel mouldings
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 70, 380, 320);
  ctx.strokeRect(480, 70, 280, 320);
  ctx.strokeRect(800, 70, 420, 320);

  // Wainscoting band y 408..472 in woodDark
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 408, FIELD.w, 64);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 408, FIELD.w, 6);
  ctx.strokeStyle = '#2b1508';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 472);
  ctx.lineTo(FIELD.w, 472);
  ctx.stroke();

  // Wainscoting panel rectangles
  ctx.strokeStyle = '#1b0d04';
  for (let x = 40; x < FIELD.w; x += 160) {
    ctx.strokeRect(x, 418, 120, 44);
  }

  // Floor y 472..566 warm brown with perspective planks
  const floorGrad = ctx.createLinearGradient(0, 472, 0, 566);
  floorGrad.addColorStop(0, '#3a2212');
  floorGrad.addColorStop(1, '#24140a');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 472, FIELD.w, 94);

  ctx.strokeStyle = '#180d06';
  ctx.lineWidth = 1;
  for (let y = 472; y < 566; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.w, y);
    ctx.stroke();
  }
  // Converging perspective lines
  for (let x = 0; x <= FIELD.w; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 472);
    ctx.lineTo((x - 640) * 1.5 + 640, 566);
    ctx.stroke();
  }

  // Frieze clue band y 62..100 across the wall
  ctx.fillStyle = '#0c1a1f';
  ctx.fillRect(0, 62, FIELD.w, 38);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(FIELD.w, 62);
  ctx.moveTo(0, 100);
  ctx.lineTo(FIELD.w, 100);
  ctx.stroke();

  // Draw Frieze shapes (4 moons, 2 stars, 6 suns)
  ctx.fillStyle = PALETTE.gold;
  let fx = 300;
  // 4 Crescents
  for (let i = 0; i < 4; i++) {
    drawCrescent(ctx, fx, 81, 10);
    fx += 36;
  }
  fx += 30;
  // 2 Stars
  for (let i = 0; i < 2; i++) {
    drawStar(ctx, fx, 81, 11);
    fx += 36;
  }
  fx += 30;
  // 6 Suns
  for (let i = 0; i < 6; i++) {
    drawSun(ctx, fx, 81, 10);
    fx += 32;
  }

  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = `italic 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('the frieze counts', 900, 88);
  ctx.textAlign = 'left';

  // Dust motes using state.time
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 30; i++) {
    let mx = (Math.sin(i * 99 + state.time * 0.5) * 0.5 + 0.5) * FIELD.w;
    let my = (Math.cos(i * 33 + state.time * 0.3) * 0.5 + 0.5) * 450 + 60;
    ctx.fillRect(mx, my, 2, 2);
  }
}

function drawCrescent(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
  ctx.arc(x + r * 0.4, y, r * 0.8, Math.PI / 2, -Math.PI / 2, true);
  ctx.fill();
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    let angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    let px = x + Math.cos(angle) * r;
    let py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSun(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    let angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * (r * 0.8), y + Math.sin(angle) * (r * 0.8));
    ctx.lineTo(x + Math.cos(angle) * (r * 1.2), y + Math.sin(angle) * (r * 1.2));
    ctx.stroke();
  }
}

function drawRoomObjects(ctx, state) {
  // 1. Rug x 430..810, y 485..555
  ctx.fillStyle = PALETTE.rugRed;
  ctx.fillRect(430, 485, 380, 70);
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(436, 491, 368, 58);
  // Diamond pattern
  ctx.strokeStyle = 'rgba(218, 165, 32, 0.3)';
  ctx.lineWidth = 1;
  for (let rx = 450; rx < 790; rx += 30) {
    ctx.beginPath();
    ctx.moveTo(rx, 491);
    ctx.lineTo(rx + 15, 520);
    ctx.lineTo(rx, 549);
    ctx.stroke();
  }
  // Curled corner left (rugLifted)
  if (!state.flags.rugLifted) {
    ctx.fillStyle = '#1e0c04';
    ctx.beginPath();
    ctx.moveTo(430, 485);
    ctx.lineTo(470, 485);
    ctx.lineTo(430, 525);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugGold;
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(435, 490, 45, 35);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `11px ${FONT}`;
    ctx.fillText('KEY', 445, 512);
  }

  // 2. Grandfather Clock x 92..228, y 118..566
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(92, 118, 136, 448);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(92, 118, 136, 448);
  // Arched hood
  ctx.beginPath();
  ctx.arc(160, 150, 68, Math.PI, 0, false);
  ctx.fill();
  ctx.stroke();
  // Clock face centre (160,196) radius 46
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(160, 196, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Clock ticks & numerals
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', 160, 160);
  ctx.fillText('3', 198, 196);
  ctx.fillText('6', 160, 232);
  ctx.fillText('9', 122, 196);
  // Hands from state.clock
  let hrAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  let minAngle = (state.clock.minute / 30) * Math.PI - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(160, 196);
  ctx.lineTo(160 + Math.cos(hrAngle) * 24, 196 + Math.sin(hrAngle) * 24);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 196);
  ctx.lineTo(160 + Math.cos(minAngle) * 34, 196 + Math.sin(minAngle) * 34);
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Pendulum glass door & brass pendulum
  ctx.fillStyle = 'rgba(10, 20, 25, 0.6)';
  ctx.fillRect(115, 260, 90, 270);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.strokeRect(115, 260, 90, 270);
  let swing = Math.sin(state.time * 3) * 25;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(160, 260);
  ctx.lineTo(160 + swing, 480);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(160 + swing, 480, 16, 0, Math.PI * 2);
  ctx.fill();

  // 3. Arched Window x 292..468, y 112..404
  ctx.fillStyle = '#061018';
  ctx.fillRect(292, 112, 176, 292);
  ctx.beginPath();
  ctx.arc(380, 180, 88, Math.PI, 0, false);
  ctx.fill();
  // Night sky gradient inside window
  const skyGrad = ctx.createLinearGradient(292, 112, 292, 404);
  skyGrad.addColorStop(0, '#040b12');
  skyGrad.addColorStop(1, '#132838');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(294, 180, 172, 222);
  ctx.beginPath();
  ctx.arc(380, 180, 86, Math.PI, 0, false);
  ctx.fill();
  // Moon and stars in window
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(420, 150, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(330, 160, 2, 2);
  ctx.fillRect(350, 130, 3, 3);
  ctx.fillRect(440, 190, 2, 2);
  // Rooftop silhouettes at bottom of window
  ctx.fillStyle = '#020508';
  ctx.fillRect(300, 350, 50, 54);
  ctx.fillRect(360, 330, 45, 74);
  ctx.fillRect(415, 340, 45, 64);
  // Lit window specs
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(370, 350, 6, 10);
  ctx.fillRect(385, 370, 6, 10);
  ctx.fillRect(430, 360, 6, 10);
  // Muntin bars
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(292, 112, 176, 292);
  ctx.beginPath();
  ctx.moveTo(380, 112);
  ctx.lineTo(380, 404);
  ctx.moveTo(292, 260);
  ctx.lineTo(468, 260);
  ctx.stroke();

  // Moonlight shaft translucent polygon to rug
  ctx.fillStyle = `rgba(200, 225, 255, ${MOONLIGHT_SHAFT_OPACITY})`;
  ctx.beginPath();
  ctx.moveTo(330, 404);
  ctx.lineTo(430, 404);
  ctx.lineTo(600, 485);
  ctx.lineTo(460, 485);
  ctx.closePath();
  ctx.fill();

  // 4. Desk x 338..552, y 428..566
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(338, 428, 214, 138);
  // Top slab
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(332, 420, 226, 16);
  // Drawer front at (395, 470, 90, 40)
  ctx.fillStyle = '#2e1408';
  ctx.fillRect(395, 470, 90, 40);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(395, 470, 90, 40);
  // Brass knob
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(440, 490, 5, 0, Math.PI * 2);
  ctx.fill();

  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#140a04';
    ctx.fillRect(395, 470, 90, 35);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(410, 478, 40, 20);
  }

  // Desk top items: Lamp at (365,390)
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(362, 405, 6, 15);
  ctx.fillStyle = PALETTE.good;
  ctx.beginPath();
  ctx.arc(365, 395, 18, Math.PI, 0, false);
  ctx.fill();
  // Radial lamp glow
  const lampGrad = ctx.createRadialGradient(365, 395, 5, 365, 395, 80);
  lampGrad.addColorStop(0, PALETTE.lampGlow);
  lampGrad.addColorStop(1, 'rgba(255, 180, 50, 0)');
  ctx.fillStyle = lampGrad;
  ctx.beginPath();
  ctx.arc(365, 395, 80, 0, Math.PI * 2);
  ctx.fill();

  // Papers & Inkwell on desk
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(460, 410, 30, 8);
  ctx.fillRect(470, 405, 25, 8);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(510, 410, 6, 0, Math.PI * 2);
  ctx.fill();

  // Chair back silhouette right of desk
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(520, 390, 24, 70);
  ctx.fillRect(516, 440, 32, 10);

  // 5. Calendar x 450..500, y 220..290
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(450, 220, 50, 70);
  ctx.fillStyle = PALETTE.danger;
  ctx.fillRect(450, 220, 50, 18);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('9', 468, 265);
  ctx.strokeStyle = PALETTE.danger;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(472, 260, 12, 0, Math.PI * 2);
  ctx.stroke();

  // 6. Painting / Safe x 540..740, y 150..410
  if (!state.flags.paintingMoved) {
    // Painting gilt frame
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 8;
    ctx.strokeRect(540, 150, 200, 260);
    // Scene inside
    ctx.fillStyle = '#08141c';
    ctx.fillRect(548, 158, 184, 244);
    // Clock tower silhouette center with big cream clock face radius 52 at (640,238)
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.arc(640, 238, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Numerals 12 and 9
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('12', 640, 196);
    ctx.fillText('9', 600, 242);
    // Hands clearly at 9:47
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 238);
    ctx.lineTo(610, 222); // hour near 10 pointing left-up
    ctx.moveTo(640, 238);
    ctx.lineTo(615, 275); // minute on 47 pointing left-down
    ctx.stroke();
    ctx.textAlign = 'left';
  } else {
    // Painting hinged open as narrow skewed gilt frame left edge x 512..545
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(512, 150, 33, 260);

    // Safe revealed x 570..710, y 170..390
    ctx.fillStyle = PALETTE.safeSteel;
    ctx.fillRect(570, 170, 140, 220);
    ctx.strokeStyle = '#556677';
    ctx.lineWidth = 4;
    ctx.strokeRect(570, 170, 140, 220);
    // Rivets
    ctx.fillStyle = '#223344';
    ctx.fillRect(576, 176, 4, 4);
    ctx.fillRect(700, 176, 4, 4);
    ctx.fillRect(576, 380, 4, 4);
    ctx.fillRect(700, 380, 4, 4);

    // Circular dial wheel centre (640,262) radius 44
    ctx.fillStyle = '#111922';
    ctx.beginPath();
    ctx.arc(640, 262, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Plaque 'WALL SAFE'
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(600, 330, 80, 20);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('WALL SAFE', 640, 344);
    ctx.textAlign = 'left';

    if (state.flags.safeOpen) {
      ctx.fillStyle = '#050a0f';
      ctx.fillRect(580, 180, 120, 200);
      // Cutters silhouette inside open safe
      ctx.fillStyle = PALETTE.danger;
      ctx.fillRect(610, 260, 60, 12);
    }
  }

  // 7. Bookshelf x 772..928, y 168..472
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(772, 168, 156, 304);
  ctx.strokeStyle = '#231104';
  ctx.lineWidth = 4;
  ctx.strokeRect(772, 168, 156, 304);
  // 4 Shelves
  for (let sy = 244; sy < 472; sy += 76) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(776, sy, 148, 8);
  }
  // Books spines rows
  let bColours = [PALETTE.bookRed, PALETTE.bookTeal, PALETTE.bookGold, PALETTE.cream];
  for (let sy = 176; sy < 472; sy += 76) {
    let bx = 780;
    while (bx < 915) {
      let bw = 10 + (bx % 7);
      let bh = 45 + (bx % 15);
      ctx.fillStyle = bColours[(bx + sy) % bColours.length];
      ctx.fillRect(bx, sy - bh, bw, bh);
      bx += bw + 2;
    }
  }

  // 8. Vent x 920..980, y 480..530 low on wall right of bookshelf
  ctx.fillStyle = '#222';
  ctx.fillRect(920, 480, 60, 50);
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 2;
  ctx.strokeRect(920, 480, 60, 50);
  for (let vx = 928; vx < 972; vx += 10) {
    ctx.fillStyle = '#111';
    ctx.fillRect(vx, 488, 5, 34);
  }
  // Screw heads
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(923, 483, 3, 3);
  ctx.fillRect(974, 483, 3, 3);
  ctx.fillRect(923, 524, 3, 3);
  ctx.fillRect(974, 524, 3, 3);

  if (!state.flags.ventOpen) {
    // vent cover intact
  } else {
    // cover hanging by one screw, dark hole
    ctx.fillStyle = '#0a0d10';
    ctx.fillRect(925, 485, 50, 40);
  }

  // 9. Plant x 972..1038, y 425..560
  ctx.fillStyle = '#b55a30'; // Terracotta pot
  ctx.beginPath();
  ctx.moveTo(985, 470);
  ctx.lineTo(1025, 470);
  ctx.lineTo(1035, 545);
  ctx.lineTo(975, 545);
  ctx.closePath();
  ctx.fill();
  // Fern fronds
  ctx.strokeStyle = PALETTE.good;
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(1005, 470, 30 + i * 5, Math.PI, Math.PI * 2, false);
    ctx.stroke();
  }

  // 10. Exit Door x 1046..1246, y 92..566
  ctx.fillStyle = PALETTE.doorGreen;
  ctx.fillRect(1046, 92, 200, 474);
  ctx.strokeStyle = '#0b2b1a';
  ctx.lineWidth = 4;
  ctx.strokeRect(1046, 92, 200, 474);
  // Door panels mouldings
  ctx.strokeRect(1066, 112, 70, 200);
  ctx.strokeRect(1156, 112, 70, 200);
  ctx.strokeRect(1066, 332, 160, 210);

  // Three lock pips above door y 62..86: CHAIN / CODE / KEY
  drawLockPip(ctx, 1080, 74, 'CHAIN', state.flags.chainCut);
  drawLockPip(ctx, 1146, 74, 'CODE', state.flags.keypadDone);
  drawLockPip(ctx, 1212, 74, 'KEY', state.flags.keyTurned);

  // Chains crossing door y 400..480 with big brass padlock centre (1146, 440)
  if (!state.flags.chainCut) {
    ctx.strokeStyle = '#556677';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1060, 400);
    ctx.lineTo(1230, 480);
    ctx.moveTo(1060, 480);
    ctx.lineTo(1230, 400);
    ctx.stroke();
    // Padlock centre
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1145, 440, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // cut ends dangling
    ctx.strokeStyle = '#556677';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1060, 400);
    ctx.lineTo(1100, 420);
    ctx.moveTo(1230, 480);
    ctx.lineTo(1190, 460);
    ctx.stroke();
    // Padlock open on floor
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(1135, 520, 20, 14);
  }

  // Keypad on door x 1080..1150, y 310..400
  ctx.fillStyle = '#112218';
  ctx.fillRect(1080, 310, 70, 90);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(1080, 310, 70, 90);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(1088, 318, 54, 20);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `12px ${FONT}`;
  ctx.fillText(state.keypadEntry || '----', 1098, 333);

  // Gold keyhole plate x 1110..1150, y 500..560
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1130, 530, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.flags.keyTurned) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(1126, 520, 8, 25);
  }

  // Door handle brass knob at (1216, 400)
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1216, 400, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawLockPip(ctx, x, y, label, unlocked) {
  ctx.fillStyle = unlocked ? PALETTE.good : PALETTE.danger;
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 9px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y - 12);
  if (unlocked) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 10px ${FONT}`;
    ctx.fillText('\u2713', x, y + 3);
  }
  ctx.textAlign = 'left';
}

function drawTopHud(ctx, state) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(0, 0, FIELD.w, 52);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(FIELD.w, 52);
  ctx.stroke();

  // Left title
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('THE NINTH HOUR', 24, 34);

  // Centre timer & locks
  let mins = Math.floor(state.time / 60);
  let secs = Math.floor(state.time % 60);
  let timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  let locksCount = (state.flags.chainCut ? 1 : 0) + (state.flags.keypadDone ? 1 : 0) + (state.flags.keyTurned ? 1 : 0);

  ctx.fillStyle = PALETTE.hudText;
  ctx.font = `18px ${FONT}`;
  ctx.fillText(`TIME: ${timeStr}   LOCKS: ${locksCount}/3`, 480, 34);

  // Right buttons: HINT, SOUND, RESTART
  drawButtonRect(ctx, state, 'hint', 1010, 12, 80, 28, 'HINT', PALETTE.accent, PALETTE.ink);
  drawButtonRect(ctx, state, 'sound', 1100, 12, 84, 28, state.muted ? 'SOUND OFF' : 'SOUND ON', PALETTE.woodDark, PALETTE.cream);
  drawButtonRect(ctx, state, 'restart', 1190, 12, 76, 28, 'RESTART', PALETTE.danger, PALETTE.cream);
}

function drawButtonRect(ctx, state, hitKey, x, y, w, h, label, bg, fg) {
  state._hits[hitKey] = { x, y, w, h };
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = fg;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

function drawMessageBanner(ctx, state) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(90, 568, FIELD.w - 180, 34);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(90, 568, FIELD.w - 180, 34);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.message || 'Explore the room to find a way out.', FIELD.w / 2, 590);
  ctx.textAlign = 'left';
}

function drawInventoryBar(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 610, FIELD.w, 110);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 610);
  ctx.lineTo(FIELD.w, 610);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('INVENTORY', 24, 665);

  for (let i = 0; i < 6; i++) {
    let sx = 170 + i * 162;
    let sy = 616;
    let sw = 150;
    let sh = 92;

    let itemId = state.inventory[i];
    let filled = !!itemId;

    ctx.fillStyle = '#140c06';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = filled ? PALETTE.gold : PALETTE.hudDim;
    ctx.lineWidth = filled ? 2 : 1;
    ctx.strokeRect(sx, sy, sw, sh);

    if (filled) {
      let item = ITEMS[itemId];
      drawItemIcon(ctx, itemId, sx + 45, sy + 38);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = `13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(item ? item.name : itemId, sx + sw / 2, sy + 78);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = PALETTE.hudDim;
      ctx.font = `italic 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('empty', sx + sw / 2, sy + 50);
      ctx.textAlign = 'left';
    }
  }
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'smallKey' || id === 'goldKey') {
    ctx.fillStyle = id === 'goldKey' ? PALETTE.gold : PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 3, y, 6, 20);
    ctx.fillRect(x + 3, y + 10, 6, 4);
  } else if (id === 'screwdriver') {
    ctx.fillStyle = PALETTE.danger;
    ctx.fillRect(x - 4, y - 15, 8, 20);
    ctx.fillStyle = '#ccc';
    ctx.fillRect(x - 2, y + 5, 4, 20);
  } else if (id === 'note') {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(x - 14, y - 16, 28, 32);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 8);
    ctx.lineTo(x + 10, y - 8);
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10, y);
    ctx.stroke();
  } else if (id === 'crank') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 15);
    ctx.lineTo(x - 10, y - 5);
    ctx.lineTo(x + 10, y - 5);
    ctx.stroke();
  } else if (id === 'cutters') {
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 15);
    ctx.lineTo(x, y);
    ctx.lineTo(x - 10, y + 15);
    ctx.moveTo(x + 10, y - 15);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 10, y + 15);
    ctx.stroke();
  }
}

function drawHoverTooltip(ctx, state) {
  if (!state.hoverId) return;
  let hotspot = HOTSPOTS[state.hoverId];
  if (!hotspot) return;

  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(hotspot.x, hotspot.y, hotspot.w, hotspot.h);

  let label = state.hoverLabel || state.hoverId;
  ctx.font = `14px ${FONT}`;
  let tw = ctx.measureText(label).width;
  let tx = Math.min(Math.max(state.mouse.x, 20), FIELD.w - tw - 40);
  let ty = Math.max(state.mouse.y - 30, 70);

  ctx.fillStyle = 'rgba(4, 8, 14, 0.85)';
  ctx.fillRect(tx - 8, ty - 18, tw + 16, 26);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(tx - 8, ty - 18, tw + 16, 26);

  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(label, tx, ty);
}

function drawZoomPanel(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#0e1b22';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText(title, x + 24, y + 36);
}

function drawCloseButton(ctx, state, x, y) {
  drawButtonRect(ctx, state, 'close', x - 36, y + 12, 24, 24, 'X', PALETTE.danger, PALETTE.cream);
}

function drawClockZoom(ctx, state) {
  let px = 340, py = 84, pw = 600, ph = 476;
  drawZoomPanel(ctx, px, py, pw, ph, 'Grandfather Clock Mechanism');
  drawCloseButton(ctx, state, px + pw, py);

  // Big clock face centre (520,320) radius 150
  let cx = 520, cy = 320, cr = 150;
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Ticks & Numerals
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - cr + 25);
  ctx.fillText('3', cx + cr - 25, cy);
  ctx.fillText('6', cx, cy + cr - 25);
  ctx.fillText('9', cx - cr + 25, cy);

  let hrAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  let minAngle = (state.clock.minute / 30) * Math.PI - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hrAngle) * 75, cy + Math.sin(hrAngle) * 75);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAngle) * 110, cy + Math.sin(minAngle) * 110);
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Digital readout '9:47' style large under face
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - 70, cy + cr + 15, 140, 36);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 70, cy + cr + 15, 140, 36);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${state.clock.hour}:${state.clock.minute < 10 ? '0' : ''}${state.clock.minute}`, cx, cy + cr + 39);
  ctx.textAlign = 'left';

  // Crank side status
  if (state.flags.crankIn) {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - cr - 60, cy - 20, 30, 40);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `12px ${FONT}`;
    ctx.fillText('crank attached', cx - cr - 70, cy + 35);
  } else {
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = `italic 14px ${FONT}`;
    ctx.fillText('a crank is missing', cx - cr - 80, cy);
  }

  // Buttons +H -H +M -M stacked right side x 740..880
  let bx = 740;
  drawButtonRect(ctx, state, 'hPlus', bx, 180, 120, 36, '+ Hour', PALETTE.accent, PALETTE.ink);
  drawButtonRect(ctx, state, 'hMinus', bx, 230, 120, 36, '- Hour', PALETTE.woodDark, PALETTE.cream);
  drawButtonRect(ctx, state, 'mPlus', bx, 300, 120, 36, '+ 10 Min', PALETTE.accent, PALETTE.ink);
  drawButtonRect(ctx, state, 'mMinus', bx, 350, 120, 36, '- 10 Min', PALETTE.woodDark, PALETTE.cream);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('Set the painted hour.', bx, 440);
}

function drawSafeZoom(ctx, state) {
  let px = 300, py = 84, pw = 680, ph = 476;
  drawZoomPanel(ctx, px, py, pw, ph, 'WALL SAFE - Combination Lock');
  drawCloseButton(ctx, state, px + pw, py);

  // Frieze reminder row at top: 4 moons, 2 stars, 6 suns
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(px + 24, py + 55, pw - 48, 36);
  ctx.fillStyle = PALETTE.gold;
  let fx = px + 60;
  for (let i = 0; i < 4; i++) { drawCrescent(ctx, fx, py + 73, 7); fx += 24; }
  fx += 15;
  for (let i = 0; i < 2; i++) { drawStar(ctx, fx, py + 73, 8); fx += 24; }
  fx += 15;
  for (let i = 0; i < 6; i++) { drawSun(ctx, fx, py + 73, 7); fx += 22; }

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('moons, stars, suns', px + 440, py + 78);

  // Three big dial wheels x 470/640/810 y 300 radius 78
  let dialCenters = [470, 640, 810];
  for (let i = 0; i < 3; i++) {
    let dx = dialCenters[i];
    let dy = 310;
    let dr = 55;

    ctx.fillStyle = '#111922';
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = state.dialSel === i ? PALETTE.gold : PALETTE.brass;
    ctx.lineWidth = state.dialSel === i ? 4 : 2;
    ctx.stroke();

    // Digit large in centre
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 36px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.dials[i], dx, dy);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    // - and + buttons under each wheel
    drawButtonRect(ctx, state, `dial${i}minus`, dx - 50, dy + 70, 44, 30, '-', PALETTE.woodDark, PALETTE.cream);
    drawButtonRect(ctx, state, `dial${i}plus`, dx + 6, dy + 70, 44, 30, '+', PALETTE.accent, PALETTE.ink);
  }
}

function drawKeypadZoom(ctx, state) {
  let px = 440, py = 84, pw = 400, ph = 476;
  drawZoomPanel(ctx, px, py, pw, ph, 'SECURITY KEYPAD');
  drawCloseButton(ctx, state, px + pw, py);

  // Display window
  ctx.fillStyle = '#051108';
  ctx.fillRect(px + 60, py + 70, 280, 50);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 60, py + 70, 280, 50);

  ctx.fillStyle = PALETTE.good;
  ctx.font = `bold 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.keypadEntry || '----', px + 200, py + 103);
  ctx.textAlign = 'left';

  // 3x4 button grid: 1..9, CLR, 0, ENT
  let keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['CLR', '0', 'ENT']
  ];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      let k = keys[r][c];
      let bx = px + 68 + c * 92;
      let by = py + 140 + r * 68;
      let hitKey = k === 'CLR' ? 'kClear' : k === 'ENT' ? 'kEnter' : `k${k}`;
      let bg = k === 'ENT' ? PALETTE.good : k === 'CLR' ? PALETTE.danger : PALETTE.woodDark;
      let fg = PALETTE.cream;
      drawButtonRect(ctx, state, hitKey, bx, by, 84, 56, k, bg, fg);
    }
  }
}

function drawTitleScreen(ctx, state) {
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 84px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 20;
  ctx.fillText('THE NINTH HOUR', FIELD.w / 2, 230);
  ctx.shadowBlur = 0;

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `26px ${FONT}`;
  ctx.fillText('One room. Three locks. The painted hour.', FIELD.w / 2, 290);

  ctx.font = `19px ${FONT}`;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('Click objects to search. Press H for hints. ESC to close.', FIELD.w / 2, 350);

  drawButtonRect(ctx, state, 'start', FIELD.w / 2 - 130, 420, 260, 64, 'START GAME', PALETTE.accent, PALETTE.ink);
  ctx.textAlign = 'left';
}

function drawEscapedScreen(ctx, state) {
  // Sunrise gradient sky background
  const dawnGrad = ctx.createLinearGradient(0, 0, 0, FIELD.h);
  dawnGrad.addColorStop(0, '#f97316');
  dawnGrad.addColorStop(0.5, '#eab308');
  dawnGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = dawnGrad;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 88px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 25;
  ctx.fillText('ESCAPED', FIELD.w / 2, 180);
  ctx.shadowBlur = 0;

  // Grade letter in gold ring
  let grade = state.result.grade || 'A';
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.arc(FIELD.w / 2, 270, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText(grade, FIELD.w / 2, 287);

  // Stats lines
  let timeDisplay = typeof state.result.time === 'string' ? state.result.time : `${Math.floor((state.result.time || state.time) / 60)}m ${Math.floor((state.result.time || state.time) % 60)}s`;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Time: ${timeDisplay}   Hints: ${state.result.hints || state.hintsUsed}   Clicks: ${state.clicks || 0}`, FIELD.w / 2, 360);

  drawButtonRect(ctx, state, 'again', FIELD.w / 2 - 130, 420, 260, 64, 'PLAY AGAIN', PALETTE.accent, PALETTE.ink);
  ctx.textAlign = 'left';
}

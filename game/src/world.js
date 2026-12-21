import { FIELD, ITEMS, CODES } from './config.js';

export const HOTSPOTS = [
  { id: 'rug', x: 560, y: 490, w: 340, h: 65, label: 'Patterned Rug' },
  { id: 'drawer', x: 395, y: 470, w: 90, h: 40, label: 'Desk Drawer' },
  { id: 'vent', x: 920, y: 480, w: 60, h: 50, label: 'Wall Vent' },
  { id: 'clock', x: 100, y: 220, w: 120, h: 360, label: 'Grandfather Clock' },
  { id: 'safe', x: 570, y: 170, w: 140, h: 220, label: 'Wall Safe' },
  { id: 'painting', x: 540, y: 150, w: 200, h: 260, label: 'Framed Painting' },
  { id: 'books', x: 800, y: 280, w: 100, h: 140, label: 'Bookshelf' },
  { id: 'plant', x: 972, y: 425, w: 66, h: 135, label: 'Potted Plant' },
  { id: 'calendar', x: 450, y: 220, w: 50, h: 70, label: 'Wall Calendar' },
  { id: 'window', x: 300, y: 120, w: 160, h: 280, label: 'Arched Window' },
  { id: 'lamp', x: 340, y: 390, w: 50, h: 70, label: 'Desk Lamp' },
  { id: 'doorChain', x: 1060, y: 420, w: 120, h: 60, label: 'Padlocked Chain' },
  { id: 'keypad', x: 1080, y: 310, w: 70, h: 90, label: 'Numeric Keypad' },
  { id: 'keyhole', x: 1110, y: 500, w: 40, h: 60, label: 'Gold Keyhole' }
];

export function createGame(seed = 1) {
  return {
    screen: 'title',
    time: 0,
    started: false,
    seed,
    paused: false,
    muted: false,
    inventory: [],
    flags: {
      rugLifted: false,
      drawerOpen: false,
      ventOpen: false,
      crankIn: false,
      clockSolved: false,
      paintingMoved: false,
      safeOpen: false,
      chainCut: false,
      keypadDone: false,
      keyTurned: false
    },
    clock: { hour: 12, minute: 0 },
    dials: [0, 0, 0],
    dialSel: 0,
    keypadEntry: '',
    message: 'Welcome to The Ninth Hour. Examine the room to begin.',
    messageT: 5.0,
    hintsUsed: 0,
    clicks: 0,
    hoverId: null,
    hoverLabel: '',
    mouse: { x: 0, y: 0 },
    soundCue: null,
    particles: [],
    result: { grade: 'C', time: '0:00', hints: 0 },
    _hits: {}
  };
}

export function startRun(state) {
  state.screen = 'room';
  state.started = true;
  state.time = 0;
  state.message = 'You wake in the study. Moonlight streams through the window.';
  state.messageT = 6.0;
  state.soundCue = 'click';
}

export function updateGame(state, dt) {
  if (state.paused || !state.started || state.screen === 'title' || state.screen === 'escaped') return;
  state.time += dt;
  if (state.messageT > 0) {
    state.messageT -= dt;
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function addMsg(state, text, cue = null) {
  state.message = text;
  state.messageT = 5.0;
  if (cue) state.soundCue = cue;
}

function addParticle(state, x, y, col) {
  for (let i = 0; i < 8; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 50;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.6 + Math.random() * 0.4,
      color: col
    });
  }
}

export function hoverAt(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  if (state.screen !== 'room') {
    state.hoverId = null;
    state.hoverLabel = '';
    return;
  }
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      state.hoverId = h.id;
      state.hoverLabel = h.label;
      return;
    }
  }
  state.hoverId = null;
  state.hoverLabel = '';
}

export function clickAt(state, x, y) {
  state.clicks++;
  const hits = state._hits || {};
  for (const k of Object.keys(hits)) {
    const r = hits[k];
    if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      handleHit(state, k);
      return;
    }
  }
  if (state.screen === 'room') {
    for (const h of HOTSPOTS) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        handleHotspot(state, h.id);
        return;
      }
    }
    addMsg(state, 'That yields nothing of interest.', 'click');
  }
}

function handleHit(state, key) {
  if (key === 'start') {
    startRun(state);
  } else if (key === 'again') {
    Object.assign(state, createGame(state.seed + 1));
    startRun(state);
  } else if (key === 'hint') {
    nextHint(state);
  } else if (key === 'close') {
    state.screen = 'room';
    state.soundCue = 'click';
  } else if (key === 'hPlus') {
    state.clock.hour = (state.clock.hour % 12) + 1;
    state.soundCue = 'click';
    checkClock(state);
  } else if (key === 'hMinus') {
    state.clock.hour = state.clock.hour === 1 ? 12 : state.clock.hour - 1;
    state.soundCue = 'click';
    checkClock(state);
  } else if (key === 'mPlus') {
    state.clock.minute = (state.clock.minute + 1) % 60;
    state.soundCue = 'click';
    checkClock(state);
  } else if (key === 'mMinus') {
    state.clock.minute = state.clock.minute === 0 ? 59 : state.clock.minute - 1;
    state.soundCue = 'click';
    checkClock(state);
  } else if (key.startsWith('dial')) {
    const idx = parseInt(key[4]);
    const dir = key.endsWith('plus') ? 1 : -1;
    state.dials[idx] = (state.dials[idx] + dir + 10) % 10;
    state.soundCue = 'dial';
    checkSafe(state);
  } else if (key.startsWith('k') && key !== 'kEnter' && key !== 'kClear') {
    const digit = key[1];
    if (state.keypadEntry.length < 4) {
      state.keypadEntry += digit;
      state.soundCue = 'key';
    }
  } else if (key === 'kClear') {
    state.keypadEntry = '';
    state.soundCue = 'click';
  } else if (key === 'kEnter') {
    submitKeypad(state);
  }
}

function checkClock(state) {
  if (!state.flags.clockSolved && state.clock.hour === CODES.clockHour && state.clock.minute === CODES.clockMinute && state.flags.crankIn) {
    state.flags.clockSolved = true;
    state.inventory.push('goldKey');
    addMsg(state, 'The grandfather clock chimes deeply. A hidden compartment springs open revealing a GOLD KEY!', 'chime');
  }
}

function checkSafe(state) {
  if (!state.flags.safeOpen && state.dials[0] === CODES.safe[0] && state.dials[1] === CODES.safe[1] && state.dials[2] === CODES.safe[2]) {
    state.flags.safeOpen = true;
    state.inventory.push('cutters');
    addMsg(state, 'The safe clicks open. Inside rests a pair of heavy BOLT CUTTERS.', 'unlock');
  }
}

function submitKeypad(state) {
  if (state.keypadEntry === CODES.keypad) {
    state.flags.keypadDone = true;
    addMsg(state, 'The keypad chimes happily. Lock number two disengages!', 'unlock');
    checkVictory(state);
    if (state.screen !== 'escaped') state.screen = 'room';
  } else {
    addMsg(state, 'A sharp buzz sounds. Incorrect code.', 'buzz');
    state.keypadEntry = '';
  }
}

function checkVictory(state) {
  if (state.flags.chainCut && state.flags.keypadDone && state.flags.keyTurned) {
    state.screen = 'escaped';
    const totalSec = Math.floor(state.time);
    const mm = Math.floor(totalSec / 60);
    const ss = totalSec % 60;
    const timeStr = `${mm}:${ss < 10 ? '0' : ''}${ss}`;
    let grade = 'S';
    if (totalSec > 300 || state.hintsUsed > 2) grade = 'A';
    if (totalSec > 600 || state.hintsUsed > 4) grade = 'B';
    if (totalSec > 900 || state.hintsUsed > 6) grade = 'C';
    state.result = { grade, time: timeStr, hints: state.hintsUsed };
    addMsg(state, 'All three locks are open. You escape into the cool night air!', 'win');
  }
}

function handleHotspot(state, id) {
  switch (id) {
    case 'rug':
      if (!state.flags.rugLifted) {
        state.flags.rugLifted = true;
        state.inventory.push('smallKey');
        addMsg(state, 'You lift the curled corner of the rug and find a SMALL KEY.', 'pickup');
      } else {
        addMsg(state, 'Nothing else under the rug.', 'click');
      }
      break;
    case 'drawer':
      if (!state.flags.drawerOpen) {
        if (state.inventory.includes('smallKey')) {
          state.flags.drawerOpen = true;
          state.inventory.push('screwdriver');
          state.inventory.push('note');
          addMsg(state, 'You use the small key to unlock the drawer. Inside is a SCREWDRIVER and a mysterious NOTE.', 'unlock');
        } else {
          addMsg(state, 'The desk drawer is locked tight. You need a small key.', 'buzz');
        }
      } else {
        addMsg(state, 'The drawer is already open. You took everything inside.', 'click');
      }
      break;
    case 'vent':
      if (!state.flags.ventOpen) {
        if (state.inventory.includes('screwdriver')) {
          state.flags.ventOpen = true;
          state.inventory.push('crank');
          addMsg(state, 'You unscrew the wall vent grille and retrieve a CRANK HANDLE.', 'pickup');
        } else {
          addMsg(state, 'The vent cover is screwed shut firmly.', 'click');
        }
      } else {
        addMsg(state, 'The wall vent is open and empty.', 'click');
      }
      break;
    case 'clock':
      state.screen = 'clock';
      state.soundCue = 'click';
      if (!state.flags.crankIn && state.inventory.includes('crank')) {
        state.flags.crankIn = true;
        addMsg(state, 'You slot the crank handle into the grandfather clock. Now set the painted hour: 9:47.', 'unlock');
      }
      break;
    case 'painting':
      if (!state.flags.paintingMoved) {
        state.flags.paintingMoved = true;
        addMsg(state, 'You slide the heavy painting aside, revealing a wall SAFE embedded in the masonry.', 'creak');
      } else {
        addMsg(state, 'The painting has been slid aside to expose the safe.', 'click');
      }
      break;
    case 'safe':
      if (state.flags.paintingMoved) {
        state.screen = 'safe';
        state.soundCue = 'click';
      } else {
        state.flags.paintingMoved = true;
        addMsg(state, 'You slide the heavy painting aside, revealing a wall SAFE embedded in the masonry.', 'creak');
      }
      break;
    case 'books':
      addMsg(state, 'Leather-bound volumes on clockmaking, astronomy, and obscure folklore line the shelves.', 'click');
      break;
    case 'plant':
      addMsg(state, 'A healthy fern thrives in the cool moonlight near the heavy door.', 'click');
      break;
    case 'calendar':
      addMsg(state, 'The wall calendar shows today is circled with red ink: the 9th.', 'click');
      break;
    case 'window':
      addMsg(state, 'Tall arched window looking out over misty Victorian rooftops under a bright moon.', 'click');
      break;
    case 'lamp':
      addMsg(state, 'A brass desk lamp casting a warm amber glow across the tabletop.', 'click');
      break;
    case 'doorChain':
      if (!state.flags.chainCut) {
        if (state.inventory.includes('cutters')) {
          state.flags.chainCut = true;
          addMsg(state, 'You snap the heavy padlocked chain with the bolt cutters! Lock number one is open.', 'cut');
          checkVictory(state);
        } else {
          addMsg(state, 'A thick chain and heavy padlock secure the exit door.', 'buzz');
        }
      } else {
        addMsg(state, 'The chain has been cut and dangles uselessly.', 'click');
      }
      break;
    case 'keypad':
      state.keypadEntry = '';
      state.screen = 'keypad';
      state.soundCue = 'click';
      break;
    case 'keyhole':
      if (!state.flags.keyTurned) {
        if (state.inventory.includes('goldKey')) {
          state.flags.keyTurned = true;
          addMsg(state, 'You insert and turn the gold key in the ornate escutcheon! Lock number three clicks open.', 'unlock');
          checkVictory(state);
        } else {
          addMsg(state, 'An ornate gold keyhole escutcheon sits below the keypad.', 'click');
        }
      } else {
        addMsg(state, 'The gold key is already turned in the lock.', 'click');
      }
      break;
  }
}

export function handleKey(state, key) {
  if (!state.started) return;
  if (key === 'Escape') {
    if (state.screen !== 'room' && state.screen !== 'escaped' && state.screen !== 'title') {
      state.screen = 'room';
      state.soundCue = 'click';
    }
    return;
  }
  if (key === 'h' || key === 'H') {
    nextHint(state);
    return;
  }
  if (state.screen === 'clock') {
    if (key === 'ArrowUp') handleHit(state, 'hPlus');
    if (key === 'ArrowDown') handleHit(state, 'hMinus');
    if (key === 'ArrowRight') handleHit(state, 'mPlus');
    if (key === 'ArrowLeft') handleHit(state, 'mMinus');
  } else if (state.screen === 'safe') {
    if (key === 'ArrowUp') handleHit(state, 'dial' + state.dialSel + 'plus');
    if (key === 'ArrowDown') handleHit(state, 'dial' + state.dialSel + 'minus');
    if (key === 'ArrowLeft') state.dialSel = (state.dialSel + 2) % 3;
    if (key === 'ArrowRight') state.dialSel = (state.dialSel + 1) % 3;
  } else if (state.screen === 'keypad') {
    if (key >= '0' && key <= '9') handleHit(state, 'k' + key);
    if (key === 'Enter') handleHit(state, 'kEnter');
    if (key === 'Backspace') handleHit(state, 'kClear');
  }
}

export function nextHint(state) {
  state.hintsUsed++;
  if (!state.flags.rugLifted) {
    addMsg(state, 'Hint: Inspect the patterned rug on the wooden floor closely.', 'click');
  } else if (!state.flags.drawerOpen) {
    addMsg(state, 'Hint: Use the small key from under the rug on the desk drawer.', 'click');
  } else if (!state.flags.ventOpen) {
    addMsg(state, 'Hint: Use the screwdriver from the drawer to open the wall vent.', 'click');
  } else if (!state.flags.clockSolved) {
    if (!state.flags.crankIn) {
      state.flags.crankIn = true;
      addMsg(state, 'Hint: Insert the crank handle into the grandfather clock and set it to 9:47.', 'click');
    } else {
      addMsg(state, 'Hint: Set the clock hands to 9:47 using the time adjustment buttons.', 'click');
    }
  } else if (!state.flags.paintingMoved) {
    addMsg(state, 'Hint: Slide the large framed painting aside to see what is behind it.', 'click');
  } else if (!state.flags.safeOpen) {
    addMsg(state, 'Hint: Count the gold motifs on the wallpaper frieze: moons, stars, suns (4-2-6).', 'click');
  } else if (!state.flags.chainCut) {
    addMsg(state, 'Hint: Use the bolt cutters from the safe to cut the chain on the door.', 'click');
  } else if (!state.flags.keypadDone) {
    addMsg(state, 'Hint: Enter the painted time 947 on the keypad.', 'click');
  } else if (!state.flags.keyTurned) {
    addMsg(state, 'Hint: Use the gold key from the grandfather clock in the gold keyhole.', 'click');
  } else {
    addMsg(state, 'Hint: All locks are open! Exit the room.', 'click');
  }
}

export function stageShot(state, name) {
  state.started = true;
  state.hintsUsed = 1;
  if (name === 'room') {
    state.screen = 'room';
    state.inventory = ['smallKey', 'screwdriver', 'note', 'crank'];
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.paintingMoved = true;
    state.hoverId = 'safe';
    state.hoverLabel = 'Wall Safe';
    state.message = 'The painting is moved. A wall safe is revealed.';
  } else if (name === 'safe') {
    state.screen = 'safe';
    state.inventory = ['smallKey', 'screwdriver', 'note', 'crank', 'goldKey'];
    state.flags.paintingMoved = true;
    state.dials = [4, 2, 5];
    state.message = 'The safe dial is almost set...';
  } else if (name === 'keypad') {
    state.screen = 'keypad';
    state.inventory = ['smallKey', 'screwdriver', 'note', 'crank', 'goldKey', 'cutters'];
    state.flags.chainCut = true;
    state.keypadEntry = '94';
    state.message = 'Keypad entry in progress.';
  } else if (name === 'escaped') {
    state.screen = 'escaped';
    state.inventory = [];
    state.result = { grade: 'A', time: '6:42', hints: 1 };
    state.message = 'ESCAPED SUCCESSFULLY.';
  }
}

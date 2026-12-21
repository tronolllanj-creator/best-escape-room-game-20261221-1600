import { createGame, startRun, updateGame, clickAt, handleKey, hoverAt, stageShot } from './world.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { FIELD } from './config.js';

export function main() {
  const canvas = document.getElementById('game');
  if (!canvas) {
    throw new Error('Canvas element with id "game" not found.');
  }
  const statusEl = document.getElementById('status');

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get 2D context from canvas.');
  }

  // Parse URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const shotParam = urlParams.get('shot');
  const seedParam = urlParams.get('seed');
  const seed = seedParam ? parseInt(seedParam, 10) || 12345 : 12345;

  const state = createGame(seed);
  const audio = createAudio();

  // Handle shot mode or normal start
  if (shotParam) {
    stageShot(state, shotParam);
  } else {
    startRun(state);
  }

  // Attach input handlers
  const hooks = {
    toLogical: (evt) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = FIELD.width / rect.width;
      const scaleY = FIELD.height / rect.height;
      const clientX = evt.clientX !== undefined ? evt.clientX : (evt.touches && evt.touches[0] ? evt.touches[0].clientX : 0);
      const clientY = evt.clientY !== undefined ? evt.clientY : (evt.touches && evt.touches[0] ? evt.touches[0].clientY : 0);
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    },
    announce: (text) => {
      if (statusEl) {
        statusEl.textContent = text;
      }
    }
  };

  attachInput(canvas, state, audio, hooks);

  // Canvas sizing and HiDPI support
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    
    const targetAspect = FIELD.width / FIELD.height;
    let displayWidth = windowWidth;
    let displayHeight = windowWidth / targetAspect;

    if (displayHeight > windowHeight) {
      displayHeight = windowHeight;
      displayWidth = windowHeight * targetAspect;
    }

    canvas.width = Math.round(FIELD.width * dpr);
    canvas.height = Math.round(FIELD.height * dpr);
    canvas.style.width = `${Math.round(displayWidth)}px`;
    canvas.style.height = `${Math.round(displayHeight)}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Main loop
  let lastTime = performance.now();

  function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    if (!shotParam) {
      updateGame(state, dt);
    }

    // Handle sound cues triggered during update or input
    if (state.soundCue) {
      audio.play(state.soundCue);
      state.soundCue = null;
    }

    // Render frame
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawGame(ctx, state);

    // Update status element if message exists
    if (statusEl && state.message) {
      statusEl.textContent = state.message;
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame((ts) => {
    lastTime = ts;
    requestAnimationFrame(loop);
  });
}

// Auto-boot on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}

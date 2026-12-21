import { clickAt, handleKey, hoverAt } from './world.js';

export function attachInput(canvas, state, audio, hooks) {
  const {
    toLogical = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    announce = (text) => {
      const statusEl = document.getElementById('status');
      if (statusEl) {
        statusEl.textContent = text;
      }
    },
  } = hooks;

  function processCue() {
    if (state.soundCue) {
      audio.play(state.soundCue);
      state.soundCue = null;
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const pos = toLogical(e);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    hoverAt(state, pos.x, pos.y);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoverId = null;
    state.hoverLabel = '';
  });

  canvas.addEventListener('click', (e) => {
    const pos = toLogical(e);
    clickAt(state, pos.x, pos.y);
    processCue();
    if (state.message) {
      announce(state.message);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (
      e.key === ' ' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'Escape'
    ) {
      e.preventDefault();
    }

    handleKey(state, e.key);
    processCue();
    if (state.message) {
      announce(state.message);
    }
  });

  return {
    cleanup() {
      // listeners are attached to canvas/window globally for this run
    },
  };
}

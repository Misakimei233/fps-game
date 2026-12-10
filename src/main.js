import { Game } from './core/Game.js';
import { BRAND } from './brand.js';

const canvas = document.getElementById('game');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('start');
const loading = document.getElementById('loading');

startBtn.disabled = true;
const game = new Game(canvas);
window.__game = game;
if (BRAND.title) {
  document.title = BRAND.title;
  startBtn.querySelector('.map').innerHTML = BRAND.mapLine;
}

game.init((p) => {
  loading.textContent = `正在加载 Dust II A 点地图… ${Math.round(p * 100)}%`;
}).then(() => {
  loading.textContent = '地图与武器已就绪 · 点击上方按钮进入战局';
  startBtn.disabled = false;
}).catch((e) => {
  loading.textContent = '加载失败: ' + e.message;
  console.error(e);
});

function lockPointer() {
  try {
    const p = canvas.requestPointerLock();
    if (p && typeof p.catch === 'function') {
      p.catch((e) => {
        console.warn('pointer lock refused:', e?.message || e);
        overlay.classList.remove('hidden');
      });
    }
  } catch (e) {
    console.warn('pointer lock error:', e);
    overlay.classList.remove('hidden');
  }
}

const NO_LOCK = navigator.webdriver === true || new URLSearchParams(location.search).get('nolock') === '1';

function enterGame() {
  // Call pointer lock synchronously inside the click gesture so Chromium/Edge never drops user activation.
  overlay.classList.add('hidden');
  if (NO_LOCK) {
    game.input.forceLocked = true;
    return;
  }
  lockPointer();
}

startBtn.addEventListener('click', enterGame);

// Clicking anywhere on the canvas while unlocked immediately re-locks cursor to crosshair.
canvas.addEventListener('click', () => {
  if (NO_LOCK) return;
  if (document.pointerLockElement !== canvas) {
    overlay.classList.add('hidden');
    lockPointer();
  }
});

document.addEventListener('pointerlockchange', () => {
  if (game.input?.forceLocked) return;
  if (document.pointerLockElement === canvas) {
    overlay.classList.add('hidden');
  } else {
    overlay.classList.remove('hidden');
  }
});

document.addEventListener('pointerlockerror', () => {
  setTimeout(() => {
    if (document.pointerLockElement !== canvas) overlay.classList.remove('hidden');
  }, 300);
});

canvas.addEventListener('mousedown', () => {
  if (game.round?.canRestart) game.round.restart();
});

window.__view = (x, y, z, yaw = 0, pitch = 0) => {
  overlay.classList.add('hidden');
  game.mode = 'fly';
  game.fly?.setView(x, y, z, yaw, pitch);
};
window.__play = () => {
  game.mode = 'play';
};
const q = new URLSearchParams(location.search).get('view');
if (q) {
  const [x, y, z, yaw, pitch] = q.split(',').map(Number);
  addEventListener('load', () => setTimeout(() => window.__view(x, y, z, yaw, pitch), 1500));
}

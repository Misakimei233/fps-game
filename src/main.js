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
  loading.textContent = '地图与武器已就绪 · 点击进入战局（锁定鼠标控制视角）';
  startBtn.disabled = false;
}).catch((e) => {
  loading.textContent = '加载失败: ' + e.message;
  console.error(e);
});

// Only skip native Pointer Lock when explicitly requested via ?nolock=1 (for automated tests).
const FORCE_NO_LOCK = new URLSearchParams(location.search).get('nolock') === '1';
let pointerLockRejected = false;

function activateFallbackLook() {
  pointerLockRejected = true;
  game.input.forceLocked = true;
  document.body.classList.add('in-game');
  overlay.classList.add('hidden');
}

function lockPointer() {
  if (FORCE_NO_LOCK) {
    activateFallbackLook();
    return;
  }
  const req = canvas.requestPointerLock || canvas.webkitRequestPointerLock || canvas.mozRequestPointerLock;
  if (!req) {
    activateFallbackLook();
    return;
  }
  try {
    const p = req.call(canvas);
    if (p && typeof p.catch === 'function') {
      p.catch((e) => {
        console.warn('pointer lock refused, falling back:', e?.message || e);
        // Embedded webviews / restricted iframes reject Pointer Lock with WrongDocumentError/SecurityError.
        if (e?.name === 'WrongDocumentError' || e?.name === 'SecurityError' || e?.name === 'NotSupportedError') {
          activateFallbackLook();
        } else {
          document.body.classList.remove('in-game');
          overlay.classList.remove('hidden');
        }
      });
    }
  } catch (e) {
    console.warn('pointer lock threw, falling back:', e);
    activateFallbackLook();
  }
}

function enterGame() {
  if (startBtn.disabled) return;
  // Request Pointer Lock FIRST synchronously inside the user click gesture before hiding overlay.
  lockPointer();
  document.body.classList.add('in-game');
  overlay.classList.add('hidden');
}

startBtn.addEventListener('click', enterGame);

// Clicking anywhere on the canvas while unlocked immediately re-locks cursor into the game.
canvas.addEventListener('mousedown', (e) => {
  if (game.round?.canRestart) game.round.restart();
  if (!FORCE_NO_LOCK && !pointerLockRejected && document.pointerLockElement !== canvas) {
    lockPointer();
    document.body.classList.add('in-game');
    overlay.classList.add('hidden');
  }
  // Prevent text selection / drag outside
  e.preventDefault();
});

document.addEventListener('pointerlockchange', () => {
  if (game.input?.forceLocked) return;
  if (document.pointerLockElement === canvas) {
    document.body.classList.add('in-game');
    overlay.classList.add('hidden');
  } else {
    document.body.classList.remove('in-game');
    overlay.classList.remove('hidden');
  }
});

document.addEventListener('pointerlockerror', () => {
  if (document.pointerLockElement !== canvas && !game.input?.forceLocked) {
    // Fallback so the player is never trapped unable to aim
    activateFallbackLook();
  }
});

// Esc exits fallback look back to overlay too
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && game.input?.forceLocked && !FORCE_NO_LOCK) {
    game.input.forceLocked = false;
    document.body.classList.remove('in-game');
    overlay.classList.remove('hidden');
  }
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

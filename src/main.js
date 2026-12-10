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
  const plain = () => {
    const q = canvas.requestPointerLock();
    if (q && typeof q.catch === 'function') {
      q.catch((e) => {
        console.warn('pointer lock refused:', e?.message || e);
        overlay.classList.remove('hidden');
      });
    }
  };
  try {
    const p = canvas.requestPointerLock({ unadjustedMovement: true });
    if (p && typeof p.catch === 'function') p.catch(plain);
  } catch {
    plain();
  }
}

const NO_LOCK = navigator.webdriver === true || new URLSearchParams(location.search).get('nolock') === '1';

function enterGame() {
  overlay.classList.add('hidden');
  if (NO_LOCK) {
    game.input.forceLocked = true;
    return;
  }
  if (document.fullscreenElement) {
    lockPointer();
    return;
  }
  let fs;
  try {
    fs = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
  } catch {
    fs = null;
  }
  if (fs && typeof fs.then === 'function') fs.then(lockPointer, lockPointer);
  else lockPointer();
}

startBtn.addEventListener('click', enterGame);

document.addEventListener('pointerlockchange', () => {
  if (game.input?.forceLocked) return;
  if (document.pointerLockElement !== canvas) overlay.classList.remove('hidden');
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

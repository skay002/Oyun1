import {
  PHASES,
  createInitialState,
  getAvailableActions,
  performAction,
  update,
} from './prototype.js';
import { renderScene } from './art.js';

const canvas = document.querySelector('#game-canvas');
const context = canvas.getContext('2d');
const phaseLabel = document.querySelector('#phase-label');
const speedValue = document.querySelector('#speed-value');
const distanceValue = document.querySelector('#distance-value');
const message = document.querySelector('#message');
const actionsElement = document.querySelector('#actions');
const restartButton = document.querySelector('#restart-button');
const journalList = document.querySelector('#journal-list');
const width = canvas.width;
const height = canvas.height;
const input = {
  throttle: false,
  brake: false,
  left: false,
  right: false,
};
const keyMap = {
  ArrowUp: 'throttle',
  KeyW: 'throttle',
  ArrowDown: 'brake',
  KeyS: 'brake',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};
const phaseLabels = {
  [PHASES.TITLE]: 'Başlangıç',
  [PHASES.RACE]: 'Son Yarış',
  [PHASES.CRASH]: 'Kaza',
  [PHASES.HOSPITAL]: 'Hastane',
  [PHASES.NEIGHBORHOOD]: 'Çınarlı Mahallesi',
  [PHASES.CAFE]: 'İnternet Kafe',
  [PHASES.FLASHBACK]: 'Anı: LAN Gecesi',
  [PHASES.RETURN]: 'Bugün',
};
const journalLabels = {
  'ilk-fotoğraf': 'İlk fotoğraf',
  'bakkal-anisi': 'Bakkal anısı',
  'okul-yolu-anisi': 'Okul yolu anısı',
  'nermin-anisi': 'Nermin Hanım ve internet kafe',
  'mert-lan-takimi': 'Mert ve LAN takımı',
  'elif-bulusma': 'Elif ve buluşma',
};

let state = createInitialState();
let previousTime = performance.now();
let actionSignature = '';

window.addEventListener('keydown', (event) => {
  const control = keyMap[event.code];

  if (control) {
    input[control] = true;
    event.preventDefault();
  }

  if (event.code === 'KeyR' && !event.repeat) {
    state = createInitialState();
  }

  if (event.code === 'Enter' && !event.repeat) {
    const [action] = getAvailableActions(state);
    if (action) {
      state = performAction(state, action.id);
    }
  }
});

window.addEventListener('keyup', (event) => {
  const control = keyMap[event.code];

  if (control) {
    input[control] = false;
    event.preventDefault();
  }
});

restartButton.addEventListener('click', () => {
  state = createInitialState();
});

document.querySelectorAll('[data-control]').forEach((button) => {
  const control = button.dataset.control;
  const release = () => {
    input[control] = false;
  };

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    input[control] = true;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
});

function frame(now) {
  const dt = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;
  state = update(state, input, dt);
  renderScene(context, state, now / 1000, width, height);
  updateDom(state);
  requestAnimationFrame(frame);
}

function updateDom(currentState) {
  phaseLabel.textContent = phaseLabels[currentState.phase];
  speedValue.textContent = Math.round(currentState.speed);
  distanceValue.textContent = Math.round(currentState.distance);
  message.textContent = currentState.message;

  const signature = JSON.stringify({
    phase: currentState.phase,
    flags: currentState.flags,
    journal: currentState.journal,
  });

  if (signature !== actionSignature) {
    actionSignature = signature;
    const actions = getAvailableActions(currentState);
    actionsElement.replaceChildren(...actions.map((action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.label;
      button.addEventListener('click', () => {
        state = performAction(state, action.id);
      });
      return button;
    }));

    const entries = currentState.journal.length > 0
      ? currentState.journal.map((id) => {
        const item = document.createElement('li');
        item.textContent = journalLabels[id] || id;
        return item;
      })
      : [document.createElement('li')];

    if (currentState.journal.length === 0) {
      entries[0].textContent = 'Henüz anı yok.';
    }
    journalList.replaceChildren(...entries);
  }
}

requestAnimationFrame(frame);

import {
  PHASES,
  createInitialState,
  getAvailableActions,
  performAction,
  update,
} from './prototype.js';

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
  render(state, now / 1000);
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

function render(currentState, time) {
  context.clearRect(0, 0, width, height);

  if (currentState.phase === PHASES.TITLE) {
    drawTitle();
    return;
  }

  if (currentState.phase === PHASES.RACE) {
    drawRoad(currentState, time);
    return;
  }

  if (currentState.phase === PHASES.CRASH) {
    drawCrash(currentState);
    return;
  }

  if (currentState.phase === PHASES.HOSPITAL) {
    drawHospital(time);
    return;
  }

  if (currentState.phase === PHASES.NEIGHBORHOOD) {
    drawNeighborhood(false);
    return;
  }

  if (currentState.phase === PHASES.CAFE) {
    drawCafe(false);
    return;
  }

  if (currentState.phase === PHASES.FLASHBACK) {
    drawCafe(true);
    drawFlashbackOverlay(currentState);
    return;
  }

  drawNeighborhood(true);
}

function drawTitle() {
  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, '#2a1730');
  background.addColorStop(0.55, '#17202d');
  background.addColorStop(1, '#080b12');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#f4ead8';
  context.font = 'bold 72px sans-serif';
  context.textAlign = 'center';
  context.fillText('BİR ZAMANLAR', width / 2, height * 0.42);
  context.fillStyle = '#e7a85c';
  context.font = '24px sans-serif';
  context.fillText('2000–2004 • Çınarlı Mahallesi', width / 2, height * 0.54);
  context.fillStyle = 'rgba(244, 234, 216, 0.75)';
  context.font = '20px sans-serif';
  context.fillText('Arda’nın hafıza yolculuğu', width / 2, height * 0.64);
  context.textAlign = 'start';
}

function drawRoad(currentState, time) {
  const horizon = height * 0.42;
  const sky = context.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#070b18');
  sky.addColorStop(1, '#38203a');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, horizon);

  context.fillStyle = '#f3d9a4';
  context.beginPath();
  context.arc(width * 0.78, height * 0.16, 28, 0, Math.PI * 2);
  context.fill();

  drawBuildings(currentState.distance, horizon);
  drawRoadSurface(horizon);
  drawLaneMarkers(currentState.distance, horizon);
  drawStreetLights(currentState.distance, horizon);

  if (currentState.speed > 55) {
    drawSpeedLines(currentState.speed, time);
  }

  drawCarRear(currentState, time);
}

function drawBuildings(distance, horizon) {
  for (let index = 0; index < 14; index += 1) {
    const span = width + 240;
    const x = ((index * 97 - distance * 0.12) % span + span) % span - 120;
    const buildingHeight = 70 + ((index * 43) % 130);
    const buildingWidth = 70 + ((index * 31) % 70);
    context.fillStyle = index % 2 === 0 ? '#11141e' : '#171522';
    context.fillRect(x, horizon - buildingHeight, buildingWidth, buildingHeight);
    context.fillStyle = 'rgba(231, 168, 92, 0.55)';

    for (let windowIndex = 0; windowIndex < 3; windowIndex += 1) {
      if ((index + windowIndex) % 3 !== 0) {
        context.fillRect(
          x + 12 + windowIndex * 20,
          horizon - buildingHeight + 18 + (windowIndex % 2) * 28,
          8,
          12,
        );
      }
    }
  }
}

function drawRoadSurface(horizon) {
  context.fillStyle = '#343038';
  context.beginPath();
  context.moveTo(width * 0.38, horizon);
  context.lineTo(width * 0.62, horizon);
  context.lineTo(width * 1.08, height);
  context.lineTo(width * -0.08, height);
  context.closePath();
  context.fill();

  context.fillStyle = '#20242c';
  context.beginPath();
  context.moveTo(width * 0.43, horizon);
  context.lineTo(width * 0.57, horizon);
  context.lineTo(width * 0.9, height);
  context.lineTo(width * 0.1, height);
  context.closePath();
  context.fill();
}

function drawLaneMarkers(distance, horizon) {
  for (let index = 0; index < 18; index += 1) {
    const progress = (index / 18 + distance * 0.0018) % 1;
    const y = horizon + (height - horizon) * progress * progress;
    const markerWidth = 2 + progress * 10;
    const markerHeight = 4 + progress * 24;
    context.fillStyle = `rgba(240, 220, 160, ${0.25 + progress * 0.65})`;
    context.fillRect(width / 2 - markerWidth / 2, y, markerWidth, markerHeight);
  }
}

function drawStreetLights(distance, horizon) {
  for (const side of [-1, 1]) {
    for (let index = 0; index < 6; index += 1) {
      const progress = (index / 6 + distance * 0.0012) % 1;
      const y = horizon + (height - horizon) * progress * progress;
      const x = width / 2 + side * (width * 0.08 + width * 0.42 * progress);
      const poleHeight = 20 + progress * 100;
      context.strokeStyle = '#3c3b42';
      context.lineWidth = 2 + progress * 4;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y - poleHeight);
      context.stroke();
      context.fillStyle = `rgba(255, 205, 120, ${0.35 + progress * 0.65})`;
      context.beginPath();
      context.arc(x, y - poleHeight, 3 + progress * 7, 0, Math.PI * 2);
      context.fill();
    }
  }
}

function drawSpeedLines(speed, time) {
  context.strokeStyle = `rgba(244, 234, 216, ${speed / 500})`;
  context.lineWidth = 2;

  for (let index = 0; index < 14; index += 1) {
    const x = (index * 83 + time * 240 * (speed / 120)) % width;
    const y = height * 0.45 + ((index * 47) % (height * 0.45));
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 30 + speed * 0.25, y);
    context.stroke();
  }
}

function drawCarRear(currentState, time) {
  const scale = 0.85 + (currentState.speed / 120) * 0.25;
  const x = width / 2 + currentState.roadOffset * width * 0.25;
  const y = height * 0.82 + Math.sin(time * 12) * (currentState.speed / 120) * 2;

  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = '#8f3f35';
  context.fillRect(-75, -35, 150, 65);
  context.fillRect(-55, -70, 110, 40);
  context.fillStyle = '#27313d';
  context.fillRect(-45, -62, 90, 25);
  context.fillStyle = '#ff6b5e';
  context.fillRect(-62, -5, 24, 12);
  context.fillRect(38, -5, 24, 12);
  context.fillStyle = '#11131a';
  context.fillRect(-82, 5, 18, 35);
  context.fillRect(64, 5, 18, 35);
  context.restore();
}

function drawCrash(currentState) {
  context.fillStyle = '#000000';
  context.fillRect(0, 0, width, height);

  if (currentState.crashElapsed < 0.35) {
    context.fillStyle = `rgba(255, 255, 255, ${1 - currentState.crashElapsed / 0.35})`;
    context.fillRect(0, 0, width, height);
  }
}

function drawHospital(time) {
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#101827');
  background.addColorStop(1, '#080b12');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#2b3140';
  context.fillRect(width * 0.12, height * 0.58, width * 0.55, height * 0.18);
  context.fillStyle = '#c9bda9';
  context.beginPath();
  context.arc(width * 0.2, height * 0.55, 24, 0, Math.PI * 2);
  context.fill();
  context.fillRect(width * 0.22, height * 0.53, width * 0.32, 34);

  context.strokeStyle = '#79c7a3';
  context.lineWidth = 3;
  context.beginPath();

  for (let index = 0; index < 120; index += 1) {
    const x = width * 0.72 + index * 1.4;
    const y = height * 0.52 + Math.sin(index * 0.35 + time * 4) * 8 * Math.sin(index * 0.08);

    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }

  context.stroke();
  context.fillStyle = 'rgba(244, 234, 216, 0.75)';
  context.font = '20px sans-serif';
  context.fillText('HASTANE', width * 0.08, height * 0.16);
}

function drawNeighborhood(returning) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, returning ? '#1b2430' : '#101827');
  sky.addColorStop(1, '#080b12');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#252a35';
  context.fillRect(0, height * 0.7, width, height * 0.3);
  context.fillStyle = '#34343a';
  context.fillRect(0, height * 0.76, width, height * 0.12);

  drawBuilding(width * 0.06, height * 0.28, width * 0.25, height * 0.34, 'İNTERNET KAFE', returning);
  drawBuilding(width * 0.38, height * 0.36, width * 0.22, height * 0.26, 'BAKKAL', returning);
  drawBuilding(width * 0.66, height * 0.24, width * 0.27, height * 0.38, 'OKUL YOLU', returning);
  drawPerson(width * 0.5, height * 0.72, '#e7c39a');

  context.fillStyle = 'rgba(244, 234, 216, 0.75)';
  context.font = '20px sans-serif';
  context.fillText(returning ? 'BUGÜN • ÇINARLI MAHALLESİ' : 'ÇINARLI MAHALLESİ', width * 0.06, height * 0.14);
}

function drawBuilding(x, y, buildingWidth, buildingHeight, label, returning) {
  context.fillStyle = returning ? '#2d2a2a' : '#1b2230';
  context.fillRect(x, y, buildingWidth, buildingHeight);
  context.fillStyle = returning ? '#e7a85c' : '#79a7c7';

  for (let index = 0; index < 3; index += 1) {
    context.fillRect(x + 18 + index * 42, y + 24, 20, 26);
  }

  context.fillStyle = '#f4ead8';
  context.font = 'bold 16px sans-serif';
  context.fillText(label, x + 12, y + buildingHeight - 16);
}

function drawCafe(flashback) {
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, flashback ? '#3a2418' : '#101827');
  background.addColorStop(1, flashback ? '#1d130e' : '#080b12');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.fillStyle = flashback ? '#4a2f1d' : '#222a38';
  context.fillRect(0, height * 0.62, width, height * 0.38);
  context.fillStyle = flashback ? '#6b4426' : '#303a4a';
  context.fillRect(width * 0.08, height * 0.68, width * 0.84, height * 0.12);

  drawCRT(width * 0.16, height * 0.34, flashback);
  drawCRT(width * 0.42, height * 0.34, flashback);
  drawCRT(width * 0.68, height * 0.34, flashback);

  context.fillStyle = flashback ? '#f0d7ae' : '#c9bda9';
  context.beginPath();
  context.arc(width * 0.84, height * 0.5, 18, 0, Math.PI * 2);
  context.fill();
  context.fillRect(width * 0.82, height * 0.54, 34, 70);

  if (flashback) {
    drawPerson(width * 0.28, height * 0.72, '#e7c39a');
    drawPerson(width * 0.58, height * 0.72, '#c9bda9');
  }

  context.fillStyle = '#f4ead8';
  context.font = '20px sans-serif';
  context.fillText(flashback ? '2003 • İNTERNET KAFE' : 'İNTERNET KAFE', width * 0.06, height * 0.14);
}

function drawCRT(x, y, on) {
  context.fillStyle = '#11131a';
  context.fillRect(x, y, 120, 90);
  context.fillStyle = on ? '#79c7a3' : '#34404a';
  context.fillRect(x + 12, y + 12, 96, 58);
  context.fillStyle = '#11131a';
  context.fillRect(x + 52, y + 90, 16, 20);
  context.fillRect(x + 32, y + 110, 56, 10);
}

function drawPerson(x, y, color) {
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 7;
  context.lineCap = 'round';
  context.beginPath();
  context.arc(x, y - 58, 12, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(x, y - 42);
  context.lineTo(x, y - 8);
  context.moveTo(x, y - 32);
  context.lineTo(x - 18, y - 16);
  context.moveTo(x, y - 32);
  context.lineTo(x + 18, y - 16);
  context.moveTo(x, y - 8);
  context.lineTo(x - 15, y + 22);
  context.moveTo(x, y - 8);
  context.lineTo(x + 15, y + 22);
  context.stroke();
}

function drawFlashbackOverlay(currentState) {
  context.fillStyle = 'rgba(231, 168, 92, 0.1)';
  context.fillRect(0, 0, width, height);
  context.fillStyle = 'rgba(255, 240, 200, 0.92)';
  context.font = 'bold 34px sans-serif';
  context.textAlign = 'center';
  const text = currentState.flags.flashbackComplete ? 'Anı tamamlandı' : 'Bir arkadaşını takıma çağır';
  context.fillText(text, width / 2, height * 0.24);
  context.textAlign = 'start';
}

requestAnimationFrame(frame);

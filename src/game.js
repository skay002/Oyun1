import { PHASES, createInitialState, enterCar, update } from './prototype.js';

const canvas = document.querySelector('#game-canvas');
const context = canvas.getContext('2d');
const phaseLabel = document.querySelector('#phase-label');
const speedValue = document.querySelector('#speed-value');
const distanceValue = document.querySelector('#distance-value');
const message = document.querySelector('#message');
const enterButton = document.querySelector('#enter-button');
const restartButton = document.querySelector('#restart-button');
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
  [PHASES.INTRO]: 'Hazırlık',
  [PHASES.DRIVING]: 'Sürüş',
  [PHASES.TAKEOVER]: 'Hikâye devreye giriyor',
  [PHASES.CRASH]: 'Kaza',
  [PHASES.WAKE]: 'Bugün',
};

let state = createInitialState();
let previousTime = performance.now();

window.addEventListener('keydown', (event) => {
  const control = keyMap[event.code];

  if (control) {
    input[control] = true;
    event.preventDefault();
  }

  if (event.code === 'KeyE' && !event.repeat) {
    state = enterCar(state);
  }

  if (event.code === 'KeyR' && !event.repeat) {
    state = createInitialState();
  }
});

window.addEventListener('keyup', (event) => {
  const control = keyMap[event.code];

  if (control) {
    input[control] = false;
    event.preventDefault();
  }
});

enterButton.addEventListener('click', () => {
  state = enterCar(state);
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
  enterButton.hidden = currentState.phase !== PHASES.INTRO;
  restartButton.hidden = currentState.phase === PHASES.INTRO;
}

function render(currentState, time) {
  context.clearRect(0, 0, width, height);

  if (currentState.phase === PHASES.INTRO) {
    drawIntro(time);
    return;
  }

  if (currentState.phase === PHASES.WAKE) {
    drawWake(time);
    return;
  }

  if (currentState.phase === PHASES.CRASH) {
    drawCrash(currentState);
    return;
  }

  drawRoad(currentState, time);

  if (currentState.phase === PHASES.TAKEOVER) {
    drawTakeover(currentState, time);
  }
}

function drawIntro(time) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0b1020');
  sky.addColorStop(1, '#2a1730');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#11151f';
  context.fillRect(0, height * 0.62, width, height * 0.38);
  context.fillStyle = '#1d2029';
  context.fillRect(width * 0.08, height * 0.25, width * 0.34, height * 0.4);
  context.fillStyle = '#e7a85c';
  context.fillRect(width * 0.14, height * 0.34, width * 0.08, height * 0.1);
  context.fillStyle = '#252a35';
  context.fillRect(width * 0.42, height * 0.42, width * 0.42, height * 0.24);
  drawCarSide(width * 0.52, height * 0.68, 1.15);
  drawMemo(width * 0.36, height * 0.67 + Math.sin(time * 2) * 2);

  context.fillStyle = 'rgba(244, 234, 216, 0.75)';
  context.font = '20px sans-serif';
  context.fillText("2000'ler İstanbul • Gece", width * 0.08, height * 0.16);
}

function drawCarSide(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = '#8f3f35';
  context.fillRect(-90, -35, 180, 45);
  context.fillRect(-55, -65, 100, 35);
  context.fillStyle = '#27313d';
  context.fillRect(-45, -58, 34, 24);
  context.fillRect(0, -58, 34, 24);
  context.fillStyle = '#11131a';
  drawWheel(-55, 12, 20);
  drawWheel(55, 12, 20);
  context.restore();
}

function drawWheel(x, y, radius) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#3b404a';
  context.beginPath();
  context.arc(x, y, radius * 0.45, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#11131a';
}

function drawMemo(x, y) {
  context.strokeStyle = '#e7c39a';
  context.fillStyle = '#e7c39a';
  context.lineWidth = 8;
  context.lineCap = 'round';
  context.beginPath();
  context.arc(x, y - 70, 14, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(x, y - 52);
  context.lineTo(x, y - 10);
  context.moveTo(x, y - 40);
  context.lineTo(x - 22, y - 20);
  context.moveTo(x, y - 40);
  context.lineTo(x + 22, y - 25);
  context.moveTo(x, y - 10);
  context.lineTo(x - 18, y + 25);
  context.moveTo(x, y - 10);
  context.lineTo(x + 18, y + 25);
  context.stroke();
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

function drawTakeover(currentState, time) {
  const intensity = Math.min(1, currentState.takeoverElapsed / 2);

  context.save();
  for (let index = 0; index < 8; index += 1) {
    const y = (Math.sin(time * 7 + index * 13) * 0.5 + 0.5) * height;
    const sliceHeight = 18 + (index % 3) * 14;
    const offset = Math.sin(time * 11 + index) * 35 * intensity;
    context.drawImage(canvas, 0, y, width, sliceHeight, offset, y, width, sliceHeight);
  }
  context.restore();

  context.fillStyle = 'rgba(231, 168, 92, 0.12)';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgba(255, 230, 180, 0.45)';
  context.lineWidth = 4;

  for (let index = 0; index < 5; index += 1) {
    context.strokeRect(width * 0.08 + index * 54, height * 0.68 - index * 24, 46, 34);
  }

  context.fillStyle = 'rgba(255, 240, 200, 0.92)';
  context.font = 'bold 44px sans-serif';
  context.textAlign = 'center';
  const text = currentState.takeoverElapsed < 2 ? 'Memo, dur!' : 'Anılar geri dönüyor...';
  context.fillText(text, width / 2, height * 0.24);
  context.textAlign = 'start';

  if (currentState.takeoverElapsed < 0.18) {
    context.fillStyle = `rgba(255, 255, 255, ${0.5 * (1 - currentState.takeoverElapsed / 0.18)})`;
    context.fillRect(0, 0, width, height);
  }
}

function drawCrash(currentState) {
  context.fillStyle = '#000000';
  context.fillRect(0, 0, width, height);

  if (currentState.crashElapsed < 0.35) {
    context.fillStyle = `rgba(255, 255, 255, ${1 - currentState.crashElapsed / 0.35})`;
    context.fillRect(0, 0, width, height);
  }
}

function drawWake(time) {
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#101827');
  background.addColorStop(1, '#080b12');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#182438';
  context.fillRect(width * 0.68, height * 0.16, width * 0.2, height * 0.28);
  context.fillStyle = '#e7a85c';

  for (let index = 0; index < 8; index += 1) {
    context.fillRect(width * 0.7 + (index % 4) * 42, height * 0.22 + Math.floor(index / 4) * 54, 12, 18);
  }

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
  context.fillText('BUGÜN', width * 0.08, height * 0.16);
}

requestAnimationFrame(frame);

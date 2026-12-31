import { PHASES } from './prototype.js';

const view = { context: null, width: 960, height: 540 };
const textureCache = new Map();

export function renderScene(context, state, time, width, height) {
  view.context = context;
  view.width = width;
  view.height = height;
  context.clearRect(0, 0, width, height);

  if (state.phase === PHASES.TITLE) {
    drawTitle(time);
  } else if (state.phase === PHASES.RACE) {
    drawRace(state, time);
  } else if (state.phase === PHASES.CRASH) {
    drawCrash(state);
  } else if (state.phase === PHASES.HOSPITAL) {
    drawHospital(time);
  } else if (state.phase === PHASES.NEIGHBORHOOD) {
    drawNeighborhood(false, time);
  } else if (state.phase === PHASES.CAFE) {
    drawCafe(false, time);
  } else if (state.phase === PHASES.FLASHBACK) {
    drawCafe(true, time);
    drawFlashbackOverlay(state);
  } else {
    drawNeighborhood(true, time);
  }

  if (state.phase !== PHASES.CRASH) {
    drawDust(time, state.phase === PHASES.FLASHBACK);
    drawFilmGrain(time);
    drawVignette();
  }
}

function drawTitle(time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, '#2a1730');
  background.addColorStop(0.55, '#17202d');
  background.addColorStop(1, '#080b12');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#11151f';
  for (let index = 0; index < 9; index += 1) {
    const buildingWidth = 70 + (index % 3) * 24;
    const buildingHeight = 90 + (index % 4) * 36;
    ctx.fillRect(index * 118 - 30, height * 0.62 - buildingHeight, buildingWidth, buildingHeight);
  }

  drawCharacter(width * 0.78, height * 0.9, {
    scale: 1.25,
    skin: '#c99a73',
    hair: '#241b18',
    shirt: '#26313d',
    pants: '#20242c',
    jacket: '#8f3f35',
    gloves: true,
    time,
    phase: 1,
  });

  ctx.fillStyle = '#f4ead8';
  ctx.font = 'bold 68px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BİR ZAMANLAR', width * 0.42, height * 0.4);
  ctx.fillStyle = '#e7a85c';
  ctx.font = '24px sans-serif';
  ctx.fillText('2000–2004 • Çınarlı Mahallesi', width * 0.42, height * 0.52);
  ctx.fillStyle = 'rgba(244, 234, 216, 0.75)';
  ctx.font = '20px sans-serif';
  ctx.fillText('Arda’nın hafıza yolculuğu', width * 0.42, height * 0.62);
  ctx.textAlign = 'start';
}

function drawRace(state, time) {
  const ctx = view.context;
  const shake = (state.speed / 120) * 1.4;
  ctx.save();
  ctx.translate(Math.sin(time * 37) * shake, Math.cos(time * 29) * shake);
  drawRoadScene(state, time);
  ctx.restore();
}

function drawRoadScene(state, time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const horizon = height * 0.42;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#070b18');
  sky.addColorStop(1, '#38203a');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, width + 40, horizon + 20);

  drawLightBloom(width * 0.78, height * 0.16, 90, 'rgba(243, 217, 164, 0.35)');
  ctx.fillStyle = '#f3d9a4';
  ctx.beginPath();
  ctx.arc(width * 0.78, height * 0.16, 28, 0, Math.PI * 2);
  ctx.fill();

  drawBuildings(state.distance, horizon);
  drawRoadSurface(horizon);
  drawLaneMarkers(state.distance, horizon);
  drawStreetLights(state.distance, horizon);

  if (state.speed > 55) {
    drawSpeedLines(state.speed, time);
  }

  drawCarRear(state, time);
}

function drawBuildings(distance, horizon) {
  const ctx = view.context;
  const width = view.width;

  for (let index = 0; index < 14; index += 1) {
    const span = width + 240;
    const x = ((index * 97 - distance * 0.12) % span + span) % span - 120;
    const buildingHeight = 70 + ((index * 43) % 130);
    const buildingWidth = 70 + ((index * 31) % 70);
    const wall = ctx.createLinearGradient(x, horizon - buildingHeight, x, horizon);
    wall.addColorStop(0, index % 2 === 0 ? '#171a24' : '#1d1926');
    wall.addColorStop(1, '#0d1018');
    ctx.fillStyle = wall;
    ctx.fillRect(x, horizon - buildingHeight, buildingWidth, buildingHeight);

    const texture = getTexture('wall');
    if (texture) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = ctx.createPattern(texture, 'repeat');
      ctx.fillRect(x, horizon - buildingHeight, buildingWidth, buildingHeight);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(231, 168, 92, 0.65)';
    for (let windowIndex = 0; windowIndex < 3; windowIndex += 1) {
      if ((index + windowIndex) % 3 !== 0) {
        const windowX = x + 12 + windowIndex * 20;
        const windowY = horizon - buildingHeight + 18 + (windowIndex % 2) * 28;
        ctx.fillRect(windowX, windowY, 8, 12);
        ctx.fillStyle = 'rgba(231, 168, 92, 0.18)';
        ctx.fillRect(windowX - 3, windowY - 3, 14, 18);
        ctx.fillStyle = 'rgba(231, 168, 92, 0.65)';
      }
    }

    ctx.strokeStyle = 'rgba(10, 12, 18, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, horizon - buildingHeight + 8);
    ctx.lineTo(x + buildingWidth, horizon - buildingHeight + 8);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(20, 22, 28, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, horizon - 105);
  ctx.quadraticCurveTo(width * 0.5, horizon - 70, width, horizon - 115);
  ctx.stroke();
}

function drawRoadSurface(horizon) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const asphalt = ctx.createLinearGradient(0, horizon, 0, height);
  asphalt.addColorStop(0, '#343038');
  asphalt.addColorStop(1, '#17191f');
  ctx.fillStyle = asphalt;
  ctx.beginPath();
  ctx.moveTo(width * 0.38, horizon);
  ctx.lineTo(width * 0.62, horizon);
  ctx.lineTo(width * 1.08, height);
  ctx.lineTo(width * -0.08, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.moveTo(width * 0.43, horizon);
  ctx.lineTo(width * 0.57, horizon);
  ctx.lineTo(width * 0.9, height);
  ctx.lineTo(width * 0.1, height);
  ctx.closePath();
  ctx.fill();

  const texture = getTexture('asphalt');
  if (texture) {
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = ctx.createPattern(texture, 'repeat');
    ctx.fillRect(0, horizon, width, height - horizon);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(10, 11, 15, 0.45)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 7; index += 1) {
    const y = horizon + 40 + index * 42;
    const x = width * 0.5 + Math.sin(index * 12.3) * width * 0.18;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18, y + 8);
    ctx.lineTo(x + 30, y + 3);
    ctx.stroke();
  }
}

function drawLaneMarkers(distance, horizon) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;

  for (let index = 0; index < 18; index += 1) {
    const progress = (index / 18 + distance * 0.0018) % 1;
    const y = horizon + (height - horizon) * progress * progress;
    const markerWidth = 2 + progress * 10;
    const markerHeight = 4 + progress * 24;
    ctx.fillStyle = `rgba(240, 220, 160, ${0.25 + progress * 0.65})`;
    ctx.fillRect(width / 2 - markerWidth / 2, y, markerWidth, markerHeight);
  }
}

function drawStreetLights(distance, horizon) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;

  for (const side of [-1, 1]) {
    for (let index = 0; index < 6; index += 1) {
      const progress = (index / 6 + distance * 0.0012) % 1;
      const y = horizon + (height - horizon) * progress * progress;
      const x = width / 2 + side * (width * 0.08 + width * 0.42 * progress);
      const poleHeight = 20 + progress * 100;
      ctx.strokeStyle = '#3c3b42';
      ctx.lineWidth = 2 + progress * 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - poleHeight);
      ctx.stroke();
      drawLightBloom(x, y - poleHeight, 18 + progress * 42, 'rgba(255, 205, 120, 0.28)');
      ctx.fillStyle = `rgba(255, 205, 120, ${0.35 + progress * 0.65})`;
      ctx.beginPath();
      ctx.arc(x, y - poleHeight, 3 + progress * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSpeedLines(speed, time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  ctx.strokeStyle = `rgba(244, 234, 216, ${speed / 500})`;
  ctx.lineWidth = 2;

  for (let index = 0; index < 14; index += 1) {
    const x = (index * 83 + time * 240 * (speed / 120)) % width;
    const y = height * 0.45 + ((index * 47) % (height * 0.45));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 + speed * 0.25, y);
    ctx.stroke();
  }
}

function drawCarRear(state, time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const scale = 0.85 + (state.speed / 120) * 0.25;
  const x = width / 2 + state.roadOffset * width * 0.25;
  const y = height * 0.82 + Math.sin(time * 12) * (state.speed / 120) * 2;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 48, 100, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(0, -70, 0, 40);
  body.addColorStop(0, '#a64b3f');
  body.addColorStop(0.55, '#8f3f35');
  body.addColorStop(1, '#5e2925');
  ctx.fillStyle = body;
  ctx.fillRect(-75, -35, 150, 65);
  ctx.fillRect(-55, -70, 110, 40);

  ctx.fillStyle = '#27313d';
  ctx.fillRect(-45, -62, 90, 25);
  ctx.fillStyle = 'rgba(180, 210, 230, 0.18)';
  ctx.beginPath();
  ctx.moveTo(-42, -60);
  ctx.lineTo(-10, -60);
  ctx.lineTo(-28, -39);
  ctx.lineTo(-42, -39);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1b1d22';
  ctx.beginPath();
  ctx.arc(0, -52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -44, 16, 18);

  ctx.strokeStyle = 'rgba(40, 20, 18, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-70, -28);
  ctx.lineTo(70, -28);
  ctx.moveTo(-70, 18);
  ctx.lineTo(70, 18);
  ctx.stroke();

  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(-22, 8, 44, 14);
  ctx.fillStyle = '#2a2a2a';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('34 ARDA', 0, 18);
  ctx.textAlign = 'start';

  drawLightBloom(-50, 1, 28, 'rgba(255, 80, 70, 0.35)');
  drawLightBloom(50, 1, 28, 'rgba(255, 80, 70, 0.35)');
  ctx.fillStyle = '#ff6b5e';
  ctx.fillRect(-62, -5, 24, 12);
  ctx.fillRect(38, -5, 24, 12);

  ctx.fillStyle = '#11131a';
  ctx.fillRect(-82, 5, 18, 35);
  ctx.fillRect(64, 5, 18, 35);
  ctx.fillStyle = '#3b404a';
  ctx.fillRect(-80, 12, 14, 20);
  ctx.fillRect(66, 12, 14, 20);

  ctx.fillStyle = '#2b2d33';
  ctx.fillRect(-58, 30, 116, 12);
  ctx.fillStyle = '#171920';
  ctx.fillRect(48, 38, 18, 8);

  if (state.speed > 20) {
    for (let index = 0; index < 4; index += 1) {
      const smoke = (time * 30 + index * 18) % 70;
      ctx.fillStyle = `rgba(180, 180, 180, ${0.12 * (1 - smoke / 70)})`;
      ctx.beginPath();
      ctx.arc(58 + smoke * 0.4, 44 - smoke * 0.25, 5 + smoke * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCrash(state) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  if (state.crashElapsed < 0.35) {
    ctx.fillStyle = `rgba(255, 255, 255, ${1 - state.crashElapsed / 0.35})`;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawHospital(time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#101827');
  background.addColorStop(1, '#080b12');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#182438';
  ctx.fillRect(width * 0.68, height * 0.14, width * 0.22, height * 0.3);
  ctx.fillStyle = 'rgba(180, 210, 230, 0.18)';
  for (let index = 0; index < 6; index += 1) {
    ctx.fillRect(width * 0.69, height * 0.16 + index * 22, width * 0.2, 8);
  }

  ctx.fillStyle = '#2b3140';
  ctx.fillRect(width * 0.1, height * 0.58, width * 0.58, height * 0.18);
  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(width * 0.12, height * 0.54, width * 0.54, height * 0.1);
  ctx.fillStyle = '#c9bda9';
  ctx.beginPath();
  ctx.ellipse(width * 0.2, height * 0.53, 28, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8f3f35';
  ctx.fillRect(width * 0.24, height * 0.54, width * 0.38, height * 0.12);
  ctx.strokeStyle = 'rgba(80, 40, 35, 0.35)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(width * 0.26 + index * 55, height * 0.55);
    ctx.lineTo(width * 0.26 + index * 55, height * 0.65);
    ctx.stroke();
  }

  drawCharacter(width * 0.84, height * 0.82, {
    scale: 0.95,
    skin: '#c99a73',
    hair: '#6b6b6b',
    shirt: '#e8e8e8',
    pants: '#3b4652',
    coat: true,
    time,
    phase: 2,
  });

  ctx.strokeStyle = '#79c7a3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let index = 0; index < 120; index += 1) {
    const x = width * 0.68 + index * 1.4;
    const y = height * 0.42 + Math.sin(index * 0.35 + time * 4) * 8 * Math.sin(index * 0.08);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  ctx.strokeStyle = '#7b8794';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(width * 0.32, height * 0.28);
  ctx.lineTo(width * 0.32, height * 0.72);
  ctx.moveTo(width * 0.29, height * 0.28);
  ctx.lineTo(width * 0.35, height * 0.28);
  ctx.stroke();
  ctx.fillStyle = 'rgba(180, 220, 230, 0.35)';
  ctx.fillRect(width * 0.3, height * 0.3, 18, 34);

  ctx.fillStyle = 'rgba(244, 234, 216, 0.75)';
  ctx.font = '20px sans-serif';
  ctx.fillText('HASTANE', width * 0.06, height * 0.14);
}

function drawNeighborhood(returning, time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, returning ? '#1b2430' : '#101827');
  sky.addColorStop(1, '#080b12');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#252a35';
  ctx.fillRect(0, height * 0.7, width, height * 0.3);
  const road = ctx.createLinearGradient(0, height * 0.74, 0, height * 0.9);
  road.addColorStop(0, '#3a3a40');
  road.addColorStop(1, '#202228');
  ctx.fillStyle = road;
  ctx.fillRect(0, height * 0.76, width, height * 0.12);

  const asphalt = getTexture('asphalt');
  if (asphalt) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = ctx.createPattern(asphalt, 'repeat');
    ctx.fillRect(0, height * 0.76, width, height * 0.12);
    ctx.restore();
  }

  drawBuilding(width * 0.06, height * 0.28, width * 0.25, height * 0.34, 'İNTERNET KAFE', returning, 'cafe');
  drawBuilding(width * 0.38, height * 0.36, width * 0.22, height * 0.26, 'BAKKAL', returning, 'bakkal');
  drawBuilding(width * 0.66, height * 0.24, width * 0.27, height * 0.38, 'OKUL YOLU', returning, 'school');

  drawLightBloom(width * 0.18, height * 0.22, 70, returning ? 'rgba(231, 168, 92, 0.22)' : 'rgba(121, 167, 199, 0.18)');
  drawCharacter(width * 0.5, height * 0.74, {
    scale: 0.9,
    skin: '#c99a73',
    hair: '#241b18',
    shirt: '#26313d',
    pants: '#20242c',
    jacket: '#8f3f35',
    walking: true,
    time,
    phase: 0,
  });

  if (returning) {
    drawCharacter(width * 0.42, height * 0.74, {
      scale: 0.82,
      skin: '#c99a73',
      hair: '#2b211d',
      shirt: '#4a5a48',
      pants: '#2b2d33',
      time,
      phase: 2,
    });
    drawCharacter(width * 0.58, height * 0.74, {
      scale: 0.82,
      skin: '#d2a37d',
      hair: '#3a241d',
      hairStyle: 'long',
      shirt: '#6b4a5a',
      pants: '#2b2d33',
      time,
      phase: 4,
    });
  }

  ctx.strokeStyle = 'rgba(20, 22, 28, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.2);
  ctx.quadraticCurveTo(width * 0.5, height * 0.28, width, height * 0.18);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244, 234, 216, 0.75)';
  ctx.font = '20px sans-serif';
  ctx.fillText(returning ? 'BUGÜN • ÇINARLI MAHALLESİ' : 'ÇINARLI MAHALLESİ', width * 0.06, height * 0.14);
}

function drawBuilding(x, y, buildingWidth, buildingHeight, label, returning, type) {
  const ctx = view.context;
  const wall = ctx.createLinearGradient(x, y, x, y + buildingHeight);
  wall.addColorStop(0, returning ? '#3a3130' : '#1b2230');
  wall.addColorStop(1, returning ? '#241f20' : '#111824');
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, buildingWidth, buildingHeight);

  const texture = getTexture('wall');
  if (texture) {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = ctx.createPattern(texture, 'repeat');
    ctx.fillRect(x, y, buildingWidth, buildingHeight);
    ctx.restore();
  }

  ctx.fillStyle = returning ? '#e7a85c' : '#79a7c7';
  for (let index = 0; index < 3; index += 1) {
    const windowX = x + 18 + index * 42;
    const windowY = y + 24;
    ctx.fillRect(windowX, windowY, 20, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(windowX + 3, windowY + 3, 6, 20);
    ctx.fillStyle = returning ? '#e7a85c' : '#79a7c7';
  }

  ctx.fillStyle = '#11131a';
  ctx.fillRect(x + buildingWidth * 0.42, y + buildingHeight * 0.55, buildingWidth * 0.18, buildingHeight * 0.45);
  ctx.fillStyle = '#f4ead8';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(label, x + 12, y + buildingHeight - 16);

  if (type === 'bakkal') {
    ctx.fillStyle = returning ? '#8f3f35' : '#3d4a5a';
    ctx.fillRect(x - 6, y + buildingHeight * 0.42, buildingWidth + 12, 18);
    ctx.fillStyle = '#f4ead8';
    ctx.font = '12px sans-serif';
    ctx.fillText('BAKKAL', x + 16, y + buildingHeight * 0.42 + 13);
  }

  if (type === 'cafe') {
    ctx.fillStyle = '#11131a';
    ctx.fillRect(x + buildingWidth - 54, y + 18, 34, 26);
    ctx.fillStyle = returning ? '#79c7a3' : '#34404a';
    ctx.fillRect(x + buildingWidth - 49, y + 23, 24, 16);
  }

  if (type === 'school') {
    ctx.strokeStyle = '#7b8794';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + buildingWidth - 20, y + buildingHeight);
    ctx.lineTo(x + buildingWidth - 20, y + buildingHeight - 70);
    ctx.stroke();
    ctx.fillStyle = '#e7a85c';
    ctx.fillRect(x + buildingWidth - 42, y + buildingHeight - 82, 44, 18);
  }
}

function drawCafe(flashback, time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, flashback ? '#3a2418' : '#101827');
  background.addColorStop(1, flashback ? '#1d130e' : '#080b12');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = flashback ? '#4a2f1d' : '#222a38';
  ctx.fillRect(0, height * 0.62, width, height * 0.38);
  const wood = getTexture('wood');
  if (wood) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = ctx.createPattern(wood, 'repeat');
    ctx.fillRect(0, height * 0.62, width, height * 0.38);
    ctx.restore();
  }

  ctx.fillStyle = flashback ? '#6b4426' : '#303a4a';
  ctx.fillRect(width * 0.08, height * 0.68, width * 0.84, height * 0.12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(width * 0.08, height * 0.68, width * 0.84, 4);

  drawCRT(width * 0.14, height * 0.32, flashback, time, 0);
  drawCRT(width * 0.4, height * 0.32, flashback, time, 1);
  drawCRT(width * 0.66, height * 0.32, flashback, time, 2);

  drawCharacter(width * 0.86, height * 0.76, {
    scale: 0.88,
    skin: '#c99a73',
    hair: '#8a8a8a',
    hairStyle: 'bun',
    shirt: flashback ? '#6b4a5a' : '#4a5a68',
    pants: '#2b2d33',
    time,
    phase: 3,
  });

  if (flashback) {
    drawCharacter(width * 0.24, height * 0.82, {
      scale: 0.95,
      skin: '#c99a73',
      hair: '#241b18',
      shirt: '#26313d',
      pants: '#20242c',
      jacket: '#8f3f35',
      time,
      phase: 0,
    });
    drawCharacter(width * 0.48, height * 0.82, {
      scale: 0.92,
      skin: '#c99a73',
      hair: '#2b211d',
      shirt: '#4a5a48',
      pants: '#2b2d33',
      time,
      phase: 2,
    });
    drawCharacter(width * 0.66, height * 0.82, {
      scale: 0.92,
      skin: '#d2a37d',
      hair: '#3a241d',
      hairStyle: 'long',
      shirt: '#6b4a5a',
      pants: '#2b2d33',
      time,
      phase: 4,
    });
  } else {
    drawCharacter(width * 0.28, height * 0.82, {
      scale: 0.95,
      skin: '#c99a73',
      hair: '#241b18',
      shirt: '#26313d',
      pants: '#20242c',
      jacket: '#8f3f35',
      time,
      phase: 0,
    });
  }

  ctx.strokeStyle = flashback ? '#2a1a12' : '#11151d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width * 0.14, height * 0.52);
  ctx.bezierCurveTo(width * 0.3, height * 0.62, width * 0.5, height * 0.54, width * 0.66, height * 0.62);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244, 234, 216, 0.75)';
  ctx.font = '20px sans-serif';
  ctx.fillText(flashback ? '2003 • İNTERNET KAFE' : 'İNTERNET KAFE', width * 0.06, height * 0.14);
}

function drawCRT(x, y, on, time, index) {
  const ctx = view.context;
  const casing = ctx.createLinearGradient(x, y, x + 120, y + 90);
  casing.addColorStop(0, '#2b2d33');
  casing.addColorStop(1, '#11131a');
  ctx.fillStyle = casing;
  ctx.fillRect(x, y, 120, 90);

  if (on) {
    drawLightBloom(x + 60, y + 42, 80, 'rgba(121, 199, 163, 0.18)');
  }

  const screen = ctx.createLinearGradient(x + 12, y + 12, x + 108, y + 70);
  screen.addColorStop(0, on ? '#79c7a3' : '#34404a');
  screen.addColorStop(1, on ? '#2f6f5a' : '#1d252d');
  ctx.fillStyle = screen;
  ctx.fillRect(x + 12, y + 12, 96, 58);

  if (on) {
    ctx.fillStyle = 'rgba(10, 30, 24, 0.45)';
    for (let line = 0; line < 8; line += 1) {
      ctx.fillRect(x + 12, y + 14 + line * 7, 96, 2);
    }
    ctx.fillStyle = 'rgba(240, 255, 240, 0.35)';
    const cursorX = x + 24 + ((time * 30 + index * 20) % 60);
    ctx.fillRect(cursorX, y + 24 + index * 8, 18, 4);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 14);
  ctx.lineTo(x + 46, y + 14);
  ctx.lineTo(x + 20, y + 66);
  ctx.lineTo(x + 12, y + 66);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#11131a';
  ctx.fillRect(x + 52, y + 90, 16, 20);
  ctx.fillRect(x + 32, y + 110, 56, 10);
  ctx.fillStyle = '#2b2d33';
  ctx.fillRect(x + 18, y + 122, 84, 16);
  ctx.fillStyle = on ? '#79c7a3' : '#5a3a3a';
  ctx.beginPath();
  ctx.arc(x + 104, y + 82, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlashbackOverlay(state) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  ctx.fillStyle = 'rgba(231, 168, 92, 0.1)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(255, 240, 200, 0.92)';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  const text = state.flags.flashbackComplete ? 'Anı tamamlandı' : 'Bir arkadaşını takıma çağır';
  ctx.fillText(text, width / 2, height * 0.24);
  ctx.textAlign = 'start';
}

function drawCharacter(x, y, options) {
  const ctx = view.context;
  const {
    scale = 1,
    skin = '#c99a73',
    hair = '#241b18',
    hairStyle = 'short',
    shirt = '#26313d',
    pants = '#20242c',
    jacket = null,
    coat = false,
    gloves = false,
    walking = false,
    time = 0,
    phase = 0,
  } = options;
  const swing = walking ? Math.sin(time * 6 + phase) * 10 : 0;
  const bob = walking ? Math.abs(Math.sin(time * 6 + phase)) * 2 : Math.sin(time * 2 + phase) * 1.2;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hairStyle === 'long') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(0, -126, 20, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-20, -126, 40, 48);
  }

  ctx.strokeStyle = pants;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-10 + swing, -28);
  ctx.lineTo(-12 + swing, 0);
  ctx.moveTo(8, -58);
  ctx.lineTo(10 - swing, -28);
  ctx.lineTo(12 - swing, 0);
  ctx.stroke();

  ctx.fillStyle = '#17191f';
  ctx.beginPath();
  ctx.ellipse(-12 + swing, 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(12 - swing, 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const torso = ctx.createLinearGradient(-20, -112, 20, -58);
  torso.addColorStop(0, jacket || shirt);
  torso.addColorStop(1, shirt);
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-20, -112);
  ctx.lineTo(20, -112);
  ctx.lineTo(16, -58);
  ctx.lineTo(-16, -58);
  ctx.closePath();
  ctx.fill();

  if (coat) {
    ctx.fillStyle = '#f0f0f0';
    ctx.beginPath();
    ctx.moveTo(-20, -112);
    ctx.lineTo(-26, -44);
    ctx.lineTo(-8, -48);
    ctx.lineTo(0, -58);
    ctx.lineTo(8, -48);
    ctx.lineTo(26, -44);
    ctx.lineTo(20, -112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8b8b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.lineTo(0, -48);
    ctx.stroke();
  } else if (jacket) {
    ctx.fillStyle = shirt;
    ctx.fillRect(-7, -108, 14, 48);
    ctx.strokeStyle = 'rgba(20, 20, 25, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -106);
    ctx.lineTo(0, -60);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(-16, -96, 8, 20);
    ctx.fillRect(8, -96, 8, 20);
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -82);
  ctx.lineTo(-4, -76);
  ctx.moveTo(12, -82);
  ctx.lineTo(4, -76);
  ctx.stroke();

  const armSwing = walking ? -swing * 0.6 : 0;
  ctx.strokeStyle = jacket || shirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-20, -106);
  ctx.lineTo(-28 + armSwing, -82);
  ctx.lineTo(-24 + armSwing, -58);
  ctx.moveTo(20, -106);
  ctx.lineTo(28 - armSwing, -82);
  ctx.lineTo(24 - armSwing, -58);
  ctx.stroke();

  ctx.fillStyle = gloves ? '#17191f' : skin;
  ctx.beginPath();
  ctx.arc(-24 + armSwing, -56, 5, 0, Math.PI * 2);
  ctx.arc(24 - armSwing, -56, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skin;
  ctx.fillRect(-6, -124, 12, 14);
  ctx.beginPath();
  ctx.ellipse(0, -138, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-14, -138, 4, 0, Math.PI * 2);
  ctx.arc(14, -138, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hair;
  if (hairStyle === 'curly') {
    for (let index = 0; index < 7; index += 1) {
      const angle = Math.PI + (index / 6) * Math.PI;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * 13, -142 + Math.sin(angle) * 12, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -154, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -146, 15, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -146, 15, 11, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-15, -146, 5, 14);
    ctx.fillRect(10, -146, 5, 14);
  }

  ctx.fillStyle = '#2a211d';
  ctx.beginPath();
  ctx.ellipse(-5, -139, 1.6, 1.2, 0, 0, Math.PI * 2);
  ctx.ellipse(5, -139, 1.6, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 30, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-8, -144);
  ctx.lineTo(-3, -144);
  ctx.moveTo(3, -144);
  ctx.lineTo(8, -144);
  ctx.moveTo(0, -137);
  ctx.lineTo(-2, -131);
  ctx.moveTo(-4, -127);
  ctx.quadraticCurveTo(0, -125, 4, -127);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 220, 160, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -108);
  ctx.lineTo(15, -62);
  ctx.stroke();
  ctx.restore();
}

function drawLightBloom(x, y, radius, color) {
  const ctx = view.context;
  const bloom = ctx.createRadialGradient(x, y, 0, x, y, radius);
  bloom.addColorStop(0, color);
  bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = bloom;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawDust(time, warm) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  ctx.fillStyle = warm ? 'rgba(255, 220, 160, 0.18)' : 'rgba(200, 220, 240, 0.1)';

  for (let index = 0; index < 28; index += 1) {
    const x = (index * 137 + time * (4 + index % 3)) % width;
    const y = (index * 83 + Math.sin(time * 0.4 + index) * 20 + height) % height;
    const radius = 0.8 + (index % 3) * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFilmGrain(time) {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const texture = getTexture('grain');

  if (texture) {
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.fillStyle = ctx.createPattern(texture, 'repeat');
    ctx.translate((time * 17) % 128, (time * 11) % 128);
    ctx.fillRect(-128, -128, width + 256, height + 256);
    ctx.restore();
    return;
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let index = 0; index < 70; index += 1) {
    const x = (index * 97 + Math.floor(time * 12) * 13) % width;
    const y = (index * 53 + Math.floor(time * 9) * 7) % height;
    ctx.fillRect(x, y, 1, 1);
  }
}

function drawVignette() {
  const ctx = view.context;
  const width = view.width;
  const height = view.height;
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.25,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function getTexture(name) {
  if (textureCache.has(name)) {
    return textureCache.get(name);
  }

  const canvas = document.createElement('canvas');
  if (typeof canvas.getContext !== 'function') {
    textureCache.set(name, null);
    return null;
  }

  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const image = context.createImageData(128, 128);
  const bases = {
    asphalt: [48, 48, 52],
    wall: [110, 104, 98],
    wood: [92, 62, 40],
    grain: [128, 128, 128],
  };
  const base = bases[name] || [100, 100, 100];

  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const index = (y * 128 + x) * 4;
      const noise = noise2D(x, y, name.length) * 34 - 17;
      const weave = name === 'wood' ? Math.sin(y * 0.35) * 8 : 0;
      image.data[index] = base[0] + noise + weave;
      image.data[index + 1] = base[1] + noise + weave;
      image.data[index + 2] = base[2] + noise + weave;
      image.data[index + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);

  if (name === 'wall') {
    context.strokeStyle = 'rgba(40, 36, 34, 0.35)';
    context.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(128, y);
      context.stroke();
    }
  }

  textureCache.set(name, canvas);
  return canvas;
}

function noise2D(x, y, seed) {
  const value = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

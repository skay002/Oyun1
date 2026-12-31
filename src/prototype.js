export const PHASES = Object.freeze({
  INTRO: 'intro',
  DRIVING: 'driving',
  TAKEOVER: 'takeover',
  CRASH: 'crash',
  WAKE: 'wake',
});

export const TAKEOVER_DISTANCE = 420;

const MAX_SPEED = 120;
const TAKEOVER_DURATION = 4.2;
const CRASH_DURATION = 2.2;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export function createInitialState() {
  return {
    phase: PHASES.INTRO,
    speed: 0,
    distance: 0,
    steer: 0,
    roadOffset: 0,
    elapsed: 0,
    takeoverElapsed: 0,
    crashElapsed: 0,
    message: 'Memo arabasının yanında. E ile arabaya bin.',
  };
}

export function enterCar(state) {
  if (state.phase !== PHASES.INTRO) {
    return state;
  }

  return {
    ...state,
    phase: PHASES.DRIVING,
    message: 'Yarış alanına git.',
  };
}

export function update(state, input = {}, dt = 0) {
  if (!Number.isFinite(dt) || dt <= 0) {
    return state;
  }

  if (state.phase === PHASES.DRIVING) {
    return updateDriving(state, input, dt);
  }

  if (state.phase === PHASES.TAKEOVER) {
    return updateTakeover(state, dt);
  }

  if (state.phase === PHASES.CRASH) {
    return updateCrash(state, dt);
  }

  return state;
}

function updateDriving(state, input, dt) {
  const throttle = input.throttle ? 1 : 0;
  const brake = input.brake ? 1 : 0;
  const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const acceleration = throttle * 22 - brake * 42 - state.speed * 0.035;
  const speed = clamp(state.speed + acceleration * dt, 0, MAX_SPEED);
  const distance = state.distance + speed * dt * 0.28;
  const steer = state.steer + (direction - state.steer) * Math.min(1, dt * 8);
  let roadOffset = state.roadOffset + steer * dt * (0.18 + (speed / MAX_SPEED) * 0.5);

  if (direction === 0) {
    roadOffset *= Math.max(0, 1 - dt * 1.2);
  }

  roadOffset = clamp(roadOffset, -1, 1);
  const elapsed = state.elapsed + dt;

  if (distance >= TAKEOVER_DISTANCE) {
    return {
      ...state,
      phase: PHASES.TAKEOVER,
      speed,
      distance,
      steer,
      roadOffset,
      elapsed,
      takeoverElapsed: 0,
      message: 'Memo, dur!',
    };
  }

  return {
    ...state,
    speed,
    distance,
    steer,
    roadOffset,
    elapsed,
  };
}

function updateTakeover(state, dt) {
  const takeoverElapsed = state.takeoverElapsed + dt;
  const speed = Math.max(0, state.speed - dt * 8);
  const distance = state.distance + speed * dt * 0.28;

  if (takeoverElapsed >= TAKEOVER_DURATION) {
    return {
      ...state,
      phase: PHASES.CRASH,
      speed,
      distance,
      takeoverElapsed,
      crashElapsed: 0,
      message: '...',
    };
  }

  return {
    ...state,
    speed,
    distance,
    takeoverElapsed,
    message: takeoverElapsed < 2 ? 'Memo, dur!' : 'Anılar geri dönüyor... Kontrol kayboluyor.',
  };
}

function updateCrash(state, dt) {
  const crashElapsed = state.crashElapsed + dt;

  if (crashElapsed >= CRASH_DURATION) {
    return {
      ...state,
      phase: PHASES.WAKE,
      crashElapsed,
      message: 'Memo kazayı hatırlamıyor. R ile başa dön.',
    };
  }

  return {
    ...state,
    crashElapsed,
  };
}

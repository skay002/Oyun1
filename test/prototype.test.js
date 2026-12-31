import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASES,
  TAKEOVER_DISTANCE,
  createInitialState,
  enterCar,
  update,
} from '../src/prototype.js';

test('Memo arabaya binince sürüş başlar', () => {
  const initialState = createInitialState();
  const state = enterCar(initialState);

  assert.equal(state.phase, PHASES.DRIVING);
  assert.equal(enterCar(state), state);
});

test('gaz pedalı hızı ve mesafeyi artırır', () => {
  let state = enterCar(createInitialState());
  state = update(state, { throttle: true }, 1);

  assert.ok(state.speed > 0);
  assert.ok(state.distance > 0);
});

test('fren hızı azaltır', () => {
  let state = enterCar(createInitialState());
  state = update(state, { throttle: true }, 2);
  const previousSpeed = state.speed;
  state = update(state, { brake: true }, 0.5);

  assert.ok(state.speed < previousSpeed);
});

test('mesafe eşiğinde hikâye devreye girer ve bugüne ulaşır', () => {
  let state = enterCar(createInitialState());
  const phases = new Set();

  for (let index = 0; index < 2000; index += 1) {
    state = update(state, { throttle: true }, 0.05);
    phases.add(state.phase);

    if (state.phase === PHASES.WAKE) {
      break;
    }
  }

  assert.equal(state.phase, PHASES.WAKE);
  assert.ok(phases.has(PHASES.TAKEOVER));
  assert.ok(phases.has(PHASES.CRASH));
  assert.ok(state.distance >= TAKEOVER_DISTANCE);
});

test('negatif zaman state değiştirmez', () => {
  const state = enterCar(createInitialState());

  assert.equal(update(state, { throttle: true }, -1), state);
});

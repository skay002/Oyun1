import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASES,
  createInitialState,
  performAction,
  update,
} from '../src/prototype.js';

function driveToCrash() {
  let state = performAction(createInitialState(), 'start');

  for (let index = 0; index < 1000 && state.phase === PHASES.RACE; index += 1) {
    state = update(state, { throttle: true }, 0.05);
  }

  return state;
}

function reachFlashback() {
  let state = driveToCrash();
  assert.equal(state.phase, PHASES.CRASH);
  state = update(state, {}, 3);
  assert.equal(state.phase, PHASES.HOSPITAL);
  state = performAction(state, 'talk_doctor');
  state = performAction(state, 'go_internet_cafe');
  state = performAction(state, 'talk_nermin');
  state = performAction(state, 'inspect_cd');
  return state;
}

test('oyun Arda’nın gece yarışı ile başlar', () => {
  const state = performAction(createInitialState(), 'start');

  assert.equal(state.phase, PHASES.RACE);
  assert.match(state.message, /Yarış alanına git/);
});

test('gaz pedalı hızı ve mesafeyi artırır', () => {
  let state = performAction(createInitialState(), 'start');
  state = update(state, { throttle: true }, 1);

  assert.ok(state.speed > 0);
  assert.ok(state.distance > 0);
});

test('kaza grafik gösterilmeden hastane sahnesine geçer', () => {
  let state = driveToCrash();
  assert.equal(state.phase, PHASES.CRASH);

  state = update(state, {}, 3);

  assert.equal(state.phase, PHASES.HOSPITAL);
  assert.match(state.message, /Bazı anılar/);
});

test('internet kafe diyaloğu olmadan CD anısı tetiklenmez', () => {
  let state = driveToCrash();
  state = update(state, {}, 3);
  state = performAction(state, 'talk_doctor');
  state = performAction(state, 'go_internet_cafe');
  state = performAction(state, 'inspect_cd');

  assert.equal(state.phase, PHASES.CAFE);
  assert.match(state.message, /Önce Nermin Hanım/);
});

test('tüm dikey dilim Arda’nın bugüne dönüşüyle tamamlanır', () => {
  let state = reachFlashback();
  assert.equal(state.phase, PHASES.FLASHBACK);

  state = performAction(state, 'invite_mert');
  assert.ok(state.flags.flashbackComplete);
  assert.ok(state.journal.includes('mert-lan-takimi'));

  state = update(state, {}, 3);

  assert.equal(state.phase, PHASES.RETURN);
  assert.match(state.message, /Bazı anılar geri gelmez/);
});

test('Elif’i çağırma seçeneği de ana senaryoyu tamamlar', () => {
  let state = reachFlashback();
  state = performAction(state, 'invite_elif');
  state = update(state, {}, 3);

  assert.equal(state.phase, PHASES.RETURN);
  assert.ok(state.journal.includes('elif-bulusma'));
});

test('negatif zaman state değiştirmez', () => {
  const state = performAction(createInitialState(), 'start');

  assert.equal(update(state, { throttle: true }, -1), state);
});

export const PHASES = Object.freeze({
  TITLE: 'title',
  RACE: 'race',
  CRASH: 'crash',
  HOSPITAL: 'hospital',
  NEIGHBORHOOD: 'neighborhood',
  CAFE: 'cafe',
  FLASHBACK: 'flashback',
  RETURN: 'return',
});

export const RACE_DISTANCE = 320;

const MAX_SPEED = 120;
const CRASH_DURATION = 2;
const FLASHBACK_DURATION = 2.5;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function addJournal(state, id) {
  if (state.journal.includes(id)) {
    return state.journal;
  }
  return [...state.journal, id];
}

function completeFlashback(state, journalId, message) {
  return {
    ...state,
    flags: { ...state.flags, flashbackComplete: true },
    flashbackElapsed: 0,
    journal: addJournal(state, journalId),
    message,
  };
}

export function createInitialState() {
  return {
    phase: PHASES.TITLE,
    speed: 0,
    distance: 0,
    steer: 0,
    roadOffset: 0,
    elapsed: 0,
    crashElapsed: 0,
    flashbackElapsed: 0,
    journal: [],
    flags: {},
    message: 'Bir Zamanlar — 2000–2004, Çınarlı Mahallesi.',
  };
}

export function getAvailableActions(state) {
  if (state.phase === PHASES.TITLE) {
    return [{ id: 'start', label: 'Oyuna başla' }];
  }

  if (state.phase === PHASES.HOSPITAL) {
    return [{ id: 'talk_doctor', label: 'Doktorla konuş' }];
  }

  if (state.phase === PHASES.NEIGHBORHOOD) {
    return [
      { id: 'go_internet_cafe', label: 'İnternet kafeyi bul' },
      { id: 'inspect_bakkal', label: 'Bakkala bak' },
      { id: 'inspect_school_path', label: 'Okul yoluna bak' },
    ];
  }

  if (state.phase === PHASES.CAFE) {
    return [
      { id: 'talk_nermin', label: 'Nermin Hanım’la konuş' },
      { id: 'inspect_cd', label: 'Eski CD’yi incele' },
    ];
  }

  if (state.phase === PHASES.FLASHBACK) {
    return [
      { id: 'invite_mert', label: 'Mert’i takıma çağır' },
      { id: 'invite_elif', label: 'Elif’i buluşmaya çağır' },
      { id: 'play_alone', label: 'Yalnız oyna' },
    ];
  }

  return [];
}

export function performAction(state, actionId) {
  if (actionId === 'start' && state.phase === PHASES.TITLE) {
    return {
      ...state,
      phase: PHASES.RACE,
      message: 'Gaz, fren ve direksiyonu kullan. Yarış alanına git.',
    };
  }

  if (actionId === 'talk_doctor' && state.phase === PHASES.HOSPITAL) {
    return {
      ...state,
      phase: PHASES.NEIGHBORHOOD,
      journal: addJournal(state, 'ilk-fotoğraf'),
      message: 'Çınarlı Mahallesi’ne döndün. İnternet kafeyi bul.',
    };
  }

  if (actionId === 'go_internet_cafe' && state.phase === PHASES.NEIGHBORHOOD) {
    return {
      ...state,
      phase: PHASES.CAFE,
      message: 'Nermin Hanım eski internet kafe işletmecisi.',
    };
  }

  if (actionId === 'inspect_bakkal' && state.phase === PHASES.NEIGHBORHOOD) {
    return {
      ...state,
      journal: addJournal(state, 'bakkal-anisi'),
      message: 'Bakkalın önünde eski bir gazoz kapağı var. Küçük bir anı günlüğe eklendi.',
    };
  }

  if (actionId === 'inspect_school_path' && state.phase === PHASES.NEIGHBORHOOD) {
    return {
      ...state,
      journal: addJournal(state, 'okul-yolu-anisi'),
      message: 'Okul yolu, simitçi ve arkadaş buluşma noktası. Bir anı daha günlüğe eklendi.',
    };
  }

  if (actionId === 'talk_nermin' && state.phase === PHASES.CAFE) {
    return {
      ...state,
      flags: { ...state.flags, cafeTalked: true },
      journal: addJournal(state, 'nermin-anisi'),
      message: 'Nermin Hanım: “Bu CD’ler hâlâ duruyor. Belki senin anılarını açar.”',
    };
  }

  if (actionId === 'inspect_cd' && state.phase === PHASES.CAFE) {
    if (!state.flags.cafeTalked) {
      return { ...state, message: 'Önce Nermin Hanım’la konuş.' };
    }
    return {
      ...state,
      phase: PHASES.FLASHBACK,
      flashbackElapsed: 0,
      message: 'Flashback: 2003, internet kafe LAN gecesi.',
    };
  }

  if (actionId === 'invite_mert' && state.phase === PHASES.FLASHBACK) {
    return completeFlashback(state, 'mert-lan-takimi', 'Mert takıma çağrıldı. Arkadaşlık yeniden kuruldu.');
  }

  if (actionId === 'invite_elif' && state.phase === PHASES.FLASHBACK) {
    return completeFlashback(state, 'elif-bulusma', 'Elif buluşmaya geldi. İlişki anısı günlüğe eklendi.');
  }

  if (actionId === 'play_alone' && state.phase === PHASES.FLASHBACK) {
    return { ...state, message: 'Arda yalnız oynar. Bir arkadaşını takıma çağırmayı dene.' };
  }

  return state;
}

export function update(state, input = {}, dt = 0) {
  if (!Number.isFinite(dt) || dt <= 0) {
    return state;
  }

  if (state.phase === PHASES.RACE) {
    return updateRace(state, input, dt);
  }

  if (state.phase === PHASES.CRASH) {
    return updateCrash(state, dt);
  }

  if (state.phase === PHASES.FLASHBACK) {
    return updateFlashback(state, dt);
  }

  return state;
}

function updateRace(state, input, dt) {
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

  if (distance >= RACE_DISTANCE) {
    return {
      ...state,
      phase: PHASES.CRASH,
      speed,
      distance,
      steer,
      roadOffset,
      elapsed,
      crashElapsed: 0,
      message: '...',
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

function updateCrash(state, dt) {
  const crashElapsed = state.crashElapsed + dt;

  if (crashElapsed >= CRASH_DURATION) {
    return {
      ...state,
      phase: PHASES.HOSPITAL,
      crashElapsed,
      message: 'Doktor: Bazı anılar karışık veya erişilemez olabilir.',
    };
  }

  return { ...state, crashElapsed };
}

function updateFlashback(state, dt) {
  if (!state.flags.flashbackComplete) {
    return state;
  }

  const flashbackElapsed = state.flashbackElapsed + dt;

  if (flashbackElapsed >= FLASHBACK_DURATION) {
    return {
      ...state,
      phase: PHASES.RETURN,
      flashbackElapsed,
      message: 'Bugüne döndün. Anı günlüğün güncellendi. “Bazı anılar geri gelmez. Ama önümüzde yaşayabileceğimiz daha çok an var.”',
    };
  }

  return { ...state, flashbackElapsed };
}

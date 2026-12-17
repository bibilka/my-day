import { isValidProfile } from '../profile/profile';
import { isValidHabitsState } from '../habits/habits';
import { isValidTarotResults } from '../tarot/tarot';
import { isValidNewsRatings } from '../news/newsRanking';

export const userDataKey = 'my-day.data';
const schemaVersion = 4;
const recoveryMessage = 'Профиль, привычки, результаты Таро или оценки новостей повреждены либо имеют неподдерживаемый формат. Нужно заполнить профиль заново. При сохранении привычки, отметки, результаты карты и кубика и оценки новостей будут сброшены.';

export function emptyUserData() {
  return { profile: null, habits: [], completions: {}, tarotResults: {}, newsRatings: {} };
}

function isValidUserData(state) {
  return Boolean(state) && isValidProfile(state.profile) && isValidHabitsState(state) && isValidTarotResults(state.tarotResults) && isValidNewsRatings(state.newsRatings);
}

export function loadUserData() {
  let raw;
  let profileRaw = null;
  let habitsRaw = null;

  try {
    raw = window.localStorage.getItem(userDataKey);

    if (raw === null) {
      profileRaw = window.localStorage.getItem('my-day.profile');
      habitsRaw = window.localStorage.getItem('my-day.habits');
    }
  } catch {
    return { state: emptyUserData(), error: 'Не удалось прочитать данные. Разрешите доступ к хранилищу браузера и повторите чтение.', blocked: true, snapshot: null };
  }

  const snapshot = JSON.stringify([raw, profileRaw, habitsRaw]);

  try {
    if (raw !== null) {
      const saved = JSON.parse(raw);

      if ([1, 2, 3].includes(saved?.version) && saved.state?.profile) {
        saved.state = { ...saved.state, profile: { ...saved.state.profile, ...(saved.version < 3 ? { allowFutureDates: false } : {}) }, ...(saved.version === 1 ? { tarotResults: {} } : {}), newsRatings: {} };
      } else if (saved?.version !== schemaVersion) {
        throw new Error('Unsupported user data version');
      }

      if (!isValidUserData(saved.state)) {
        throw new Error('Invalid user data');
      }

      return { state: saved.state, error: '', blocked: false, snapshot };
    }

    if (profileRaw === null && habitsRaw === null) {
      return { state: emptyUserData(), error: '', blocked: false, snapshot };
    }

    // Чтение прежнего формата без записи: перенос произойдёт при следующем сохранении.
    const savedProfile = JSON.parse(profileRaw);
    const savedHabits = habitsRaw === null ? { version: 1, state: { habits: [], completions: {} } } : JSON.parse(habitsRaw);
    const state = { profile: { ...savedProfile?.profile, allowFutureDates: false }, habits: savedHabits?.state?.habits, completions: savedHabits?.state?.completions, tarotResults: {}, newsRatings: {} };

    if (savedProfile?.version !== 1 || savedHabits?.version !== 1 || !isValidUserData(state)) {
      throw new Error('Invalid legacy user data');
    }

    return { state, error: '', blocked: false, snapshot };
  } catch {
    return { state: emptyUserData(), error: recoveryMessage, blocked: false, snapshot };
  }
}

export function saveUserData(state, snapshot) {
  if (!isValidUserData(state)) {
    return { error: 'Данные профиля, привычек, результатов Таро или оценок новостей не прошли проверку.' };
  }

  const current = loadUserData();

  if (current.blocked || current.snapshot !== snapshot) {
    return { error: current.error || 'Данные изменились в другой вкладке. Загружено актуальное состояние; повторите действие.', reload: true };
  }

  try {
    const raw = JSON.stringify({ version: schemaVersion, state });
    window.localStorage.setItem(userDataKey, raw);
    // Общая запись уже сохранена; прежние ключи больше не используются.
    try {
      window.localStorage.removeItem('my-day.profile');
      window.localStorage.removeItem('my-day.habits');
    } catch {
      // Ошибка очистки старых ключей не отменяет успешную запись общего состояния.
    }

    return { error: '', snapshot: JSON.stringify([raw, null, null]) };
  } catch {
    return { error: 'Не удалось сохранить данные. Проверьте доступ к хранилищу и свободное место в браузере.' };
  }
}

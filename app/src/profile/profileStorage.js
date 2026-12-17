import { isValidProfile } from './profile';

const storageKey = 'my-day.profile';
const schemaVersion = 1;

export function loadProfile() {
  let raw;

  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return { profile: null, error: 'Не удалось прочитать профиль. Проверьте доступ браузера к хранилищу.', blocked: true };
  }

  if (raw === null) {
    return { profile: null, error: '', blocked: false };
  }

  try {
    const saved = JSON.parse(raw);

    if (saved?.version !== schemaVersion || !isValidProfile(saved.profile)) {
      return { profile: null, error: 'Сохранённый профиль повреждён или имеет неподдерживаемый формат. Он оставлен без изменений. Для замены подтвердите сохранение ниже.', blocked: false };
    }

    return { profile: { birthDate: saved.profile.birthDate, interests: [...saved.profile.interests] }, error: '', blocked: false };
  } catch {
    return { profile: null, error: 'Не удалось разобрать сохранённый профиль. Он оставлен без изменений. Для замены подтвердите сохранение ниже.', blocked: false };
  }
}

export function saveProfile(profile) {
  if (!isValidProfile(profile)) {
    return 'Проверьте дату рождения и выбранные интересы.';
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ version: schemaVersion, profile: { birthDate: profile.birthDate, interests: [...profile.interests] } }));
    return '';
  } catch {
    return 'Не удалось сохранить профиль. Проверьте доступ к хранилищу и свободное место в браузере.';
  }
}

import { profileTopics } from '../data/profileTopics';

const minimumAge = 14;
const maximumAge = 120;

const zodiacRanges = [
  [120, 'Козерог'], [219, 'Водолей'], [321, 'Рыбы'], [420, 'Овен'],
  [521, 'Телец'], [621, 'Близнецы'], [723, 'Рак'], [823, 'Лев'],
  [923, 'Дева'], [1023, 'Весы'], [1122, 'Скорпион'], [1222, 'Стрелец'],
  [1232, 'Козерог'],
];

export function getLocalDate(today = new Date()) {
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export function getMaxBirthDate(today = new Date()) {
  const latest = new Date(today);
  latest.setFullYear(today.getFullYear() - minimumAge);

  if (latest.getMonth() !== today.getMonth()) {
    latest.setDate(0);
  }

  return getLocalDate(latest);
}

export function getMinBirthDate(today = new Date()) {
  const earliest = new Date(today);
  earliest.setFullYear(today.getFullYear() - maximumAge - 1);

  if (earliest.getMonth() !== today.getMonth()) {
    earliest.setDate(0);
  }

  earliest.setDate(earliest.getDate() + 1);

  return getLocalDate(earliest);
}

export function parseBirthDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  return year > 0 && date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function validateBirthDate(value, today = new Date()) {
  if (!value) {
    return 'Укажите дату рождения.';
  }

  if (!parseBirthDate(value)) {
    return 'Укажите существующую дату рождения.';
  }

  if (value > getLocalDate(today)) {
    return 'Дата рождения не может быть позже сегодняшнего дня.';
  }

  if (value > getMaxBirthDate(today)) {
    return 'Профиль доступен с 14 лет. Проверьте дату рождения.';
  }

  return value < getMinBirthDate(today) ? 'Возраст не должен превышать 120 лет. Проверьте дату рождения.' : '';
}

export function isValidProfile(profile) {
  return profile !== null && typeof profile === 'object' && !Array.isArray(profile) && validateBirthDate(profile.birthDate) === '' && Array.isArray(profile.interests) && profile.interests.every((id) => profileTopics.some((topic) => topic.id === id)) && new Set(profile.interests).size === profile.interests.length && typeof profile.allowFutureDates === 'boolean';
}

export function getZodiacSign(value) {
  const birth = parseBirthDate(value);

  if (!birth) {
    return null;
  }

  const dateNumber = (birth.getMonth() + 1) * 100 + birth.getDate();
  return zodiacRanges.find(([boundary]) => dateNumber < boundary)[1];
}

export function getBirthDetails(value, today = new Date()) {
  if (validateBirthDate(value, today)) {
    return null;
  }

  const birth = parseBirthDate(value);
  let age = today.getFullYear() - birth.getFullYear();
  const birthdayPassed = today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());

  if (!birthdayPassed) {
    age -= 1;
  }

  const forms = { one: 'год', few: 'года', many: 'лет', other: 'лет' };

  return {
    age: `${age} ${forms[new Intl.PluralRules('ru').select(age)]}`,
    zodiac: getZodiacSign(value),
  };
}

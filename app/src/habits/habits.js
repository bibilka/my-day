import { formatDate, parseDate } from '../utils/calendarDate';

export const habitLimit = 10;
export const habitNameLimit = 80;

export function validateHabitName(name) {
  if (typeof name !== 'string' || !name.trim()) {
    return 'Введите название привычки.';
  }

  return name.trim().length > habitNameLimit ? `Название должно быть не длиннее ${habitNameLimit} символов.` : '';
}

export function isValidHabitsState(state) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.habits) || state.habits.length > habitLimit) {
    return false;
  }

  const today = formatDate();
  const validHabits = state.habits.every((habit) => habit && typeof habit.id === 'string' && /^[a-f0-9]{32}$/.test(habit.id) && !validateHabitName(habit.name) && habit.name === habit.name.trim() && parseDate(habit.createdAt) && habit.createdAt <= today);

  if (!validHabits || new Set(state.habits.map((habit) => habit.id)).size !== state.habits.length) {
    return false;
  }

  if (!state.completions || typeof state.completions !== 'object' || Array.isArray(state.completions)) {
    return false;
  }

  return Object.entries(state.completions).every(([id, dates]) => {
    const habit = state.habits.find((item) => item.id === id);
    return habit && Array.isArray(dates) && new Set(dates).size === dates.length && dates.every((date) => Boolean(parseDate(date)));
  });
}

export function createHabitId() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

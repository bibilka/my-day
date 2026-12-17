import { computed } from 'vue';
import { createHabitId, habitLimit, validateHabitName } from './habits';
import { formatDate, isAvailableDate } from '../utils/calendarDate';

export function useHabits(userData) {
  const { state, storageError, blocked, reload, commit } = userData;

  function add(name) {
    if (state.value.habits.length >= habitLimit) {
      return `Можно добавить не больше ${habitLimit} привычек.`;
    }

    const error = validateHabitName(name);

    if (error) {
      return error;
    }

    let id;

    try {
      id = createHabitId();
    } catch {
      return 'Не удалось создать идентификатор привычки. Попробуйте ещё раз.';
    }

    const habit = { id, name: name.trim(), createdAt: formatDate() };
    return commit({ ...state.value, habits: [...state.value.habits, habit] }) ? '' : storageError.value;
  }

  function remove(id) {
    const completions = { ...state.value.completions };
    delete completions[id];
    return commit({ ...state.value, habits: state.value.habits.filter((habit) => habit.id !== id), completions });
  }

  function setCompleted(id, date, completed) {
    const habit = state.value.habits.find((item) => item.id === id);

    if (!habit || !isAvailableDate(date, state.value.profile?.allowFutureDates)) {
      storageError.value = 'Не удалось изменить отметку: привычка не найдена или дата недоступна.';
      return false;
    }

    const dates = new Set(state.value.completions[id] ?? []);
    completed ? dates.add(date) : dates.delete(date);
    const completions = { ...state.value.completions };

    if (dates.size) {
      completions[id] = [...dates].sort();
    } else {
      delete completions[id];
    }

    return commit({ ...state.value, completions });
  }

  return { habits: computed(() => state.value.habits), completions: computed(() => state.value.completions), storageError, blocked, reload, add, remove, setCompleted };
}

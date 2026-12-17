<script setup>
import { computed, nextTick, ref } from 'vue';
import HabitHistoryDialog from './HabitHistoryDialog.vue';
import HabitDeleteDialog from './HabitDeleteDialog.vue';
import { habitLimit, habitNameLimit } from '../habits/habits';
import { useHabits } from '../habits/useHabits';
import { isAvailableDate, parseDate } from '../utils/calendarDate';

const props = defineProps({ selectedDate: { type: String, required: true }, userData: { type: Object, required: true } });
const { habits, completions, storageError, blocked, reload, add, remove, setCompleted } = useHabits(props.userData);
const allowFutureDates = computed(() => props.userData.state.value.profile?.allowFutureDates === true);
const dateLabel = computed(() => parseDate(props.selectedDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }));
const habitRows = computed(() => habits.value.map((habit) => ({ ...habit, completed: (completions.value[habit.id] ?? []).includes(props.selectedDate) })));
const limitReached = computed(() => habits.value.length >= habitLimit);
const habitsTitle = ref(null);
const isAdding = ref(false);
const name = ref('');
const error = ref('');
const nameInput = ref(null);
const addButton = ref(null);
const activeHabit = ref(null);
const habitToDelete = ref(null);

async function openForm() {
  if (limitReached.value || blocked.value) {
    return;
  }

  isAdding.value = true;
  await nextTick();
  nameInput.value.focus();
}

async function closeForm() {
  isAdding.value = false;
  name.value = '';
  error.value = '';
  await nextTick();

  if (limitReached.value || blocked.value) {
    habitsTitle.value.focus();
  } else {
    addButton.value.focus();
  }
}

function addHabit() {
  error.value = add(name.value);

  if (error.value) {
    nameInput.value.focus();
    return;
  }

  closeForm();
}

function toggleHabit(habit, event) {
  const saved = setCompleted(habit.id, props.selectedDate, event.target.checked);

  if (!saved) {
    event.target.checked = habit.completed;
  }
}

async function deleteHabit() {
  if (!habitToDelete.value || !remove(habitToDelete.value.id)) {
    return;
  }

  habitToDelete.value = null;
  await nextTick();
  habitsTitle.value.focus();
}

function reloadHabits() {
  reload();
  error.value = '';
  activeHabit.value = null;
  habitToDelete.value = null;
}
</script>

<template>
  <section v-if="isAvailableDate(selectedDate, allowFutureDates)" v-content-feedback="[selectedDate, habits, completions]" class="habits" aria-labelledby="habits-title">
    <header class="habits__header">
      <svg class="habits__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
      <h2 id="habits-title" ref="habitsTitle" tabindex="-1">Привычки · {{ dateLabel }}</h2>
      <span class="habits__count" :aria-label="`Привычек: ${habits.length} из ${habitLimit}`">{{ habits.length }} / {{ habitLimit }}</span>
    </header>

    <div v-if="storageError" class="habits__storage-error" role="alert">
      <p class="habits__error">{{ storageError }}</p>
      <button class="habits__cancel" type="button" @click="reloadHabits">Повторить чтение</button>
    </div>

    <TransitionGroup v-if="habits.length" name="list" tag="ul" class="habits__list">
      <li v-for="habit in habitRows" :key="habit.id" class="habits__row" :class="{ 'habits__row--completed': habit.completed }">
        <label class="habits__label">
          <input :checked="habit.completed" class="habits__checkbox" type="checkbox" :disabled="blocked" @change="toggleHabit(habit, $event)">
          <span>{{ habit.name }}</span>
        </label>
        <div class="habits__row-actions">
          <button class="habits__history" type="button" :aria-label="`История привычки «${habit.name}»`" @click="activeHabit = habit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6M12 7v5l3 2" />
            </svg>
            <span class="habits__history-text">История</span>
          </button>
          <button class="habits__delete" type="button" :disabled="blocked" :aria-label="`Удалить привычку «${habit.name}»`" @click="habitToDelete = habit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
            </svg>
          </button>
        </div>
      </li>
    </TransitionGroup>
    <p v-else-if="!blocked" class="habits__empty">Вы ещё не добавили привычки.</p>

    <form v-if="isAdding" class="habits__form" @submit.prevent="addHabit">
      <label class="habits__field-label" for="habit-name">Название привычки</label>
      <input id="habit-name" ref="nameInput" v-model="name" class="habits__input" type="text" :maxlength="habitNameLimit" autocomplete="off" placeholder="Например, читать 20 минут" :aria-invalid="Boolean(error)" :aria-describedby="error ? 'habit-name-length habit-name-error' : 'habit-name-length'" @input="error = ''">
      <p id="habit-name-length" class="habits__name-length">Не больше {{ habitNameLimit }} символов · {{ name.length }} / {{ habitNameLimit }}</p>
      <p v-if="error" id="habit-name-error" class="habits__error" role="alert">{{ error }}</p>
      <div class="habits__actions">
        <button class="habits__submit" type="submit" :disabled="blocked">Добавить</button>
        <button class="habits__cancel" type="button" @click="closeForm">Отмена</button>
      </div>
    </form>
    <button v-else ref="addButton" class="habits__add" type="button" :disabled="blocked || limitReached" :aria-describedby="limitReached ? 'habits-limit-note' : undefined" @click="openForm">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Добавить привычку
    </button>

    <p v-if="limitReached" id="habits-limit-note" class="habits__limit-note" role="status">Можно добавить не больше {{ habitLimit }} привычек.</p>

    <HabitHistoryDialog v-if="activeHabit" :habit="activeHabit" :selected-date="selectedDate" :allow-future-dates="allowFutureDates" :completed-dates="completions[activeHabit.id] ?? []" @close="activeHabit = null" />
    <HabitDeleteDialog v-if="habitToDelete" :habit-name="habitToDelete.name" :error="storageError" @close="habitToDelete = null" @confirm="deleteHabit" />
  </section>
</template>

<style scoped>
.habits {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}

.habits__header {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 36px;
  margin-bottom: 12px;
}

.habits__icon {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  color: var(--color-primary);
}

h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.habits__count {
  margin-left: auto;
  flex-shrink: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.habits__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.habits__row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 8px;
  border-bottom: 1px solid var(--color-border);
}

.habits__row:last-child,
.habits__row--completed {
  border-bottom-color: transparent;
}

.habits__row--completed {
  border-radius: 8px;
  background: var(--color-primary-light);
}

.habits__label {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 16px;
  min-width: 0;
  min-height: 44px;
  padding: 8px 0;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.habits__row--completed .habits__label {
  font-weight: 700;
}

.habits__checkbox {
  width: 20px;
  height: 20px;
  margin: 0;
  flex-shrink: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

.habits__checkbox:focus-visible,
.habits__input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.habits__row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.habits__delete {
  display: grid;
  width: 44px;
  min-height: 40px;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-muted);
}

.habits__delete:hover,
.habits__delete:focus-visible {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.habits__history {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 44px;
  min-height: 44px;
  flex-shrink: 0;
  padding: 0 4px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 14px;
}

.habits__delete svg,
.habits__history svg,
.habits__add svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.habits__add {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  margin-top: 16px;
  padding: 6px 16px;
  border: 0;
  border-radius: 8px;
  background: var(--color-primary-light);
}

.habits__add svg {
  color: var(--color-primary);
}

.habits__form {
  margin-top: 16px;
}

.habits__name-length {
  margin: 8px 0 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

.habits__field-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
}

.habits__input {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  font: inherit;
}

.habits__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.habits__submit,
.habits__cancel {
  min-height: 40px;
  padding: 6px 16px;
  border: 1px solid var(--color-primary);
  border-radius: 8px;
}

.habits__submit {
  background: var(--color-primary);
  color: var(--color-surface);
}

.habits__cancel {
  border-color: var(--color-border);
  background: transparent;
}

.habits__history:hover,
.habits__history:focus-visible {
  color: var(--color-primary);
}

.habits__history:hover .habits__history-text,
.habits__history:focus-visible .habits__history-text {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.habits__cancel:hover {
  background: var(--color-primary-light);
}

.habits__add:hover:not(:disabled),
.habits__submit:hover {
  filter: brightness(0.96);
}

.habits__add:disabled,
.habits__submit:disabled,
.habits__delete:disabled,
.habits__checkbox:disabled {
  color: var(--color-text-muted);
  opacity: 0.6;
  cursor: not-allowed;
}

.habits__limit-note {
  margin: 8px 0 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.habits__empty {
  margin: 12px 0;
  color: var(--color-text-muted);
}

.habits__error {
  margin: 8px 0 0;
  color: var(--color-text);
  font-size: 14px;
}

@media (max-width: 599px) {
  .habits {
    padding: 12px;
  }

  h2 {
    font-size: 18px;
  }

  .habits__header {
    gap: 8px;
  }

  .habits__label {
    gap: 12px;
  }

  .habits__row-actions {
    gap: 4px;
  }

  .habits__history-text {
    display: none;
  }
}
</style>

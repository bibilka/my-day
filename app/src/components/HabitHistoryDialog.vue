<script setup>
import { computed, onMounted, ref } from 'vue';
import { createDate, formatDate, isAvailableDate, parseDate } from '../utils/calendarDate';

const props = defineProps({ habit: { type: Object, required: true }, selectedDate: { type: String, required: true }, completedDates: { type: Array, required: true }, allowFutureDates: { type: Boolean, default: false } });
defineEmits(['close']);

const dialog = ref(null);
const historyViewport = ref(null);
const selected = parseDate(props.selectedDate);
const visibleMonth = ref(createDate(selected.getFullYear(), selected.getMonth()));
const visibleMonthKey = computed(() => formatDate(visibleMonth.value).slice(0, 7));
const createdLabel = computed(() => parseDate(props.habit.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }));
const monthTitle = computed(() => {
  const month = visibleMonth.value.toLocaleDateString('ru-RU', { month: 'long' });

  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${visibleMonth.value.getFullYear()}`;
});

const rows = computed(() => {
  const year = visibleMonth.value.getFullYear();
  const month = visibleMonth.value.getMonth();
  const monthKey = formatDate(visibleMonth.value).slice(0, 7);
  const monthDates = props.completedDates.filter((date) => date.slice(0, 7) === monthKey && isAvailableDate(date, props.allowFutureDates));
  if (!monthDates.length) {
    return [];
  }

  const firstDay = monthDates.reduce((day, date) => Math.min(day, Number(date.slice(8))), 31);
  const lastDay = monthDates.reduce((day, date) => Math.max(day, Number(date.slice(8))), 1);
  const count = lastDay - firstDay + 1;
  const completed = new Set(props.completedDates);

  return Array.from({ length: count }, (_, index) => {
    const date = createDate(year, month, lastDay - index);
    const key = formatDate(date);

    return {
      date: key,
      label: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }),
      completed: completed.has(key),
    };
  });
});

function lockHistoryHeight() {
  const viewport = historyViewport.value;
  viewport.style.height = `${viewport.getBoundingClientRect().height}px`;
}

function resizeHistory(element) {
  historyViewport.value.style.height = `${element.getBoundingClientRect().height}px`;
}

function releaseHistoryHeight() {
  historyViewport.value.style.height = '';
}

function changeMonth(offset) {
  const nextMonth = createDate(visibleMonth.value.getFullYear(), visibleMonth.value.getMonth() + offset);

  if (nextMonth.getFullYear() >= 1 && nextMonth.getFullYear() <= 9999) {
    visibleMonth.value = nextMonth;
  }
}

onMounted(() => {
  dialog.value.showModal();
});
</script>

<template>
  <dialog ref="dialog" v-content-feedback="[completedDates, allowFutureDates]" class="habit-history" aria-labelledby="habit-history-title" aria-describedby="habit-history-note" @close="$emit('close')">
    <div class="habit-history__content">
      <header class="habit-history__header">
        <p class="habit-history__eyebrow">История привычки</p>
        <button class="habit-history__close" type="button" aria-label="Закрыть историю привычки" autofocus @click="dialog.close()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <h2 id="habit-history-title">{{ habit.name }}</h2>
      <p class="habit-history__created">Создана {{ createdLabel }}</p>

      <nav class="habit-history__months" aria-label="Месяц истории">
        <button type="button" aria-label="Предыдущий месяц" @click="changeMonth(-1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m14 6-6 6 6 6" />
          </svg>
        </button>
        <p aria-live="polite">{{ monthTitle }}</p>
        <button type="button" aria-label="Следующий месяц" @click="changeMonth(1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m10 6 6 6-6 6" />
          </svg>
        </button>
      </nav>

      <div ref="historyViewport" class="habit-history__viewport">
        <Transition name="history-month" mode="out-in" @before-leave="lockHistoryHeight" @enter="resizeHistory" @after-enter="releaseHistoryHeight">
          <div :key="visibleMonthKey" class="habit-history__month-panel">
            <div v-if="rows.length" class="habit-history__table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Дата</th>
                    <th scope="col">Выполнение</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in rows" :key="row.date">
                    <td>{{ row.label }}</td>
                    <td>
                      <span class="habit-history__status" :class="{ 'habit-history__status--completed': row.completed }">
                        <span class="habit-history__mark" aria-hidden="true">{{ row.completed ? '✓' : '—' }}</span>
                        {{ row.completed ? 'Выполнено' : 'Не отмечено' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="habit-history__empty">За этот месяц пока нет данных.</p>
          </div>
        </Transition>
      </div>

      <p id="habit-history-note" class="habit-history__note">Отсутствие отметки не означает, что привычка не выполнена.</p>

      <footer class="habit-history__footer">
        <button class="habit-history__done" type="button" @click="dialog.close()">Закрыть</button>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.habit-history {
  width: min(640px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 40px rgb(32 37 31 / 16%);
}

.habit-history::backdrop {
  background: rgb(32 37 31 / 30%);
}

.habit-history__content {
  padding: 28px;
}

.habit-history__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.habit-history__eyebrow {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 16px;
  font-weight: 700;
}

.habit-history__close {
  display: grid;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-muted);
}

.habit-history__close svg {
  width: 24px;
  height: 24px;
}

h2 {
  margin: 8px 0 4px;
  overflow-wrap: anywhere;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
}

.habit-history__created {
  margin: 0;
  color: var(--color-text-muted);
}

.habit-history__months {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin: 28px 0 20px;
}

.habit-history__months button {
  display: grid;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  place-items: center;
  border: 0;
  border-radius: 10px;
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.habit-history__months svg {
  width: 24px;
  height: 24px;
}

.habit-history__months p {
  min-width: 210px;
  margin: 0;
  padding: 8px 20px;
  border-radius: 10px;
  background: var(--color-primary-light);
  text-align: center;
  font-size: 20px;
  font-weight: 700;
}

.habit-history__viewport {
  overflow: hidden;
  transition: height 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.habit-history__month-panel {
  display: flow-root;
}

.habit-history__month-panel .habit-history__empty {
  margin: 0;
  padding: 12px 0;
}

.history-month-enter-active {
  transition: opacity 240ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.history-month-leave-active {
  transition: opacity 120ms ease;
}

.history-month-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.history-month-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .habit-history__viewport,
  .history-month-enter-active,
  .history-month-leave-active {
    transition: none;
  }

  .history-month-enter-from {
    transform: none;
  }
}

.habit-history__table {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 10px;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  width: 50%;
  padding: 10px 16px;
}

th {
  background: var(--color-primary-light);
  font-weight: 700;
}

tr + tr td {
  border-top: 1px solid var(--color-border);
}

.habit-history__status {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-muted);
}

.habit-history__status--completed {
  color: var(--color-primary);
}

.habit-history__mark {
  display: grid;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  place-items: center;
  font-size: 20px;
}

.habit-history__status--completed .habit-history__mark {
  border-radius: 50%;
  background: var(--color-primary-light);
}

.habit-history__note,
.habit-history__empty {
  margin: 16px 0 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.habit-history__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 28px;
}

.habit-history__done {
  min-height: 44px;
  padding: 8px 24px;
  border: 0;
  border-radius: 10px;
  background: var(--color-primary);
  color: var(--color-surface);
  font-weight: 700;
}

.habit-history__close:hover {
  background: var(--color-primary-light);
}

.habit-history__months button:hover,
.habit-history__done:hover {
  filter: brightness(0.96);
}

@media (max-width: 599px) {
  .habit-history__content {
    padding: 16px;
  }

  h2 {
    font-size: 24px;
  }

  .habit-history__months {
    gap: 8px;
    margin-top: 24px;
  }

  .habit-history__months p {
    min-width: 0;
    flex: 1;
    padding: 10px 4px;
    font-size: 17px;
  }

  th,
  td {
    padding: 10px 8px;
    font-size: 14px;
  }

  .habit-history__status {
    gap: 4px;
  }

  .habit-history__mark {
    width: 24px;
    height: 24px;
  }
}
</style>

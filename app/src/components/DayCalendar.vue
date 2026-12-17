<script setup>
import { computed, ref } from 'vue';
import { createDate, formatDate, parseDate } from '../utils/calendarDate';

const selectedDate = defineModel({ type: String, required: true });

const weekdays = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const initialDate = parseDate(selectedDate.value);
const visibleMonth = ref(createDate(initialDate.getFullYear(), initialDate.getMonth()));
const todayDate = ref(formatDate());

const monthTitle = computed(() => {
  const month = visibleMonth.value.toLocaleDateString('ru-RU', { month: 'long' });

  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${visibleMonth.value.getFullYear()}`;
});

const days = computed(() => {
  const year = visibleMonth.value.getFullYear();
  const month = visibleMonth.value.getMonth();
  const offset = (visibleMonth.value.getDay() + 6) % 7;
  const count = createDate(year, month + 1, 0).getDate();
  const cells = Math.ceil((offset + count) / 7) * 7;

  return Array.from({ length: cells }, (_, index) => {
    const day = index - offset + 1;

    if (day < 1 || day > count) {
      return null;
    }

    const date = createDate(year, month, day);

    return {
      day,
      date: formatDate(date),
      label: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      weekend: index % 7 >= 5,
    };
  });
});

function changeMonth(offset) {
  const nextMonth = createDate(visibleMonth.value.getFullYear(), visibleMonth.value.getMonth() + offset);

  if (nextMonth.getFullYear() >= 1 && nextMonth.getFullYear() <= 9999) {
    visibleMonth.value = nextMonth;
  }
}

function selectToday() {
  const currentDate = new Date();

  visibleMonth.value = createDate(currentDate.getFullYear(), currentDate.getMonth());
  selectedDate.value = formatDate(currentDate);
  todayDate.value = selectedDate.value;
}
</script>

<template>
  <section class="calendar" aria-labelledby="calendar-title">
    <header class="calendar__header">
      <div class="calendar__heading">
        <svg class="calendar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M7 3v5M17 3v5M3 11h18" />
        </svg>
        <h2 id="calendar-title" aria-live="polite">{{ monthTitle }}</h2>
      </div>

      <div class="calendar__controls">
        <button class="calendar__arrow" type="button" aria-label="Предыдущий месяц" @click="changeMonth(-1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m14 6-6 6 6 6" />
          </svg>
        </button>
        <button class="calendar__arrow" type="button" aria-label="Следующий месяц" @click="changeMonth(1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m10 6 6 6-6 6" />
          </svg>
        </button>
        <button class="calendar__today" type="button" @click="selectToday">Сегодня</button>
      </div>
    </header>

    <div class="calendar__weekdays" aria-hidden="true">
      <span v-for="(weekday, index) in weekdays" :key="weekday" :class="{ 'calendar__weekend': index >= 5 }">{{ weekday }}</span>
    </div>

    <div class="calendar__days">
      <template v-for="(day, index) in days" :key="day ? day.date : `empty-${index}`">
        <button v-if="day" class="calendar__day" :class="{ 'calendar__weekend': day.weekend, 'calendar__day--today': day.date === todayDate, 'calendar__day--selected': day.date === selectedDate }" type="button" :aria-label="day.label" :aria-pressed="day.date === selectedDate" :aria-current="day.date === todayDate ? 'date' : undefined" @click="selectedDate = day.date">
          {{ day.day }}
        </button>
        <span v-else aria-hidden="true"></span>
      </template>
    </div>
  </section>
</template>

<style scoped>
.calendar {
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}

.calendar__header,
.calendar__heading,
.calendar__controls {
  display: flex;
  align-items: center;
}

.calendar__header {
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.calendar__heading {
  gap: 12px;
}

.calendar__icon {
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

.calendar__controls {
  gap: 4px;
  margin-left: auto;
}

.calendar__arrow {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
}

.calendar__arrow svg {
  width: 20px;
  height: 20px;
}

.calendar__today {
  min-height: 36px;
  margin-left: 8px;
  padding: 4px 12px;
  border: 0;
  border-radius: 8px;
  background: var(--color-primary-light);
  font-size: 14px;
}

.calendar__weekdays,
.calendar__days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  text-align: center;
}

.calendar__weekdays {
  margin-bottom: 4px;
  font-size: 14px;
}

.calendar__weekdays span {
  padding: 6px 0;
}

.calendar__days {
  gap: 2px 0;
}

.calendar__day {
  width: 100%;
  max-width: 44px;
  min-height: 40px;
  justify-self: center;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  font-size: 16px;
  line-height: 1;
}

.calendar__weekend {
  color: var(--color-primary);
}

.calendar__arrow:hover,
.calendar__today:hover,
.calendar__day:hover {
  background: var(--color-primary-light);
}

.calendar__day--today {
  border-color: var(--color-primary);
}

.calendar__day--selected,
.calendar__day--selected:hover {
  background: var(--color-primary);
  color: var(--color-surface);
}

@media (max-width: 599px) {
  .calendar {
    padding: 12px;
  }

  .calendar__heading {
    gap: 8px;
  }

  h2 {
    font-size: 18px;
  }

  .calendar__today {
    order: -1;
    margin: 0 8px 0 0;
  }
}
</style>

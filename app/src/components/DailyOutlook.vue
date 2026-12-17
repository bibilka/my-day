<script setup>
import { computed } from 'vue';
import { getDailyOutlook } from '../outlook/dailyOutlook';
import { zodiacIconPaths } from '../data/zodiacIcons';
import { parseDate } from '../utils/calendarDate';

const props = defineProps({ selectedDate: { type: String, required: true }, profile: { type: Object, required: true } });
const outlook = computed(() => getDailyOutlook(props.selectedDate, props.profile.birthDate, props.profile.allowFutureDates));
const dateLabel = computed(() => parseDate(props.selectedDate)?.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) ?? '');
</script>

<template>
  <section v-if="outlook" v-content-feedback="[selectedDate, outlook?.sign, outlook?.mood, outlook?.horoscope]" class="outlook" aria-labelledby="outlook-title">
    <header class="outlook__header">
      <svg class="outlook__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
      </svg>
      <h2 id="outlook-title">Настрой и гороскоп</h2>
    </header>

    <p class="outlook__notice">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
      </svg>
      <span>Для развлечения. Не предсказание.</span>
    </p>

    <div class="outlook__mood">
      <svg class="outlook__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 11a8 8 0 1 1-7-7M16 12a4 4 0 1 1-4-4M12 12l9-9M17 3h4v4" />
      </svg>
      <p>{{ outlook.mood }}</p>
    </div>

    <div class="outlook__horoscope">
      <svg class="outlook__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path :d="zodiacIconPaths[outlook.sign]" />
      </svg>
      <div class="outlook__horoscope-content">
        <h3>{{ outlook.sign }} · {{ dateLabel }}</h3>
        <p>{{ outlook.horoscope }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.outlook {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}

.outlook__header {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 36px;
  margin-bottom: 12px;
}

.outlook__icon {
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

.outlook__notice {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--color-entertainment);
  font-size: 14px;
  line-height: 1.4;
}

.outlook__notice svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: #D97706;
}

.outlook__mood {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: var(--color-primary-light);
}

.outlook__mood p {
  margin: 0;
  font-weight: 500;
}

.outlook__horoscope {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 16px;
}

.outlook__horoscope-content {
  min-width: 0;
  overflow-wrap: anywhere;
}

h3 {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.4;
}

.outlook__horoscope-content p {
  margin: 0;
  line-height: 1.5;
}

@media (max-width: 599px) {
  .outlook {
    padding: 12px;
  }

  .outlook__header,
  .outlook__mood,
  .outlook__horoscope {
    gap: 8px;
  }

  h2 {
    font-size: 18px;
  }

  h3 {
    font-size: 16px;
  }
}
</style>

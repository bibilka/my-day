<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';
import DayCalendar from './components/DayCalendar.vue';
import HabitsPanel from './components/HabitsPanel.vue';
import DailyOutlook from './components/DailyOutlook.vue';
import TarotPanel from './components/TarotPanel.vue';
import NewsPanel from './components/NewsPanel.vue';
import ProfileDialog from './components/ProfileDialog.vue';
import PageFeedback from './components/PageFeedback.vue';
import { clearPageFeedback, pageFeedbackActive } from './composables/pageFeedback';
import { useUserData } from './storage/useUserData';
import { useToday } from './composables/useToday';
import { formatDate, isAvailableDate } from './utils/calendarDate';

onUnmounted(clearPageFeedback);

const userData = useUserData();
const { profile, loadError, blocked, revision, reload, saveProfile } = userData;
const profileOpen = ref(false);
const todayDate = useToday();
const selectedDay = ref(formatDate());
const selectedDate = computed({ get: () => selectedDay.value, set: (date) => {
  if (isAvailableDate(date, profile.value?.allowFutureDates)) {
    selectedDay.value = date;
  }
} });

watch([() => profile.value?.allowFutureDates, todayDate], () => {
  if (!isAvailableDate(selectedDay.value, profile.value?.allowFutureDates)) {
    selectedDay.value = todayDate.value;
  }
}, { flush: 'sync' });
</script>

<template>
  <main class="page" :data-page-busy="pageFeedbackActive ? '' : undefined">
    <section v-if="profile" class="day-panel" aria-labelledby="day-title">
      <header class="day-panel__header">
        <div class="day-panel__brand">
          <svg class="day-panel__icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M27 4C20 9 10 3 6 13C2 23 10 29 18 26C27 23 27 13 27 4Z" fill="currentColor" />
            <path d="M5 29C9 20 15 15 23 11" stroke="var(--color-surface)" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <h1 id="day-title">Мой день</h1>
        </div>
        <button class="day-panel__profile" type="button" aria-haspopup="dialog" @click="profileOpen = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="7" r="3.5" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
          </svg>
          Мой профиль
        </button>
      </header>

      <div class="day-panel__grid">
        <div class="day-panel__column">
          <DayCalendar v-model="selectedDate" :allow-future-dates="profile.allowFutureDates" />
          <DailyOutlook :selected-date="selectedDate" :profile="profile" class="day-panel__outlook" />
        </div>
        <div class="day-panel__column">
          <HabitsPanel :key="revision" :selected-date="selectedDate" :user-data="userData" />
          <TarotPanel :key="revision" :selected-date="selectedDate" :user-data="userData" class="day-panel__tarot" />
        </div>
      </div>
    </section>

    <NewsPanel v-if="profile" :user-data="userData" />
    <ProfileDialog v-if="!profile || profileOpen" :key="revision" :profile="profile" :load-error="loadError" :storage-blocked="blocked" :save-profile="saveProfile" :user-data="userData" @reload="reload" @close="profileOpen = false" />
    <PageFeedback />
  </main>
</template>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.day-panel {
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface);
  box-shadow: 0 2px 4px rgb(32 37 31 / 4%);
}

.day-panel__header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  padding: 0 12px;
}

.day-panel__brand {
  display: flex;
  align-items: center;
  gap: 16px;
}

.day-panel__profile {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  margin-left: auto;
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: transparent;
  white-space: nowrap;
}

.day-panel__profile svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.day-panel__profile:hover {
  background: var(--color-primary-light);
}

.day-panel__icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  color: var(--color-primary);
}

h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}

.day-panel__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.1fr);
  gap: 20px;
  align-items: start;
}

.day-panel__column {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

@media (max-width: 959px) {
  .day-panel__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .day-panel__column {
    display: contents;
  }

  .day-panel__outlook {
    order: 1;
  }

  .day-panel__tarot {
    order: 2;
  }
}

@media (max-width: 599px) {
  .page {
    padding: 16px 12px;
  }

  .day-panel {
    padding: 12px;
    border-radius: 16px;
  }

  .day-panel__header {
    gap: 12px;
    margin-bottom: 16px;
    padding: 0;
  }

  .day-panel__brand {
    gap: 8px;
  }

  .day-panel__profile {
    padding: 6px 10px;
    font-size: 14px;
  }

  .day-panel__icon {
    width: 30px;
    height: 30px;
  }

  h1 {
    font-size: 26px;
  }
}
</style>

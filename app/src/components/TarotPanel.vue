<script setup>
import { computed, nextTick, ref, toRef, watch } from 'vue';
import TarotSourcesDialog from './TarotSourcesDialog.vue';
import cardBack from '../assets/tarot/back.png';
import { tarotCards } from '../data/tarotCards';
import { getTarotReading } from '../tarot/tarot';
import { useTarot } from '../tarot/useTarot';
import { isAvailableDate, parseDate } from '../utils/calendarDate';

const props = defineProps({ selectedDate: { type: String, required: true }, userData: { type: Object, required: true } });
const { reading, stage, drawCard, rollDice: saveDice } = useTarot(props.userData, toRef(props, 'selectedDate'));
const { blocked, reload } = props.userData;
const allowFutureDates = computed(() => props.userData.state.value.profile?.allowFutureDates === true);
const dateLabel = computed(() => parseDate(props.selectedDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }));
const sourcesOpen = ref(false);
const rollButton = ref(null);
const resultHeading = ref(null);
const error = ref('');
// Скрытые состояния резервируют место; пример не выбирается и не сохраняется.
const preview = computed(() => getTarotReading({ cardId: reading.value?.id ?? tarotCards[0].id, dice: reading.value?.dice ?? 2 }));
const dicePoints = {
  1: [[12, 12]],
  2: [[7.5, 7.5], [16.5, 16.5]],
  3: [[7.5, 16.5], [12, 12], [16.5, 7.5]],
  4: [[7.5, 7.5], [16.5, 7.5], [7.5, 16.5], [16.5, 16.5]],
  5: [[7.5, 7.5], [16.5, 7.5], [12, 12], [7.5, 16.5], [16.5, 16.5]],
  6: [[7.5, 7], [16.5, 7], [7.5, 12], [16.5, 12], [7.5, 17], [16.5, 17]],
};

watch(() => props.selectedDate, () => {
  error.value = '';
});

async function openCard() {
  error.value = '';

  if (!drawCard()) {
    error.value = props.userData.storageError.value;
    return;
  }

  const date = props.selectedDate;
  await nextTick();

  if (date === props.selectedDate) {
    rollButton.value?.focus();
  }
}

async function rollDice() {
  error.value = '';

  if (!saveDice()) {
    error.value = props.userData.storageError.value;
    return;
  }

  const date = props.selectedDate;
  await nextTick();

  if (date === props.selectedDate) {
    resultHeading.value?.focus();
  }
}
</script>

<template>
  <section v-if="isAvailableDate(selectedDate, allowFutureDates)" v-content-feedback="[selectedDate, stage]" class="tarot" aria-labelledby="tarot-title">
    <header class="tarot__header">
      <svg class="tarot__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="4" y="3" width="13" height="17" rx="2" transform="rotate(-10 10.5 11.5)" />
        <path d="m18 5 3 1-3 16-11-2" />
      </svg>
      <h2 id="tarot-title">Карта дня и кубик</h2>
      <span class="tarot__date">{{ dateLabel }}</span>
    </header>

    <p class="tarot__notice">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
      </svg>
      <span>Для развлечения. Не предсказание.</span>
    </p>

    <div v-if="error" class="tarot__error" role="alert">
      <p>{{ error }}</p>
      <button class="tarot__sources" type="button" @click="reload">Повторить чтение</button>
    </div>

    <div class="tarot__body">
      <img class="tarot__card" :src="stage === 'closed' ? cardBack : preview.image" :alt="stage === 'closed' ? 'Рубашка карты Таро' : `Карта Таро «${preview.name}»`" width="112" height="168">

      <div class="tarot__stages" aria-live="polite">
        <div class="tarot__stage" :class="{ 'tarot__stage--active': stage === 'closed' }" :aria-hidden="stage !== 'closed'">
          <p class="tarot__intro">Начните с выбора карты.</p>
          <button class="tarot__button" type="button" :disabled="blocked || stage !== 'closed'" @click="openCard">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="3" width="13" height="17" rx="2" transform="rotate(-10 10.5 11.5)" />
              <path d="m18 5 3 1-3 16-11-2" />
            </svg>
            Вытянуть карту
          </button>
          <button class="tarot__button" type="button" disabled>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <circle cx="7.5" cy="7.5" r="0.8" fill="currentColor" />
              <circle cx="16.5" cy="7.5" r="0.8" fill="currentColor" />
              <circle cx="12" cy="12" r="0.8" fill="currentColor" />
              <circle cx="7.5" cy="16.5" r="0.8" fill="currentColor" />
              <circle cx="16.5" cy="16.5" r="0.8" fill="currentColor" />
            </svg>
            Бросить кубик
          </button>
        </div>

        <div class="tarot__stage" :class="{ 'tarot__stage--active': stage === 'card' }" :aria-hidden="stage !== 'card'">
          <h3>{{ preview.name }}</h3>
          <p class="tarot__meaning">{{ preview.meaning }}</p>
          <p class="tarot__opened">Карта сохранена для выбранной даты.</p>
          <button ref="rollButton" class="tarot__button" type="button" :disabled="blocked || stage !== 'card'" @click="rollDice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <circle cx="7.5" cy="7.5" r="0.8" fill="currentColor" />
              <circle cx="16.5" cy="7.5" r="0.8" fill="currentColor" />
              <circle cx="12" cy="12" r="0.8" fill="currentColor" />
              <circle cx="7.5" cy="16.5" r="0.8" fill="currentColor" />
              <circle cx="16.5" cy="16.5" r="0.8" fill="currentColor" />
            </svg>
            Бросить кубик
          </button>
        </div>

        <div class="tarot__stage" :class="{ 'tarot__stage--active': stage === 'complete' }" :aria-hidden="stage !== 'complete'">
          <h3 ref="resultHeading" tabindex="-1">{{ preview.name }}</h3>
          <p class="tarot__meaning">{{ preview.meaning }}</p>
          <p class="tarot__result">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <circle v-for="(point, index) in dicePoints[preview.dice] ?? []" :key="index" :cx="point[0]" :cy="point[1]" r="1" fill="currentColor" />
            </svg>
            <span>{{ preview.dice }} — {{ preview.clarification }}</span>
          </p>
          <div class="tarot__interpretation">
            <h4>Совместное прочтение</h4>
            <p>{{ preview.interpretation }}</p>
          </div>
          <p class="tarot__automatic">Автоматическая интерпретация</p>
        </div>
      </div>
    </div>

    <footer class="tarot__footer">
      <p>Одна карта и один бросок на дату.</p>
      <button class="tarot__sources" type="button" @click="sourcesOpen = true">О трактовке и источниках</button>
    </footer>

    <TarotSourcesDialog v-if="sourcesOpen" @close="sourcesOpen = false" />
  </section>
</template>

<style scoped>
.tarot {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}

.tarot__header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 36px;
  margin-bottom: 12px;
}

.tarot__icon {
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

.tarot__date {
  margin-left: auto;
  font-size: 14px;
  white-space: nowrap;
}

.tarot__notice {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 16px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--color-entertainment);
  font-size: 14px;
  line-height: 1.4;
}

.tarot__notice svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: #D97706;
}

.tarot__error {
  margin-bottom: 12px;
  color: var(--color-danger);
  font-size: 14px;
}

.tarot__body {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  align-items: start;
  gap: 16px;
  min-height: 250px;
}

.tarot__card {
  display: block;
  width: 112px;
  height: 168px;
  border: 1px solid var(--color-border);
  border-radius: 9px;
  object-fit: cover;
  box-shadow: 0 2px 4px rgb(32 37 31 / 12%);
}

.tarot__stages {
  display: grid;
  min-width: 0;
}

/* Все состояния занимают одну ячейку, сохраняя место для самого высокого. */
.tarot__stage {
  grid-area: 1 / 1;
  align-self: start;
  min-width: 0;
  visibility: hidden;
  overflow-wrap: anywhere;
}

.tarot__stage--active {
  visibility: visible;
}

.tarot__intro {
  margin: 0 0 16px;
}

h3 {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.tarot__meaning {
  margin: 0 0 12px;
}

.tarot__opened {
  margin: 20px 0 12px;
  color: var(--color-text-muted);
  font-size: 14px;
}

.tarot__button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  margin-top: 12px;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: var(--color-primary);
  color: var(--color-surface);
  font-weight: 700;
  line-height: 1.4;
}

.tarot__button svg,
.tarot__result svg {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
}

.tarot__button:disabled {
  background: var(--color-border);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.tarot__button:hover:not(:disabled) {
  filter: brightness(0.96);
}

.tarot__result {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 10px;
  padding: 8px;
  border-radius: 8px;
  background: var(--color-primary-light);
  font-weight: 700;
  font-size: 14px;
}

.tarot__result svg {
  color: var(--color-primary);
}

.tarot__interpretation {
  padding: 10px;
  border-radius: 8px;
  background: var(--color-primary-light);
  font-size: 14px;
  line-height: 1.5;
}

h4 {
  margin: 0;
  color: var(--color-primary);
  font-size: inherit;
  font-weight: 700;
}

.tarot__interpretation p {
  margin: 0;
}

.tarot__automatic {
  margin: 6px 0 0;
  color: var(--color-text-muted);
  font-size: 12px;
  font-style: italic;
}

.tarot__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 8px;
  border-top: 1px solid var(--color-border);
  font-size: 12px;
}

.tarot__footer p {
  margin: 0;
}

.tarot__sources {
  min-height: 36px;
  flex-shrink: 0;
  max-width: 50%;
  padding: 0 0 0 12px;
  border: 0;
  border-left: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-primary);
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tarot__sources:hover {
  color: var(--color-text);
}

@media (max-width: 599px) {
  .tarot {
    padding: 12px;
  }

  .tarot__header {
    gap: 8px;
  }

  h2 {
    font-size: 18px;
  }

  .tarot__body {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 12px;
  }

  .tarot__card {
    width: 88px;
    height: 132px;
  }

  h3 {
    font-size: 20px;
  }

  .tarot__button {
    gap: 6px;
    padding: 8px;
    font-size: 14px;
  }

  .tarot__button svg,
  .tarot__result svg {
    width: 22px;
    height: 22px;
  }
}
</style>

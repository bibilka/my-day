<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { profileTopics } from '../data/profileTopics';
import { getBirthDetails, getMaxBirthDate, getMinBirthDate, validateBirthDate } from '../profile/profile';

const props = defineProps({ profile: { type: Object, default: null }, loadError: { type: String, default: '' }, storageBlocked: { type: Boolean, default: false }, saveProfile: { type: Function, required: true }, userData: { type: Object, required: true } });
defineEmits(['close', 'reload']);

const dialog = ref(null);
const dateInput = ref(null);
const birthDate = ref(props.profile?.birthDate ?? '');
const interests = ref([...(props.profile?.interests ?? [])]);
const allowFutureDates = ref(props.profile?.allowFutureDates ?? false);
const error = ref('');
const saveError = ref('');
const replaceConfirmed = ref(false);
const ratings = computed(() => props.userData.topicRatings.value);
const hasRatings = computed(() => ratings.value.some((row) => row.positive > 0 || row.negative > 0));
const resetDone = ref(false);
const adaptationError = ref('');
const minBirthDate = computed(() => getMinBirthDate());
const maxBirthDate = computed(() => getMaxBirthDate());
const birthDetails = computed(() => getBirthDetails(birthDate.value));

function submitProfile() {
  error.value = validateBirthDate(birthDate.value);
  saveError.value = '';

  if (error.value) {
    dateInput.value.focus();
    return;
  }

  if (props.storageBlocked || (props.loadError && !replaceConfirmed.value)) {
    saveError.value = 'Сначала устраните ошибку чтения или подтвердите пересоздание профиля и сброс привычек, результатов карты и кубика и оценок новостей.';
    return;
  }

  const profile = { birthDate: birthDate.value, interests: [...interests.value], allowFutureDates: allowFutureDates.value };
  saveError.value = props.saveProfile(profile, replaceConfirmed.value);

  if (saveError.value) {
    return;
  }

  dialog.value.close();
}

async function resetAdaptation() {
  adaptationError.value = '';
  resetDone.value = false;

  if (!props.userData.resetNewsRatings()) {
    adaptationError.value = 'Не удалось сбросить оценки. Попробуйте позже.';
    return;
  }

  resetDone.value = true;
  await nextTick();
  dateInput.value?.focus();
}

onMounted(() => {
  dialog.value.showModal();
});
</script>

<template>
  <dialog ref="dialog" v-content-feedback="[ratings]" class="profile" aria-labelledby="profile-title" @cancel="!profile && $event.preventDefault()" @close="$emit('close')">
    <form novalidate @submit.prevent="submitProfile">
      <header class="profile__header">
        <h2 id="profile-title">Мой профиль</h2>
        <button v-if="profile" class="profile__close" type="button" aria-label="Закрыть профиль" autofocus @click="dialog.close()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div class="profile__sections">
        <p v-if="!profile" class="profile__subtitle">Укажите дату рождения для персональных подсказок и выберите интересы для подборки новостей.</p>
        <div v-if="loadError" role="alert">
          <p class="profile__error">{{ loadError }}</p>
          <button v-if="storageBlocked" class="profile__secondary" type="button" @click="$emit('reload')">Повторить чтение</button>
          <label v-if="!storageBlocked">
            <input v-model="replaceConfirmed" type="checkbox">
            Пересоздать профиль и удалить привычки, отметки, результаты карты и кубика и оценки новостей
          </label>
        </div>
        <section class="profile__section" aria-labelledby="profile-birth-title">
          <h3 id="profile-birth-title"><label for="profile-birth-date">Дата рождения</label></h3>
          <div class="profile__birth-row">
            <input id="profile-birth-date" ref="dateInput" v-model="birthDate" class="profile__date-input" type="date" :autofocus="!profile" :min="minBirthDate" :max="maxBirthDate" required :aria-invalid="Boolean(error)" :aria-describedby="error ? 'profile-birth-error' : undefined" @input="error = ''">
            <div v-if="birthDetails" class="profile__birth-details" aria-live="polite">
              <span>{{ birthDetails.age }}</span>
              <span>{{ birthDetails.zodiac }}</span>
            </div>
          </div>
          <p v-if="error" id="profile-birth-error" class="profile__error" role="alert">{{ error }}</p>
        </section>

        <section v-if="birthDetails" class="profile__section" aria-labelledby="profile-interests-title">
          <h3 id="profile-interests-title">Интересы</h3>
          <p class="profile__subtitle">Выберите темы для основной подборки</p>
          <div class="profile__interests" role="group" aria-labelledby="profile-interests-title">
            <label v-for="topic in profileTopics" :key="topic.id" class="profile__interest" :class="{ 'profile__interest--selected': interests.includes(topic.id) }">
              <input v-model="interests" type="checkbox" :value="topic.id">
              <span>{{ topic.name }}</span>
            </label>
          </div>
        </section>

        <section v-if="birthDetails" class="profile__section" aria-labelledby="profile-calendar-title">
          <h3 id="profile-calendar-title">Календарь</h3>
          <label class="profile__setting">
            <input v-model="allowFutureDates" type="checkbox" role="switch" aria-describedby="profile-calendar-note">
            <span>Разрешить выбор будущих дат</span>
          </label>
          <p id="profile-calendar-note" class="profile__subtitle">Открывает будущие дни для привычек, настроя, гороскопа, карты и кубика. При отключении данные будущих дней не удаляются.</p>
        </section>

        <section v-if="hasRatings" class="profile__section" aria-labelledby="profile-adaptation-title">
          <h3 id="profile-adaptation-title">Адаптация подборки</h3>
          <p class="profile__subtitle">Выбранная тема: +10. Лайк: +1, дизлайк: −1. Поправка по оценкам ограничена диапазоном от −20 до +20.</p>

          <div class="profile__table">
            <table>
              <thead>
                <tr>
                  <th scope="col">Тема</th>
                  <th v-for="value in [1, -1]" :key="value" class="profile__rating-column" scope="col" :aria-label="value === 1 ? 'Интересно' : 'Не интересно'">
                    <svg :class="{ 'profile__thumb--down': value === -1 }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M7 10v11H3V10h4Zm0 0 5-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2l-1 8a2 2 0 0 1-2 2H7" />
                    </svg>
                  </th>
                  <th class="profile__rating-column" scope="col">Баллы</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in ratings" :key="row.id">
                  <td>{{ row.name }}</td>
                  <td class="profile__rating-column">{{ row.positive }}</td>
                  <td class="profile__rating-column">{{ row.negative }}</td>
                  <td class="profile__rating-column">{{ row.score > 0 ? '+' + row.score : row.score }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="profile__reset-row">
            <button class="profile__secondary" type="button" :disabled="storageBlocked" @click="resetAdaptation">Сбросить адаптацию</button>
            <p class="profile__reset-note" role="status">Интересы, привычки и результаты карты и кубика сохраняются</p>
          </div>
          <p v-if="adaptationError" class="profile__error" role="alert">{{ adaptationError }}</p>
        </section>
        <p v-if="resetDone" class="profile__subtitle" role="status">Оценки сброшены. Подборка пересчитана.</p>
      </div>

      <p v-if="saveError" class="profile__error" role="alert">{{ saveError }}</p>

      <footer class="profile__footer">
        <p>Данные сохраняются только в этом браузере</p>
        <div class="profile__actions">
          <button v-if="profile" class="profile__secondary" type="button" @click="dialog.close()">Отмена</button>
          <button class="profile__submit" type="submit" :disabled="storageBlocked || Boolean(loadError && !replaceConfirmed)">Сохранить профиль</button>
        </div>
      </footer>
    </form>
  </dialog>
</template>

<style scoped>
.profile {
  width: min(900px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 40px rgb(32 37 31 / 16%);
}

.profile::backdrop {
  background: rgb(32 37 31 / 30%);
}

.profile__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

h2 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}

.profile__close {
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

.profile__close svg {
  width: 24px;
  height: 24px;
}

.profile__sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile__section {
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
}

h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.profile__subtitle {
  margin: 4px 0 0;
  color: var(--color-text-muted);
}

.profile__birth-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
}

.profile__date-input {
  width: 250px;
  min-width: 0;
  max-width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.profile__birth-details {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.profile__birth-details span {
  padding: 6px 16px;
  border-radius: 8px;
  background: var(--color-primary-light);
}

.profile__setting {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-top: 12px;
  cursor: pointer;
}

.profile__setting input {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  accent-color: var(--color-primary);
}

.profile__setting input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.profile__interests {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

.profile__interest {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 6px 10px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
}

.profile__interest--selected {
  border-color: var(--color-primary-light);
  background: var(--color-primary-light);
}

.profile__interest input {
  width: 20px;
  height: 20px;
  margin: 0;
  flex-shrink: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

.profile__date-input:focus-visible,
.profile__interest input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.profile__table {
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 9px;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 10px 16px;
}

th {
  background: var(--color-primary-light);
  font-weight: 700;
}

tbody tr + tr td {
  border-top: 1px solid var(--color-border);
}

.profile__rating-column {
  width: 25%;
  text-align: center;
}

.profile__rating-column svg {
  display: block;
  width: 22px;
  height: 22px;
  margin: auto;
}

.profile__thumb--down {
  transform: rotate(180deg);
}

.profile__reset-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 20px;
  margin-top: 20px;
}

.profile__reset-note {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.profile__secondary,
.profile__submit {
  min-height: 44px;
  padding: 8px 20px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font: inherit;
}

.profile__secondary {
  background: transparent;
}

.profile__submit {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-surface);
  font-weight: 700;
}

.profile__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.profile__footer p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.profile__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-left: auto;
}

.profile__close:hover,
.profile__secondary:hover:not(:disabled) {
  background: var(--color-primary-light);
}

.profile__submit:hover {
  filter: brightness(0.96);
}

.profile__secondary:disabled,
.profile__submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.profile__error {
  margin: 10px 0 0;
  color: var(--color-danger);
  font-size: 14px;
}

@media (max-width: 599px) {
  .profile {
    padding: 16px;
  }

  .profile__header {
    margin-bottom: 16px;
  }

  h2 {
    font-size: 26px;
  }

  .profile__sections {
    gap: 12px;
  }

  .profile__section {
    padding: 12px;
  }

  h3 {
    font-size: 20px;
  }

  .profile__subtitle {
    font-size: 14px;
  }

  .profile__birth-row {
    gap: 12px;
    margin-top: 12px;
  }

  .profile__date-input {
    width: 100%;
  }

  .profile__interests {
    flex-direction: column;
    margin-top: 12px;
  }

  th,
  td {
    padding: 8px 10px;
    font-size: 14px;
  }

  .profile__reset-row {
    gap: 8px;
    margin-top: 16px;
  }

  .profile__actions {
    width: 100%;
  }

  .profile__actions button {
    flex: 1;
    padding: 8px 12px;
    font-size: 14px;
  }
}
</style>

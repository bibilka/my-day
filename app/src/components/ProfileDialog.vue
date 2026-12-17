<script setup>
import { computed, onMounted, ref } from 'vue';
import { profilePreview, profileTopics } from '../data/profilePreview';

defineEmits(['close']);

const dialog = ref(null);
const dateInput = ref(null);
const birthDate = ref(profilePreview.birthDate);
const interests = ref([...profilePreview.interests]);
const ratings = ref(profilePreview.ratings.map((row) => ({ ...row })));
const error = ref('');
const resetDone = ref(false);
const today = new Date();
today.setHours(0, 0, 0, 0);
const maxBirthDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const zodiacRanges = [
  [120, 'Козерог'], [219, 'Водолей'], [321, 'Рыбы'], [420, 'Овен'],
  [521, 'Телец'], [621, 'Близнецы'], [723, 'Рак'], [823, 'Лев'],
  [923, 'Дева'], [1023, 'Весы'], [1122, 'Скорпион'], [1222, 'Стрелец'],
  [1232, 'Козерог'],
];

const parsedBirthDate = computed(() => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate.value)) {
    return null;
  }

  const [year, month, day] = birthDate.value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  return year > 0 && date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
});

const birthDetails = computed(() => {
  const birth = parsedBirthDate.value;

  if (!birth || birth > today) {
    return null;
  }

  let age = today.getFullYear() - birth.getFullYear();
  const birthdayPassed = today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());

  if (!birthdayPassed) {
    age -= 1;
  }

  const forms = { one: 'год', few: 'года', many: 'лет', other: 'лет' };
  const dateNumber = (birth.getMonth() + 1) * 100 + birth.getDate();

  return {
    age: `${age} ${forms[new Intl.PluralRules('ru').select(age)]}`,
    zodiac: zodiacRanges.find(([boundary]) => dateNumber < boundary)[1],
  };
});

const hasRatings = computed(() => ratings.value.some((row) => row.positive > 0 || row.negative > 0));

function resetRatings() {
  ratings.value = ratings.value.map((row) => ({ ...row, positive: 0, negative: 0 }));
  resetDone.value = true;
}

function submitProfile() {
  if (!birthDate.value) {
    error.value = 'Укажите дату рождения.';
  } else if (!parsedBirthDate.value) {
    error.value = 'Укажите существующую дату рождения.';
  } else if (parsedBirthDate.value > today) {
    error.value = 'Дата рождения не может быть позже сегодняшнего дня.';
  } else {
    // Пока проверяем форму и закрываем окно без записи данных.
    dialog.value.close();
    return;
  }

  dateInput.value.focus();
}

onMounted(() => {
  dialog.value.showModal();
});
</script>

<template>
  <dialog ref="dialog" class="profile" aria-labelledby="profile-title" @close="$emit('close')">
    <form novalidate @submit.prevent="submitProfile">
      <header class="profile__header">
        <h2 id="profile-title">Мой профиль</h2>
        <button class="profile__close" type="button" aria-label="Закрыть профиль" autofocus @click="dialog.close()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div class="profile__sections">
        <section class="profile__section" aria-labelledby="profile-birth-title">
          <h3 id="profile-birth-title"><label for="profile-birth-date">Дата рождения</label></h3>
          <div class="profile__birth-row">
            <input id="profile-birth-date" ref="dateInput" v-model="birthDate" class="profile__date-input" type="date" :max="maxBirthDate" required :aria-invalid="Boolean(error)" :aria-describedby="error ? 'profile-birth-error' : undefined" @input="error = ''">
            <div v-if="birthDetails" class="profile__birth-details" aria-live="polite">
              <span>{{ birthDetails.age }}</span>
              <span>{{ birthDetails.zodiac }}</span>
            </div>
          </div>
          <p v-if="error" id="profile-birth-error" class="profile__error" role="alert">{{ error }}</p>
        </section>

        <section class="profile__section" aria-labelledby="profile-interests-title">
          <h3 id="profile-interests-title">Интересы</h3>
          <p class="profile__subtitle">Выберите темы для основной подборки</p>
          <div class="profile__interests" role="group" aria-labelledby="profile-interests-title">
            <label v-for="topic in profileTopics" :key="topic.id" class="profile__interest" :class="{ 'profile__interest--selected': interests.includes(topic.id) }">
              <input v-model="interests" type="checkbox" :value="topic.id">
              <span>{{ topic.name }}</span>
            </label>
          </div>
        </section>

        <section class="profile__section" aria-labelledby="profile-adaptation-title">
          <h3 id="profile-adaptation-title">Адаптация подборки</h3>
          <p class="profile__subtitle">Ваши оценки новостей по темам</p>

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
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in ratings" :key="row.id">
                  <td>{{ row.name }}</td>
                  <td class="profile__rating-column">{{ row.positive }}</td>
                  <td class="profile__rating-column">{{ row.negative }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="profile__reset-row">
            <button class="profile__secondary" type="button" :disabled="!hasRatings" @click="resetRatings">Сбросить адаптацию</button>
            <p class="profile__reset-note" role="status">{{ resetDone ? 'Оценки сброшены. Интересы и привычки сохраняются' : 'Интересы и привычки сохраняются' }}</p>
          </div>
        </section>
      </div>

      <footer class="profile__footer">
        <p>Данные сохраняются только в этом браузере</p>
        <div class="profile__actions">
          <button class="profile__secondary" type="button" @click="dialog.close()">Отмена</button>
          <button class="profile__submit" type="submit">Сохранить профиль</button>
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

.profile__secondary:disabled {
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

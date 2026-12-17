<script setup>
import { onMounted, ref } from 'vue';

defineEmits(['close']);

const dialog = ref(null);
const diceMeanings = [
  'Начало чего-либо',
  'Взаимный обмен и уступки',
  'Рост или продвижение',
  'Закрепление достигнутого',
  'Трудности или потрясение',
  'Восстановление гармонии',
];

onMounted(() => {
  dialog.value.showModal();
});
</script>

<template>
  <dialog ref="dialog" class="tarot-sources" aria-labelledby="tarot-sources-title" @close="$emit('close')">
    <header class="tarot-sources__header">
      <h2 id="tarot-sources-title">О трактовке и источниках</h2>
      <button class="tarot-sources__close" type="button" aria-label="Закрыть описание трактовки" autofocus @click="dialog.close()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
    </header>

    <p class="tarot-sources__notice">Для развлечения. Не является предсказанием.</p>

    <h3>Значения карт</h3>
    <p>Основа — традиция Райдер — Уэйт — Смит и книга Артура Эдварда Уэйта «Иллюстрированный ключ к Таро». В приложении используются три карты: «Маг», «Звезда» и «Солнце», только в прямом положении. Иллюстрации созданы специально для приложения и не воспроизводят оригинальную колоду.</p>
    <a href="https://spiritmaji.com/sacredtext/tarot/pkt/index.htm" target="_blank" rel="noopener noreferrer">Книга А. Э. Уэйта</a>

    <h3>Что уточняет кубик</h3>
    <p>Числовые значения взяты из авторской методики <a href="https://parsifalswheeldivination.org/2017/09/27/tarot-and-dice/" target="_blank" rel="noopener noreferrer">Tarot and Dice</a>. Это значения выбранной методики, а не универсальный стандарт Таро.</p>
    <table>
      <thead>
        <tr>
          <th scope="col">Число</th>
          <th scope="col">Уточнение</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(meaning, index) in diceMeanings" :key="index">
          <td>{{ index + 1 }}</td>
          <td>{{ meaning }}</td>
        </tr>
      </tbody>
    </table>

    <h3>Совместное прочтение</h3>
    <p>Карта задаёт тему, а число уточняет контекст. Связную формулировку составляет приложение. Это автоматическая интерпретация, а не цитата из книги или статьи.</p>

    <h3>Правила получения результата</h3>
    <p>На каждую выбранную дату — одна карта и один бросок кубика. Сначала открывается карта, затем становится доступен кубик. Повторный выбор и бросок за ту же дату недоступны.</p>

    <footer class="tarot-sources__footer">
      <button class="tarot-sources__done" type="button" @click="dialog.close()">Закрыть</button>
    </footer>
  </dialog>
</template>

<style scoped>
.tarot-sources {
  width: min(620px, calc(100% - 32px));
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

.tarot-sources::backdrop {
  background: rgb(32 37 31 / 30%);
}

.tarot-sources__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.tarot-sources__close {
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

.tarot-sources__close svg {
  width: 24px;
  height: 24px;
}

.tarot-sources__notice {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--color-entertainment);
  font-size: 14px;
}

h3 {
  margin: 24px 0 8px;
  font-size: 18px;
  font-weight: 700;
}

p {
  margin: 12px 0;
}

a {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
}

a:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

table {
  width: 100%;
  margin-top: 16px;
  border-collapse: collapse;
  text-align: left;
  font-size: 14px;
}

th,
td {
  padding: 10px;
  border-bottom: 1px solid var(--color-border);
}

th {
  background: var(--color-primary-light);
}

.tarot-sources__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
}

.tarot-sources__done {
  min-height: 44px;
  padding: 8px 24px;
  border: 0;
  border-radius: 10px;
  background: var(--color-primary);
  color: var(--color-surface);
  font-weight: 700;
}

.tarot-sources__close:hover {
  background: var(--color-primary-light);
}

.tarot-sources__done:hover {
  filter: brightness(0.96);
}

@media (max-width: 599px) {
  .tarot-sources {
    padding: 16px;
  }

  h2 {
    font-size: 20px;
  }
}
</style>

<script setup>
import NewsGroup from './NewsGroup.vue';
import { newsPreview } from '../data/newsPreview';
</script>

<template>
  <section class="news" aria-labelledby="news-title">
    <header class="news__header">
      <h2 id="news-title">Новости для вас</h2>
      <p>Тестовые данные · Примеры для проверки вёрстки</p>
    </header>

    <div class="news__groups">
      <NewsGroup id="news-interests" title="По вашим интересам" :items="newsPreview.interests" :batch-size="8" more-label="Ещё по интересам" />
      <NewsGroup id="news-others" title="Другие темы" description="Публикации за пределами выбранных интересов" :items="newsPreview.others" :batch-size="4" more-label="Ещё из других тем" secondary />
    </div>
  </section>
</template>

<style scoped>
.news {
  margin-top: 24px;
}

.news__header {
  margin-bottom: 16px;
  padding: 0 16px;
}

h2 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}

.news__header p {
  margin: 8px 0 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.news__groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 599px) {
  .news__header {
    padding: 0 8px;
  }

  h2 {
    font-size: 26px;
  }
}
</style>

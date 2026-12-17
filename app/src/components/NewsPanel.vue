<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import NewsGroup from './NewsGroup.vue';
import { useNews } from '../news/useNews';
import { appendNewsBatch, getNewsTopic, rankNews } from '../news/newsRanking';

const newsBatchSize = 3;
const newsSelectionSize = 12;
const props = defineProps({ userData: { type: Object, required: true } });
const { articles, feeds, status, revision, load } = useNews();
const { blocked, adaptationRevision } = props.userData;
const interests = computed(() => props.userData.state.value.profile?.interests ?? []);
const ratings = computed(() => props.userData.state.value.newsRatings);
const selectionKey = computed(() => [...interests.value].sort().join('|'));
const displayedArticles = ref([]);
const pendingArticles = ref([]);
const ratingError = ref('');

function formatDate(value) {
  return value ? new Date(value).toLocaleString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Дата не указана';
}

const rankedArticles = computed(() => rankNews(articles.value, interests.value, ratings.value).map((article) => ({ ...article, dateLabel: formatDate(article.publishedAt) })));
const orderedArticles = computed(() => {
  const selected = [...displayedArticles.value, ...pendingArticles.value];
  const selectedIds = new Set(selected.map((article) => article.id));

  return [...selected, ...rankedArticles.value.filter((article) => !selectedIds.has(article.id))];
});

const emptyMessage = computed(() => {
  if (status.value === 'loading' || status.value === 'idle') {
    return 'Загружаем новости…';
  }
  if (status.value === 'error' || feeds.value.some((feed) => feed.error || !feed.available)) {
    return 'Произошла внутренняя ошибка. Попробуйте позже.';
  }
  return 'В RSS пока нет новостей.';
});

function showMore() {
  if (pendingArticles.value.length === 0) {
    const selected = appendNewsBatch(displayedArticles.value, rankedArticles.value, newsSelectionSize);
    pendingArticles.value = selected.slice(displayedArticles.value.length);
  }

  const next = pendingArticles.value.slice(0, newsBatchSize);
  pendingArticles.value = pendingArticles.value.slice(newsBatchSize);
  displayedArticles.value = [...displayedArticles.value, ...next];
}

function rateArticle(articleId, value) {
  const article = articles.value.find((item) => item.id === articleId);
  const topic = article ? getNewsTopic(article, ratings.value) : null;
  ratingError.value = '';

  if (!topic || !props.userData.rateNews(articleId, topic.id, value)) {
    ratingError.value = 'Не удалось сохранить оценку. Попробуйте позже.';
  }
}

watch([revision, selectionKey, adaptationRevision], () => {
  displayedArticles.value = [];
  pendingArticles.value = [];
  ratingError.value = '';
  showMore();
});

onMounted(() => load());
</script>

<template>
  <section v-content-feedback="[displayedArticles, ratings]" class="news" aria-labelledby="news-title">
    <header class="news__header">
      <div>
        <h2 id="news-title">Новости для вас</h2>
        <p>Новости из RSS «Коммерсанта» · Интересы и оценки влияют на порядок тем</p>
      </div>
      <button class="news__refresh" type="button" :disabled="status === 'loading'" @click="load(true)">{{ status === 'loading' ? 'Загрузка…' : 'Обновить новости' }}</button>
    </header>

    <div class="news__groups">
      <p v-if="ratingError" class="news__error" role="alert">{{ ratingError }}</p>
      <NewsGroup id="news-feed" title="Ваша подборка" :items="orderedArticles" :visible-count="displayedArticles.length" :ratings="ratings" :rating-disabled="blocked" :empty-message="emptyMessage" more-label="Ещё новости" @more="showMore" @rate="rateArticle" />
    </div>
  </section>
</template>

<style scoped>
.news {
  margin-top: 24px;
}

.news__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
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

.news__refresh {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text);
}

.news__refresh:disabled {
  opacity: 0.6;
  cursor: wait;
}

.news__error {
  margin: 0;
  color: var(--color-danger);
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

<script setup>
import { computed } from 'vue';
import { safeNewsUrl } from '../news/newsApi';

const props = defineProps({ article: { type: Object, required: true }, rating: { type: Number, default: 0 }, ratingDisabled: { type: Boolean, default: false } });
defineEmits(['rate']);
const articleUrl = computed(() => safeNewsUrl(props.article.url));
const descriptionPreview = computed(() => {
  const text = props.article.description;
  let count = 0;
  let end = 0;

  for (const character of text) {
    if (!/\s/u.test(character)) {
      count += 1;

      if (count > 350) {
        return `${text.slice(0, end).trimEnd()}...`;
      }
    }

    end += character.length;
  }

  return text;
});
</script>

<template>
  <article class="news-card" :aria-labelledby="`news-title-${article.id}`">
    <div class="news-card__meta">
      <span class="news-card__category">{{ article.category }}</span>
      <span aria-hidden="true">·</span>
      <time v-if="article.publishedAt" :datetime="article.publishedAt">{{ article.dateLabel }}</time>
      <span v-else>{{ article.dateLabel }}</span>
    </div>

    <h4 :id="`news-title-${article.id}`">{{ article.title }}</h4>
    <p v-if="descriptionPreview" class="news-card__description">{{ descriptionPreview }}</p>
    <p class="news-card__reason">{{ article.reason }}</p>

    <footer class="news-card__footer">
      <a v-if="articleUrl" class="news-card__link" :href="articleUrl" target="_blank" rel="noopener noreferrer">
        Читать в источнике <span aria-hidden="true">↗</span>
      </a>
      <span v-else class="news-card__link news-card__link--disabled" aria-disabled="true" title="Ссылка на источник недоступна">
        Читать в источнике <span aria-hidden="true">↗</span>
      </span>

      <div class="news-card__ratings" role="group" :aria-label="`Оценка новости «${article.title}»`">
        <button v-for="value in [1, -1]" :key="value" class="news-card__rating" :class="{ 'news-card__rating--active': rating === value, 'news-card__rating--negative': value === -1 }" type="button" :aria-pressed="rating === value" :disabled="ratingDisabled" :aria-label="value === 1 ? 'Интересно' : 'Не интересно'" :title="rating === value ? 'Снять оценку' : value === 1 ? 'Повысить приоритет темы' : 'Понизить приоритет темы'" @click="$emit('rate', value)">
          <svg :class="{ 'news-card__thumb--down': value === -1 }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 10v11H3V10h4Zm0 0 5-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2l-1 8a2 2 0 0 1-2 2H7" />
          </svg>
        </button>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.news-card {
  min-width: 0;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  overflow-wrap: anywhere;
}

.news-card__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
}

.news-card__category {
  padding: 2px 10px;
  border-radius: 8px;
  background: var(--color-primary-light);
  font-weight: 700;
}

h4 {
  margin: 16px 0 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.news-card__description {
  margin: 12px 0 0;
  line-height: 1.5;
}

.news-card__reason {
  display: table;
  max-width: 100%;
  margin: 16px 0 0;
  padding: 3px 10px;
  border-radius: 8px;
  background: var(--color-primary-light);
  font-size: 14px;
}

.news-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.news-card__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: var(--color-primary);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.news-card__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.news-card__link--disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.news-card__ratings {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.news-card__rating {
  --rating-color: var(--color-primary);
  --rating-hover: var(--color-primary-light);

  display: grid;
  width: 44px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-muted);
}

.news-card__rating:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.news-card__rating svg {
  width: 23px;
  height: 23px;
}

.news-card__thumb--down {
  transform: rotate(180deg);
}

.news-card__rating--negative {
  --rating-color: var(--color-danger);
  --rating-hover: #F7E7E7;
}

.news-card__rating:hover:not(:disabled) {
  background: var(--rating-hover);
  color: var(--rating-color);
}

.news-card__rating--active,
.news-card__rating--active:hover {
  border-color: var(--rating-color);
  background: var(--rating-color);
  color: var(--color-surface);
}

@media (max-width: 599px) {
  .news-card {
    padding: 16px;
  }

  h4 {
    font-size: 20px;
  }

  .news-card__meta {
    font-size: 13px;
  }
}
</style>

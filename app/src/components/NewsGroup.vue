<script setup>
import { computed } from 'vue';
import NewsCard from './NewsCard.vue';

const emit = defineEmits(['more', 'rate']);
const props = defineProps({ id: { type: String, required: true }, title: { type: String, required: true }, description: { type: String, default: '' }, items: { type: Array, required: true }, moreLabel: { type: String, required: true }, secondary: { type: Boolean, default: false }, emptyMessage: { type: String, default: 'В этом разделе пока нет новостей.' }, visibleCount: { type: Number, required: true }, ratings: { type: Object, required: true }, ratingDisabled: { type: Boolean, default: false } });

const visibleItems = computed(() => props.items.slice(0, props.visibleCount));
const hasMore = computed(() => visibleItems.value.length < props.items.length);
const countLabel = computed(() => {
  const count = props.items.length;
  const forms = { one: 'новость', few: 'новости', many: 'новостей', other: 'новости' };

  return `${count} ${forms[new Intl.PluralRules('ru').select(count)]}`;
});

function showMore() {
  emit('more');
}
</script>

<template>
  <section class="news-group" :class="{ 'news-group--secondary': secondary }" :aria-labelledby="`${id}-title`">
    <header class="news-group__header">
      <svg v-if="secondary" class="news-group__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" />
      </svg>
      <div class="news-group__heading">
        <div class="news-group__title-row">
          <h3 :id="`${id}-title`">{{ title }}</h3>
          <span class="news-group__count" aria-live="polite">{{ countLabel }}</span>
        </div>
        <p v-if="description" class="news-group__description">{{ description }}</p>
      </div>
    </header>

    <div class="news-group__content">
      <TransitionGroup v-if="visibleItems.length" name="list" tag="div" class="news-group__list">
        <NewsCard v-for="article in visibleItems" :key="article.id" :article="article" :rating="ratings[article.id]?.rating ?? 0" :rating-disabled="ratingDisabled" @rate="$emit('rate', article.id, $event)" />
      </TransitionGroup>
      <p v-else class="news-group__empty">{{ emptyMessage }}</p>

      <button v-if="hasMore" class="news-group__more" type="button" @click="showMore">{{ moreLabel }}</button>
    </div>
  </section>
</template>

<style scoped>
.news-group {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  box-shadow: 0 2px 4px rgb(32 37 31 / 4%);
}

.news-group__header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  background: var(--color-primary-light);
}

.news-group__heading {
  min-width: 0;
}

.news-group__title-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px 20px;
}

h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.news-group__count {
  color: var(--color-text-muted);
  font-size: 14px;
  white-space: nowrap;
}

.news-group__description {
  margin: 4px 0 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.news-group__icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  color: var(--color-primary);
}

.news-group__content {
  padding: 20px;
}

.news-group__list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.news-group__more {
  width: 100%;
  min-height: 44px;
  margin-top: 20px;
  padding: 10px 16px;
  border: 1px solid var(--color-primary);
  border-radius: 9px;
  background: var(--color-primary);
  color: var(--color-surface);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.4;
}

.news-group__more:hover {
  filter: brightness(0.96);
}

.news-group__empty {
  margin: 0;
  color: var(--color-text-muted);
}

.news-group--secondary .news-group__header {
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.news-group--secondary .news-group__more {
  background: transparent;
  color: var(--color-primary);
}

.news-group--secondary .news-group__more:hover {
  background: var(--color-primary-light);
  filter: none;
}

@media (max-width: 599px) {
  .news-group__header {
    gap: 12px;
    padding: 14px 16px;
  }

  h3 {
    font-size: 20px;
  }

  .news-group__content {
    padding: 12px;
  }

  .news-group__more {
    font-size: 16px;
  }
}
</style>

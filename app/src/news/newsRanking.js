import { profileTopics } from '../data/profileTopics.js';

const topicIds = new Set(profileTopics.map((topic) => topic.id));

export function isValidNewsRatings(ratings) {
  return ratings !== null && typeof ratings === 'object' && !Array.isArray(ratings) && Object.entries(ratings).every(([id, entry]) => /^[a-f0-9]{64}$/.test(id) && entry !== null && typeof entry === 'object' && !Array.isArray(entry) && topicIds.has(entry.category) && (entry.rating === 1 || entry.rating === -1));
}

export function getTopicRatings(ratings, interests = []) {
  const rows = profileTopics.map((topic) => ({ ...topic, positive: 0, negative: 0 }));

  for (const entry of Object.values(ratings)) {
    const row = rows.find((topic) => topic.id === entry.category);

    if (row) {
      entry.rating === 1 ? row.positive += 1 : row.negative += 1;
    }
  }

  return rows.map((row) => {
    const correction = Math.max(-20, Math.min(20, row.positive - row.negative));
    const base = interests.includes(row.id) ? 10 : 0;
    return { ...row, correction, base, score: base + correction };
  });
}

export function getNewsTopic(article, ratings = {}) {
  const storedCategory = ratings[article.id]?.category;
  return profileTopics.find((topic) => storedCategory ? topic.id === storedCategory : article.categoryIds.includes(topic.id));
}

export function changeNewsRating(ratings, articleId, category, value) {
  if (!/^[a-f0-9]{64}$/.test(articleId) || !topicIds.has(category) || ![1, -1].includes(value)) {
    return null;
  }

  const next = { ...ratings };
  const previous = ratings[articleId];

  if (previous?.rating === value) {
    delete next[articleId];
  } else {
    next[articleId] = { category: previous?.category ?? category, rating: value };
  }

  return next;
}

export function rankNews(articles, interests, ratings) {
  const topicRatings = getTopicRatings(ratings, interests);

  return articles.map((article) => {
    const topic = getNewsTopic(article, ratings);
    const row = topicRatings.find((item) => item.id === topic.id);
    const hasFeedback = row.positive > 0 || row.negative > 0;
    const reason = row.base ? `По интересу «${topic.name}»${hasFeedback ? ' · учтены ваши оценки' : ''}` : hasFeedback ? 'Учтены ваши оценки темы' : 'Другая тема';
    return { ...article, categoryId: topic.id, category: topic.name, priority: row.score, reason };
  }).sort((first, second) => {
    const firstDate = first.publishedAt ? Date.parse(first.publishedAt) : -Infinity;
    const secondDate = second.publishedAt ? Date.parse(second.publishedAt) : -Infinity;
    return second.priority - first.priority || secondDate - firstDate || first.id.localeCompare(second.id);
  });
}

export function appendNewsBatch(displayed, ranked, size = 3) {
  const displayedIds = new Set(displayed.map((article) => article.id));
  const remaining = ranked.filter((article) => !displayedIds.has(article.id));
  return [...displayed, ...remaining.slice(0, size)];
}

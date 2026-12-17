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

function comparePublicationDate(first, second) {
  const firstDate = first.publishedAt ? Date.parse(first.publishedAt) : -Infinity;
  const secondDate = second.publishedAt ? Date.parse(second.publishedAt) : -Infinity;
  return secondDate - firstDate || first.id.localeCompare(second.id);
}

const newsSelectionSize = 12;
const mainSelectionSize = 8;
const diversityMinRating = -2;

function compareNews(first, second) {
  return second.priority - first.priority || comparePublicationDate(first, second);
}

function selectNewsBatch(displayed, remaining) {
  const sorted = [...remaining].sort(compareNews);
  const selected = sorted.slice(0, mainSelectionSize);
  const selectedIds = new Set(selected.map((article) => article.id));
  const topicCounts = new Map();

  for (const article of [...displayed, ...selected]) {
    topicCounts.set(article.categoryId, (topicCounts.get(article.categoryId) ?? 0) + 1);
  }

  while (selected.length < newsSelectionSize) {
    const candidates = sorted.filter((article) => !selectedIds.has(article.id) && article.priority >= diversityMinRating);

    candidates.sort((first, second) => {
      const firstCount = topicCounts.get(first.categoryId) ?? 0;
      const secondCount = topicCounts.get(second.categoryId) ?? 0;
      return firstCount - secondCount || compareNews(first, second);
    });

    const next = candidates[0];

    if (!next) {
      break;
    }

    selected.push(next);
    selectedIds.add(next.id);
    topicCounts.set(next.categoryId, (topicCounts.get(next.categoryId) ?? 0) + 1);
  }

  for (const article of sorted) {
    if (selected.length >= newsSelectionSize) {
      break;
    }

    if (!selectedIds.has(article.id)) {
      selected.push(article);
      selectedIds.add(article.id);
    }
  }

  return selected.sort(compareNews);
}

export function rankNews(articles, interests, ratings) {
  const topicRatings = getTopicRatings(ratings, interests);

  return articles.map((article) => {
    const topic = getNewsTopic(article, ratings);
    const row = topicRatings.find((item) => item.id === topic.id);
    const hasFeedback = row.positive > 0 || row.negative > 0;
    const reason = row.base ? `По интересу «${topic.name}»${hasFeedback ? ' · учтены ваши оценки' : ''}` : hasFeedback ? 'Учтены ваши оценки темы' : 'Другая тема';

    return { ...article, categoryId: topic.id, category: topic.name, priority: row.score, reason };
  }).sort(compareNews);
}

export function appendNewsBatch(displayed, ranked, size = 3) {
  const result = [...displayed];
  const selectedIds = new Set(displayed.map((article) => article.id));
  let remaining = ranked.filter((article) => !selectedIds.has(article.id));
  const targetLength = displayed.length + size;

  while (result.length < targetLength && remaining.length > 0) {
    const batch = selectNewsBatch(result, remaining);
    const added = batch.slice(0, targetLength - result.length);

    result.push(...added);

    for (const article of added) {
      selectedIds.add(article.id);
    }

    remaining = remaining.filter((article) => !selectedIds.has(article.id));
  }

  return result;
}

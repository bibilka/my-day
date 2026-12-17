import test from 'node:test';
import assert from 'node:assert/strict';
import { appendNewsBatch, changeNewsRating, getTopicRatings, isValidNewsRatings, rankNews } from './newsRanking.js';

function article(id, category, publishedAt = '2026-12-17T12:00:00Z') {
  return { id: id.toString(16).padStart(64, '0'), categoryIds: Array.isArray(category) ? category : [category], publishedAt, title: String(id) };
}

test('Лайк переключается, снимается повторным кликом и не накапливает голоса', () => {
  const id = article(1, 'culture').id;
  const initial = {};
  const liked = changeNewsRating(initial, id, 'culture', 1);
  assert.deepEqual(initial, {});
  assert.equal(getTopicRatings(liked).find((row) => row.id === 'culture').score, 1);
  assert.deepEqual(changeNewsRating(liked, id, 'culture', 1), {});

  const disliked = changeNewsRating(liked, id, 'culture', -1);
  const row = getTopicRatings(disliked).find((item) => item.id === 'culture');
  assert.equal(row.positive, 0);
  assert.equal(row.negative, 1);
  assert.equal(row.score, -1);
});

test('Поправка ограничена 20 баллами, базовые 10 начисляются отдельно', () => {
  const positive = Object.fromEntries(Array.from({ length: 25 }, (_, index) => [article(index + 1, 'sport').id, { category: 'sport', rating: 1 }]));
  const row = getTopicRatings(positive, ['sport']).find((item) => item.id === 'sport');
  assert.equal(row.positive, 25);
  assert.equal(row.correction, 20);
  assert.equal(row.score, 30);

  const negative = Object.fromEntries(Object.keys(positive).map((id) => [id, { category: 'sport', rating: -1 }]));
  assert.equal(getTopicRatings(negative).find((item) => item.id === 'sport').score, -20);
  assert.equal(getTopicRatings(negative, ['sport']).find((item) => item.id === 'sport').score, -10);
});

test('В ленте есть все темы, выбранная тема выше более свежей невыбранной', () => {
  const sport = article(1, 'sport', '2026-12-15T12:00:00Z');
  const culture = article(2, 'culture', '2026-12-17T12:00:00Z');
  const input = [culture, sport];
  const ranked = rankNews(input, ['sport'], {});
  assert.deepEqual(ranked.map((item) => item.id), [sport.id, culture.id]);
  assert.equal(input[0], culture);
  assert.equal(ranked[0].priority, 10);
  assert.equal(ranked[1].reason, 'Другая тема');
});

test('Без интересов и оценок сортируем все темы по дате, без даты — в конце', () => {
  const older = article(1, 'sport', '2026-12-16T12:00:00Z');
  const newer = article(2, 'culture');
  const undated = article(3, 'world', null);
  assert.deepEqual(rankNews([undated, older, newer], [], {}).map((item) => item.id), [newer.id, older.id, undated.id]);
});

test('При равных приоритете и дате порядок определяется ID', () => {
  const first = article(1, 'sport');
  const second = article(2, 'culture');
  assert.deepEqual(rankNews([second, first], [], {}).map((item) => item.id), [first.id, second.id]);
});

test('Сохранённая категория оценки не меняется вместе с набором RSS-категорий', () => {
  const news = article(1, ['sport', 'technology']);
  const liked = changeNewsRating({}, news.id, 'sport', 1);
  const changedSource = { ...news, categoryIds: ['technology'] };
  const ranked = rankNews([changedSource], ['sport'], liked);
  assert.equal(ranked[0].categoryId, 'sport');
  assert.equal(ranked[0].priority, 11);
  assert.equal(changeNewsRating(liked, news.id, 'technology', -1)[news.id].category, 'sport');
});

test('Исчезнувшая из RSS оценённая статья продолжает влиять на тему', () => {
  const missingId = article(99, 'culture').id;
  const ratings = { [missingId]: { category: 'culture', rating: 1 } };
  const ranked = rankNews([article(1, 'sport'), article(2, 'culture')], [], ratings);
  assert.equal(ranked[0].categoryId, 'culture');
  assert.equal(ranked[0].priority, 1);
});

test('Новая порция учитывает рейтинг, сохраняя порядок раскрытых карточек без дублей', () => {
  const first = article(1, 'sport');
  const second = article(2, 'culture');
  const third = article(3, 'culture');
  const initial = rankNews([first, second, third], [], {});
  const ratings = { [second.id]: { category: 'culture', rating: 1 } };
  const ranked = rankNews([first, second, third], [], ratings);
  const next = appendNewsBatch([initial[0]], ranked, 1);
  assert.deepEqual(next.map((item) => item.id), [first.id, second.id]);
  assert.equal(next[0], initial[0]);
  assert.equal(new Set(appendNewsBatch(next, ranked).map((item) => item.id)).size, 3);
});

test('Оценки проверяются по ID, категории и допустимому значению', () => {
  const id = article(1, 'culture').id;
  assert.equal(isValidNewsRatings({ [id]: { category: 'culture', rating: 1 } }), true);
  assert.equal(isValidNewsRatings({ [id]: { category: 'unknown', rating: 1 } }), false);
  assert.equal(isValidNewsRatings({ [id]: { category: 'culture', rating: 0 } }), false);
  assert.equal(isValidNewsRatings({ bad: { category: 'culture', rating: 1 } }), false);
  assert.equal(isValidNewsRatings(null), false);
  assert.equal(changeNewsRating({}, id, 'culture', 2), null);
});

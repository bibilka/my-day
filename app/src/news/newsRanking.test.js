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

test('Без интересов и оценок новости сортируются по свежести', () => {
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

function votes(category, value, count, start = 1000) {
  return Object.fromEntries(Array.from({ length: count }, (_, index) => [article(start + index, category).id, { category, rating: value }]));
}

test('A selection contains eight highest-ranked articles and four diverse articles', () => {
  const sport = Array.from({ length: 20 }, (_, index) => article(index + 1, 'sport'));
  const world = Array.from({ length: 10 }, (_, index) => article(index + 100, 'world'));
  const ranked = rankNews([...sport, ...world], ['sport'], {});
  const batch = appendNewsBatch([], ranked, 12);

  assert.equal(batch.length, 12);
  assert.deepEqual(batch.map((item) => item.categoryId), [...Array(8).fill('sport'), ...Array(4).fill('world')]);
  assert.equal(new Set(batch.map((item) => item.id)).size, 12);
});

test('Feedback can rank an unselected topic above a selected topic', () => {
  const ratings = votes('society', 1, 12);
  const ranked = rankNews([article(1, 'sport'), article(2, 'society')], ['sport'], ratings);
  const batch = appendNewsBatch([], ranked, 12);

  assert.deepEqual(batch.map((item) => item.categoryId), ['society', 'sport']);
  assert.deepEqual(batch.map((item) => item.priority), [12, 10]);
});

test('Equal total scores use publication dates regardless of score origin', () => {
  const ratings = votes('society', 1, 10);
  const input = [article(1, 'sport', '2026-12-16T12:00:00Z'), article(2, 'society')];
  const batch = appendNewsBatch([], rankNews(input, ['sport'], ratings), 12);

  assert.deepEqual(batch.map((item) => item.categoryId), ['society', 'sport']);
});

test('An unselected positive topic ranks above a selected negative topic', () => {
  const ratings = { ...votes('sport', -1, 12), ...votes('society', 1, 2, 2000) };
  const batch = appendNewsBatch([], rankNews([article(1, 'sport'), article(2, 'society')], ['sport'], ratings), 12);

  assert.deepEqual(batch.map((item) => item.priority), [2, -2]);
});

test('Diversity accepts minus two but excludes minus three when filling extra places', () => {
  const sport = Array.from({ length: 20 }, (_, index) => article(index + 1, 'sport'));
  const world = Array.from({ length: 10 }, (_, index) => article(index + 100, 'world'));
  const culture = Array.from({ length: 10 }, (_, index) => article(index + 200, 'culture'));
  const ratings = { ...votes('world', -1, 2), ...votes('culture', -1, 3, 2000) };
  const batch = appendNewsBatch([], rankNews([...sport, ...world, ...culture], ['sport'], ratings), 12);

  assert.equal(batch.filter((item) => item.categoryId === 'sport').length, 8);
  assert.equal(batch.filter((item) => item.categoryId === 'world').length, 4);
  assert.equal(batch.some((item) => item.categoryId === 'culture'), false);
});

test('The diversity threshold uses the total score including the interest bonus', () => {
  const society = Array.from({ length: 20 }, (_, index) => article(index + 1, 'society'));
  const sport = Array.from({ length: 10 }, (_, index) => article(index + 100, 'sport'));
  const input = [...society, ...sport];
  const acceptedRatings = { ...votes('society', 1, 15), ...votes('sport', -1, 12, 2000) };
  const excludedRatings = { ...votes('society', 1, 15), ...votes('sport', -1, 13, 2000) };
  const accepted = appendNewsBatch([], rankNews(input, ['sport'], acceptedRatings), 12);
  const excluded = appendNewsBatch([], rankNews(input, ['sport'], excludedRatings), 12);

  assert.equal(accepted.filter((item) => item.categoryId === 'sport').length, 4);
  assert.equal(excluded.some((item) => item.categoryId === 'sport'), false);
});

test('Diversity considers previously displayed topics and balances additional places', () => {
  const sport = Array.from({ length: 20 }, (_, index) => article(index + 1, 'sport'));
  const world = Array.from({ length: 10 }, (_, index) => article(index + 100, 'world'));
  const culture = Array.from({ length: 10 }, (_, index) => article(index + 200, 'culture'));
  const ranked = rankNews([...sport, ...world, ...culture], ['sport'], {});
  const first = appendNewsBatch([], ranked, 12);

  assert.equal(first.filter((item) => item.categoryId === 'world').length, 2);
  assert.equal(first.filter((item) => item.categoryId === 'culture').length, 2);

  const displayed = Array.from({ length: 4 }, (_, index) => ({ ...article(index + 500, 'world'), categoryId: 'world', priority: 0 }));
  const batch = appendNewsBatch(displayed, ranked, 12).slice(displayed.length);

  assert.equal(batch.filter((item) => item.categoryId === 'culture').length, 4);
  assert.equal(batch.some((item) => item.categoryId === 'world'), false);
});

test('Equal diversity representation is resolved by rating and then date', () => {
  const sport = Array.from({ length: 20 }, (_, index) => article(index + 1, 'sport'));
  const world = article(100, 'world', '2026-12-15T12:00:00Z');
  const culture = article(200, 'culture', '2026-12-17T12:00:00Z');
  const economics = article(300, 'economics', '2026-12-16T12:00:00Z');
  const society = article(400, 'society', '2026-12-14T12:00:00Z');
  const ratings = votes('world', 1, 1);
  const ranked = rankNews([...sport, world, culture, economics, society], ['sport'], ratings);
  const batch = appendNewsBatch([], ranked, 12);

  assert.deepEqual(batch.slice(8).map((item) => item.categoryId), ['world', 'culture', 'economics', 'society']);
});

test('When no diversity candidate qualifies remaining places follow the ranking', () => {
  const sport = Array.from({ length: 20 }, (_, index) => article(index + 1, 'sport'));
  const world = Array.from({ length: 10 }, (_, index) => article(index + 100, 'world'));
  const ratings = votes('world', -1, 3);
  const batch = appendNewsBatch([], rankNews([...sport, ...world], ['sport'], ratings), 12);

  assert.equal(batch.length, 12);
  assert.equal(batch.every((item) => item.categoryId === 'sport'), true);
});

test('Consecutive selections preserve displayed cards and eventually include all articles once', () => {
  const input = Array.from({ length: 30 }, (_, index) => article(index + 1, index % 2 ? 'world' : 'sport'));
  const ranked = rankNews(input, ['sport'], {});
  const snapshot = [...ranked];
  const first = appendNewsBatch([], ranked, 12);
  const second = appendNewsBatch(first, ranked, 12);
  const all = appendNewsBatch(second, ranked, 12);

  assert.deepEqual(second.slice(0, 12), first);
  assert.deepEqual(ranked, snapshot);
  assert.equal(second.length, 24);
  assert.equal(all.length, input.length);
  assert.equal(new Set(all.map((item) => item.id)).size, input.length);
});

test('Selections shorter than twelve are sorted by score and date including undated articles', () => {
  const input = [article(1, 'sport', null), article(2, 'culture'), article(3, 'world', '2026-12-16T12:00:00Z')];
  const batch = appendNewsBatch([], rankNews(input, [], {}), 12);

  assert.deepEqual(batch.map((item) => Number.parseInt(item.id, 16)), [2, 3, 1]);
  assert.deepEqual(appendNewsBatch([], rankNews([], ['sport'], {}), 12), []);
});

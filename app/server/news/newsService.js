import { newsFeeds } from './feeds.js';
import { fetchRss } from './rss.js';
import { readNewsCache, writeNewsCache } from './newsCache.js';

const freshnessMs = 15 * 60 * 1000;
const inFlight = new Map();

async function loadFeed(feed, forceRefresh = false) {
  const previous = await readNewsCache(feed);
  const age = previous ? Date.now() - Date.parse(previous.fetchedAt) : Infinity;

  if (!forceRefresh && age >= 0 && age < freshnessMs) {
    return { cache: previous, stale: false, error: null };
  }

  try {
    const articles = await fetchRss(feed);
    const cache = { version: 1, feedId: feed.id, fetchedAt: new Date().toISOString(), articles };
    let error = null;

    try {
      await writeNewsCache(feed, cache);
    } catch (cause) {
      console.error(`News cache write failed: ${feed.id}`, cause.message);
      error = 'Новости получены, но серверу не удалось сохранить кеш.';
    }

    return { cache, stale: false, error };
  } catch (cause) {
    console.error(`RSS fetch failed: ${feed.id}`, cause.message);
    return { cache: previous, stale: Boolean(previous), error: previous ? 'Источник недоступен. Показаны новости последней успешной загрузки.' : 'Не удалось получить новости из RSS.' };
  }
}

function getFeed(feed, forceRefresh = false) {
  const active = inFlight.get(feed.id);

  if (active) {
    // Принудительный запрос должен обойти и обычное чтение свежего кеша.
    return forceRefresh && !active.forceRefresh ? active.promise.then(() => getFeed(feed, true)) : active.promise;
  }

  const promise = loadFeed(feed, forceRefresh).finally(() => inFlight.delete(feed.id));
  inFlight.set(feed.id, { promise, forceRefresh });
  return promise;
}

export async function getNews(forceRefresh = false) {
  const results = await Promise.all(newsFeeds.map((feed) => getFeed(feed, forceRefresh)));
  const articles = new Map();
  const feeds = newsFeeds.map((feed, index) => {
    const result = results[index];

    for (const article of result.cache?.articles ?? []) {
      const existing = articles.get(article.id);

      if (existing) {
        if (!existing.categoryIds.includes(feed.id)) {
          existing.categoryIds.push(feed.id);
        }
      } else {
        articles.set(article.id, { ...article, categoryIds: [feed.id] });
      }
    }

    return { id: feed.id, name: feed.name, fetchedAt: result.cache?.fetchedAt ?? null, available: Boolean(result.cache), stale: result.stale, error: result.error };
  });

  return { articles: [...articles.values()], feeds };
}

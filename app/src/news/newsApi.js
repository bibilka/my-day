import { profileTopics } from '../data/profileTopics';

const topicIds = new Set(profileTopics.map((topic) => topic.id));

export function safeNewsUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function validDate(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function isValidNewsResponse(data) {
  if (!data || !Array.isArray(data.articles) || !Array.isArray(data.feeds) || data.feeds.length !== topicIds.size) {
    return false;
  }

  const validFeeds = data.feeds.every((feed) => feed && topicIds.has(feed.id) && typeof feed.name === 'string' && typeof feed.available === 'boolean' && typeof feed.stale === 'boolean' && (feed.error === null || typeof feed.error === 'string') && (feed.fetchedAt === null || validDate(feed.fetchedAt)) && feed.available === (feed.fetchedAt !== null));
  if (!validFeeds || new Set(data.feeds.map((feed) => feed.id)).size !== topicIds.size) {
    return false;
  }

  return new Set(data.articles.map((article) => article?.id)).size === data.articles.length && data.articles.every((article) => article && typeof article.id === 'string' && /^[a-f0-9]{64}$/.test(article.id) && typeof article.title === 'string' && article.title.trim() !== '' && typeof article.url === 'string' && safeNewsUrl(article.url) !== null && typeof article.description === 'string' && typeof article.source === 'string' && (article.publishedAt === null || validDate(article.publishedAt)) && Array.isArray(article.categoryIds) && article.categoryIds.length > 0 && article.categoryIds.every((id) => topicIds.has(id)));
}

export async function fetchNews(signal, forceRefresh = false) {
  const response = await fetch(forceRefresh ? '/api/news/refresh' : '/api/news', { method: forceRefresh ? 'POST' : 'GET', signal, headers: { Accept: 'application/json' }, cache: 'no-store' });

  if (!response.ok && response.status !== 503) {
    throw new Error('Сервер не смог загрузить новости. Попробуйте позже.');
  }

  let data;
  try {
    data = await response.json();
  } catch (cause) {
    if (cause.name === 'AbortError') {
      throw cause;
    }
    throw new Error('Сервер вернул некорректный ответ вместо новостей.');
  }

  if (!isValidNewsResponse(data)) {
    throw new Error('Данные новостей от сервера имеют некорректный формат.');
  }

  return data;
}

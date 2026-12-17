import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { newsFeeds } from './feeds.js';

test('Файловый кеш восстанавливается после удаления, сохраняется при ошибке и поддерживает принудительное обновление', async (context) => {
  const directory = await mkdtemp(join(tmpdir(), 'my-day-news-test-'));
  const previousCacheDirectory = process.env.NEWS_CACHE_DIR;
  process.env.NEWS_CACHE_DIR = directory;

  context.after(async () => {
    if (previousCacheDirectory === undefined) {
      delete process.env.NEWS_CACHE_DIR;
    } else {
      process.env.NEWS_CACHE_DIR = previousCacheDirectory;
    }
    await rm(directory, { recursive: true, force: true });
  });

  let requests = 0;
  let fail = false;
  let title = 'Initial';
  context.mock.method(globalThis, 'fetch', async (url) => {
    requests += 1;
    if (fail) {
      return new Response('', { status: 503 });
    }
    const category = new URL(url).pathname.split('/').pop();
    return new Response(`<rss><channel><item><title>${title}</title><link>https://example.com/${category}</link></item></channel></rss>`);
  });

  const { getNews } = await import('./newsService.js');
  const first = await getNews();
  assert.equal(first.articles.length, newsFeeds.length);
  assert.equal(requests, newsFeeds.length);

  await getNews();
  assert.equal(requests, newsFeeds.length);

  await Promise.all(newsFeeds.map((feed) => unlink(join(directory, `${feed.id}.json`))));
  const restored = await getNews();
  assert.equal(requests, newsFeeds.length * 2);
  assert.deepEqual(restored.articles, first.articles);
  const originals = await Promise.all(newsFeeds.map((feed) => readFile(join(directory, `${feed.id}.json`), 'utf8')));

  fail = true;
  const failed = await getNews(true);
  assert.equal(requests, newsFeeds.length * 3);
  assert.deepEqual(failed.articles, first.articles);
  assert.ok(failed.feeds.every((feed) => feed.available && feed.stale && feed.error));
  const unchanged = await Promise.all(newsFeeds.map((feed) => readFile(join(directory, `${feed.id}.json`), 'utf8')));
  assert.deepEqual(unchanged, originals);

  await getNews();
  assert.equal(requests, newsFeeds.length * 3);

  fail = false;
  title = 'Updated';
  const updated = await getNews(true);
  assert.equal(requests, newsFeeds.length * 4);
  assert.ok(updated.articles.every((article) => article.title === 'Updated'));
  assert.ok(updated.feeds.every((feed) => !feed.stale && feed.error === null));

  const beforeConcurrent = requests;
  await Promise.all([getNews(true), getNews(true)]);
  assert.equal(requests - beforeConcurrent, newsFeeds.length);
});

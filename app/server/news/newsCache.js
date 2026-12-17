import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { isValidArticle } from './rss.js';

const cacheDirectory = process.env.NEWS_CACHE_DIR ?? '/app/data/news';

export async function readNewsCache(feed) {
  const path = join(cacheDirectory, `${feed.id}.json`);

  try {
    if ((await stat(path)).size > 4 * 1024 * 1024) {
      return null;
    }

    const saved = JSON.parse(await readFile(path, 'utf8'));
    if (saved?.version !== 1 || saved.feedId !== feed.id || typeof saved.fetchedAt !== 'string' || !Number.isFinite(Date.parse(saved.fetchedAt)) || !Array.isArray(saved.articles) || !saved.articles.every(isValidArticle)) {
      return null;
    }

    return saved;
  } catch {
    return null;
  }
}

export async function writeNewsCache(feed, value) {
  await mkdir(cacheDirectory, { recursive: true });
  const target = join(cacheDirectory, `${feed.id}.json`);
  const temporary = join(cacheDirectory, `${feed.id}.${randomUUID()}.tmp`);

  try {
    await writeFile(temporary, JSON.stringify(value), { encoding: 'utf8', flag: 'wx' });
    await rename(temporary, target);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}

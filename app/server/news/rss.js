import sax from 'sax';
import { createHash } from 'node:crypto';

export function safeArticleUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      return null;
    }
    url.hash = '';
    return url.href;
  } catch {
    return null;
  }
}

function plainText(value = '') {
  return value.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/gi, ' ').replace(/&quot;/gi, '"').replace(/&apos;|&#39;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
}

function normalizeItem(item) {
  const title = plainText(item.title);
  const url = safeArticleUrl(item.link?.trim());

  if (!title || !url) {
    return null;
  }

  const timestamp = Date.parse(item.pubDate ?? '');
  return { id: createHash('sha256').update(url).digest('hex'), title, url, publishedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null, description: plainText(item.description), source: 'Коммерсантъ' };
}

export function parseRss(xml) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error('DTD is not supported');
  }

  const parser = sax.parser(true, { strictEntities: true, maxTagDepth: 32 });
  const stack = [];
  const items = [];
  let item = null;
  let field = null;
  let hasChannel = false;
  let itemCount = 0;

  parser.onerror = (error) => { throw error; };
  parser.onopentag = (node) => {
    stack.push(node.name);

    if (stack.length > 32) {
      throw new Error('RSS nesting limit exceeded');
    }

    if (stack.join('/') === 'rss/channel') {
      hasChannel = true;
    }

    if (stack.join('/') === 'rss/channel/item') {
      item = {};
      itemCount += 1;
    }

    if (item && stack.length === 4 && ['title', 'link', 'pubDate', 'description'].includes(node.name)) {
      field = node.name;
      item[field] = '';
    }
  };

  const appendText = (text) => {
    if (item && field) {
      item[field] += text;
    }
  };
  parser.ontext = appendText;
  parser.oncdata = appendText;
  parser.onclosetag = () => {
    if (item && stack.length === 4) {
      field = null;
    }

    if (item && stack.join('/') === 'rss/channel/item') {
      const article = normalizeItem(item);
      if (article) {
        items.push(article);
      }
      item = null;
    }
    stack.pop();
  };

  parser.write(xml.replace(/^\uFEFF/, '')).close();

  if (!hasChannel || (itemCount > 0 && items.length === 0)) {
    throw new Error('Invalid RSS channel or articles');
  }

  return items;
}

export async function fetchRss(feed) {
  const response = await fetch(feed.url, { signal: AbortSignal.timeout(10000), redirect: 'error', headers: { Accept: 'application/rss+xml, application/xml, text/xml, */*;q=0.1', 'User-Agent': 'MyDay/0.1 RSS reader' } });

  if (!response.ok || !response.body) {
    throw new Error(`RSS returned HTTP ${response.status}`);
  }

  const chunks = [];
  let size = 0;

  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) {
      throw new Error('RSS response is too large');
    }
    chunks.push(chunk);
  }

  return parseRss(Buffer.concat(chunks).toString('utf8'));
}

export function isValidArticle(article) {
  return article && typeof article.id === 'string' && /^[a-f0-9]{64}$/.test(article.id) && typeof article.title === 'string' && article.title.trim() !== '' && typeof article.url === 'string' && safeArticleUrl(article.url) === article.url && typeof article.description === 'string' && typeof article.source === 'string' && (article.publishedAt === null || (typeof article.publishedAt === 'string' && Number.isFinite(Date.parse(article.publishedAt))));
}

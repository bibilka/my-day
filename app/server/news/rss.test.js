import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchRss, parseRss, safeArticleUrl } from './rss.js';

function feed(items = '') {
  return `<?xml version="1.0"?><rss version="2.0"><channel><title>Test</title>${items}</channel></rss>`;
}

function item(url = 'https://example.com/news/1', description = '') {
  return `<item><title>Заголовок</title><link>${url}</link><pubDate>Thu, 17 Dec 2026 12:00:00 +0300</pubDate><description>${description}</description></item>`;
}

test('Корректная пустая RSS возвращает пустой список', () => {
  assert.deepEqual(parseRss(feed()), []);
});

test('Заголовок, ссылка и дата берутся из RSS, HTML описания превращается в текст', () => {
  const [article] = parseRss(feed(item('https://example.com/news/1', '&lt;b&gt;Текст&lt;/b&gt; &amp;amp; детали')));
  assert.equal(article.title, 'Заголовок');
  assert.equal(article.description, 'Текст & детали');
  assert.equal(article.publishedAt, '2026-12-17T09:00:00.000Z');
  assert.equal(article.source, 'Коммерсантъ');
  assert.match(article.id, /^[a-f0-9]{64}$/);
});

test('ID стабилен для одной ссылки и не зависит от описания', () => {
  assert.equal(parseRss(feed(item()))[0].id, parseRss(feed(item('https://example.com/news/1', 'Другое описание')))[0].id);
});

test('Содержимое script и HTML в CDATA не попадает в описание', () => {
  const [article] = parseRss(feed(item('https://example.com/news/1', '<![CDATA[<script>alert(1)</script><b>Текст</b>]]>')));
  assert.equal(article.description, 'Текст');
});

test('Опасная ссылка не включается в подборку', () => {
  const articles = parseRss(feed(item('javascript:alert(1)') + item()));
  assert.equal(articles.length, 1);
  assert.equal(articles[0].url, 'https://example.com/news/1');
  assert.equal(safeArticleUrl('data:text/html,test'), null);
});

test('Лента с записями без пригодных ссылок считается ошибкой', () => {
  assert.throws(() => parseRss(feed(item('javascript:alert(1)'))));
});

test('Отсутствующие описание и дата не заменяются вымышленными значениями', () => {
  const [article] = parseRss(feed('<item><title>Новость</title><link>https://example.com/news/1</link></item>'));
  assert.equal(article.description, '');
  assert.equal(article.publishedAt, null);
});

test('Повреждённый XML, посторонний документ и DTD отклоняются', () => {
  assert.throws(() => parseRss('<rss><channel>'));
  assert.throws(() => parseRss('<html><body>Unavailable</body></html>'));
  assert.throws(() => parseRss('<!DOCTYPE rss SYSTEM "file:///etc/passwd">' + feed()));
});

test('Порядок публикаций сохраняется без сортировки по дате', () => {
  const articles = parseRss(feed(item('https://example.com/news/2') + item('https://example.com/news/1')));
  assert.deepEqual(articles.map((article) => article.url), ['https://example.com/news/2', 'https://example.com/news/1']);
});

test('Загрузка допускает тип ответа RSS-источника через Accept wildcard', async (context) => {
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    const acceptsSource = options.headers.Accept.includes('*/*');
    return new Response(acceptsSource ? feed(item()) : '', { status: acceptsSource ? 200 : 406 });
  });

  const articles = await fetchRss({ url: 'https://example.com/rss.xml' });
  assert.equal(articles.length, 1);
  assert.equal(articles[0].title, 'Заголовок');
});

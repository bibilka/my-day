import express from 'express';
import { getNews } from './news/newsService.js';

const app = express();

app.disable('x-powered-by');

app.get('/api/health', (request, response) => {
  response.json({ message: 'Node.js + Express работают' });
});

async function respondWithNews(response, forceRefresh = false) {
  response.set('Cache-Control', 'no-store');

  try {
    const news = await getNews(forceRefresh);
    response.status(news.feeds.some((feed) => feed.available) ? 200 : 503).json(news);
  } catch (error) {
    console.error('News API failed:', error.message);
    response.status(500).json({ message: 'Не удалось получить новости.' });
  }
}

app.get('/api/news', (request, response) => respondWithNews(response));
app.post('/api/news/refresh', (request, response) => respondWithNews(response, true));

app.listen(3000, '0.0.0.0', () => {
  console.log('API listening on port 3000');
});

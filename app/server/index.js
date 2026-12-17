import express from 'express';

const app = express();

app.disable('x-powered-by');

app.get('/api/health', (request, response) => {
  response.json({ message: 'Node.js + Express работают' });
});

app.listen(3000, '0.0.0.0', () => {
  console.log('API listening on port 3000');
});

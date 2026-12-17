import { onScopeDispose, ref } from 'vue';
import { fetchNews } from './newsApi';

export function useNews() {
  const articles = ref([]);
  const feeds = ref([]);
  const status = ref('idle');
  const error = ref('');
  const revision = ref(0);
  let controller;
  let timeout;

  async function load(forceRefresh = false) {
    if (status.value === 'loading') {
      return;
    }

    controller = new AbortController();
    timeout = window.setTimeout(() => controller.abort(), forceRefresh === true ? 30000 : 20000);
    status.value = 'loading';
    error.value = '';

    try {
      const data = await fetchNews(controller.signal, forceRefresh === true);
      articles.value = data.articles;
      feeds.value = data.feeds;
      status.value = 'ready';
      revision.value += 1;
    } catch (cause) {
      status.value = 'error';
      error.value = cause.name === 'AbortError' ? 'Сервер не ответил вовремя. Попробуйте загрузить новости ещё раз.' : cause instanceof TypeError ? 'Не удалось связаться с сервером новостей.' : cause.message;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  onScopeDispose(() => {
    window.clearTimeout(timeout);
    controller?.abort();
  });

  return { articles, feeds, status, error, revision, load };
}

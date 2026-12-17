import { computed, onMounted, onUnmounted, ref } from 'vue';
import { changeNewsRating, getTopicRatings } from '../news/newsRanking';
import { emptyUserData, loadUserData, saveUserData, userDataKey } from './userDataStorage';

export function useUserData() {
  const loaded = loadUserData();
  const state = ref(loaded.state);
  const loadError = ref(loaded.error);
  const storageError = ref('');
  const blocked = ref(loaded.blocked);
  const revision = ref(0);
  const adaptationRevision = ref(0);
  let snapshot = loaded.snapshot;

  function reload() {
    const current = loadUserData();

    if (snapshot !== current.snapshot || loadError.value !== current.error) {
      revision.value += 1;
    }

    state.value = current.state;
    loadError.value = current.error;
    blocked.value = current.blocked;
    snapshot = current.snapshot;
    storageError.value = '';
  }

  function commit(nextState) {
    if (blocked.value) {
      storageError.value = loadError.value;
      return false;
    }

    const result = saveUserData(nextState, snapshot);

    if (result.reload) {
      reload();
    }

    storageError.value = result.error;

    if (result.error) {
      return false;
    }

    state.value = nextState;
    loadError.value = '';
    snapshot = result.snapshot;
    return true;
  }

  function saveProfile(profile, replaceConfirmed = false) {
    if (loadError.value && !blocked.value && !replaceConfirmed) {
      return 'Подтвердите пересоздание профиля и сброс привычек, результатов карты и кубика и оценок новостей.';
    }

    const nextState = state.value.profile ? state.value : emptyUserData();
    return commit({ ...nextState, profile }) ? '' : storageError.value;
  }

  function rateNews(articleId, category, value) {
    const newsRatings = changeNewsRating(state.value.newsRatings, articleId, category, value);

    if (!newsRatings || !state.value.profile) {
      storageError.value = 'Не удалось сохранить оценку новости.';
      return false;
    }

    return commit({ ...state.value, newsRatings });
  }

  function resetNewsRatings() {
    if (!state.value.profile || !commit({ ...state.value, newsRatings: {} })) {
      return false;
    }

    adaptationRevision.value += 1;
    return true;
  }

  function onStorage(event) {
    if (event.storageArea === window.localStorage && (event.key === null || [userDataKey, 'my-day.profile', 'my-day.habits'].includes(event.key))) {
      reload();
    }
  }

  onMounted(() => window.addEventListener('storage', onStorage));
  onUnmounted(() => window.removeEventListener('storage', onStorage));

  return { state, profile: computed(() => state.value.profile), topicRatings: computed(() => getTopicRatings(state.value.newsRatings, state.value.profile?.interests ?? [])), loadError, storageError, blocked, revision, adaptationRevision, reload, commit, saveProfile, rateNews, resetNewsRatings };
}

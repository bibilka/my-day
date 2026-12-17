import { computed, onMounted, onUnmounted, ref } from 'vue';
import { emptyUserData, loadUserData, saveUserData, userDataKey } from './userDataStorage';

export function useUserData() {
  const loaded = loadUserData();
  const state = ref(loaded.state);
  const loadError = ref(loaded.error);
  const storageError = ref('');
  const blocked = ref(loaded.blocked);
  const revision = ref(0);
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
      return 'Подтвердите пересоздание профиля и сброс привычек и результатов карты и кубика.';
    }

    const nextState = state.value.profile ? state.value : emptyUserData();
    return commit({ ...nextState, profile }) ? '' : storageError.value;
  }

  function onStorage(event) {
    if (event.storageArea === window.localStorage && (event.key === null || [userDataKey, 'my-day.profile', 'my-day.habits'].includes(event.key))) {
      reload();
    }
  }

  onMounted(() => window.addEventListener('storage', onStorage));
  onUnmounted(() => window.removeEventListener('storage', onStorage));

  return { state, profile: computed(() => state.value.profile), loadError, storageError, blocked, revision, reload, commit, saveProfile };
}

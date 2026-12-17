import { pageFeedbackActive, showPageFeedback } from '../composables/pageFeedback';

const states = new WeakMap();
const durationMs = 500;

function valuesOf(value) {
  return Array.isArray(value) ? [...value] : [value];
}

function showFeedback(element) {
  if (pageFeedbackActive.value) {
    return;
  }

  const state = states.get(element);
  window.clearTimeout(state.timer);
  element.removeAttribute('data-content-busy');
  // Перезапускаем CSS-анимацию только при изменении данных блока.
  void element.offsetWidth;
  element.setAttribute('data-content-busy', '');
  state.timer = window.setTimeout(() => element.removeAttribute('data-content-busy'), durationMs);
}

function notifyDialogClosed(state) {
  if (!state.closeNotified) {
    state.closeNotified = true;
    showPageFeedback();
  }
}

export const contentFeedback = {
  mounted(element, binding) {
    const state = { values: valuesOf(binding.value), timer: null, isDialog: element.tagName === 'DIALOG', closeNotified: false, onClose: null };
    states.set(element, state);
    element.setAttribute('data-content-feedback', '');

    if (state.isDialog) {
      state.onClose = () => notifyDialogClosed(state);
      element.addEventListener('close', state.onClose);
    }
  },
  updated(element, binding) {
    const state = states.get(element);
    const values = valuesOf(binding.value);
    const changed = values.length !== state.values.length || values.some((value, index) => !Object.is(value, state.values[index]));
    state.values = values;

    if (changed) {
      showFeedback(element);
    }
  },
  beforeUnmount(element) {
    const state = states.get(element);

    if (state?.isDialog) {
      // Учитываем и удаление открытого окна через v-if после сохранения или удаления.
      notifyDialogClosed(state);
      element.removeEventListener('close', state.onClose);
    }

    window.clearTimeout(state?.timer);
    element.removeAttribute('data-content-busy');
    element.removeAttribute('data-content-feedback');
    states.delete(element);
  },
};

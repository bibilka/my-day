import { ref } from 'vue';

export const pageFeedbackActive = ref(false);
export const pageFeedbackRevision = ref(0);
const durationMs = 500;
let timer;

export function showPageFeedback() {
  window.clearTimeout(timer);
  pageFeedbackRevision.value += 1;
  pageFeedbackActive.value = true;
  timer = window.setTimeout(() => {
    pageFeedbackActive.value = false;
  }, durationMs);
}

export function clearPageFeedback() {
  window.clearTimeout(timer);
  pageFeedbackActive.value = false;
}

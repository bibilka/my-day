import { onMounted, onUnmounted, ref } from 'vue';
import { formatDate } from '../utils/calendarDate';

export function useToday() {
  const today = ref(formatDate());
  let timer;

  function refresh() {
    today.value = formatDate();
  }

  onMounted(() => {
    refresh();
    timer = window.setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
  });

  onUnmounted(() => {
    window.clearInterval(timer);
    window.removeEventListener('focus', refresh);
  });

  return today;
}

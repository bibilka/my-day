import { computed } from 'vue';
import { tarotCards } from '../data/tarotCards';
import { isAvailableDate } from '../utils/calendarDate';
import { getTarotReading } from './tarot';

export function useTarot(userData, selectedDate) {
  const { state, commit } = userData;
  const result = computed(() => isAvailableDate(selectedDate.value, state.value.profile?.allowFutureDates) ? state.value.tarotResults[selectedDate.value] ?? null : null);
  const reading = computed(() => getTarotReading(result.value));
  const stage = computed(() => !result.value ? 'closed' : result.value.dice === null ? 'card' : 'complete');

  function drawCard() {
    const date = selectedDate.value;

    if (!isAvailableDate(date, state.value.profile?.allowFutureDates) || !state.value.profile || result.value) {
      return false;
    }

    const card = tarotCards[Math.floor(Math.random() * tarotCards.length)];
    const tarotResults = { ...state.value.tarotResults, [date]: { cardId: card.id, dice: null } };
    return commit({ ...state.value, tarotResults });
  }

  function rollDice() {
    const date = selectedDate.value;

    if (!isAvailableDate(date, state.value.profile?.allowFutureDates) || !state.value.profile || !result.value || result.value.dice !== null) {
      return false;
    }

    const dice = Math.floor(Math.random() * 6) + 1;
    const tarotResults = { ...state.value.tarotResults, [date]: { ...result.value, dice } };
    return commit({ ...state.value, tarotResults });
  }

  return { reading, stage, drawCard, rollDice };
}

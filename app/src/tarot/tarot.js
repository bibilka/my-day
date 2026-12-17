import { tarotCards } from '../data/tarotCards';
import { diceMeanings } from '../data/dice';
import { parseDate } from '../utils/calendarDate';

export function isValidTarotResults(results) {
  if (!results || typeof results !== 'object' || Array.isArray(results)) {
    return false;
  }

  return Object.entries(results).every(([date, result]) => parseDate(date) && result && typeof result === 'object' && !Array.isArray(result) && tarotCards.some((card) => card.id === result.cardId) && (result.dice === null || (Number.isInteger(result.dice) && result.dice >= 1 && result.dice <= 6)));
}

export function getTarotReading(result) {
  if (!result) {
    return null;
  }

  const card = tarotCards.find((item) => item.id === result.cardId);
  if (!card) {
    return null;
  }

  const dice = diceMeanings.find((item) => item.value === result.dice);

  return {
    ...card,
    dice: result.dice,
    clarification: dice?.clarification ?? '',
    interpretation: dice ? `Рассмотрите тему ${card.topic} в контексте ${dice.context}.` : '',
  };
}

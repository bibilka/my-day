import { dailyMoods, horoscopesBySign } from '../data/dailyOutlook';
import { getZodiacSign } from '../profile/profile';
import { isAvailableDate } from '../utils/calendarDate';

function getTextIndex(key, length) {
  let hash = 2166136261;

  for (let index = 0; index < key.length; index += 1) {
    hash = Math.imul(hash ^ key.charCodeAt(index), 16777619) >>> 0;
  }

  return hash % length;
}

export function getDailyOutlook(date, birthDate, allowFutureDates = false) {
  const sign = getZodiacSign(birthDate);
  const texts = horoscopesBySign[sign];

  if (!isAvailableDate(date, allowFutureDates) || !texts) {
    return null;
  }

  return {
    sign,
    mood: dailyMoods[getTextIndex(`mood:${date}`, dailyMoods.length)],
    horoscope: texts[getTextIndex(`horoscope:${date}:${sign}`, texts.length)],
  };
}

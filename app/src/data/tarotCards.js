import magician from '../assets/tarot/magician.png';
import star from '../assets/tarot/star.png';
import sun from '../assets/tarot/sun.png';

export const tarotCards = [
  {
    id: 'the_magician',
    name: 'Маг',
    image: magician,
    meaning: 'Мастерство, уверенность, воля.',
    topic: 'мастерства, уверенности и воли',
    source: 'https://spiritmaji.com/sacredtext/tarot/pkt/index.htm',
  },
  {
    id: 'the_star',
    name: 'Звезда',
    image: star,
    meaning: 'Надежда, вдохновение, обновление.',
    topic: 'надежды, вдохновения и обновления',
    source: 'https://spiritmaji.com/sacredtext/tarot/pkt/index.htm',
  },
  {
    id: 'the_sun',
    name: 'Солнце',
    image: sun,
    meaning: 'Радость, ясность, жизненная сила.',
    topic: 'радости, ясности и жизненной силы',
    source: 'https://spiritmaji.com/sacredtext/tarot/pkt/index.htm',
  },
];

const mainTopics = [
  { category: 'Спорт', subject: 'спортивной новости' },
  { category: 'Технологии', subject: 'новости технологий' },
];
const otherTopics = [
  { category: 'Культура', subject: 'новости культуры' },
  { category: 'Экономика', subject: 'экономической новости' },
  { category: 'Мир', subject: 'международной новости' },
  { category: 'Общество', subject: 'общественной новости' },
];

function createPreviewNews(topics, count, group) {
  return Array.from({ length: count }, (_, index) => {
    const topic = topics[index % topics.length];

    return {
      id: `preview-${group}-${index + 1}`,
      category: topic.category,
      title: `Заголовок ${topic.subject} № ${index + 1}`,
      description: index === 3 ? '' : 'Здесь отображается тестовое описание публикации. Этот текст помогает проверить отступы, переносы строк и расположение элементов новостной карточки.',
      publishedAt: '2026-12-17T11:30:00+03:00',
      dateLabel: '17 декабря · 11:30',
      reason: group === 'interests' ? `По интересу «${topic.category}»` : 'Другая тема',
      url: null,
    };
  });
}

// Только данные для вёрстки. Это не реальные публикации и не результат RSS-запроса.
export const newsPreview = {
  interests: createPreviewNews(mainTopics, 16, 'interests'),
  others: createPreviewNews(otherTopics, 8, 'others'),
};

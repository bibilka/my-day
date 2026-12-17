# Мой день

Начальное окружение: Vue 3, JavaScript, Vite, Tailwind CSS, Node.js, Express, Nginx и Docker Compose.

Команды выполняются в WSL Ubuntu-20.04 из /home/user/web/my-day. Node.js и npm запускаются в Docker.

## Локальный запуск

```bash
docker compose up -d --build
```

Сайт: http://localhost:8080. Проверка API: http://localhost:8080/api/health.

Nginx отдаёт собранный интерфейс и проксирует /api/ в Express. Страница показывает Hello World и результат обращения к API.

После изменений исходников повторить команду сборки и обновить страницу. Горячая перезагрузка пока не настроена.

## Зависимости

Точные версии находятся в app/package.json, полный набор зафиксирован в app/package-lock.json. При сборке используется npm ci.

## Остановка и диагностика

```bash
docker compose down
docker compose logs --tail=100
```

Функциональность приложения ещё не реализована. Актуальные требования: docs/my-day-spec-v1.md.

# ФОРМА — сайт фитнес-клуба

Итоговый проект по практической работе № 9 «Итоговый проект и публикация сайта».
Автор: Панихин Н.А., группа cs-404.

**Сайт:** https://panikhinnik94-coder.github.io/forma-fitness/

## Структура

```
index.html      — Главная
about.html      — О клубе (миссия, зоны, тренеры)
services.html   — Услуги, абонементы, калькулятор, FAQ
schedule.html   — Расписание с фильтром и записью
gallery.html    — Галерея с фильтром и просмотром, видео
contacts.html   — Контакты, схема проезда, форма онлайн-записи
css/style.css   — внешняя таблица стилей
js/main.js      — интерактивность и анимации
img/            — иллюстрации (JPG + WebP, по 2 размера для srcset)
media/          — промо-видео и его обложка
```

## Публикация на GitHub Pages

1. Создайте на github.com новый публичный репозиторий, например `forma-fitness`.
2. Нажмите **Add file → Upload files**, перетащите **содержимое** этой папки
   (index.html должен лежать в корне репозитория, а не во вложенной папке) и нажмите **Commit changes**.
   Или через терминал:
   ```bash
   git init
   git add .
   git commit -m "Итоговый проект: сайт фитнес-клуба ФОРМА"
   git branch -M main
   git remote add origin https://github.com/<логин>/forma-fitness.git
   git push -u origin main
   ```
3. Откройте **Settings → Pages**, в разделе *Build and deployment* выберите
   *Source: Deploy from a branch*, ветку `main`, папку `/ (root)` и нажмите **Save**.
4. Через 1–2 минуты сайт будет доступен по адресу
   `https://<логин>.github.io/forma-fitness/`. Эту ссылку вставьте в отчёт.

## Локальный просмотр

Откройте `index.html` в браузере или запустите `python -m http.server` в этой папке
и перейдите на http://localhost:8000.

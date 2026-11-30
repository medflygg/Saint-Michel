# Saint-Michel — статический сайт

Кейс ArchViz и Technical Art. Сайт на HTML, CSS и JavaScript. Медиа в `assets/`, пути относительные. Сборка и сервер приложений не нужны.

## GitHub Pages

1. Загрузите **содержимое** этой папки в корень ветки `main` репозитория. В корне должны быть `index.html`, `.nojekyll`, `app.js`, `style.css`, `footprint.js` и папка `assets/`.
2. Откройте **Settings → Pages**.
3. **Build and deployment**: Deploy from a branch → `main` → `/(root)` → **Save**.
4. Сайт появится по адресу вида `https://USERNAME.github.io/REPOSITORY/`.

Файл `.nojekyll` уже есть — GitHub Pages не будет игнорировать папку `assets/`.

Ограничение GitHub: один файл не больше **100 МБ**. Ролики в `assets/videos/` сжаты под веб и укладываются в лимит.

[Документация GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Локальный просмотр

```text
python -m http.server 8000
```

Откройте `http://localhost:8000/`.

## Структура

- `index.html` — страница кейса
- `style.css`, `app.js`, `footprint.js` — стили и интерактив
- `assets/` — изображения WebP
- `assets/videos/` — ролики погоды и времени суток

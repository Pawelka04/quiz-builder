# Quiz Builder - Фабрика опросников (Fullstack)

Пет-проект(fullstack): создание и прохождение опросов.

## Стек
- Frrontend: React (Vite), Javascript, CSS
- Backend: PHP (PDO), REST API
- БД: MySQL / MariaDB

## Функционал
- Создание опросов (название, вопросы, 4 варианта ответов из них один правильный)
- Автодобавление текущего вопроса при сохранении
- Проверка правильного ответа на сервере (ответы не уходят в браузер)
- Удаление опроса (вопросы удаляются каскадно)
- Защита от SQL-инъекций (PDO prepare/ execute), транзакции

## Запуск
### backend (`quiz-api`)
1. Папку `quiz-api` положить в `htdocs` (XAMPP) или `www` (Laragon).
2. Создать БД `quiz_db` и таблицы `quizzes`, `questions`.
3. Настроить доступы в `config.php`.

### Frontend (`quiz-builder`)
```bash
npm install
npm run dev

Открыть http://localhost:5173.

### Backend API
https://github.com/Pawelka04/quiz-api

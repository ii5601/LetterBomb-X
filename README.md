# LetterBomb-X

Независимый веб-интерфейс для подготовки параметров MailboxBomb/Wilbrand под **Dolphin Emulator**.

Интерфейс LetterBomb-X вдохновлён компоновкой классического сайта please.hackmii.com: светлый фон, центральная форма, выбор региона System Menu, шесть ячеек MAC Address и парные кнопки red/blue wire. Это самостоятельная реализация дизайна, не официальный сайт Nintendo или Team Twiizers.

> Текущая версия — UI prototype. Она проверяет введённые данные и скачивает JSON-конфигурацию. Она **не генерирует exploit ZIP**, не запускает `Wilbrand.exe` и не упаковывает HackMii Installer.

## Локальный запуск

Открой `index.html` в браузере или запусти локальный HTTP-сервер из папки проекта:

```powershell
py -m http.server 8000
```

Перейди на `http://localhost:8000`.

## Публикация через GitHub Pages

1. Открой **Settings → Pages**.
2. В разделе **Build and deployment** выбери **Deploy from a branch**.
3. Выбери ветку `main` и папку `/ (root)`, затем нажми **Save**.
4. После публикации GitHub покажет адрес сайта в разделе Pages.

## Структура

```text
LetterBomb-X/
├── index.html
├── css/style.css
├── js/app.js
├── js/validator.js
├── js/generator.js
└── README.md
```

## Следующий этап: настоящий генератор

Для создания реальных файлов требуется интеграция с совместимой реализацией Wilbrand/MailboxBomb и проверка результата на тестовой виртуальной Wii. Статическая страница GitHub Pages не может запускать нативный `.exe` на компьютере посетителя. Возможные направления — отдельный локальный helper или серверный компонент.

## Источник

Исходный проект MailboxBomb/Wilbrand: https://github.com/giantpune/mailboxbomb

Оригинальный веб-интерфейс, послуживший визуальным ориентиром: https://please.hackmii.com/

Перед распространением производных компонентов проверь лицензионные условия исходного проекта и сохрани необходимые уведомления.

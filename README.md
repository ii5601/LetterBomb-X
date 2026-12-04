# LetterBomb-X

Независимый браузерный интерфейс для генерации Wii Message Board exploit-файла на основе **MailboxBomb / Wilbrand** под **Dolphin Emulator**.

Интерфейс вдохновлён компоновкой please.hackmii.com. Генератор использует оригинальный исходный код Wilbrand, скомпилированный в WebAssembly для выполнения прямо в браузере.

## Возможности

- Выбор региона System Menu 4.3U / 4.3E / 4.3J / 4.3K.
- Ввод MAC-адреса в шести отдельных ячейках.
- Создание настоящего сообщения Wilbrand в структуре `private/`.
- Упаковка результата в ZIP на стороне браузера.
- Необязательное добавление собственного `boot.elf` в корень ZIP.
- Данные генерации обрабатываются локально в браузере после загрузки WebAssembly.

## Как пользоваться

1. Укажи регион System Menu своей Wii/Dolphin и её полный Wireless MAC Address.
2. Установи дату сообщения, совпадающую с датой Wii.
3. При необходимости выбери собственный `boot.elf` (например, полученный отдельно HackMii Installer).
4. Нажми одну из кнопок Cut the red wire / Cut the blue wire.
5. Скачай ZIP и распакуй его содержимое в корень SD-карты или папки синхронизации SD Dolphin.

**Важно:** если не добавлять `boot.elf`, архив будет содержать только сообщение `private/`. Для запуска homebrew на SD-карте должен находиться совместимый `boot.elf` в корне. LetterBomb-X не скачивает и не распространяет HackMii Installer.

Кнопки красного и синего провода — визуальный элемент интерфейса. В используемом upstream Wilbrand выбор цвета не меняет сгенерированное сообщение.

## Сборка WebAssembly

GitHub Actions workflow `.github/workflows/build-wilbrand-wasm.yml`:

1. загружает Emscripten SDK;
2. получает исходники giantpune/mailboxbomb на закреплённом commit;
3. готовит браузерную C++ обёртку и встраивает бинарные шаблоны upstream;
4. компилирует `web/wilbrand.js` и `web/wilbrand.wasm`;
5. выполняет smoke test, который проверяет, что создаётся один CDB-файл ожидаемого размера и пути;
6. коммитит собранные файлы в `main`.

Workflow запускается при изменениях UI/генератора/скриптов сборки, а также вручную через **Actions → Build Wilbrand WebAssembly → Run workflow**.

## Dolphin: SD-карта

Dolphin использует виртуальную SD-карту `sd.raw`. Для удобной работы можно настроить SD sync folder в настройках Wii Dolphin, распаковать ZIP в эту папку и выполнить конвертацию папки в SD-карту. См. [официальный гайд Dolphin по Virtual SD Card](https://dolphin-emu.org/docs/guides/virtual-sd-card-guide/).

## Технические ограничения и проверка

Автоматический smoke test проверяет выходной файл генератора, но не заменяет проверку запуска на конкретной версии Dolphin или реальной Wii. Перед использованием проверь, что выбраны правильные MAC, регион и дата System Menu.

## Исходный код и лицензии

Upstream: https://github.com/giantpune/mailboxbomb

Используется закреплённый upstream commit `e12b26c24be64627d10b79812b7b39a3db8532b7`. Подробности авторства и лицензий компонентов приведены в [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Не изменённые исходники загружаются из upstream при каждой сборке, а не переименовываются в оригинальный код LetterBomb-X.

LetterBomb-X не является официальным продуктом Nintendo или Team Twiizers.

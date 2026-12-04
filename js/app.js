(function () {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const form = byId('configForm');
  const status = byId('status');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const macInput = byId('mac').value;
    const date = byId('date').value;
    const systemMenu = byId('menu').value;
    const sdRootNote = byId('sd').value.trim();

    if (!window.LetterBombValidator.validateMac(macInput)) {
      status.textContent = 'Ошибка: MAC-адрес должен содержать ровно 12 шестнадцатеричных символов.';
      return;
    }
    if (!window.LetterBombValidator.validateDate(date)) {
      status.textContent = 'Ошибка: укажи корректную дату в диапазоне 2000–2035.';
      return;
    }

    const config = {
      project: 'LetterBomb-X',
      source: 'giantpune/mailboxbomb (Wilbrand)',
      mac: window.LetterBombValidator.normalizeMac(macInput),
      date,
      systemMenu,
      target: 'dolphin',
      sdRootNote,
      generatedAt: new Date().toISOString(),
      status: 'configuration-only'
    };

    window.LetterBombGenerator.exportConfig(config);
    status.textContent =
      'Проверка пройдена. Конфигурация letterbomb-x-config.json скачана.\n' +
      'Exploit-файлы не создавались: требуется подключить совместимый генератор Wilbrand.';
  });

  byId('reset').addEventListener('click', () => {
    form.reset();
    status.textContent = 'Форма сброшена.';
  });
})();
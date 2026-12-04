(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const macFields = Array.from({ length: 6 }, (_, index) => byId('mac' + index));
  const form = byId('configForm');
  const status = byId('status');
  const dateField = byId('date');

  function setStatus(title, message, kind) {
    status.className = 'status' + (kind ? ' ' + kind : '');
    status.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = title;
    const span = document.createElement('span');
    span.textContent = message;
    status.append(strong, span);
  }

  function getMac() {
    return macFields.map((field) => field.value).join('');
  }

  function setMac(value) {
    const clean = window.LetterBombValidator.normalizeMac(value);
    if (clean.length !== 12) return false;
    macFields.forEach((field, index) => {
      field.value = clean.slice(index * 2, index * 2 + 2);
    });
    return true;
  }

  macFields.forEach((field, index) => {
    field.addEventListener('input', () => {
      field.value = field.value.replace(/[^0-9a-f]/gi, '').slice(0, 2).toUpperCase();
      if (field.value.length === 2 && index < macFields.length - 1) {
        macFields[index + 1].focus();
      }
    });

    field.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && field.value === '' && index > 0) {
        macFields[index - 1].focus();
      }
      if (event.key === 'ArrowLeft' && index > 0 && field.selectionStart === 0) {
        macFields[index - 1].focus();
      }
      if (event.key === 'ArrowRight' && index < macFields.length - 1
          && field.selectionStart === field.value.length) {
        macFields[index + 1].focus();
      }
    });

    field.addEventListener('paste', (event) => {
      const pasted = (event.clipboardData || window.clipboardData).getData('text');
      const clean = window.LetterBombValidator.normalizeMac(pasted);
      if (clean.length === 12) {
        event.preventDefault();
        setMac(clean);
        macFields[5].focus();
      }
    });
  });

  // Use the computer's local date as the initial MailboxBomb date.
  if (!dateField.value) {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 10);
    dateField.value = localDate;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const mac = getMac();
    const date = dateField.value;
    const systemMenu = form.querySelector('input[name="menu"]:checked')?.value || '4.3U';
    const wire = event.submitter?.value === 'blue' ? 'blue' : 'red';
    const sdRootNote = byId('sd').value.trim();

    if (!window.LetterBombValidator.validateMac(mac)) {
      setStatus('Проверь MAC Address', 'Нужно заполнить все шесть ячеек двумя шестнадцатеричными символами.', 'error');
      const firstEmpty = macFields.find((field) => field.value.length !== 2);
      if (firstEmpty) firstEmpty.focus();
      return;
    }
    if (!window.LetterBombValidator.validateDate(date)) {
      setStatus('Некорректная дата', 'Выбери дату в диапазоне 2000–2035 в дополнительных настройках.', 'error');
      byId('date').focus();
      byId('date').closest('details').open = true;
      return;
    }

    const config = {
      project: 'LetterBomb-X',
      source: 'giantpune/mailboxbomb (Wilbrand)',
      mac,
      date,
      systemMenu,
      target: 'dolphin',
      bundleHackmiiInstaller: byId('bundle').checked,
      selectedWire: wire,
      sdRootNote,
      generatedAt: new Date().toISOString(),
      status: 'configuration-only'
    };

    window.LetterBombGenerator.exportConfig(config);
    setStatus(
      'Параметры проверены',
      'Скачан JSON-конфиг. Выбор провода сохранён как "' + wire + '", но exploit ZIP и HackMii Installer пока не создаются.',
      'success'
    );
  });

  form.addEventListener('reset', () => {
    setTimeout(() => {
      setStatus('Форма сброшена', 'Введи MAC Address своей виртуальной Wii.', '');
    }, 0);
  });
})();
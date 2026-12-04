(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const macFields = Array.from({ length: 6 }, (_, index) => byId('mac' + index));
  const form = byId('configForm');
  const status = byId('status');
  const buttons = Array.from(form.querySelectorAll('button[type="submit"]'));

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

  function toWilbrandDate(isoDate) {
    const [year, month, day] = isoDate.split('-');
    return month + '/' + day + '/' + year;
  }

  macFields.forEach((field, index) => {
    field.addEventListener('input', () => {
      field.value = field.value.replace(/[^0-9a-f]/gi, '').slice(0, 2).toUpperCase();
      if (field.value.length === 2 && index < macFields.length - 1) {
        macFields[index + 1].focus();
      }
    });

    field.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && field.value === '' && index > 0) macFields[index - 1].focus();
      if (event.key === 'ArrowLeft' && index > 0 && field.selectionStart === 0) macFields[index - 1].focus();
      if (event.key === 'ArrowRight' && index < macFields.length - 1 && field.selectionStart === field.value.length) macFields[index + 1].focus();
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

  // Use the browser's local date as the initial message-board date.
  const dateField = byId('date');
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateField.value = localDate;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const mac = getMac();
    const date = dateField.value;
    const systemMenu = form.querySelector('input[name="menu"]:checked')?.value || '4.3U';
    const wire = event.submitter?.value === 'blue' ? 'blue' : 'red';
    const bootFile = byId('bootFile').files[0] || null;

    if (!window.LetterBombValidator.validateMac(mac)) {
      setStatus('Проверь MAC Address', 'Нужно заполнить все шесть ячеек двумя шестнадцатеричными символами.', 'error');
      const firstEmpty = macFields.find((field) => field.value.length !== 2);
      if (firstEmpty) firstEmpty.focus();
      return;
    }
    if (!window.LetterBombValidator.validateDate(date)) {
      setStatus('Некорректная дата', 'Выбери дату в диапазоне 2000–2035.', 'error');
      byId('date').focus();
      byId('date').closest('details').open = true;
      return;
    }
    if (bootFile) {
      if (bootFile.size === 0 || bootFile.size > 16 * 1024 * 1024) {
        setStatus('Некорректный boot.elf', 'Размер файла должен быть больше 0 и не превышать 16 MiB.', 'error');
        return;
      }
      const signature = new Uint8Array(await bootFile.slice(0, 4).arrayBuffer());
      if (signature.length !== 4 || signature[0] !== 0x7f || signature[1] !== 0x45 || signature[2] !== 0x4c || signature[3] !== 0x46) {
        setStatus('Файл не похож на ELF', 'Выбери настоящий boot.elf в формате ELF. Переименования другого файла недостаточно.', 'error');
        return;
      }
    }

    buttons.forEach((button) => { button.disabled = true; });
    setStatus('Загрузка Wilbrand WebAssembly', 'Запускаю генератор в браузере. Данные обрабатываются локально на этом устройстве.', 'loading');

    try {
      const generated = await window.LetterBombGenerator.generate({
        mac,
        date: toWilbrandDate(date),
        systemMenu,
        wire,
        bootFile
      });

      const objectUrl = URL.createObjectURL(generated.blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = generated.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

      const bootText = generated.hasBootFile
        ? 'boot.elf включён в корень архива.'
        : 'boot.elf не добавлен: положи совместимый boot.elf в корень SD-карты отдельно.';
      setStatus('Готово — настоящий Wilbrand ZIP создан', 'В архив добавлено сообщение Wii. ' + bootText + ' Wire: ' + wire + '.', 'success');
    } catch (error) {
      console.error(error);
      setStatus('Не удалось создать эксплойт', error && error.message ? error.message : 'Неизвестная ошибка генератора. Проверь запуск GitHub Actions и доступность файлов web/wilbrand.js и web/wilbrand.wasm.', 'error');
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  });
})();
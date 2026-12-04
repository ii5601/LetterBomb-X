(function () {
  'use strict';

  let engineScriptPromise = null;
  const encoder = new TextEncoder();

  function loadEngineScript() {
    if (typeof window.createWilbrandModule === 'function') return Promise.resolve();
    if (engineScriptPromise) return engineScriptPromise;

    engineScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('web/wilbrand.js', document.baseURI).href;
      script.async = true;
      script.onload = () => {
        if (typeof window.createWilbrandModule === 'function') resolve();
        else reject(new Error('Wilbrand WASM loader downloaded, but its module factory was not found.'));
      };
      script.onerror = () => reject(new Error('Не удалось загрузить web/wilbrand.js. Сначала дождись успешной сборки GitHub Actions.'));
      document.head.appendChild(script);
    });

    return engineScriptPromise;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit++) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function concat(parts) {
    const length = parts.reduce((sum, part) => sum + part.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) {
      result.set(part, offset);
      offset += part.length;
    }
    return result;
  }

  // Minimal ZIP writer using the STORE method (no compression).
  // This avoids a runtime dependency and preserves the generated CDB bytes exactly.
  function createZip(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const name = encoder.encode(entry.name);
      const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
      const crc = crc32(data);

      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x0021, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);
      localParts.push(local, data);

      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 0x0314, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x0021, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(name, 46);
      centralParts.push(central);

      offset += local.length + data.length;
    }

    const centralDirectory = concat(centralParts);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralDirectory.length, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return concat([...localParts, centralDirectory, end]);
  }

  function collectFiles(FS, root) {
    const result = [];

    function walk(directory) {
      for (const name of FS.readdir(directory)) {
        if (name === '.' || name === '..') continue;
        const fullPath = directory.replace(/\/$/, '') + '/' + name;
        const info = FS.stat(fullPath);
        if (FS.isDir(info.mode)) {
          walk(fullPath);
        } else {
          const relative = fullPath.replace(/^\/sd\//, '');
          result.push({ name: relative, data: new Uint8Array(FS.readFile(fullPath)) });
        }
      }
    }

    walk(root);
    return result;
  }

  function wilbrandReadme(options, hasBootFile) {
    const bootNote = hasBootFile
      ? 'This archive contains the boot.elf file supplied by the user.\n'
      : 'IMPORTANT: boot.elf is not included. Add a compatible homebrew boot.elf to the SD root before launching the message.\n';
    return [
      'LetterBomb-X / Wilbrand output',
      'System Menu: ' + options.systemMenu,
      'MAC: ' + options.mac,
      'Message date: ' + options.date,
      '',
      bootNote,
      'Copy the contents of this archive to the root of the SD card or the Dolphin SD sync folder.',
      'The generated Wii Message Board data is in the private/ folder.',
      'For Dolphin, enable the virtual SD card or use its SD sync-folder feature.',
      'The selected red/blue button is a UI choice; the upstream Wilbrand generator creates the same message for either button.',
      '',
      'Generated locally in your browser by LetterBomb-X using MailboxBomb/Wilbrand.',
      'Upstream source: https://github.com/giantpune/mailboxbomb',
      'Project: https://github.com/ii5601/LetterBomb-X',
      ''
    ].join('\n');
  }

  async function generate(options) {
    await loadEngineScript();

    const diagnostics = [];
    const module = await window.createWilbrandModule({
      print: (line) => diagnostics.push(String(line)),
      printErr: (line) => diagnostics.push(String(line)),
      locateFile: (path) => new URL(path.split('/').pop(), new URL('web/', document.baseURI)).href
    });

    const FS = module.FS;
    FS.mkdir('/sd');

    const exitCode = module.ccall(
      'run_wilbrand',
      'number',
      ['string', 'string', 'string', 'string'],
      [options.mac, options.date, options.systemMenu, '/sd']
    );

    if (exitCode !== 0) {
      throw new Error('Wilbrand завершился с кодом ' + exitCode + '. ' + diagnostics.slice(-4).join(' '));
    }

    const generatedFiles = collectFiles(FS, '/sd/private');
    if (generatedFiles.length !== 1 || !/\.000$/.test(generatedFiles[0].name)) {
      throw new Error('Wilbrand завершился, но ожидаемый файл сообщения .000 не найден. ' + diagnostics.slice(-4).join(' '));
    }
    if (!/^private\/wii\/title\/HAEA\//.test(generatedFiles[0].name)) {
      throw new Error('Генератор вернул неожиданный путь файла: ' + generatedFiles[0].name);
    }

    const entries = generatedFiles;
    const hasBootFile = Boolean(options.bootFile);
    if (hasBootFile) {
      entries.push({
        name: 'boot.elf',
        data: new Uint8Array(await options.bootFile.arrayBuffer())
      });
    }
    entries.push({
      name: 'LETTERBOMB-X-README.txt',
      data: encoder.encode(wilbrandReadme(options, hasBootFile))
    });

    const zipBytes = createZip(entries);
    const safeMac = options.mac.toUpperCase().replace(/[^0-9A-F]/g, '');
    const filename = 'LetterBomb-X-' + options.systemMenu + '-' + safeMac + '.zip';

    return {
      blob: new Blob([zipBytes], { type: 'application/zip' }),
      filename,
      hasBootFile,
      generatedMessage: generatedFiles[0].name
    };
  }

  window.LetterBombGenerator = { generate };
})();
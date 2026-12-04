// Configuration export only. The real Wilbrand/MailboxBomb generator
// is not connected yet, so this module does not create exploit files.
(function () {
  'use strict';

  window.LetterBombGenerator = {
    exportConfig(config) {
      const blob = new Blob([JSON.stringify(config, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'letterbomb-x-config-' + config.selectedWire + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };
})();
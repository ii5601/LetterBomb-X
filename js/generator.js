// The real Wilbrand/MailboxBomb generator is not connected yet.
// This module currently exports a configuration file only.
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
      link.download = 'letterbomb-x-config.json';
      link.click();
      URL.revokeObjectURL(url);
    }
  };
})();
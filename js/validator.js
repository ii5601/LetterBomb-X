(function () {
  'use strict';

  window.LetterBombValidator = {
    normalizeMac(value) {
      return String(value || '').replace(/[^0-9a-f]/gi, '').toUpperCase();
    },
    validateMac(value) {
      return /^[0-9A-F]{12}$/.test(this.normalizeMac(value));
    },
    validateDate(value) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const year = Number(value.slice(0, 4));
      const parsed = new Date(value + 'T00:00:00Z');
      return year >= 2000 && year <= 2035
        && !Number.isNaN(parsed.getTime())
        && parsed.toISOString().slice(0, 10) === value;
    }
  };
})();
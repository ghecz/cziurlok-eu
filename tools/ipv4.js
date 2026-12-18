// Die Tools verwenden unterschiedliche Fehlermeldungen für dieselben Eingabefehler.
function parseOctets(value, errors = {}) {
  const invalid = "Ungültige IPv4-Adresse.";
  const parts = value.split(".");
  if (parts.length !== 4) {
    throw new Error(errors.count ?? invalid);
  }

  return parts.map(part => {
    if (!/^\d{1,3}$/.test(part)) {
      throw new Error(errors.format ?? invalid);
    }
    const number = Number(part);
    if (number > 255) {
      throw new Error(errors.range ?? invalid);
    }
    return number;
  });
}

function ipToNumber([a, b, c, d]) {
  // >>> 0 erhält auch Adressen ab 128.0.0.0 als vorzeichenlose Zahl.
  return ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
}

function numberToIPv4(number) {
  return [
    number >>> 24,
    (number >>> 16) & 255,
    (number >>> 8) & 255,
    number & 255
  ].join(".");
}

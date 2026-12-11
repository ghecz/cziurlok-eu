// ==========================================
// IPv4 CONVERTER
// ==========================================

const converterForm = document.getElementById("converter-form");
const inputFormat = document.getElementById("input-format");
const converterInput = document.getElementById("converter-input");

const converterOutput = document.getElementById("converter-output");
const converterError = document.getElementById("converter-error");

document.getElementById("year").textContent =
  new Date().getFullYear();


// ==========================================
// EINGABEN VERARBEITEN
// ==========================================

// IPv4-Adresse in Zahl umwandeln

function parseIPv4(value) {

  const parts = value.trim().split(".");

  if (parts.length !== 4) {
    throw new Error("Bitte vier IPv4-Oktette eingeben.");
  }

  const numbers = parts.map(part => {

    if (!/^\d{1,3}$/.test(part)) {
      throw new Error("Ungültiges IPv4-Format.");
    }

    const number = Number(part);

    if (number > 255) {
      throw new Error("IPv4-Oktette dürfen maximal 255 sein.");
    }

    return number;

  });

  return (
    ((numbers[0] << 24) >>> 0) +
    (numbers[1] << 16) +
    (numbers[2] << 8) +
    numbers[3]
  ) >>> 0;

}


// Binärdarstellung in Zahl umwandeln

function parseBinary(value) {

  const binary = value.trim().replace(/\./g, "");

  if (!/^[01]{32}$/.test(binary)) {
    throw new Error("Bitte genau 32 Binärbits eingeben.");
  }

  return parseInt(binary, 2) >>> 0;

}


// Hexadezimaldarstellung in Zahl umwandeln

function parseHex(value) {

  const hex = value.trim()
    .replace(/^0x/i, "")
    .replace(/\./g, "");

  if (!/^[0-9a-fA-F]{8}$/.test(hex)) {
    throw new Error("Bitte genau 8 Hexadezimalzeichen eingeben.");
  }

  return parseInt(hex, 16) >>> 0;

}


// Dezimalzahl prüfen

function parseDecimal(value) {

  const decimal = value.trim();

  if (!/^\d+$/.test(decimal)) {
    throw new Error("Bitte eine gültige Dezimalzahl eingeben.");
  }

  const number = Number(decimal);

  if (!Number.isSafeInteger(number) ||
      number < 0 ||
      number > 4294967295) {

    throw new Error(
      "Dezimalwert muss zwischen 0 und 4294967295 liegen."
    );

  }

  return number >>> 0;

}


// ==========================================
// AUSGABEN ERZEUGEN
// ==========================================

function numberToIPv4(number) {

  return [
    (number >>> 24) & 255,
    (number >>> 16) & 255,
    (number >>> 8) & 255,
    number & 255
  ].join(".");

}


function numberToBinary(number) {

  const binary = number.toString(2).padStart(32, "0");

  return binary.match(/.{8}/g).join(".");

}


function numberToHex(number) {

  const hex = number.toString(16)
    .toUpperCase()
    .padStart(8, "0");

  return hex.match(/.{2}/g).join(".");

}


// Ergebniszeile erstellen

function addConverterResult(label, value) {

  const row = document.createElement("div");
  row.className = "converter-result-row";

  const name = document.createElement("span");
  name.textContent = label;

  const result = document.createElement("strong");
  result.className = "converter-result-value";
  result.textContent = value;

  row.append(name, result);
  converterOutput.appendChild(row);

}


// ==========================================
// KONVERTIERUNG
// ==========================================

function convertIP() {

  converterError.textContent = "";

  try {

    let number;

    switch (inputFormat.value) {

      case "ipv4":
        number = parseIPv4(converterInput.value);
        break;

      case "binary":
        number = parseBinary(converterInput.value);
        break;

      case "hex":
        number = parseHex(converterInput.value);
        break;

      case "decimal":
        number = parseDecimal(converterInput.value);
        break;

      default:
        throw new Error("Unbekanntes Eingabeformat.");

    }

    converterOutput.replaceChildren();

    addConverterResult("IPv4", numberToIPv4(number));
    addConverterResult("Binär", numberToBinary(number));
    addConverterResult("Hexadezimal", numberToHex(number));
    addConverterResult("Dezimal", String(number));

  } catch (error) {

    converterError.textContent = error.message;
    converterOutput.replaceChildren();

  }

}


// ==========================================
// EVENTS
// ==========================================

converterForm.addEventListener("submit", event => {

  event.preventDefault();
  convertIP();

});


// Platzhalter an Eingabeformat anpassen

inputFormat.addEventListener("change", () => {

  const examples = {
    ipv4: "192.168.1.1",
    binary: "11000000.10101000.00000001.00000001",
    hex: "C0.A8.01.01",
    decimal: "3232235777"
  };

  converterInput.value = examples[inputFormat.value];

  convertIP();

});


// Beim Öffnen direkt berechnen

convertIP();

// ==========================================
// IPv4 SUBNET CALCULATOR
// ==========================================

const subnetForm = document.getElementById("subnet-form");
const ipInput = document.getElementById("ip-address");
const prefixSelect = document.getElementById("cidr-prefix");

const subnetOutput = document.getElementById("subnet-output");
const binaryOutput = document.getElementById("binary-output");
const subnetError = document.getElementById("subnet-error");

document.getElementById("year").textContent =
  new Date().getFullYear();


// CIDR-Präfixe erzeugen

for (let prefix = 0; prefix <= 32; prefix++) {

  const option = document.createElement("option");

  option.value = prefix;
  option.textContent = "/" + prefix;

  if (prefix === 27) {
    option.selected = true;
  }

  prefixSelect.appendChild(option);
}


// IPv4 validieren

function parseIPv4(ip) {

  const parts = ip.trim().split(".");

  if (parts.length !== 4) {
    throw new Error("Ungültige IPv4-Adresse.");
  }

  const numbers = parts.map(part => {

    if (!/^\d{1,3}$/.test(part)) {
      throw new Error("Ungültige IPv4-Adresse.");
    }

    const number = Number(part);

    if (number < 0 || number > 255) {
      throw new Error("IPv4-Oktette müssen zwischen 0 und 255 liegen.");
    }

    return number;

  });

  return numbers;
}


// IPv4 in 32-Bit-Zahl umwandeln

function ipToNumber(parts) {

  return (
    ((parts[0] << 24) >>> 0) +
    (parts[1] << 16) +
    (parts[2] << 8) +
    parts[3]
  ) >>> 0;

}


// 32-Bit-Zahl in IPv4 umwandeln

function numberToIP(number) {

  return [
    (number >>> 24) & 255,
    (number >>> 16) & 255,
    (number >>> 8) & 255,
    number & 255
  ].join(".");

}


// Ergebniszeile erzeugen

function addResult(label, value) {

  const row = document.createElement("div");
  row.className = "subnet-result-row";

  const name = document.createElement("span");
  name.textContent = label;

  const result = document.createElement("strong");
  result.textContent = value;

  row.append(name, result);
  subnetOutput.appendChild(row);
}


// Binärdarstellung

function showBinary(ipNumber, prefix) {

  binaryOutput.replaceChildren();

  const binary = ipNumber.toString(2).padStart(32, "0");

  for (let i = 0; i < 32; i++) {

    const bit = document.createElement("span");

    bit.className = "binary-bit " +
      (i < prefix ? "network-bit" : "host-bit");

    bit.textContent = binary[i];

    binaryOutput.appendChild(bit);

  }
}


// Subnetz berechnen

function calculateSubnet() {

  subnetError.textContent = "";

  try {

    const parts = parseIPv4(ipInput.value);
    const prefix = Number(prefixSelect.value);

    const ip = ipToNumber(parts);

    const mask = prefix === 0
      ? 0
      : (0xFFFFFFFF << (32 - prefix)) >>> 0;

    const wildcard = (~mask) >>> 0;

    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;

    const totalAddresses = 2 ** (32 - prefix);

    let usableHosts;
    let firstHost;
    let lastHost;

    if (prefix === 32) {

      usableHosts = 1;
      firstHost = ip;
      lastHost = ip;

    } else if (prefix === 31) {

      usableHosts = 2;
      firstHost = network;
      lastHost = broadcast;

    } else {

      usableHosts = totalAddresses - 2;
      firstHost = network + 1;
      lastHost = broadcast - 1;

    }

    subnetOutput.replaceChildren();

    addResult("IP-Adresse", numberToIP(ip));
    addResult("CIDR-Präfix", "/" + prefix);
    addResult("Netzadresse", numberToIP(network));
    addResult("Subnetzmaske", numberToIP(mask));
    addResult("Wildcard-Maske", numberToIP(wildcard));
    addResult("Broadcast", numberToIP(broadcast));
    addResult("Erster Host", numberToIP(firstHost));
    addResult("Letzter Host", numberToIP(lastHost));
    addResult("Nutzbare Hosts", usableHosts.toLocaleString("de-DE"));

    showBinary(ip, prefix);

  } catch (error) {

    subnetError.textContent = error.message;

    subnetOutput.replaceChildren();
    binaryOutput.replaceChildren();

  }

}


// Formular

subnetForm.addEventListener("submit", event => {

  event.preventDefault();
  calculateSubnet();

});


// Beim Öffnen direkt berechnen

calculateSubnet();

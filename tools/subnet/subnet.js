// ==========================================
// IPv4 SUBNET CALCULATOR
// ==========================================

const subnetForm = document.getElementById("subnet-form");
const ipInput = document.getElementById("ip-address");
const prefixSelect = document.getElementById("cidr-prefix");

const subnetOutput = document.getElementById("subnet-output");
const binaryOutput = document.getElementById("binary-output");
const subnetError = document.getElementById("subnet-error");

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

    const parts = parseOctets(ipInput.value.trim(), {
      range: "IPv4-Oktette müssen zwischen 0 und 255 liegen."
    });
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

    renderResults(subnetOutput, "subnet", [
      ["IP-Adresse", numberToIPv4(ip)],
      ["CIDR-Präfix", "/" + prefix],
      ["Netzadresse", numberToIPv4(network)],
      ["Subnetzmaske", numberToIPv4(mask)],
      ["Wildcard-Maske", numberToIPv4(wildcard)],
      ["Broadcast", numberToIPv4(broadcast)],
      ["Erster Host", numberToIPv4(firstHost)],
      ["Letzter Host", numberToIPv4(lastHost)],
      ["Nutzbare Hosts", usableHosts.toLocaleString("de-DE")]
    ]);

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

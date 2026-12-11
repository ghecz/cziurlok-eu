// ==========================================
// DNS LOOKUP
// ==========================================

const dnsForm = document.getElementById("dns-form");
const dnsDomain = document.getElementById("dns-domain");
const dnsType = document.getElementById("dns-type");

const dnsButton = document.getElementById("dns-button");
const dnsOutput = document.getElementById("dns-output");
const dnsStatus = document.getElementById("dns-status");
const dnsDetails = document.getElementById("dns-details");
const dnsError = document.getElementById("dns-error");

document.getElementById("year").textContent =
  new Date().getFullYear();

const DNS_API = "https://cloudflare-dns.com/dns-query";

const recordTypes = {
  1: "A",
  2: "NS",
  5: "CNAME",
  6: "SOA",
  12: "PTR",
  15: "MX",
  16: "TXT",
  28: "AAAA"
};

const responseCodes = {
  0: "NOERROR",
  1: "FORMERR",
  2: "SERVFAIL",
  3: "NXDOMAIN",
  4: "NOTIMP",
  5: "REFUSED"
};


// ==========================================
// DOMAIN VALIDIEREN
// ==========================================

function validateDomain(domain) {

  const value = domain.trim().replace(/\.$/, "");

  if (!value || value.length > 253) {
    throw new Error("Ungültiger Domainname.");
  }

  const labels = value.split(".");

  if (labels.some(label =>
    label.length === 0 ||
    label.length > 63 ||
    !/^[a-zA-Z0-9_-]+$/.test(label)
  )) {
    throw new Error("Ungültiger Domainname.");
  }

  return value;
}


// ==========================================
// IPv4 IN REVERSE DNS UMWANDELN
// ==========================================

function reverseIPv4(ip) {

  const parts = ip.split(".");

  if (parts.length !== 4) {
    throw new Error("Ungültige IPv4-Adresse.");
  }

  const numbers = parts.map(part => {

    if (!/^\d{1,3}$/.test(part)) {
      throw new Error("Ungültige IPv4-Adresse.");
    }

    const number = Number(part);

    if (number > 255) {
      throw new Error("Ungültige IPv4-Adresse.");
    }

    return number;

  });

  return numbers.reverse().join(".") + ".in-addr.arpa";
}


// ==========================================
// DNS-ERGEBNISSE ANZEIGEN
// ==========================================

function renderDNSRecords(records) {

  dnsOutput.replaceChildren();

  if (!records || records.length === 0) {

    dnsStatus.textContent =
      "Keine passenden DNS-Einträge gefunden.";

    return;
  }

  for (const record of records) {

    const row = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent = record.name;

    const type = document.createElement("td");
    type.textContent =
      recordTypes[record.type] || record.type;

    const ttl = document.createElement("td");
    ttl.textContent = record.TTL + " s";

    const data = document.createElement("td");
    data.textContent = record.data;

    row.append(name, type, ttl, data);

    dnsOutput.appendChild(row);
  }

}


// ==========================================
// DNS-ABFRAGE
// ==========================================

async function lookupDNS() {

  dnsError.textContent = "";
  dnsOutput.replaceChildren();

  dnsButton.disabled = true;
  dnsStatus.textContent = "DNS-Abfrage läuft...";
  dnsDetails.textContent = "";

  try {

    let domain = dnsDomain.value.trim();
    const type = dnsType.value;

    // PTR: IPv4 automatisch umwandeln

    if (type === "PTR" &&
        /^\d+\.\d+\.\d+\.\d+$/.test(domain)) {

      domain = reverseIPv4(domain);

    } else {

      domain = validateDomain(domain);

    }

    const url =
      DNS_API +
      "?name=" + encodeURIComponent(domain) +
      "&type=" + encodeURIComponent(type);

    const response = await fetch(url, {
      headers: {
        "Accept": "application/dns-json"
      }
    });

    if (!response.ok) {
      throw new Error(
        "DNS-Server antwortet mit HTTP " + response.status
      );
    }

    const data = await response.json();

    const statusName =
      responseCodes[data.Status] || "CODE " + data.Status;

    dnsStatus.textContent =
      "DNS-Status: " + statusName;

    renderDNSRecords(data.Answer);

    // Zusätzliche Informationen

    const details = [
      "Resolver: Cloudflare 1.1.1.1",
      "Abgefragter Name: " + domain,
      "Record-Typ: " + type,
      "DNS-Status: " + statusName,
      "DNSSEC validiert (AD): " + (data.AD ? "Ja" : "Nein"),
      "Rekursion verfügbar (RA): " + (data.RA ? "Ja" : "Nein"),
      "Zeitpunkt: " + new Date().toLocaleString("de-DE")
    ];

    dnsDetails.replaceChildren();

    for (const detail of details) {

      const line = document.createElement("div");
      line.textContent = detail;

      dnsDetails.appendChild(line);

    }

  } catch (error) {

    dnsError.textContent = error.message;
    dnsStatus.textContent = "Abfrage fehlgeschlagen.";

    console.error(error);

  } finally {

    dnsButton.disabled = false;

  }

}


// ==========================================
// FORMULAR
// ==========================================

dnsForm.addEventListener("submit", event => {

  event.preventDefault();
  lookupDNS();

});


// Beim Öffnen direkt abfragen

lookupDNS();

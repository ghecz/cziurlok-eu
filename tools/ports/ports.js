// ==========================================
// PORT & PROTOCOL LOOKUP
// ==========================================

const portSearch = document.getElementById("port-search");
const portFilter = document.getElementById("port-filter");
const portsOutput = document.getElementById("ports-output");
const portCount = document.getElementById("port-count");

document.getElementById("year").textContent =
  new Date().getFullYear();


// ==========================================
// DATENBANK
// ==========================================

const ports = [

  // Web

  { name: "HTTP", number: 80, type: "TCP",
    description: "Unverschlüsselter Webverkehr." },

  { name: "HTTPS", number: 443, type: "TCP",
    description: "Webverkehr über TLS." },

  { name: "HTTP/3 (QUIC)", number: 443, type: "UDP",
    description: "HTTP/3 verwendet QUIC über UDP." },

  // Administration

  { name: "SSH", number: 22, type: "TCP",
    description: "Verschlüsselte Remote-Administration." },

  { name: "Telnet", number: 23, type: "TCP",
    description: "Unverschlüsselte Terminalverbindung." },

  { name: "RDP", number: 3389, type: "TCP",
    description: "Microsoft Remote Desktop." },

  { name: "RDP (UDP)", number: 3389, type: "UDP",
    description: "UDP-Transport für Remote Desktop." },

  // DNS und DHCP

  { name: "DNS", number: 53, type: "UDP",
    description: "DNS-Abfragen, häufig über UDP." },

  { name: "DNS (TCP)", number: 53, type: "TCP",
    description: "DNS über TCP, beispielsweise für Zonentransfers." },

  { name: "DNS over TLS", number: 853, type: "TCP",
    description: "Verschlüsselte DNS-Abfragen über TLS." },

  { name: "DHCP Server", number: 67, type: "UDP",
    description: "DHCPv4-Server." },

  { name: "DHCP Client", number: 68, type: "UDP",
    description: "DHCPv4-Client." },

  { name: "DHCPv6 Client", number: 546, type: "UDP",
    description: "DHCP für IPv6-Clients." },

  { name: "DHCPv6 Server", number: 547, type: "UDP",
    description: "DHCP für IPv6-Server und Relays." },

  // Routing

  { name: "BGP", number: 179, type: "TCP",
    description: "Border Gateway Protocol." },

  { name: "BFD", number: 3784, type: "UDP",
    description: "Bidirectional Forwarding Detection, Single-Hop." },

  { name: "BFD Multihop", number: 4784, type: "UDP",
    description: "Bidirectional Forwarding Detection, Multihop." },

  { name: "RIP", number: 520, type: "UDP",
    description: "Routing Information Protocol." },

  { name: "RIPng", number: 521, type: "UDP",
    description: "Routing Information Protocol für IPv6." },

  // Monitoring

  { name: "SNMP", number: 161, type: "UDP",
    description: "Simple Network Management Protocol." },

  { name: "SNMP Trap", number: 162, type: "UDP",
    description: "SNMP-Traps und Notifications." },

  { name: "Syslog", number: 514, type: "UDP",
    description: "Klassischer Syslog-Transport." },

  { name: "Syslog over TLS", number: 6514, type: "TCP",
    description: "Verschlüsselter Syslog-Transport." },

  { name: "NTP", number: 123, type: "UDP",
    description: "Network Time Protocol." },

  // Verzeichnisdienste

  { name: "LDAP", number: 389, type: "TCP",
    description: "Lightweight Directory Access Protocol." },

  { name: "LDAPS", number: 636, type: "TCP",
    description: "LDAP über TLS." },

  { name: "Kerberos", number: 88, type: "TCP",
    description: "Authentifizierungsprotokoll Kerberos." },

  { name: "Kerberos (UDP)", number: 88, type: "UDP",
    description: "Kerberos über UDP." },

  // E-Mail

  { name: "SMTP", number: 25, type: "TCP",
    description: "Mailtransport zwischen Servern." },

  { name: "SMTP Submission", number: 587, type: "TCP",
    description: "Authentifizierter E-Mail-Versand." },

  { name: "SMTPS", number: 465, type: "TCP",
    description: "SMTP Submission mit implizitem TLS." },

  { name: "IMAP", number: 143, type: "TCP",
    description: "Abruf und Verwaltung von E-Mails." },

  { name: "IMAPS", number: 993, type: "TCP",
    description: "IMAP über TLS." },

  // Dateiübertragung

  { name: "FTP Control", number: 21, type: "TCP",
    description: "FTP-Steuerverbindung." },

  { name: "TFTP", number: 69, type: "UDP",
    description: "Trivial File Transfer Protocol." },

  { name: "SMB", number: 445, type: "TCP",
    description: "Datei- und Druckerfreigaben." },

  // VPN

  { name: "IKE / IPsec", number: 500, type: "UDP",
    description: "Internet Key Exchange." },

  { name: "IPsec NAT-T", number: 4500, type: "UDP",
    description: "IPsec NAT Traversal." },

  { name: "OpenVPN", number: 1194, type: "UDP",
    description: "Häufig verwendeter Standardport für OpenVPN." },

  { name: "WireGuard", number: 51820, type: "UDP",
    description: "Häufig verwendeter Standardport, konfigurierbar." },

  // IP-Protokollnummern

  { name: "ICMP", number: 1, type: "IP",
    description: "Internet Control Message Protocol, kein TCP-/UDP-Port." },

  { name: "IGMP", number: 2, type: "IP",
    description: "Internet Group Management Protocol." },

  { name: "GRE", number: 47, type: "IP",
    description: "Generic Routing Encapsulation." },

  { name: "ESP", number: 50, type: "IP",
    description: "Encapsulating Security Payload, IPsec." },

  { name: "AH", number: 51, type: "IP",
    description: "Authentication Header, IPsec." },

  { name: "ICMPv6", number: 58, type: "IP",
    description: "Internet Control Message Protocol für IPv6." },

  { name: "EIGRP", number: 88, type: "IP",
    description: "Enhanced Interior Gateway Routing Protocol." },

  { name: "OSPF", number: 89, type: "IP",
    description: "Open Shortest Path First, kein TCP-/UDP-Port." },

  { name: "PIM", number: 103, type: "IP",
    description: "Protocol Independent Multicast." },

  { name: "VRRP", number: 112, type: "IP",
    description: "Virtual Router Redundancy Protocol." }

];


// ==========================================
// FAVORITEN
// ==========================================

const STORAGE_KEY = "portLookupFavorites";

let favorites = [];

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (Array.isArray(saved)) {
    favorites = saved.filter(value => typeof value === "string");
  }
} catch {
  favorites = [];
}

function getPortId(port) {
  return `${port.type}:${port.number}:${port.name}`;
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function toggleFavorite(port) {

  const id = getPortId(port);

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  saveFavorites();
  renderPorts();
}


// ==========================================
// SUCHERGEBNISSE
// ==========================================

function renderPorts() {

  const query = portSearch.value.trim().toLowerCase();
  const filter = portFilter.value;

  const filtered = ports.filter(port => {

    const matchesSearch =
      String(port.number) === query ||
      port.name.toLowerCase().includes(query) ||
      port.description.toLowerCase().includes(query) ||
      port.type.toLowerCase().includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "favorites" &&
        favorites.includes(getPortId(port))) ||
      port.type === filter;

    return matchesSearch && matchesFilter;

  });

  portsOutput.replaceChildren();

  portCount.textContent =
    `${filtered.length} von ${ports.length} Einträgen angezeigt`;

  if (filtered.length === 0) {

    const empty = document.createElement("p");
    empty.textContent = "Keine passenden Einträge gefunden.";

    portsOutput.appendChild(empty);
    return;

  }

  for (const port of filtered) {

    const card = document.createElement("article");
    card.className = "port-item";

    const header = document.createElement("div");
    header.className = "port-header";

    const name = document.createElement("h3");
    name.textContent = port.name;

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";

    const isFavorite =
      favorites.includes(getPortId(port));

    favoriteButton.textContent =
      isFavorite ? "⭐" : "☆";

    favoriteButton.setAttribute(
      "aria-label",
      isFavorite
        ? `${port.name} aus Favoriten entfernen`
        : `${port.name} zu Favoriten hinzufügen`
    );

    favoriteButton.setAttribute(
      "aria-pressed",
      String(isFavorite)
    );

    favoriteButton.addEventListener("click", () => {
      toggleFavorite(port);
    });

    header.append(name, favoriteButton);

    const number = document.createElement("div");
    number.className = "port-number";
    number.textContent = port.number;

    const badge = document.createElement("span");
    badge.className = "port-badge";
    badge.textContent =
      port.type === "IP" ? "IP-Protokoll" : port.type;

    const description = document.createElement("p");
    description.className = "port-description";
    description.textContent = port.description;

    card.append(header, number, badge, description);

    portsOutput.appendChild(card);
  }
}


// ==========================================
// EVENTS
// ==========================================

portSearch.addEventListener("input", renderPorts);
portFilter.addEventListener("change", renderPorts);

renderPorts();

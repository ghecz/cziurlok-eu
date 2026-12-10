// ==========================================
// FINANZMARKT-WATCHLIST
// cziurlok.eu
// ==========================================

const API = "https://api.coingecko.com/api/v3";

const watchlistElement = document.getElementById("watchlist");
const messageElement = document.getElementById("market-message");
const searchForm = document.getElementById("market-search-form");
const searchInput = document.getElementById("market-search");
const refreshButton = document.getElementById("refresh-markets");

// Standardwerte
const defaultCoins = ["bitcoin", "ethereum", "solana"];

// Gespeicherte Watchlist laden
let watchlist;

try {
  const saved = JSON.parse(localStorage.getItem("marketWatchlist"));

  watchlist = Array.isArray(saved)
    ? saved.filter(id => typeof id === "string").slice(0, 20)
    : [...defaultCoins];

} catch {
  watchlist = [...defaultCoins];
}

// Cache für Kursdaten
let marketCache = [];
let lastUpdate = 0;

const CACHE_DURATION = 60000;

// Jahreszahl
document.getElementById("year").textContent =
  new Date().getFullYear();


// ==========================================
// HILFSFUNKTIONEN
// ==========================================

function saveWatchlist() {
  localStorage.setItem(
    "marketWatchlist",
    JSON.stringify(watchlist)
  );
}

function showMessage(text) {
  messageElement.textContent = text;
}

function formatPrice(value) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 1 ? 6 : 2
  }).format(value);
}

// ==========================================
// KLEINE KURSGRAPHEN
// ==========================================

function createSparkline(prices) {

  if (!Array.isArray(prices) || prices.length < 2) {
    return document.createElement("span");
  }

  const values = prices.filter(Number.isFinite);

  if (values.length < 2) {
    return document.createElement("span");
  }

  const width = 160;
  const height = 60;
  const padding = 5;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((price, index) => {

    const x =
      padding +
      (index / (values.length - 1)) *
      (width - padding * 2);

    const y =
      height - padding -
      ((price - min) / range) *
      (height - padding * 2);

    return `${x},${y}`;

  }).join(" ");

  const rising = values.at(-1) >= values[0];

  const color = rising ? "#24dc98" : "#ff6b6b";

  const svgNS = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(svgNS, "svg");

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "market-sparkline");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    "Kursverlauf der letzten sieben Tage"
  );

  const line = document.createElementNS(svgNS, "polyline");

  line.setAttribute("points", points);
  line.setAttribute("fill", "none");
  line.setAttribute("stroke", color);
  line.setAttribute("stroke-width", "2.5");
  line.setAttribute("stroke-linecap", "round");
  line.setAttribute("stroke-linejoin", "round");

  svg.appendChild(line);

  return svg;
}

// ==========================================
// WATCHLIST ANZEIGEN
// ==========================================

function renderWatchlist(coins) {

  watchlistElement.innerHTML = "";

  if (watchlist.length === 0) {
    watchlistElement.textContent =
      "Deine Watchlist ist leer. Füge eine Kryptowährung hinzu.";
    return;
  }

  for (const id of watchlist) {

    const coin = coins.find(item => item.id === id);

    const item = document.createElement("div");
    item.className = "market-item";

    const info = document.createElement("div");

    const name = document.createElement("div");
    name.className = "market-name";
    name.textContent = coin ? coin.name : id;

    const symbol = document.createElement("div");
    symbol.className = "market-symbol";
    symbol.textContent = coin ? coin.symbol.toUpperCase() : "";

    info.append(name, symbol);

    const values = document.createElement("div");

    const price = document.createElement("div");
    price.className = "market-price";

    price.textContent = coin && coin.current_price !== null
      ? formatPrice(coin.current_price)
      : "Keine Kursdaten";

    const change = document.createElement("div");
    change.className = "market-change";

    const percentage = coin?.price_change_percentage_24h;

    if (typeof percentage === "number") {

      change.textContent =
        (percentage >= 0 ? "+" : "") +
        percentage.toFixed(2) + " % (24h)";

      change.classList.add(
        percentage >= 0 ? "positive" : "negative"
      );

    } else {
      change.textContent = "Keine Veränderungsdaten";
    }

    values.append(price, change);
    if (coin?.sparkline_in_7d?.price) {
      const chart = createSparkline(
        coin.sparkline_in_7d.price
      );
      values.appendChild(chart);
    }

    const removeButton = document.createElement("button");
    removeButton.className = "remove-market";
    removeButton.type = "button";
    removeButton.textContent = "✕";
    removeButton.setAttribute("aria-label", id + " entfernen");

    removeButton.addEventListener("click", () => {
      removeCoin(id);
    });

    item.append(info, values, removeButton);
    watchlistElement.appendChild(item);
  }
}


// ==========================================
// KURSDATEN LADEN
// ==========================================

async function loadMarkets(force = false) {

  if (watchlist.length === 0) {
    renderWatchlist([]);
    showMessage("");
    return;
  }

  if (!force &&
      marketCache.length > 0 &&
      Date.now() - lastUpdate < CACHE_DURATION) {

    renderWatchlist(marketCache);
    return;
  }

  refreshButton.disabled = true;
  showMessage("Kursdaten werden geladen...");

  try {

    const ids = watchlist.join(",");

    const url =
      API + "/coins/markets" +
      "?vs_currency=eur" +
      "&ids=" + encodeURIComponent(ids) +
      "&price_change_percentage=24h" +
      "&sparkline=true";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Ungültige API-Antwort");
    }

    marketCache = data;
    lastUpdate = Date.now();

    renderWatchlist(data);

    showMessage(
      "Zuletzt aktualisiert: " +
      new Date().toLocaleTimeString("de-DE")
    );

  } catch (error) {

    console.error(error);

    showMessage(
      "Kursdaten konnten nicht geladen werden. " +
      "Bitte später erneut versuchen."
    );

    if (marketCache.length > 0) {
      renderWatchlist(marketCache);
    }

  } finally {
    refreshButton.disabled = false;
  }
}


// ==========================================
// KRYPTOWÄHRUNG HINZUFÜGEN
// ==========================================

async function addCoin(query) {

  if (watchlist.length >= 20) {
    showMessage("Maximal 20 Werte möglich.");
    return;
  }

  showMessage("Kryptowährung wird gesucht...");

  try {

    const response = await fetch(
      API + "/search?query=" + encodeURIComponent(query)
    );

    if (!response.ok) {
      throw new Error("Suche fehlgeschlagen");
    }

    const data = await response.json();

    if (!data.coins || data.coins.length === 0) {
      showMessage("Keine Kryptowährung gefunden.");
      return;
    }

    const exactMatch = data.coins.find(coin =>
      coin.id.toLowerCase() === query.toLowerCase() ||
      coin.symbol.toLowerCase() === query.toLowerCase() ||
      coin.name.toLowerCase() === query.toLowerCase()
    );

    const coin = exactMatch || data.coins[0];

    if (watchlist.includes(coin.id)) {
      showMessage("Dieser Wert ist bereits vorhanden.");
      return;
    }

    watchlist.push(coin.id);
    saveWatchlist();

    // Cache ungültig machen
    lastUpdate = 0;

    searchInput.value = "";

    await loadMarkets(true);

  } catch (error) {
    console.error(error);
    showMessage("Suche momentan nicht verfügbar.");
  }
}


// ==========================================
// KRYPTOWÄHRUNG ENTFERNEN
// ==========================================

function removeCoin(id) {

  watchlist = watchlist.filter(coin => coin !== id);

  saveWatchlist();

  lastUpdate = 0;

  if (watchlist.length === 0) {
    marketCache = [];
  }

  loadMarkets(true);
}


// ==========================================
// EVENTS
// ==========================================

// Suchformular
searchForm.addEventListener("submit", event => {

  event.preventDefault();

  const query = searchInput.value.trim();

  if (query.length < 2) {
    showMessage("Bitte mindestens zwei Zeichen eingeben.");
    return;
  }

  addCoin(query);
});

// Aktualisieren
refreshButton.addEventListener("click", () => {
  loadMarkets(true);
});


// ==========================================
// START
// ==========================================

loadMarkets();

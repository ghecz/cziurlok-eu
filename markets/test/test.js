// ==========================================
// DYNAMISCHE TRADINGVIEW-WATCHLIST
// ==========================================

const STORAGE_KEY = "tradingViewWatchlist";

const defaultSymbols = [
  "BITSTAMP:BTCUSD",
  "NASDAQ:MSFT",
  "AMEX:SPY"
];

const chartGrid = document.getElementById("chart-grid");
const addForm = document.getElementById("add-symbol-form");
const symbolInput = document.getElementById("symbol-input");
const message = document.getElementById("watchlist-message");


// Gespeicherte Watchlist laden

function loadWatchlist() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return [...defaultSymbols];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [...defaultSymbols];
    }

    return [...new Set(
      parsed.filter(symbol =>
        typeof symbol === "string" &&
        /^[A-Z0-9_.-]+:[A-Z0-9_.-]+$/.test(symbol)
      )
    )].slice(0, 20);

  } catch {
    return [...defaultSymbols];
  }
}

let symbols = loadWatchlist();

function saveWatchlist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
}


// TradingView-Widget erstellen

function createChart(symbol) {

  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "chart-header";

  const title = document.createElement("h2");
  title.textContent = symbol;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-chart";
  removeButton.textContent = "✕ Entfernen";

  removeButton.addEventListener("click", () => {
    symbols = symbols.filter(item => item !== symbol);
    saveWatchlist();
    renderCharts();
  });

  header.append(title, removeButton);

  const container = document.createElement("div");
  container.className = "tradingview-widget-container";

  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container__widget";

  const script = document.createElement("script");
  script.type = "text/javascript";
  script.async = true;

  script.src =
    "https://s3.tradingview.com/external-embedding/" +
    "embed-widget-mini-symbol-overview.js";

  script.textContent = JSON.stringify({
    symbol: symbol,
    width: "100%",
    height: 260,
    locale: "de",
    dateRange: "7D",
    colorTheme: "dark",
    isTransparent: true,
    autosize: false
  });

  container.append(widget, script);
  card.append(header, container);

  return card;
}


// Alle Charts anzeigen

function renderCharts() {

  chartGrid.replaceChildren();

  if (symbols.length === 0) {
    message.textContent =
      "Deine Watchlist ist leer. Füge einen Wert hinzu.";
    return;
  }

  message.textContent =
    symbols.length + " Werte in deiner Watchlist.";

  for (const symbol of symbols) {
    chartGrid.appendChild(createChart(symbol));
  }
}


// Neues Symbol hinzufügen

addForm.addEventListener("submit", event => {

  event.preventDefault();

  const symbol = symbolInput.value.trim().toUpperCase();

  if (!/^[A-Z0-9_.-]+:[A-Z0-9_.-]+$/.test(symbol)) {
    message.textContent =
      "Bitte ein Symbol wie NASDAQ:AAPL eingeben.";
    return;
  }

  if (symbols.includes(symbol)) {
    message.textContent =
      "Dieser Wert ist bereits vorhanden.";
    return;
  }

  if (symbols.length >= 20) {
    message.textContent =
      "Maximal 20 Werte möglich.";
    return;
  }

  symbols.push(symbol);
  saveWatchlist();

  symbolInput.value = "";

  renderCharts();
});


// Watchlist starten

renderCharts();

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

// ==========================================
// SUCHKATALOG
// ==========================================

const symbolCatalog = [

  // Kryptowährungen

  {
    name: "Bitcoin",
    symbol: "BITSTAMP:BTCUSD",
    category: "Krypto",
    keywords: "btc"
  },
  {
    name: "Ethereum",
    symbol: "BITSTAMP:ETHUSD",
    category: "Krypto",
    keywords: "eth ether"
  },
  {
    name: "Solana",
    symbol: "COINBASE:SOLUSD",
    category: "Krypto",
    keywords: "sol"
  },
  {
    name: "Dogecoin",
    symbol: "COINBASE:DOGEUSD",
    category: "Krypto",
    keywords: "doge"
  },

  // Aktien

  {
    name: "Apple",
    symbol: "NASDAQ:AAPL",
    category: "Aktie",
    keywords: "iphone"
  },
  {
    name: "Microsoft",
    symbol: "NASDAQ:MSFT",
    category: "Aktie",
    keywords: "windows azure"
  },
  {
    name: "NVIDIA",
    symbol: "NASDAQ:NVDA",
    category: "Aktie",
    keywords: "gpu ai"
  },
  {
    name: "Tesla",
    symbol: "NASDAQ:TSLA",
    category: "Aktie",
    keywords: "elektroauto"
  },
  {
    name: "Amazon",
    symbol: "NASDAQ:AMZN",
    category: "Aktie",
    keywords: "aws"
  },
  {
    name: "Alphabet / Google",
    symbol: "NASDAQ:GOOGL",
    category: "Aktie",
    keywords: "google"
  },
  {
    name: "SAP",
    symbol: "XETR:SAP",
    category: "Aktie",
    keywords: "deutschland software"
  },
  {
    name: "Siemens",
    symbol: "XETR:SIE",
    category: "Aktie",
    keywords: "deutschland industrie"
  },

  // ETFs

  {
    name: "SPDR S&P 500 ETF",
    symbol: "AMEX:SPY",
    category: "ETF",
    keywords: "sp500 usa"
  },
  {
    name: "Invesco QQQ",
    symbol: "NASDAQ:QQQ",
    category: "ETF",
    keywords: "nasdaq 100"
  },
  {
    name: "Vanguard FTSE All-World",
    symbol: "XETR:VWCE",
    category: "ETF",
    keywords: "all world vanguard"
  },
  {
    name: "iShares Core MSCI World",
    symbol: "XETR:EUNL",
    category: "ETF",
    keywords: "msci world ishares"
  }

];

let symbols = loadWatchlist();

function saveWatchlist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
}

// ==========================================
// WATCHLIST SORTIEREN
// ==========================================

function moveSymbol(symbol, direction) {

  const index = symbols.indexOf(symbol);
  const newIndex = index + direction;

  // Prüfen, ob die neue Position gültig ist
  if (
    index === -1 ||
    newIndex < 0 ||
    newIndex >= symbols.length
  ) {
    return;
  }

  // Positionen tauschen
  [symbols[index], symbols[newIndex]] =
    [symbols[newIndex], symbols[index]];

  // Neue Reihenfolge speichern
  saveWatchlist();

  // Charts neu anzeigen
  renderCharts();
}

// TradingView-Widget erstellen

function createChart(symbol) {

  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "chart-header";

  const title = document.createElement("h2");
  title.textContent = symbol;

  // Container für die Aktionsbuttons

const actions = document.createElement("div");
actions.className = "chart-actions";

// Nach oben verschieben

const upButton = document.createElement("button");
upButton.type = "button";
upButton.className = "move-chart";
upButton.textContent = "⬆️";
upButton.title = "Nach oben verschieben";
upButton.setAttribute(
  "aria-label",
  symbol + " nach oben verschieben"
);

upButton.disabled = symbols.indexOf(symbol) === 0;

upButton.addEventListener("click", () => {
  moveSymbol(symbol, -1);
});

// Nach unten verschieben

const downButton = document.createElement("button");
downButton.type = "button";
downButton.className = "move-chart";
downButton.textContent = "⬇️";
downButton.title = "Nach unten verschieben";
downButton.setAttribute(
  "aria-label",
  symbol + " nach unten verschieben"
);

downButton.disabled =
  symbols.indexOf(symbol) === symbols.length - 1;

downButton.addEventListener("click", () => {
  moveSymbol(symbol, 1);
});
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-chart";
  removeButton.textContent = "✕ Entfernen";

  removeButton.addEventListener("click", () => {
    symbols = symbols.filter(item => item !== symbol);
    saveWatchlist();
    renderCharts();
  });

  actions.append(upButton, downButton, removeButton);

header.append(title, actions);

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

// ==========================================
// INTELLIGENTE SUCHE
// ==========================================

const searchResults =
  document.getElementById("search-results");

let selectedSymbol = null;

function searchSymbols(query) {

  const term = query.trim().toLowerCase();

  if (term.length < 2) {
    return [];
  }

  return symbolCatalog.filter(item => {

    const searchable =
      `${item.name} ${item.symbol} ` +
      `${item.category} ${item.keywords}`;

    return searchable.toLowerCase().includes(term);

  }).slice(0, 8);
}


// Suchvorschläge anzeigen

function showSearchResults() {

  const query = symbolInput.value.trim();

  selectedSymbol = null;
  searchResults.replaceChildren();

  if (query.length < 2) {
    return;
  }

  const matches = searchSymbols(query);

  if (matches.length === 0) {

    const empty = document.createElement("div");
    empty.className = "search-empty";

    empty.textContent =
      "Kein Treffer im Katalog. " +
      "Du kannst weiterhin EXCHANGE:SYMBOL eingeben.";

    searchResults.appendChild(empty);
    return;
  }

  for (const item of matches) {

    const result = document.createElement("button");

    result.type = "button";
    result.className = "search-result";

    const info = document.createElement("span");

    const name = document.createElement("strong");
    name.textContent = item.name;

    const symbol = document.createElement("small");
    symbol.textContent = item.symbol;

    info.append(name, symbol);

    const category = document.createElement("span");
    category.className = "search-category";
    category.textContent = item.category;

    result.append(info, category);

    result.addEventListener("click", () => {

      selectedSymbol = item.symbol;
      symbolInput.value = item.name;

      searchResults.replaceChildren();

      message.textContent =
        item.name + " ausgewählt. " +
        "Klicke auf Hinzufügen.";

    });

    searchResults.appendChild(result);
  }
}


// Während der Eingabe suchen

symbolInput.addEventListener("input", showSearchResults);


// Neues Symbol hinzufügen

addForm.addEventListener("submit", event => {

  event.preventDefault();

  const query = symbolInput.value.trim();

const catalogMatch = symbolCatalog.find(item =>
  item.name.toLowerCase() === query.toLowerCase() ||
  item.symbol.toLowerCase() === query.toLowerCase()
);

const symbol =
  selectedSymbol ||
  catalogMatch?.symbol ||
  query.toUpperCase();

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
    selectedSymbol = null;
    searchResults.replaceChildren();

renderCharts();
});


// Watchlist starten

renderCharts();

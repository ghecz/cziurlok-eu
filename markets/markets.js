// ==========================================
// DYNAMISCHE TRADINGVIEW-WATCHLIST
// ==========================================

const chartGrid = document.getElementById("chart-grid");
const addForm = document.getElementById("add-symbol-form");
const symbolInput = document.getElementById("symbol-input");
const message = document.getElementById("watchlist-message");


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

  ...[
    ["XETR:VOW3", "Volkswagen Vorzugsaktie", "vw vz volkswagen ag"],
    ["XETR:VOW", "Volkswagen Stammaktie", "vw st volkswagen ag"],
    ["XETR:BVB", "Borussia Dortmund", "bvb 09 fussball fußball"],
    ["EURONEXT:ASML", "ASML Holding · Amsterdam (EUR)", "asml holding"],
    ["NASDAQ:ASML", "ASML Holding · Nasdaq (USD)", "asml holding"],
    ["XETR:ADS", "Adidas"],
    ["XETR:ALV", "Allianz"],
    ["XETR:BAS", "BASF"],
    ["XETR:BAYN", "Bayer"],
    ["XETR:BMW", "BMW", "bayerische motoren werke"],
    ["XETR:CBK", "Commerzbank"],
    ["XETR:CON", "Continental"],
    ["XETR:DBK", "Deutsche Bank"],
    ["XETR:DB1", "Deutsche Börse", "deutsche boerse"],
    ["XETR:DHL", "DHL Group", "deutsche post"],
    ["XETR:DTE", "Deutsche Telekom"],
    ["XETR:DTG", "Daimler Truck"],
    ["XETR:ENR", "Siemens Energy"],
    ["XETR:EOAN", "E.ON", "eon"],
    ["XETR:FRE", "Fresenius"],
    ["XETR:IFX", "Infineon Technologies"],
    ["XETR:LHA", "Lufthansa"],
    ["XETR:MBG", "Mercedes-Benz Group", "daimler"],
    ["XETR:MUV2", "Münchener Rück", "munich re muenchener rueck"],
    ["XETR:P911", "Porsche AG Vorzugsaktie"],
    ["XETR:PAH3", "Porsche Automobil Holding Vorzugsaktie"],
    ["XETR:RHM", "Rheinmetall"],
    ["XETR:RWE", "RWE"],
    ["XETR:VNA", "Vonovia"],
    ["XETR:ZAL", "Zalando"],
    ["NASDAQ:AMD", "Advanced Micro Devices"],
    ["NASDAQ:META", "Meta Platforms", "facebook instagram"],
    ["NASDAQ:NFLX", "Netflix"],
    ["NASDAQ:INTC", "Intel"],
    ["NYSE:KO", "Coca-Cola"],
    ["NYSE:BRK.B", "Berkshire Hathaway B"]
  ].map(([symbol, name, keywords = ""]) => ({ symbol, name, keywords, category: "Aktie" })),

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
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(symbols));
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

function createMoveButton(symbol, direction, disabled) {
  const button = document.createElement("button");
  const title = direction < 0 ? "Nach oben verschieben" : "Nach unten verschieben";
  button.type = "button";
  button.className = "move-chart";
  button.append(siteIcon(direction < 0 ? "up" : "down"));
  button.title = title;
  button.setAttribute("aria-label", symbol + " " + title.toLowerCase());
  button.disabled = disabled;
  button.addEventListener("click", () => moveSymbol(symbol, direction));
  return button;
}

// TradingView-Widget erstellen

function createChart(symbol) {

  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "chart-header";

  const title = document.createElement("h2");
  title.textContent = symbol;

  const actions = document.createElement("div");
  actions.className = "chart-actions";

  const index = symbols.indexOf(symbol);
  const upButton = createMoveButton(symbol, -1, index === 0);
  const downButton = createMoveButton(symbol, 1, index === symbols.length - 1);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-chart";
  removeButton.append(siteIcon("close"), "Entfernen");

  removeButton.addEventListener("click", () => {
    symbols = symbols.filter(item => item !== symbol);
    saveWatchlist();
    renderCharts();
  });

  actions.append(upButton, downButton, removeButton);

  header.append(title, actions);

  const container = createTradingViewWidget(symbol, 260);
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
  if (term.length < 2) return [];

  const words = term.split(/\s+/);
  const matches = [];
  for (const item of symbolCatalog) {
    const symbol = item.symbol.toLowerCase();
    const ticker = symbol.split(":")[1];
    const name = item.name.toLowerCase();
    const fields = [name, symbol, item.category.toLowerCase(), item.keywords.toLowerCase()];
    if (!words.every(word => fields.some(field => field.includes(word)))) continue;

    let rank = 3;
    if (symbol === term || ticker === term || name === term) rank = 0;
    else if (item.keywords.toLowerCase().split(" ").includes(term)) rank = 1;
    else if (ticker.startsWith(term) || name.startsWith(term)) rank = 2;
    matches.push({ item, rank });
  }
  return matches.sort((a, b) => a.rank - b.rank);
}


// Suchvorschläge anzeigen

function showSearchResults() {

  const query = symbolInput.value.trim();

  selectedSymbol = null;
  message.textContent = "";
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

  for (const { item } of matches.slice(0, 8)) {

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

  let symbol = selectedSymbol || query.toUpperCase();
  if (!isValidSymbol(symbol)) {
    const matches = searchSymbols(query);
    const exact = matches.filter(match => match.rank === 0);
    if (exact.length !== 1) {
      message.textContent = matches.length
        ? "Bitte wähle den gewünschten Eintrag aus den Vorschlägen."
        : "Bitte ein Symbol wie NASDAQ:AAPL eingeben.";
      searchResults.querySelector("button")?.focus();
      return;
    }
    symbol = exact[0].item.symbol;
  }

  if (symbols.includes(symbol)) {
    message.textContent =
      "Dieser Wert ist bereits vorhanden.";
    return;
  }

  if (symbols.length >= WATCHLIST_LIMIT) {
    message.textContent =
      "Maximal " + WATCHLIST_LIMIT + " Werte möglich.";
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
document.querySelector("#theme-toggle").addEventListener("click", renderCharts);

const WATCHLIST_KEY = "tradingViewWatchlist";
const WATCHLIST_LIMIT = 20;
const DEFAULT_SYMBOLS = ["BITSTAMP:BTCUSD", "NASDAQ:MSFT", "AMEX:SPY"];

function isValidSymbol(symbol) {
  return typeof symbol === "string" && /^[A-Z0-9_.-]+:[A-Z0-9_.-]+$/.test(symbol);
}

function loadWatchlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY));
    if (Array.isArray(saved)) {
      return [...new Set(saved.filter(isValidSymbol))].slice(0, WATCHLIST_LIMIT);
    }
  } catch {
    // Bei gesperrtem Speicher oder ungültigem JSON die Standardwerte verwenden.
  }
  return [...DEFAULT_SYMBOLS];
}

function createTradingViewWidget(symbol, height) {
  const container = document.createElement("div");
  container.className = "tradingview-widget-container";

  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container__widget";

  const script = document.createElement("script");
  script.type = "text/javascript";
  script.async = true;
  script.src = "https://s3.tradingview.com/external-embedding/" +
    "embed-widget-mini-symbol-overview.js";
  script.textContent = JSON.stringify({
    symbol,
    width: "100%",
    height,
    locale: "de",
    colorTheme: document.body.classList.contains("dark") ? "dark" : "light",
    isTransparent: false,
    autosize: false
  });

  container.append(widget, script);
  return container;
}

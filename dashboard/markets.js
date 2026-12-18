// ==========================================
// TRADINGVIEW FINANZMARKT-VORSCHAU
// ==========================================

const financePreview =
  document.getElementById("market-preview");

const financeStatus =
  document.getElementById("market-preview-status");

// Kompakten TradingView-Chart erstellen

function createFinancePreview(symbol) {

  const item = document.createElement("div");
  item.className = "finance-preview-item";

  const title = document.createElement("div");
  title.className = "finance-preview-title";
  title.textContent = symbol;

  const container = createTradingViewWidget(symbol, 220);
  container.classList.add("finance-preview-widget");
  item.append(title, container);

  return item;
}

// Vorschau anzeigen

function loadFinancePreview() {

  const symbols = loadWatchlist().slice(0, 3);

  financePreview.replaceChildren();

  if (symbols.length === 0) {

    financePreview.textContent =
      "Deine Watchlist ist noch leer.";

    financeStatus.textContent = "";

    return;
  }

  for (const symbol of symbols) {

    financePreview.appendChild(
      createFinancePreview(symbol)
    );

  }

  financeStatus.textContent =
    "Deine ersten " +
    symbols.length +
    " Watchlist-Werte";
}

// Vorschau beim Laden erstellen

loadFinancePreview();

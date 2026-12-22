(() => {
  const preview = document.querySelector("#market-preview");
  const group = document.querySelector("#symbols");
  const symbols = loadWatchlist().slice(0, 3);
  if (!symbols.length) preview.textContent = "Deine Watchlist ist noch leer.";
  for (const symbol of symbols) {
    const button = document.createElement("button");
    button.textContent = symbol.split(":")[1];
    button.title = symbol;
    button.setAttribute("aria-label", symbol);
    button.onclick = () => {
      for (const item of group.children) item.setAttribute("aria-pressed", String(item === button));
      const widget = createTradingViewWidget(symbol, 220);
      const fallback = document.createElement("a");
      fallback.href = "https://www.tradingview.com/chart/?symbol=" + encodeURIComponent(symbol);
      fallback.append(symbol + " auf TradingView öffnen ", siteIcon("external"));
      widget.querySelector("script").onerror = () => widget.replaceChildren(fallback);
      preview.replaceChildren(widget);
    };
    group.append(button);
  }
  group.firstChild?.click();
  document.querySelector("#theme-toggle").addEventListener("click", () => group.querySelector("[aria-pressed=true]")?.click());
})();

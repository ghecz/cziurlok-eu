# cziurlok-eu

Die Website besteht aus statischen HTML-, CSS- und JavaScript-Dateien. Die fertigen Seiten liegen im Repository und können direkt veröffentlicht werden.

## Navigation und Fußzeile ändern

1. Bearbeite `templates/header.html` oder `templates/footer.html`. Die Texte der einzelnen Bereiche stehen in `scripts/sync-layout.mjs`.
2. Führe im Projektordner `node scripts/sync-layout.mjs` aus. Das Skript benötigt keine npm-Pakete.
3. Prüfe mit `node scripts/sync-layout.mjs --check`, ob alle Seiten aktuell sind. Speichere die geänderten HTML-Dateien zusammen mit der Vorlage im selben Commit.

Das Skript ersetzt ausschließlich die markierten Layoutblöcke. Bearbeite individuelle Seiteninhalte außerhalb dieser Blöcke. Die Navigation bleibt auch ohne JavaScript verfügbar.

Neue Unterseiten unter `markets/`, `tools/` und `games/` übernehmen den aktiven Menüpunkt ihres Bereichs. Kopiere dafür beide markierten Blöcke aus einer bestehenden Seite in die neue `index.html`. Ergänze neue Hauptbereiche auch in der Bereichsliste des Skripts.

## Gemeinsame Dateien

- `navigation.js`, `theme.js` und `footer.js` steuern das mobile Menü, den Farbmodus und die Jahreszahl.
- `cards.css` enthält die gemeinsamen Kartenstile der Übersichtsseiten für Arcade und Netzwerktools.
- `markets/watchlist.js` verwaltet die gemeinsame Watchlist und erzeugt die TradingView-Widgets.
- `tools/ipv4.js` prüft und konvertiert IPv4-Adressen. `tools/results.js` stellt die Ergebniszeilen der beiden Rechner dar.

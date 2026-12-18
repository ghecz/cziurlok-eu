# cziurlok-eu

Die statische Website wird direkt aus dem Projektverzeichnis ausgeliefert. Für eine lokale Vorschau im Projektordner `python -m http.server 8000` starten und `http://localhost:8000/` öffnen. Das Menü lädt seine Links per HTTP.

## Einen Menüpunkt hinzufügen

Lege die Seite an, etwa `blog/index.html`. Füge dann in `navigation.html` innerhalb von `<nav>` einen Link ein.

```html
<a href="/blog/" class="nav-link" data-footer="Mein Blog">📝 Blog</a>
```

Der Eintrag erscheint beim nächsten Seitenaufruf auf allen Seiten. Es gibt keinen Synchronisierungs- oder Build-Schritt. Verwende für Verzeichnisse Pfade mit abschließendem Schrägstrich. Der längste passende Pfad bestimmt die Hervorhebung. So bleibt auf `/tools/dns/` der Bereich `/tools/` aktiv, solange der DNS-Seite kein eigener Eintrag zugeordnet ist.

Das optionale Attribut `data-footer` legt den Fußzeilentext für diesen Bereich fest. Ohne Angabe gilt der Standardtext aus `layout.js`.

## Neue Seite einbinden

Übernimm den Grundaufbau einer vorhandenen Seite. Diese Elemente verbinden die Seite mit dem gemeinsamen Layout.

```html
<!-- im head -->
<link rel="stylesheet" href="/style.css">
<script src="/layout.js" defer></script>

<!-- innerhalb von .container -->
<header class="header">
  <a class="nav-link" href="/navigation.html">Menü</a>
</header>
<main>…</main>
<footer>© cziurlok.eu</footer>
```

`layout.js` setzt Logo, Menü, Farbmodus und Fußzeile. Ohne JavaScript oder bei einem Ladefehler führt der Menülink zur eigenständigen Navigationsseite.

## Weitere Dateien

- `dashboard/` enthält die Skripte für Uhr, Wetter, Währungsrechner und Marktvorschau.
- `cards.css` enthält die gemeinsamen Kartenstile der Übersichtsseiten für Arcade und Netzwerktools.
- `markets/watchlist.js` liest die gemeinsame Watchlist und erzeugt die TradingView-Widgets.
- `tools/ipv4.js` prüft und konvertiert IPv4-Adressen. `tools/results.js` stellt die Ergebniszeilen der beiden Rechner dar.

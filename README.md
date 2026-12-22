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

## Seitenaufrufe

Jede Inhaltsseite bindet einmal `<script src="/dashboard/views.js" defer></script>` ein. Das Skript meldet pro geladenem Dokument einen Aufruf an `POST /api/views`. Der Abruf der Menüdatei durch das Layout führt kein Skript aus. Direktes Öffnen der Menüseite zählt als Aufruf. Erneutes Laden zählt erneut. Die Zahlen sind öffentlich und erfassen keine eindeutigen Personen.

`GET /api/views` liefert den Stand ohne Erhöhung. Der Cloudflare Worker speichert in einem SQLite-basierten Durable Object ausschließlich Gesamtzahl, Tageszahl, Kalendertag und Startdatum. Der Tag wechselt um Mitternacht in Europe/Berlin. Geblockte Skripte und fehlgeschlagene Anfragen können die Zahl senken, Bots und wiederholte Aufrufe können sie erhöhen.

Die statische Vorschau mit Python unterstützt den Zähler nicht. Für die komplette lokale Vorschau `npx wrangler dev` verwenden. Der lokale Zähler ist vom produktiven Zähler getrennt. Bei Änderungen am Deployment die Bindung `VIEWS`, den Klassennamen `ViewCounter` und die Migration in `wrangler.jsonc` beibehalten.

## Digitales Dashboard

Die Startseite verwendet `dashboard/grid.css`. Die Punktlandschaft in `dashboard/network.js` zeichnet das Netz und bewegte Impulse auf getrennten Canvas-Ebenen. Die Animation pausiert außerhalb des Sichtfelds und startet bei reduzierter Bewegung ausgeschaltet. Sonne und Mond folgen der lokalen Gerätezeit (7 bis 18 Uhr). Über die Wetterzeile lässt sich der Ort ändern.

Die Navigation wechselt bis 850 Pixel Breite an den unteren Rand. In `navigation.html` sind `data-short` für die Kurzform und `data-icon` für das Symbol optional. Die Suche (Strg oder Cmd + K) übernimmt die Navigation und zusätzliche Direktziele aus `layout.js`. Die Watchlist-Vorschau lädt jeweils einen der ersten drei Einträge.

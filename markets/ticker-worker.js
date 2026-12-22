// Source: https://github.com/adanos-software/free-ticker-database
/*
MIT License

Copyright (c) 2025 Adanos Software GmbH

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

// Only expose venues with an explicit TradingView mapping.
const venues = new Map([
  ...("NASDAQ NYSE AMEX XETR LSE EURONEXT BME SIX MIL TSX TSXV ASX TSE HKEX SSE SZSE KRX KOSDAQ BIST NZX JSE SGX TWSE TPEX SET IDX GPW OTC")
    .split(" ").map(code => [code, code]),
  ["XETRA", "XETR"], ["NYSE ARCA", "AMEX"], ["NYSE AMERICAN", "AMEX"],
  ["AMS", "EURONEXT"], ["PAR", "EURONEXT"], ["BRU", "EURONEXT"],
  ["BORSA ITALIANA", "MIL"], ["WSE", "GPW"], ["FSX", "FWB"],
  ["SWX", "SIX"], ["NSE_IN", "NSE"], ["BSE_IN", "BSE"], ["B3", "BMFBOVESPA"]
]);
const preferred = ["XETR", "EURONEXT", "NASDAQ", "NYSE", "AMEX", "LSE"];
const normalize = value => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ß", "ss");

// Quoted names may include commas and escaped double quotes.
function cells(line) {
  if (!line.includes('"')) return line.split(",");
  return Array.from(line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g),
    ([, value]) => value.startsWith('"') ? value.slice(1, -1).replaceAll('""', '"') : value);
}

async function loadIndex() {
  const response = await fetch("/api/listings", { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw Error("Listing download failed");
  const lines = (await response.text()).split(/\r?\n/);
  const header = lines.shift().split(",");
  const columns = ["ticker", "exchange", "name", "asset_type", "isin"].map(key => header.indexOf(key));
  if (columns.includes(-1)) throw Error("Unexpected listing columns");
  const rows = [];
  for (const line of lines) {
    const values = cells(line);
    const [raw, exchange, name, type, isin] = columns.map(i => values[i]);
    const venue = venues.get(exchange?.toUpperCase());
    if (!venue || !name || !["Stock", "ETF"].includes(type) || !/^[A-Z0-9._-]{1,24}$/.test(raw)) continue;
    let ticker = raw;
    if (venue === "HKEX") ticker = raw.replace(/^0+(?=\d)/, "");
    if (["NYSE", "NASDAQ", "TSX"].includes(venue)) ticker = raw.replace(/-([AB])$/, ".$1");
    const symbol = venue + ":" + ticker;
    const priority = preferred.indexOf(venue);
    rows.push({ symbol, ticker, name, type, isin, key: normalize(name),
      priority: priority < 0 ? preferred.length : priority });
  }
  if (!rows.length) throw Error("No mapped listings");
  return rows;
}

let index;
let latest;
self.onmessage = async ({ data: { id, query } }) => {
  latest = id;
  try {
    index ??= loadIndex();
    const rows = await index;
    if (id !== latest) return;
    const term = query.toUpperCase();
    const words = normalize(query).split(/\s+/);
    const matches = [];
    for (const row of rows) {
      const exact = row.ticker === term || row.symbol === term || row.isin === term;
      if (!exact && term.length === 1) continue;
      if (!exact && !row.ticker.startsWith(term) &&
          !words.every(word => row.key.includes(word) || row.ticker.includes(word.toUpperCase()) || row.symbol.startsWith(word.toUpperCase() + ":"))) continue;
      const rank = exact ? 0 : row.key.startsWith(words[0]) ? 1 : row.ticker.startsWith(term) ? 2 : 3;
      matches.push({ row, rank });
    }
    matches.sort((a, b) => a.rank - b.rank || a.row.priority - b.row.priority);
    const items = matches.slice(0, 40).map(({ row, rank }) => ({
      name: row.name, symbol: row.symbol, category: row.type === "ETF" ? "ETF" : "Aktie", rank
    }));
    self.postMessage({ id, items });
  } catch {
    index = undefined;
    if (latest === id) self.postMessage({ id, error: true });
  }
};

const button = document.getElementById("theme-toggle");

button.addEventListener("click", function() {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    button.textContent = "☀️ Light Mode";
  } else {
    button.textContent = "🌙 Dark Mode";
  }
});
function updateClock() {
  const now = new Date();

  const time = now.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const date = now.toLocaleDateString("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  document.getElementById("clock").textContent = time;
  document.getElementById("date").textContent = date;
}

updateClock();
setInterval(updateClock, 1000);
// Währungsrechner

const convertButton = document.getElementById("convert-button");

async function convertCurrency() {
  const amount = Number(document.getElementById("amount").value);
  const from = document.getElementById("from-currency").value;
  const to = document.getElementById("to-currency").value;

  const result = document.getElementById("conversion-result");
  const date = document.getElementById("exchange-date");

  if (!Number.isFinite(amount) || amount < 0 ||
      document.getElementById("amount").value.trim() === "") {
    result.textContent = "Bitte einen gültigen Betrag eingeben.";
    date.textContent = "";
    return;
  }

  const formatter = (value, currency) =>
    new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: currency
    }).format(value);

  if (from === to) {
    result.textContent = formatter(amount, to);
    date.textContent = "Keine Umrechnung erforderlich.";
    return;
  }

  result.textContent = "Wechselkurs wird geladen...";
  date.textContent = "";
  convertButton.disabled = true;

  try {
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rate/${from}/${to}`
    );

    if (!response.ok) {
      throw new Error("API-Fehler");
    }

    const data = await response.json();

    if (!Number.isFinite(data.rate) || data.rate <= 0) {
      throw new Error("Ungültiger Wechselkurs");
    }

    const converted = amount * data.rate;

    if (!Number.isFinite(converted)) {
      throw new Error("Betrag zu groß");
    }

    result.textContent = formatter(converted, to);

    date.textContent =
      `Kursdatum: ${data.date} | 1 ${from} = ${data.rate} ${to}`;

  } catch (error) {
    result.textContent = "Wechselkurs momentan nicht verfügbar.";
    date.textContent = "Bitte später erneut versuchen.";
    console.error(error);
  } finally {
    convertButton.disabled = false;
  }
}
// =====================================
// LIVE-WETTER
// =====================================

const weatherForm = document.getElementById("weather-form");
const weatherCity = document.getElementById("weather-city");
const weatherButton = document.getElementById("weather-button");
const weatherStatus = document.getElementById("weather-status");


// Wettercode in Text und Symbol umwandeln

function getWeatherInfo(code) {

  if (code === 0) return ["☀️", "Klarer Himmel"];

  if (code <= 3) return ["⛅", "Teilweise bewölkt"];

  if (code <= 48) return ["🌫️", "Nebel"];

  if (code <= 57) return ["🌦️", "Nieselregen"];

  if (code <= 67) return ["🌧️", "Regen"];

  if (code <= 77) return ["❄️", "Schnee"];

  if (code <= 82) return ["🌧️", "Regenschauer"];

  if (code <= 86) return ["🌨️", "Schneeschauer"];

  if (code >= 95) return ["⛈️", "Gewitter"];

  return ["🌤️", "Wetter"];
}


// Wetterdaten abrufen

async function loadWeather(city) {

  weatherStatus.textContent = "Wetterdaten werden geladen...";
  weatherButton.disabled = true;

  try {

    // Stadt in Koordinaten umwandeln

    const geoURL =
      "https://geocoding-api.open-meteo.com/v1/search" +
      "?name=" + encodeURIComponent(city) +
      "&count=1&language=de&format=json";

    const geoResponse = await fetch(geoURL);

    if (!geoResponse.ok) {
      throw new Error("Standortsuche fehlgeschlagen");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Stadt nicht gefunden");
    }

    const location = geoData.results[0];

    const latitude = location.latitude;
    const longitude = location.longitude;


    // Wetterdaten abrufen

    const weatherURL =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + latitude +
      "&longitude=" + longitude +
      "&current=temperature_2m,apparent_temperature," +
      "weather_code,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min" +
      "&timezone=auto&forecast_days=1";

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      throw new Error("Wetterabfrage fehlgeschlagen");
    }

    const data = await weatherResponse.json();

    const current = data.current;
    const daily = data.daily;

    if (!current || !daily) {
      throw new Error("Unvollständige Wetterdaten");
    }

    const [icon, description] =
      getWeatherInfo(current.weather_code);


    // Werte anzeigen

    document.getElementById("weather-icon").textContent =
      icon;

    document.getElementById("weather-temperature").textContent =
      current.temperature_2m + " °C";

    document.getElementById("weather-description").textContent =
      description;

    document.getElementById("weather-feels").textContent =
      current.apparent_temperature + " °C";

    document.getElementById("weather-wind").textContent =
      current.wind_speed_10m + " km/h";

    document.getElementById("weather-max").textContent =
      daily.temperature_2m_max[0] + " °C";

    document.getElementById("weather-min").textContent =
      daily.temperature_2m_min[0] + " °C";

    weatherStatus.textContent =
      "📍 " + location.name +
      ", " + location.country;


    // Standort speichern

    localStorage.setItem("weatherCity", city);

  } catch (error) {

    weatherStatus.textContent =
      "⚠️ " + error.message;

    console.error(error);

  } finally {

    weatherButton.disabled = false;

  }

}


// Suche über Button oder Enter

weatherForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const city = weatherCity.value.trim();

  if (city.length < 2) {
    weatherStatus.textContent =
      "Bitte einen gültigen Stadtnamen eingeben.";
    return;
  }

  loadWeather(city);

});


// Gespeicherten Standort laden

const savedCity = localStorage.getItem("weatherCity");

if (savedCity) {
  weatherCity.value = savedCity;
}

loadWeather(weatherCity.value.trim());

convertButton.addEventListener("click", convertCurrency);

convertCurrency();
// ==========================================
// FINANZMARKT-VORSCHAU
// ==========================================

const previewElement =
  document.getElementById("market-preview");

const previewStatus =
  document.getElementById("market-preview-status");


// Watchlist aus dem Browser laden

function getPreviewWatchlist() {

  try {

    const saved =
      localStorage.getItem("marketWatchlist");

    if (saved === null) {
      return ["bitcoin", "ethereum", "solana"];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return ["bitcoin", "ethereum", "solana"];
    }

    return [...new Set(
      parsed.filter(id => typeof id === "string")
    )].slice(0, 3);

  } catch (error) {

    return ["bitcoin", "ethereum", "solana"];

  }

}


// Euro formatieren

function formatPreviewPrice(value) {

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 1 ? 6 : 2
  }).format(value);

}


// Finanzmarkt-Vorschau laden

async function loadMarketPreview() {

  const watchlist = getPreviewWatchlist();

  previewElement.textContent =
    "Kursdaten werden geladen...";

  previewStatus.textContent = "";

  if (watchlist.length === 0) {

    previewElement.textContent =
      "Deine Watchlist ist noch leer.";

    return;
  }

  try {

    const url =
      "https://api.coingecko.com/api/v3/coins/markets" +
      "?vs_currency=eur" +
      "&ids=" + encodeURIComponent(watchlist.join(",")) +
      "&price_change_percentage=24h";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const coins = await response.json();

    if (!Array.isArray(coins)) {
      throw new Error("Ungültige API-Antwort");
    }

    previewElement.innerHTML = "";

    for (const id of watchlist) {

      const coin = coins.find(item => item.id === id);

      if (!coin) continue;

      const row = document.createElement("div");
      row.className = "preview-market";

      const name = document.createElement("div");
      name.className = "preview-market-name";
      name.textContent = coin.name;

      const values = document.createElement("div");

      const price = document.createElement("div");
      price.className = "preview-market-price";

      price.textContent =
        Number.isFinite(coin.current_price)
          ? formatPreviewPrice(coin.current_price)
          : "Kurs nicht verfügbar";

      const change = document.createElement("div");
      change.className = "preview-market-change";

      const percentage =
        coin.price_change_percentage_24h;

      if (Number.isFinite(percentage)) {

        change.textContent =
          (percentage >= 0 ? "+" : "") +
          percentage.toFixed(2) + " %";

        change.classList.add(
          percentage >= 0
            ? "preview-positive"
            : "preview-negative"
        );

      } else {

        change.textContent = "Keine Veränderungsdaten";

      }

      values.append(price, change);
      row.append(name, values);

      previewElement.appendChild(row);

    }

    if (!previewElement.children.length) {
      previewElement.textContent =
        "Keine Kursdaten verfügbar.";
    }

    previewStatus.textContent =
      "Stand: " +
      new Date().toLocaleTimeString("de-DE");

  } catch (error) {

    console.error(error);

    previewElement.textContent =
      "Kursdaten momentan nicht verfügbar.";

    previewStatus.textContent =
      "Bitte später erneut versuchen.";

  }

}


// Vorschau beim Öffnen laden

loadMarketPreview();

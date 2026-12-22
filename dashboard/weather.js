// =====================================
// LIVE-WETTER
// =====================================

const weatherForm = document.getElementById("weather-form");
const weatherCity = document.getElementById("weather-city");
const weatherButton = document.getElementById("weather-button");
const weatherStatus = document.getElementById("weather-status");

// Wettercode in Text und Symbol umwandeln

function getWeatherInfo(code) {

  if (code === 0) return ["sun", "Klarer Himmel"];

  if (code <= 3) return ["cloud", "Teilweise bewölkt"];

  if (code <= 48) return ["fog", "Nebel"];

  if (code <= 57) return ["rain", "Nieselregen"];

  if (code <= 67) return ["rain", "Regen"];

  if (code <= 77) return ["snow", "Schnee"];

  if (code <= 82) return ["rain", "Regenschauer"];

  if (code <= 86) return ["snow", "Schneeschauer"];

  if (code >= 95) return ["storm", "Gewitter"];

  return ["cloud", "Wetter"];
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

    document.getElementById("weather-icon").replaceChildren(siteIcon(icon));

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

    weatherStatus.replaceChildren(siteIcon("pin"), location.name + ", " + location.country);

    // Standort speichern

    document.querySelector("#place").lastChild.textContent = location.name;
    document.querySelector("#summary").textContent =
      current.temperature_2m + " °C · " + description + " · " + current.wind_speed_10m + " km/h";
    document.querySelector(".sky").dataset.weather = description;
    try { localStorage.setItem("weatherCity", city); } catch { /* Nur für diese Sitzung */ }

  } catch (error) {

    weatherStatus.replaceChildren(siteIcon("alert"), error.message);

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

document.querySelector("#forecast").onclick = () => document.querySelector("#weather").showModal();
let savedCity;
try { savedCity = localStorage.getItem("weatherCity"); } catch { /* Standardort verwenden */ }
document.querySelector("#place").lastChild.textContent = savedCity || weatherCity.value;

if (savedCity) {
  weatherCity.value = savedCity;
}

loadWeather(weatherCity.value.trim());

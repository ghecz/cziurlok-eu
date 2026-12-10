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

convertButton.addEventListener("click", convertCurrency);

convertCurrency();

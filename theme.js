// ==========================================
// GEMEINSAMER DARK / LIGHT MODE
// ==========================================

const themeButton = document.getElementById("theme-toggle");

// Gespeichertes Design laden
function loadTheme() {

  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "light") {
    document.body.classList.remove("dark");
  } else {
    document.body.classList.add("dark");
  }

  updateThemeButton();
}


// Button-Beschriftung aktualisieren
function updateThemeButton() {

  if (!themeButton) return;

  const isDark = document.body.classList.contains("dark");

  themeButton.textContent = isDark
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";

  themeButton.setAttribute("aria-pressed", String(isDark));
}


// Design wechseln
function toggleTheme() {

  const isDark = document.body.classList.toggle("dark");

  localStorage.setItem(
    "theme",
    isDark ? "dark" : "light"
  );

  updateThemeButton();
}


// Button verbinden
if (themeButton) {
  themeButton.addEventListener("click", toggleTheme);
}

// Beim Laden ausführen
loadTheme();

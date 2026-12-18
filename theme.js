const themeButton = document.getElementById("theme-toggle");

function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);

  if (themeButton) {
    themeButton.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    themeButton.setAttribute("aria-pressed", String(isDark));
  }
}

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    applyTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

applyTheme(localStorage.getItem("theme") !== "light");

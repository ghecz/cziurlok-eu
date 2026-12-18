const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("main-navigation");

if (menuToggle && navigation) {
  function setMenuOpen(isOpen) {
    navigation.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Menü schließen" : "Menü öffnen");
    menuToggle.textContent = isOpen ? "✕" : "☰";
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!navigation.classList.contains("open"));
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
}

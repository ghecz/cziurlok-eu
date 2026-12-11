// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("main-navigation");

if (menuToggle && navigation) {

  function closeMenu() {
    navigation.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menü öffnen");
    menuToggle.textContent = "☰";
  }

  menuToggle.addEventListener("click", function() {

    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Menü schließen" : "Menü öffnen"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";

  });

  // Menü nach Auswahl schließen
  navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", closeMenu);

  });

}

(() => {
  const header = document.querySelector(".header");
  const fallback = header.querySelector("a");
  const footer = document.querySelector("footer");
  const actions = document.createElement("div");
  actions.className = "header-actions";

  const logo = document.createElement("a");
  logo.href = "/";
  logo.className = "logo";
  logo.textContent = "◈ cziurlok.eu";
  header.prepend(logo);
  header.append(actions);

  function renderFooter(title = "Persönliches Webprojekt · Nur der BVB") {
    footer.textContent = `© ${new Date().getFullYear()} cziurlok.eu · ${title}`;
  }

  function setupTheme() {
    const button = document.createElement("button");
    button.id = "theme-toggle";
    button.type = "button";
    actions.append(button);

    function applyTheme(dark) {
      document.body.classList.toggle("dark", dark);
      button.textContent = dark ? "☀️ Light Mode" : "🌙 Dark Mode";
      button.setAttribute("aria-pressed", String(dark));
    }

    button.addEventListener("click", () => {
      const dark = !document.body.classList.contains("dark");
      applyTheme(dark);
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {
        // Bei gesperrtem Speicher gilt die Auswahl nur für diese Seite.
      }
    });

    try {
      applyTheme(localStorage.getItem("theme") !== "light");
    } catch {
      applyTheme(true);
    }
  }

  function setupMenu(navigation) {
    const button = document.createElement("button");
    button.id = "menu-toggle";
    button.type = "button";
    button.setAttribute("aria-controls", navigation.id);

    function setOpen(open) {
      navigation.classList.toggle("open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
      button.textContent = open ? "✕" : "☰";
    }

    setOpen(false);
    button.addEventListener("click", () => setOpen(!navigation.classList.contains("open")));
    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => setOpen(false));
    });
    actions.append(button);
  }

  // Der längste passende Pfad gewinnt, etwa /tools/dns/ vor /tools/.
  function activeLink(links) {
    const path = location.pathname.replace(/\/index\.html$/, "/");
    return links
      .filter(link => {
        const target = link.pathname;
        if (link.origin !== location.origin) return false;
        if (path === target) return true;
        if (target === "/" || !target.endsWith("/")) return false;
        return path === target.slice(0, -1) || path.startsWith(target);
      })
      .sort((a, b) => b.pathname.length - a.pathname.length)[0];
  }

  async function loadNavigation() {
    const response = await fetch(fallback.href, { cache: "no-cache" });
    if (!response.ok) throw new Error(`Navigation HTTP ${response.status}`);

    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    const navigation = page.getElementById("main-navigation");
    const links = Array.from(navigation?.querySelectorAll("a[href]") ?? []);
    if (!links.length) throw new Error("Navigation enthält keine Links.");

    navigation.classList.add("navigation");
    const active = activeLink(links);
    if (active) {
      active.classList.add("active");
      active.setAttribute("aria-current", "location");
      renderFooter(active.dataset.footer);
    }
    setupMenu(navigation);
    fallback.replaceWith(navigation);
  }

  renderFooter();
  setupTheme();
  loadNavigation().catch(error => {
    // Der direkte Link zur eigenständigen Navigationsseite bleibt erhalten.
    console.warn(error);
  });
})();

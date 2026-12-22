(() => {
  const header = document.querySelector(".header");
  const fallback = header.querySelector("a");
  const footer = document.querySelector("footer");
  const actions = document.createElement("div");
  actions.className = "header-actions";

  const logo = document.createElement("a");
  logo.href = "/";
  logo.className = "logo";
  logo.innerHTML = '<img src="/mark.svg" alt="" width="43" height="32">cziurlok.eu';
  header.prepend(logo);
  header.append(actions);

  function renderFooter(title = "Nur der BVB 💛") {
    const note = document.createElement("span");
    note.textContent = title;
    footer.replaceChildren(`© ${new Date().getFullYear()} cziurlok.eu`, note);
  }

  function setupTheme() {
    const button = document.createElement("button");
    button.id = "theme-toggle";
    button.type = "button";
    actions.append(button);

    function applyTheme(dark) {
      document.body.classList.toggle("dark", dark);
      button.replaceChildren(icon(dark ? "sun" : "moon"));
      button.setAttribute("aria-label", "Dunkles Design");
      button.title = dark ? "Helles Design" : "Dunkles Design";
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
      const theme = localStorage.getItem("theme");
      applyTheme(theme ? theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches);
    } catch {
      applyTheme(true);
    }
  }

  function icon(key) {
    const paths = {
      home: "M3 10 12 3l9 7v11H3Z M9 21v-8h6v8",
      chart: "M3 18l6-8 5 4 7-10m-6 0h6v6",
      tools: "M2 14h20v6H2zM6 17h1m3 0h1M5 10a10 10 0 0 1 14 0M8 6a6 6 0 0 1 8 0",
      game: "M7 6h10q4 0 5 11 0 6-6-1H8q-6 7-6 1Q3 6 7 6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1",
      search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
      sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
      moon: "M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z",
      calc: "M4 2h16v20H4zM8 6h8v3H8zM8 13h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1m4 0h.1",
      globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
      swap: "M2 7h19l-4-4M22 17H3l4 4",
      plug: "M8 2v6m8-6v6M5 8h14v3a7 7 0 0 1-14 0ZM12 18v4",
      eye: "M1 12Q12-4 23 12 12 28 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
      pin: "M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("icon");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[key] || paths.home);
    svg.append(path);
    return svg;
  }

  document.querySelectorAll("[data-icon]").forEach(el => el.prepend(icon(el.dataset.icon)));

  function setupSearch(links) {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Seitensuche");
    dialog.innerHTML = `<form method="dialog"><input autofocus type="search" placeholder="Seite oder Tool suchen" aria-label="Suche"><button aria-label="Schließen">×</button></form><div></div>`;
    document.body.append(dialog);
    const input = dialog.querySelector("input");
    const results = dialog.querySelector("div");
    const entries = links.map(a => [a.textContent.trim(), a.pathname]).concat([
      ["Subnetzrechner", "/tools/subnet/"], ["DNS-Lookup", "/tools/dns/"],
      ["IP-Konverter", "/tools/converter/"], ["Portsuche", "/tools/ports/"],
      ["Snake", "/games/snake/"], ["Währungsrechner", "/#waehrung"]
    ]);
    function filter() {
      results.replaceChildren();
      for (const [label, url] of entries) {
        if (!label.toLowerCase().includes(input.value.trim().toLowerCase())) continue;
        const link = document.createElement("a");
        link.href = url;
        link.textContent = label;
        link.onclick = () => dialog.close();
        results.append(link);
      }
      if (!results.childElementCount) results.textContent = "Keine Treffer";
    }
    const search = document.createElement("button");
    search.id = "search";
    search.setAttribute("aria-label", "Seitensuche");
    search.innerHTML = "<span>Suchen …</span><kbd>Ctrl K</kbd>";
    search.prepend(icon("search"));
    actions.prepend(search);
    search.onclick = () => {
      input.value = "";
      filter();
      dialog.showModal();
    };
    input.oninput = filter;
    input.onkeydown = event => {
      event.stopPropagation();
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        results.querySelector("a")?.click();
      }
    };
    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.click();
      }
    });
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
    setupSearch(links);
    for (const link of links) {
      const full = document.createElement("span");
      full.textContent = link.textContent.trim();
      const short = document.createElement("span");
      short.className = "short";
      short.textContent = link.dataset.short || full.textContent;
      link.replaceChildren(icon(link.dataset.icon), full, short);
    }
    fallback.replaceWith(navigation);
  }

  renderFooter();
  setupTheme();
  loadNavigation().catch(error => {
    // Der direkte Link zur eigenständigen Navigationsseite bleibt erhalten.
    console.warn(error);
  });
})();

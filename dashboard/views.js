(() => {
  const total = document.getElementById("views-total");
  const today = document.getElementById("views-today");
  const status = document.getElementById("views-status");

  async function recordView() {
    try {
      const response = await fetch("/api/views", {
        method: "POST",
        headers: { "X-Page-View": "1" },
        credentials: "omit",
        referrerPolicy: "origin",
        keepalive: true,
        signal: AbortSignal.timeout(8000)
      });
      if (!total) return;
      if (!response.ok) throw new Error("Zähler nicht verfügbar");

      const data = await response.json();
      if (!Number.isSafeInteger(data.total) || !Number.isSafeInteger(data.today) ||
          data.today < 1 || data.today > data.total || !data.since) {
        throw new Error("Ungültiger Zählerstand");
      }

      total.textContent = data.total.toLocaleString("de-DE");
      today.textContent = data.today.toLocaleString("de-DE");
      status.textContent = "Alle Seiten · seit " + data.since;
    } catch {
      // Kein erneutes POST, da der erste Versuch bereits gezählt haben kann.
      if (status) status.textContent = "Zähler momentan nicht verfügbar.";
    }
  }

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", recordView, { once: true });
  } else {
    recordView();
  }
})();

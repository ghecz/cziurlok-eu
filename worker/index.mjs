import { DurableObject } from "cloudflare:workers";

const berlinDay = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  dateStyle: "medium"
});

export class ViewCounter extends DurableObject {
  // Synchroner Zugriff auf einen einzigen Datensatz für die gesamte Domain.
  record(increment) {
    const day = berlinDay.format(new Date());
    const store = this.ctx.storage.kv;
    const previous = store.get("views");
    const views = {
      day,
      today: previous?.day === day ? previous.today : 0,
      total: previous?.total ?? 0,
      since: previous?.since ?? null
    };

    if (increment) {
      views.today++;
      views.total++;
      views.since ??= day;
      store.put("views", views);
    }
    return views;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/listings") {
      if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
      try {
        const source = await fetch("https://raw.githubusercontent.com/adanos-software/free-ticker-database/main/data/listings.csv", {
          cf: { cacheEverything: true, cacheTtlByStatus: { "200": 86400, "400-599": 0 } }
        });
        if (source.ok) return new Response(source.body, { headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=86400, stale-if-error=604800"
        } });
      } catch {
        // The local catalog remains usable when the upstream is unavailable.
      }
      return new Response(null, { status: 503 });
    }
    if (url.pathname !== "/api/views") return env.ASSETS.fetch(request);

    const increment = request.method === "POST";
    if (!increment && request.method !== "GET") {
      return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
    }

    const production = ["cziurlok.eu", "www.cziurlok.eu"].includes(url.hostname);
    const local = ["localhost", "127.0.0.1"].includes(url.hostname);
    if (!production && !local) return new Response(null, { status: 404 });

    if (increment && (request.headers.get("Origin") !== url.origin ||
        request.headers.get("X-Page-View") !== "1")) {
      return new Response(null, { status: 403 });
    }

    const counter = env.VIEWS.getByName(production ? "cziurlok.eu" : "local");
    const views = await counter.record(increment);
    return Response.json(views, { headers: { "Cache-Control": "no-store" } });
  }
};

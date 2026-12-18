import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const check = process.argv.includes("--check");
const titles = {
  "/": "Persönliches Webprojekt · Nur der BVB",
  "/tools/": "Network Engineer Toolkit",
  "/games/": "Personal Arcade"
};

function template(name) {
  const file = new URL(`templates/${name}.html`, root);
  return readFileSync(file, "utf8").trimEnd().replace(/^(?=.)/gm, "    ");
}

const header = template("header");
const footer = template("footer");

function insertBlock(html, name, content, path) {
  const start = `<!-- layout:${name} -->`;
  const end = `<!-- /layout:${name} -->`;
  const first = html.indexOf(start);
  const last = html.indexOf(end);
  if (first < 0 || last < first || first !== html.lastIndexOf(start) || last !== html.lastIndexOf(end)) {
    throw new Error(`Markierungen für ${name} in ${path} prüfen`);
  }
  return html.slice(0, first + start.length) + "\n" + content + "\n    " + html.slice(last);
}

function syncPage(path, section) {
  const file = new URL(path, root);
  const html = readFileSync(file, "utf8");
  const link = `href="${section}" class="nav-link"`;
  if (!header.includes(link)) throw new Error(`Menüeintrag fehlt für ${section}`);

  const activeHeader = header.replace(link, `href="${section}" class="nav-link active"`);
  const pageFooter = footer.replace("{{sectionTitle}}", titles[section] ?? titles["/"]);
  const withHeader = insertBlock(html, "header", activeHeader, path);
  const updated = insertBlock(withHeader, "footer", pageFooter, path);
  if (updated === html) return;
  console.log(path);
  if (check) process.exitCode = 1;
  else writeFileSync(file, updated);
}

// Unterseiten übernehmen den aktiven Menüpunkt ihres Bereichs.
function syncSection(path, section) {
  for (const entry of readdirSync(new URL(path, root), { withFileTypes: true })) {
    if (entry.isDirectory()) syncSection(path + entry.name + "/", section);
    if (entry.isFile() && entry.name === "index.html") syncPage(path + entry.name, section);
  }
}

syncPage("index.html", "/");
for (const section of ["markets", "tools", "games"]) {
  syncSection(section + "/", `/${section}/`);
}

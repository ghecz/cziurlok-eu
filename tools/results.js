// Gemeinsame Ausgabe für Subnetzrechner und IPv4-Konverter.
function renderResults(output, tool, rows) {
  output.replaceChildren();

  for (const [label, value] of rows) {
    const row = document.createElement("div");
    row.className = tool + "-result-row";

    const name = document.createElement("span");
    name.textContent = label;

    const result = document.createElement("strong");
    if (tool === "converter") result.className = "converter-result-value";
    result.textContent = value;

    row.append(name, result);
    output.appendChild(row);
  }
}

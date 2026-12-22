(() => {
  const amount = document.querySelector("#amount");
  const from = document.querySelector("#from-currency");
  const to = document.querySelector("#to-currency");
  const output = document.querySelector("#conversion-result");
  const info = document.querySelector("#exchange-date");
  const retry = document.querySelector("#convert-button");
  for (const code of ["EUR", "USD", "PLN", "GBP"]) {
    from.add(new Option(code, code));
    to.add(new Option(code, code));
  }
  to.value = "PLN";
  const format = new Intl.NumberFormat("de-DE", {minimumFractionDigits: 2, maximumFractionDigits: 2});
  let rate;
  let request;

  function calculate() {
    const value = amount.valueAsNumber * rate;
    output.value = Number.isFinite(value) && value >= 0 ? format.format(value) : "–";
    amount.setAttribute("aria-invalid", String(!amount.validity.valid));
  }

  async function loadRate() {
    request?.abort();
    request = new AbortController();
    const {signal} = request;
    retry.hidden = true;
    rate = undefined;
    calculate();
    if (from.value === to.value) {
      rate = 1;
      info.textContent = "Gleiche Währung";
      calculate();
      return;
    }
    info.textContent = "Wechselkurs wird geladen …";
    try {
      const response = await fetch("https://api.frankfurter.dev/v2/rate/" + from.value + "/" + to.value, {signal});
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (signal.aborted) return;
      if (!Number.isFinite(data.rate) || data.rate <= 0) throw new Error();
      rate = data.rate;
      info.textContent = `1 ${from.value} = ${rate.toLocaleString("de-DE", {maximumFractionDigits: 6})} ${to.value} · ${data.date}`;
      calculate();
    } catch {
      if (signal.aborted) return;
      info.textContent = "Wechselkurs nicht verfügbar.";
      retry.hidden = false;
    }
  }

  document.querySelector("#swap").onclick = () => {
    [from.value, to.value] = [to.value, from.value];
    loadRate();
  };
  from.onchange = to.onchange = retry.onclick = loadRate;
  amount.oninput = calculate;
  loadRate();
})();

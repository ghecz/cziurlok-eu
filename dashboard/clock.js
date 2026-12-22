// ==========================================
// LIVE-UHR
// ==========================================

function updateClock() {
  const now = new Date();

  const time = now.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const date = now.toLocaleDateString("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  document.getElementById("clock").textContent = time.slice(0,5);
  document.getElementById("seconds").textContent = time.slice(-2);
  document.querySelector(".sky").classList.toggle("night", now.getHours() < 7 || now.getHours() >= 18);
  document.getElementById("date").textContent = date;
}

updateClock();
setInterval(updateClock, 1000);

const API = "http://localhost:8000";

let dyslexicEnabled = false;
let ttsEnabled = false;
let energyChart, forecastChart;
function enableDyslexicFont() {
  dyslexicEnabled = !dyslexicEnabled;

  if (dyslexicEnabled) {
    document.body.classList.add("dyslexic");
  } else {
    document.body.classList.remove("dyslexic");
  }

  document.getElementById("toggleFont").textContent =
    dyslexicEnabled ? "Шрифт: включен" : "Шрифт для дислексии";
}
function speak(text) {
  if (!ttsEnabled) return;
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ru-RU";
  u.rate = 1.0;
  window.speechSynthesis.speak(u);
}

function toggleTTS() {
  ttsEnabled = !ttsEnabled;
  document.getElementById("toggleTTS").textContent = ttsEnabled ? "Озвучка: вкл" : "Озвучка: выкл";
  speak(ttsEnabled ? "Озвучка включена" : "Озвучка выключена");
}

function makeLineChart(canvasId, labels, data, title) {
  const ctx = document.getElementById(canvasId);
  return new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: title,
        data,
        tension: 0.25,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      },
      scales: {
        x: { ticks: { maxTicksLimit: 8 } }
      }
    }
  });
}

async function loadLatestEnergy() {
  const res = await fetch(`${API}/energy/latest`);
  if (!res.ok) throw new Error("energy/latest failed");
  return res.json();
}

async function loadForecast(hours = 24) {
  const res = await fetch(`${API}/forecast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hours })
  });
  if (!res.ok) throw new Error("forecast failed");
  return res.json();
}

async function loadRecommendations(current_kw, hour) {
  const res = await fetch(`${API}/recommendations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ current_kw, hour })
  });
  if (!res.ok) throw new Error("recommendations failed");
  return res.json();
}

async function loadLeaderboard() {
  const res = await fetch(`${API}/leaderboard`);
  if (!res.ok) throw new Error("leaderboard failed");
  return res.json();
}

function renderRecommendations(recos) {
  const ul = document.getElementById("recoList");
  ul.innerHTML = "";
  recos.forEach(r => {
    const li = document.createElement("li");
    li.textContent = r;
    ul.appendChild(li);
  });
}

function renderLeaderboard(rows) {
  const tb = document.getElementById("leaderboardBody");
  tb.innerHTML = "";
  rows.slice(0, 10).forEach((r, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${r.class}</td>
      <td>${r.points}</td>
      <td>${r.saved_kwh}</td>
    `;
    tb.appendChild(tr);
  });
}

function calcSummary(values) {
  const last = values[values.length - 1];
  const avg = values.reduce((a,b)=>a+b,0) / values.length;
  const max = Math.max(...values);
  return { last, avg, max };
}
async function init() {
  try {
    const latest = await loadLatestEnergy();
    const values = latest.values_kw;
    const { last, avg, max } = calcSummary(values);

    const now = new Date();
    const hour = now.getHours();

    document.getElementById("summary").textContent =
      `Сейчас: ${last.toFixed(1)} kW • Среднее(72ч): ${avg.toFixed(1)} kW • Пик(72ч): ${max.toFixed(1)} kW`;

    const energyLabels = latest.timestamps.map(t => t.slice(11, 16));
    energyChart?.destroy();
    energyChart = makeLineChart("energyChart", energyLabels, values, "kW (последние 72 часа)");

    const fc = await loadForecast(24);
    const fcLabels = fc.timestamps.map(t => t.slice(11, 16));
    forecastChart?.destroy();
    forecastChart = makeLineChart("forecastChart", fcLabels, fc.forecast_kw, "kW (прогноз 24ч)");

    const rec = await loadRecommendations(last, hour);
    renderRecommendations(rec.recommendations);

    const lb = await loadLeaderboard();
    renderLeaderboard(lb.rows);
    speak(`Текущее потребление ${last.toFixed(0)} киловатт. Показаны рекомендации и рейтинг классов.`);

    document.getElementById("readRecos").onclick = () => {
      const text = rec.recommendations.join(". ");
      speak(text);
    };

  } catch (e) {
    document.getElementById("summary").textContent =
      "Ошибка загрузки. Проверь, запущен ли backend на localhost:8000.";
    console.error(e);
  }
}

document.getElementById("toggleFont").addEventListener("click", enableDyslexicFont);
document.getElementById("toggleTTS").addEventListener("click", toggleTTS);

init();
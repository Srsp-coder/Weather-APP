const apiKey = "27dbddea8d63d0fc43b3c30d32c4168c";

async function searchCity() {
  const city = document.getElementById("cityInput").value;
  if (!city) return;

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found.");
    const data = await response.json();
    displayForecast(data);
  } catch (err) {
    document.getElementById("weatherResult").innerHTML = `<p style="color:red;">${err.message}</p>`;
  }
}

function displayForecast(data) {
  const weatherResult = document.getElementById("weatherResult");
  weatherResult.innerHTML = "";

  const forecastsByDay = {};
  data.list.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    if (!forecastsByDay[date]) forecastsByDay[date] = [];
    forecastsByDay[date].push(item);
  });

  const days = Object.keys(forecastsByDay);
  const today = days[0];

  // Today
  const todayDiv = document.createElement("div");
  todayDiv.className = "forecast-today";
  todayDiv.innerHTML = `<h2>Today - ${today}</h2>` + getHourlyHTML(forecastsByDay[today]);
  weatherResult.appendChild(todayDiv);
  drawGraph(forecastsByDay[today], todayDiv);

  // Other days
  const grid = document.createElement("div");
  grid.className = "forecast-grid";

  days.slice(1).forEach((day) => {
    const card = document.createElement("div");
    card.className = "forecast-card";

    const weatherIcon = forecastsByDay[day][0].weather[0].icon;
    const avgTemp = (
      forecastsByDay[day].reduce((sum, item) => sum + item.main.temp, 0) /
      forecastsByDay[day].length
    ).toFixed(1);

    card.innerHTML = `
      <strong>${day}</strong><br/>
      <img src="https://openweathermap.org/img/wn/${weatherIcon}@2x.png" alt="icon"><br/>
      ${avgTemp}°C
    `;

    card.onclick = () => toggleHourly(card, forecastsByDay[day], day);
    grid.appendChild(card);
  });

  weatherResult.appendChild(grid);
}

function getHourlyHTML(hourlyData) {
  let html = `<div class="hourly-forecast"><h4>Hourly Forecast</h4>`;
  hourlyData.forEach((item) => {
    const time = item.dt_txt.split(" ")[1].slice(0, 5);
    const icon = item.weather[0].icon;
    html += `
      <div class="hourly-entry">
        <div style="display:flex;align-items:center;">
          <img src="https://openweathermap.org/img/wn/${icon}.png" alt="icon">
          ${time}
        </div>
        <div class="temp-badge">${item.main.temp}°C</div>
      </div>
    `;
  });
  html += `</div><canvas height="200"></canvas>`;
  return html;
}


function toggleHourly(card, data) {
  const existing = card.querySelector(".hourly-forecast");
  if (existing) {
    existing.remove();
    const canvas = card.querySelector("canvas");
    if (canvas) canvas.remove();
    return;
  }

  const hourly = document.createElement("div");
  hourly.innerHTML = getHourlyHTML(data);
  card.appendChild(hourly);
  drawGraph(data, card);
}

function drawGraph(data, container) {
  const canvas = container.querySelector("canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const labels = data.map((item) => item.dt_txt.split(" ")[1].slice(0, 5));
  const temps = data.map((item) => item.main.temp);

  new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature (°C)",
        data: temps,
        borderColor: "#0077b6",
        backgroundColor: "rgba(0, 119, 182, 0.15)",
        fill: true,
        tension: 0.4,
        pointRadius: 3,
      }]
    },
    options: {
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (val) => `${val}°C`,
          }
        }
      }
    }
  });
}

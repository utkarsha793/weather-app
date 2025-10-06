const API_KEY = "9c0bc151c6b9d9ca01b13a1539140c48";

const state = {
  city: "",
  data: null,
  forecast: [],
  loading: false,
  error: "",
};

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMsg = document.getElementById("errorMsg");
const loader = document.getElementById("loader");
const card = document.getElementById("weatherCard");
const forecastEl = document.getElementById("forecast");
const forecastList = document.getElementById("forecastList");
const messageEl = document.getElementById("weatherMessage");

// --- 🧠 Load last searched city on startup ---
window.addEventListener("load", () => {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    cityInput.value = lastCity;
    fetchWeather(lastCity);
  }
});

// --- 🔍 Search button ---
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) {
    fetchWeather(city);
  } else {
    showError("Please enter a city name");
  }
});

// --- 🌤️ Fetch weather data ---
async function fetchWeather(city) {
  setState({ loading: true, error: "", city });
  showLoader(true);
  showCard(false);
  showForecast(false);
  messageEl.classList.add("hidden");

  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      ),
      fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
      ),
    ]);

    if (!weatherRes.ok) throw new Error("City not found!");

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    setState({
      data: weatherData,
      forecast: forecastData.list.filter((_, i) => i % 8 === 0),
      loading: false,
    });

    // 💾 Save last searched city
    localStorage.setItem("lastCity", city);

    renderWeather();
    renderForecast();
  } catch (err) {
    showError(err.message || "Something went wrong!");
  } finally {
    showLoader(false);
  }
}

// --- 🖼️ Render current weather ---
function renderWeather() {
  if (!state.data) return;

  const { name, main, weather, sys } = state.data;

  document.getElementById("cityName").textContent = `${name}, ${sys.country}`;
  document.getElementById("date").textContent = new Date().toLocaleString();
  document.getElementById("temperature").textContent = `${Math.round(
    main.temp
  )}°C`;
  document.getElementById("condition").textContent = weather[0].main;
  document.getElementById("humidity").textContent = `💧 Humidity: ${
    main.humidity
  }%`;

  // --- 💬 Auto weather message ---
  const condition = weather[0].main.toLowerCase();
  let message = "🌤️ Enjoy your day!";
  if (condition.includes("sun") || condition.includes("clear"))
    message = "☀️ It's hot and sunny — stay hydrated!";
  else if (condition.includes("cloud"))
    message = "☁️ It's cloudy — maybe a calm day!";
  else if (
    condition.includes("rain") ||
    condition.includes("drizzle") ||
    condition.includes("thunderstorm")
  )
    message = "🌧️ It's rainy — grab your umbrella!";
  else if (condition.includes("snow"))
    message = "❄️ It's snowing — stay warm!";
  else if (condition.includes("mist") || condition.includes("fog"))
    message = "🌫️ It's misty — drive carefully!";

  messageEl.textContent = message;
  messageEl.classList.remove("hidden");

  showCard(true);
}

// --- 🗓️ Render 5-day forecast ---
function renderForecast() {
  if (!state.forecast.length) return;
  forecastList.innerHTML = "";

  state.forecast.forEach((item) => {
    const date = new Date(item.dt_txt);
    const icon = item.weather[0].icon;
    const temp = Math.round(item.main.temp);
    const desc = item.weather[0].main;

    const div = document.createElement("div");
    div.classList.add("forecast-item");
    div.innerHTML = `
      <p>${date.toLocaleDateString()}</p>
      <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}" />
      <p>${temp}°C</p>
      <small>${desc}</small>
    `;
    forecastList.appendChild(div);
  });

  showForecast(true);
}

// --- Helpers ---
function setState(newState) {
  Object.assign(state, newState);
}

function showLoader(show) {
  loader.classList.toggle("hidden", !show);
}

function showCard(show) {
  card.classList.toggle("hidden", !show);
}

function showForecast(show) {
  forecastEl.classList.toggle("hidden", !show);
}

function showError(msg) {
  errorMsg.textContent = msg;
  showLoader(false);
  showCard(false);
  showForecast(false);
  messageEl.classList.add("hidden");
}

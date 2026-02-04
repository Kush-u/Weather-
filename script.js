const API_KEY = "c7236d36debb4636a18170654262201";

const $ = (s) => document.querySelector(s);

const input = $("#city-input");
const button = $("#search");
const geoBtn = $("#geo");
const toggleBtn = $("#unit-toggle");

const tempValue = $(".temp-value");
const tempUnit = $(".temp-unit");
const cityEl = $(".location");
const timeEl = $(".time");
const dayEl = $(".day");
const dateEl = $(".date");
const conditionEl = $(".condition");
const iconEl = $(".weather-status img");

let unit = "C";

const setText = (el, text) => el && (el.textContent = text);

function setIcon(src, alt) {
  if (!iconEl || !src) return;
  iconEl.src = src.startsWith("//") ? `https:${src}` : src;
  iconEl.alt = alt || "weather icon";
}

function formatLocalTime(localtime) {
  if (!localtime) return null;
  const [d, t] = localtime.split(" ");
  if (!d || !t) return null;
  const dateObj = new Date(`${d}T${t}`);
  return { datePart: d, dateObj };
}

function setTheme(isDay) {
  const theme = isDay ? "day" : "night";
  document.body.dataset.theme = theme;
}

async function fetchWeather(query) {
  const url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(
    query
  )}&aqi=no`;

  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok) throw new Error(data?.message || "Unable to fetch weather.");
  return data;
}

function updateDetails(data) {
  const current = data.current;

  const temp = unit === "C" ? current.temp_c : current.temp_f;

  setText(tempValue, temp.toFixed(1));
  setText(tempUnit, unit);

  setText(cityEl, data.location?.name || "");
  setText(conditionEl, current.condition?.text || "");
  setIcon(current.condition?.icon, current.condition?.text);

  const localtime = data.location?.localtime;
  const parsed = formatLocalTime(localtime);
  if (parsed) {
    setText(
      timeEl,
      parsed.dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
    setText(dayEl, parsed.dateObj.toLocaleDateString([], { weekday: "long" }));
    setText(dateEl, parsed.datePart);
  }

  setTheme(current.is_day === 1);
}

async function search(query) {
  const city = (query || input?.value || "").trim();
  if (!city) return;

  try {
    const data = await fetchWeather(city);
    updateDetails(data);
  } catch (err) {
    setText(conditionEl, err?.message || "City not found");
  }
}

function useGeo() {
  if (!navigator.geolocation) {
    setText(conditionEl, "Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const query = `${pos.coords.latitude},${pos.coords.longitude}`;
      search(query);
    },
    () => setText(conditionEl, "Location permission denied")
  );
}

function toggleUnit() {
  unit = unit === "C" ? "F" : "C";
  if (toggleBtn) toggleBtn.textContent = unit === "C" ? "Switch to F" : "Switch to C";
  if (input?.value) search(input.value);
}

button?.addEventListener("click", () => search());
input?.addEventListener("keydown", (e) => e.key === "Enter" && search());
geoBtn?.addEventListener("click", useGeo);
toggleBtn?.addEventListener("click", toggleUnit);

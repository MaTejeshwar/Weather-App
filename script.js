let apiKey = ""; // Will be populated from the .env file

async function loadApiKey() {
  try {
    const res = await fetch('.env');
    if (res.ok) {
      const text = await res.text();
      const lines = text.split('\n');
      for (let line of lines) {
        line = line.trim();
        if (line.startsWith('OPENWEATHER_API_KEY=')) {
          const extractedKey = line.split('=')[1].trim().replace(/^["']|["']$/g, '');
          if (extractedKey) apiKey = extractedKey;
        }
      }
    }
  } catch (error) {
    console.warn("Could not load .env file directly. Using default key fallback.", error);
  }
}

// Ensure the API Key loads before initialization
loadApiKey();

let recentSearches = JSON.parse(localStorage.getItem("recentSearches") || "[]");

function renderRecentSearches() {
  const container = document.getElementById("recentSearches");
  if (!container) return;
  if (recentSearches.length === 0) {
    container.style.display = "none";
    return;
  }
  container.style.display = "flex";
  container.innerHTML = recentSearches
    .map(city => `<span class="search-tag" onclick="searchFromTag('${city.replace(/'/g, "\\'")}')">🕒 ${city}</span>`)
    .join("");
}

function searchFromTag(city) {
  document.getElementById("cityInput").value = city;
  getWeather();
}

function addRecentSearch(city) {
  if (!city) return;
  recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
  recentSearches.unshift(city);
  if (recentSearches.length > 5) recentSearches.pop();
  localStorage.setItem("recentSearches", JSON.stringify(recentSearches));
  renderRecentSearches();
}

// Render initially when the DOM loads
document.addEventListener("DOMContentLoaded", () => {
  renderRecentSearches();
});

function getGeoWeather() {
  const resultDiv = document.getElementById("result");
  const loading = document.getElementById("loading");

  if (!navigator.geolocation) {
    resultDiv.innerHTML = `
      <div class="error-message">
        ⚠️ Geolocation is not supported by your browser.
      </div>
    `;
    return;
  }

  resultDiv.innerHTML = "";
  loading.style.display = "block";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

      fetch(url)
        .then(response => {
          loading.style.display = "none";
          if (!response.ok) {
            throw new Error("Unable to retrieve weather for your location.");
          }
          return response.json();
        })
        .then(data => {
          renderWeatherData(data);
          if (data && data.name) addRecentSearch(data.name);
        })
        .catch(error => {
          loading.style.display = "none";
          resultDiv.innerHTML = `
            <div class="error-message">
              ❌ ${error.message}
            </div>
          `;
        });
    },
    (error) => {
      loading.style.display = "none";
      resultDiv.innerHTML = `
        <div class="error-message">
          ⚠️ Location access denied or unavailable.
        </div>
      `;
    }
  );
}

function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  const resultDiv = document.getElementById("result");
  const loading = document.getElementById("loading");

  if (!city) {
    resultDiv.innerHTML = `
      <div class="error-message">
        ⚠️ Please enter a city name to search.
      </div>
    `;
    return;
  }

  resultDiv.innerHTML = "";
  loading.style.display = "block";

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      loading.style.display = "none";
      if (!response.ok) {
        throw new Error("City not found. Please try again with a valid name.");
      }
      return response.json();
    })
    .then(data => {
      renderWeatherData(data);
      if (data && data.name) addRecentSearch(data.name);
    })
    .catch(error => {
      loading.style.display = "none";
      resultDiv.innerHTML = `
        <div class="error-message">
          ❌ ${error.message}
        </div>
      `;
    });
}

function renderWeatherData(data) {
  const resultDiv = document.getElementById("result");
  const temp = Math.round(data.main.temp);
  const desc = data.weather[0].description;
  const feels = Math.round(data.main.feels_like);
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;
  const pressure = data.main.pressure;
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  const cityName = data.name;
  const countryCode = data.sys.country;

  // Visual highlights: dynamic colors depending on hot/cold conditions
  let tempColorClass = "temp-normal";
  if (temp >= 28) tempColorClass = "temp-hot";
  else if (temp <= 12) tempColorClass = "temp-cold";

  resultDiv.innerHTML = `
    <div class="weather-info">
      <h2 class="city-name">📍 ${cityName}, ${countryCode}</h2>
      <div class="weather-meta">${desc}</div>
      
      <div class="temp-container">
        <img class="temp-icon" src="${iconUrl}" alt="${desc}">
        <span class="temperature ${tempColorClass}">${temp}°C</span>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">💨 Wind Speed</div>
          <div class="metric-value">${windSpeed} m/s</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">💧 Humidity</div>
          <div class="metric-value">${humidity}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">🧊 Feels Like</div>
          <div class="metric-value">${feels}°C</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">⏲️ Pressure</div>
          <div class="metric-value">${pressure} hPa</div>
        </div>
      </div>
    </div>
  `;
}

// Add Enter keyboard support on text input
document.getElementById("cityInput").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    getWeather();
  }
});

// Advanced Theme Manager with Persistence
const body = document.body;
const toggleBtn = document.getElementById("darkToggle");

function setTheme(theme) {
  if (theme === "dark") {
    body.classList.add("dark-mode");
    toggleBtn.textContent = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    body.classList.remove("dark-mode");
    toggleBtn.textContent = "🌙";
    localStorage.setItem("theme", "light");
  }
}

// Detect and load stored or preferred color scheme
const storedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

if (storedTheme) {
  setTheme(storedTheme);
} else if (prefersDark) {
  setTheme("dark");
}

toggleBtn.addEventListener("click", () => {
  if (body.classList.contains("dark-mode")) {
    setTheme("light");
    if (window.updateThreeTheme) window.updateThreeTheme("light");
  } else {
    setTheme("dark");
    if (window.updateThreeTheme) window.updateThreeTheme("dark");
  }
});

// 🚀 Immersive 3D Three.js Background Visuals & Parallax
(function() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 35;

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Dynamic particle colors tailored for Light/Dark modes
  let particleColor = body.classList.contains('dark-mode') ? 0x94a3b8 : 0x3b82f6;

  // Star Particles Creation
  const starsGeometry = new THREE.BufferGeometry();
  const starsCount = 450;
  const positions = new Float32Array(starsCount * 3);

  for(let i = 0; i < starsCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 80;
  }

  starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  let starsMaterial = new THREE.PointsMaterial({
    color: particleColor,
    size: 0.28,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6
  });

  const starField = new THREE.Points(starsGeometry, starsMaterial);
  scene.add(starField);

  // 3D Orbital Rings Configuration
  const torusGeometry = new THREE.TorusGeometry(12, 0.08, 16, 100);
  const torusMaterial = new THREE.MeshBasicMaterial({ color: particleColor, transparent: true, opacity: 0.18 });
  const torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
  torusMesh.rotation.x = Math.PI / 2.5;
  scene.add(torusMesh);

  const torusGeometry2 = new THREE.TorusGeometry(16, 0.05, 12, 100);
  const torusMaterial2 = new THREE.MeshBasicMaterial({ color: particleColor, transparent: true, opacity: 0.1 });
  const torusMesh2 = new THREE.Mesh(torusGeometry2, torusMaterial2);
  torusMesh2.rotation.x = Math.PI / 1.8;
  torusMesh2.rotation.y = Math.PI / 6;
  scene.add(torusMesh2);

  // Mouse Movement Parallax Setup
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    
    // Smooth 3D tilt on the weather card itself
    const card = document.querySelector('.container');
    if (card) {
      const tiltX = mouseY * 8;
      const tiltY = mouseX * -8;
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }
  });

  // Resize Handling
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Theme Updates Integration
  window.updateThreeTheme = (theme) => {
    const color = theme === 'dark' ? 0x94a3b8 : 0x3b82f6;
    starsMaterial.color.setHex(color);
    torusMaterial.color.setHex(color);
    torusMaterial2.color.setHex(color);
    starsMaterial.opacity = theme === 'dark' ? 0.6 : 0.4;
  };

  // Animation Loop
  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Rotations & Orbit Dynamics
    starField.rotation.y = elapsedTime * 0.02;
    starField.rotation.x = elapsedTime * 0.005;

    torusMesh.rotation.z = elapsedTime * 0.05;
    torusMesh2.rotation.z = elapsedTime * -0.03;

    // Smooth Mouse Camera Parallax
    camera.position.x += (mouseX * 15 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 15 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  };

  animate();
})();


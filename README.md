# 🌤️ Weather Aura

A beautiful, premium weather forecast application featuring dynamic aesthetics, automatic theme switching, glassmorphism design, and real-time accurate weather metrics from OpenWeatherMap.

![Weather Aura](https://raw.githubusercontent.com/FortAwesome/Font-Awesome/6.x/svgs/solid/sun.svg)

## ✨ Features

- **Modern Glassmorphism Design**: Sleek, vibrant, and interactive user interface.
- **Enhanced Forecast Metrics**: View high-resolution temperatures, humidity, wind speeds, "feels like" metrics, and atmospheric pressure.
- **Persistent Dark Mode**: Fixed theme toggling system that respects system preferences and remembers user choices across visits.
- **Micro-Animations & Smooth Transitions**: Smooth loading spinners, error messages, float effects, and data animations.
- **Secure Configuration**: Separation of concerns using `.env` file for private API keys.

---

## 🛠️ Getting Started

### 1. Prerequisites
You need a valid OpenWeatherMap API key.
- Create a free account at [OpenWeatherMap](https://openweathermap.org/).
- Generate or fetch your unique API key.

### 2. Configure Environment
1. In the root directory, create or edit the `.env` file.
2. Add your OpenWeatherMap API key:
   ```env
   OPENWEATHER_API_KEY=your_actual_key_here
   ```

### 3. Running Locally

Since this is a vanilla frontend application with no external build processes, you can view it directly in your web browser or run it with any of the following tools:

#### Using Live Server (VS Code Extension)
Right-click `index.html` and choose **"Open with Live Server"**.

#### Using Python
In your terminal inside the root folder, run:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your web browser.

#### Using Node.js
If you have Node.js installed, you can use:
```bash
npx live-server
```

---

## 🏗️ Technology Stack

- **HTML5**: Semantic document structure for enhanced accessibility and performance.
- **Vanilla CSS**: Clean, responsive, glassmorphic styles with CSS variables.
- **Vanilla JavaScript (ES6+)**: High-performance DOM manipulation, fetch integration, asynchronous API loading, and local-storage persistence.

// =====================================================
// WEATHER APP - app.js
//
// HOW TO USE YOUR REAL API KEY:
//   1. Go to https://openweathermap.org → sign up free
//   2. Go to API Keys tab → copy your key
//   3. Paste it below replacing 'YOUR_API_KEY_HERE'
//   4. Set USE_MOCK_DATA = false
//
// NOTE: New API keys take up to 2 hours to activate!
//       Use mock data mode to test the UI while waiting.
// =====================================================

const API_KEY       = 'YOUR_API_KEY_HERE'  // ← paste your key here
const BASE_URL      = 'https://api.openweathermap.org/data/2.5'
const USE_MOCK_DATA = true  // ← change to false once your key works


// =====================================================
// MOCK DATA
// Fake weather data so you can test the full UI
// while waiting for your API key to activate
// =====================================================
const MOCK_CURRENT = {
  name: 'Kathmandu',
  sys:  { country: 'NP', sunrise: 1710380000, sunset: 1710423000 },
  main: { temp: 22, feels_like: 20, humidity: 58 },
  weather: [{ main: 'Clear', description: 'clear sky' }],
  wind: { speed: 3.2 },
  visibility: 9000,
}

const MOCK_FORECAST = {
  list: [
    { dt: 1710388800, dt_txt: '2024-03-14 12:00:00', main: { temp: 22, temp_max: 24, temp_min: 17 }, weather: [{ main: 'Clear',  description: 'clear sky'     }] },
    { dt: 1710475200, dt_txt: '2024-03-15 12:00:00', main: { temp: 19, temp_max: 21, temp_min: 15 }, weather: [{ main: 'Clouds', description: 'few clouds'     }] },
    { dt: 1710561600, dt_txt: '2024-03-16 12:00:00', main: { temp: 16, temp_max: 18, temp_min: 13 }, weather: [{ main: 'Rain',   description: 'light rain'      }] },
    { dt: 1710648000, dt_txt: '2024-03-17 12:00:00', main: { temp: 14, temp_max: 16, temp_min: 11 }, weather: [{ main: 'Rain',   description: 'moderate rain'   }] },
    { dt: 1710734400, dt_txt: '2024-03-18 12:00:00', main: { temp: 20, temp_max: 23, temp_min: 16 }, weather: [{ main: 'Clear',  description: 'sunny intervals' }] },
  ],
}


// =====================================================
// GET DOM ELEMENTS
// Store references to all the HTML elements we need
// =====================================================
const cityInput      = document.getElementById('cityInput')
const searchBtn      = document.getElementById('searchBtn')
const errorMsg       = document.getElementById('errorMsg')
const loadingSpinner = document.getElementById('loadingSpinner')
const weatherResults = document.getElementById('weatherResults')
const welcomeMsg     = document.getElementById('welcomeMsg')

const cityNameEl     = document.getElementById('cityName')
const countryFlagEl  = document.getElementById('countryFlag')
const countryNameEl  = document.getElementById('countryName')
const currentDateEl  = document.getElementById('currentDate')
const weatherIconEl  = document.getElementById('weatherIcon')
const temperatureEl  = document.getElementById('temperature')
const weatherDescEl  = document.getElementById('weatherDesc')
const feelsLikeEl    = document.getElementById('feelsLike')
const humidityEl     = document.getElementById('humidity')
const windSpeedEl    = document.getElementById('windSpeed')
const visibilityEl   = document.getElementById('visibility')
const sunriseEl      = document.getElementById('sunrise')
const sunsetEl       = document.getElementById('sunset')
const forecastCards  = document.getElementById('forecastCards')


// =====================================================
// EVENT LISTENERS
// Listen for user actions and call the right function
// =====================================================

// When user clicks the Search button
searchBtn.addEventListener('click', function () {
  handleSearch()
})

// When user presses Enter key inside the input
cityInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') handleSearch()
})

// When user clicks any quick city button (London, Tokyo etc.)
document.addEventListener('click', function (event) {
  if (event.target.classList.contains('quick-btn')) {
    cityInput.value = event.target.getAttribute('data-city')
    handleSearch()
  }
})


// =====================================================
// HANDLE SEARCH
// Validates the input then decides which mode to use
// =====================================================
function handleSearch() {
  const cityName = cityInput.value.trim()

  // Don't search if input is empty
  if (cityName === '') {
    showError('Please enter a city name.')
    return
  }

  // Use mock data if API key is not ready yet
  if (USE_MOCK_DATA) {
    showMockWeather(cityName)
  } else {
    getWeather(cityName)
  }
}


// =====================================================
// MOCK MODE - Show fake data for testing
// Simulates a real API call with a short delay
// =====================================================
function showMockWeather(cityName) {
  showLoading()

  // Wait 600ms to simulate a real network request
  setTimeout(function () {

    // Use mock data but swap in whatever city name the user typed
    const fakeCurrentData = { ...MOCK_CURRENT, name: cityName }

    displayCurrentWeather(fakeCurrentData)
    displayForecast(MOCK_FORECAST)
    showResults()
    showMockBanner()

  }, 600)
}

// Shows a yellow notice bar at the top of the results
// so the user knows they are seeing demo data
function showMockBanner() {
  // Remove old banner first so we don't get duplicates
  const existing = document.getElementById('mockBanner')
  if (existing) existing.remove()

  const banner       = document.createElement('div')
  banner.id          = 'mockBanner'
  banner.style.cssText = `
    background: rgba(245,158,11,0.12);
    border: 1px solid rgba(245,158,11,0.3);
    border-radius: 10px;
    padding: 10px 16px;
    font-size: 0.82rem;
    color: #fde68a;
    text-align: center;
    margin-bottom: 16px;
    position: relative;
    z-index: 1;
  `
  banner.innerHTML = `
    ⏳ <strong>Demo mode</strong> — sample data shown while your API key activates (up to 2 hours).
    Set <code style="background:rgba(255,255,255,0.1);padding:1px 6px;border-radius:4px">USE_MOCK_DATA = false</code>
    in app.js once your key is working.
  `
  weatherResults.parentNode.insertBefore(banner, weatherResults)
}


// =====================================================
// REAL API MODE - Fetch live weather data
// Only runs when USE_MOCK_DATA = false
// =====================================================
async function getWeather(city) {
  showLoading()

  try {
    // --- Step 1: Fetch current weather ---
    const currentURL      = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
    const currentResponse = await fetch(currentURL)

    // Handle different error types with helpful messages
    if (currentResponse.status === 401) {
      showError('API key not activated yet. New keys take up to 2 hours. Set USE_MOCK_DATA = true to test meanwhile.')
      return
    }
    if (currentResponse.status === 404) {
      showError('City not found. Check the spelling and try again.')
      return
    }
    if (!currentResponse.ok) {
      showError(`API error (${currentResponse.status}). Please try again.`)
      return
    }

    // Convert the response into a JavaScript object
    const currentData = await currentResponse.json()

    // --- Step 2: Fetch 5-day forecast ---
    const forecastURL      = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
    const forecastResponse = await fetch(forecastURL)
    const forecastData     = await forecastResponse.json()

    // --- Step 3: Show both on the page ---
    displayCurrentWeather(currentData)
    displayForecast(forecastData)
    showResults()

    // Remove the mock banner if it was showing
    const banner = document.getElementById('mockBanner')
    if (banner) banner.remove()

  } catch (error) {
    // This runs if there's no internet connection
    console.error('Network error:', error)
    showError('Connection failed. Check your internet and try again.')
  }
}


// =====================================================
// DISPLAY CURRENT WEATHER
// Puts API data into all the HTML elements on the page
// =====================================================
function displayCurrentWeather(data) {

  // City name and country
  cityNameEl.textContent    = data.name
  countryNameEl.textContent = getCountryName(data.sys.country)
  countryFlagEl.textContent = getCountryEmoji(data.sys.country)
  currentDateEl.textContent = formatDate(new Date())

  // Temperature
  temperatureEl.textContent = `${Math.round(data.main.temp)}°C`
  feelsLikeEl.textContent   = `Feels like ${Math.round(data.main.feels_like)}°C`

  // Weather condition icon and description
  const condition           = data.weather[0].main         // e.g. "Rain"
  const description         = data.weather[0].description  // e.g. "light rain"
  weatherIconEl.textContent = getWeatherEmoji(condition)
  weatherDescEl.textContent = description

  // Stats row
  humidityEl.textContent    = `${data.main.humidity}%`
  windSpeedEl.textContent   = `${Math.round(data.wind.speed * 3.6)} km/h`  // m/s → km/h

  const visKm               = (data.visibility / 1000).toFixed(1)  // meters → km
  visibilityEl.textContent  = `${visKm} km`

  // Sunrise and sunset
  sunriseEl.textContent     = formatTime(data.sys.sunrise)
  sunsetEl.textContent      = formatTime(data.sys.sunset)

  // Change background glow color to match the weather
  updateBackground(condition)
}


// =====================================================
// DISPLAY 5-DAY FORECAST
// Filters data to one entry per day and builds cards
// =====================================================
function displayForecast(data) {
  // Clear any old forecast cards first
  forecastCards.innerHTML = ''

  // The API returns readings every 3 hours
  // We filter to just the 12:00 noon reading for each day
  const dailyReadings = data.list
    .filter(function (item) {
      return item.dt_txt.includes('12:00:00')
    })
    .slice(0, 5)  // take max 5 days

  // Build one card per day and add it to the page
  dailyReadings.forEach(function (dayData, index) {
    const card = createForecastCard(dayData, index)
    forecastCards.appendChild(card)
  })
}


// =====================================================
// CREATE ONE FORECAST CARD
// Builds and returns one day's forecast card element
// =====================================================
function createForecastCard(dayData, index) {
  const card        = document.createElement('div')
  card.className    = 'forecast-card'

  const date        = new Date(dayData.dt * 1000)   // Unix timestamp → Date
  const dayName     = getDayName(date, index)        // "Today", "Mon", etc.
  const icon        = getWeatherEmoji(dayData.weather[0].main)
  const highTemp    = Math.round(dayData.main.temp_max)
  const lowTemp     = Math.round(dayData.main.temp_min)
  const description = dayData.weather[0].description

  card.innerHTML = `
    <div class="forecast-day">${dayName}</div>
    <span class="forecast-icon">${icon}</span>
    <div class="forecast-temp">${highTemp}°C</div>
    <div class="forecast-low">${lowTemp}°C</div>
    <div class="forecast-desc">${description}</div>
  `

  return card
}


// =====================================================
// HELPER FUNCTIONS
// Small reusable utilities used throughout the app
// =====================================================

// Returns a weather emoji for a given condition word
function getWeatherEmoji(condition) {
  const c = condition.toLowerCase()
  if (c === 'clear')        return '☀️'
  if (c === 'clouds')       return '☁️'
  if (c === 'rain')         return '🌧️'
  if (c === 'drizzle')      return '🌦️'
  if (c === 'thunderstorm') return '⛈️'
  if (c === 'snow')         return '❄️'
  if (c === 'mist')         return '🌫️'
  if (c === 'fog')          return '🌫️'
  if (c === 'haze')         return '🌫️'
  if (c === 'smoke')        return '🌫️'
  if (c === 'dust')         return '🌪️'
  if (c === 'tornado')      return '🌪️'
  return '🌡️'
}

// Converts country code "GB" → flag emoji 🇬🇧
function getCountryEmoji(countryCode) {
  return countryCode
    .toUpperCase()
    .split('')
    .map(function (letter) {
      return String.fromCodePoint(127397 + letter.codePointAt(0))
    })
    .join('')
}

// Converts country code "GB" → "United Kingdom"
function getCountryName(code) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code)
  } catch {
    return code
  }
}

// Formats a Date object → "Thursday, 15 March 2026"
function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  })
}

// Converts Unix timestamp → "6:30 AM"
function formatTime(unixTimestamp) {
  return new Date(unixTimestamp * 1000).toLocaleTimeString('en-US', {
    hour:   'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

// Returns "Today" for index 0, then "Mon", "Tue" etc.
function getDayName(date, index) {
  if (index === 0) return 'Today'
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

// Changes the background blob colors to match the weather
function updateBackground(condition) {
  const blob1 = document.querySelector('.blob-1')
  const blob2 = document.querySelector('.blob-2')
  const blob3 = document.querySelector('.blob-3')
  const c     = condition.toLowerCase()

  if (c === 'clear') {
    blob1.style.background = '#f59e0b'
    blob2.style.background = '#f97316'
    blob3.style.background = '#fbbf24'
  } else if (c === 'rain' || c === 'drizzle') {
    blob1.style.background = '#0ea5e9'
    blob2.style.background = '#06b6d4'
    blob3.style.background = '#3b82f6'
  } else if (c === 'thunderstorm') {
    blob1.style.background = '#7c3aed'
    blob2.style.background = '#4c1d95'
    blob3.style.background = '#6d28d9'
  } else if (c === 'snow') {
    blob1.style.background = '#bfdbfe'
    blob2.style.background = '#93c5fd'
    blob3.style.background = '#e0f2fe'
  } else if (c === 'clouds') {
    blob1.style.background = '#64748b'
    blob2.style.background = '#475569'
    blob3.style.background = '#94a3b8'
  } else {
    blob1.style.background = '#3b82f6'
    blob2.style.background = '#6366f1'
    blob3.style.background = '#0ea5e9'
  }
}


// =====================================================
// UI SHOW / HIDE HELPERS
// =====================================================

function showLoading() {
  hideError()
  loadingSpinner.classList.remove('hidden')
  weatherResults.classList.add('hidden')
  welcomeMsg.classList.add('hidden')
}

function showResults() {
  loadingSpinner.classList.add('hidden')
  weatherResults.classList.remove('hidden')
  welcomeMsg.classList.add('hidden')
}

function showError(message) {
  loadingSpinner.classList.add('hidden')
  errorMsg.textContent = `⚠️ ${message}`
  errorMsg.classList.remove('hidden')
  // Auto-hide after 6 seconds
  setTimeout(hideError, 6000)
}

function hideError() {
  errorMsg.classList.add('hidden')
}

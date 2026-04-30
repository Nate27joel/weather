document.addEventListener('DOMContentLoaded', () => {
    const OWM_API_KEY = '47c3bf9475a14c5eccf1d657b6231198'; // Your OpenWeatherMap API Key
    const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
    const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

    const cityInput = document.getElementById('city-input');
    const searchButton = document.getElementById('search-button');
    const locationButton = document.getElementById('location-button');
    const unitToggle = document.getElementById('unit-toggle');
    const weatherDisplay = document.getElementById('weather-display');
    const locationName = document.getElementById('location-name');
    const weatherIcon = document.getElementById('weather-icon');
    const temperature = document.getElementById('temperature');
    const description = document.getElementById('description');
    const localTime = document.getElementById('local-time');
    const humidity = document.getElementById('humidity');
    const windSpeed = document.getElementById('wind-speed');
    const feelsLike = document.getElementById('feels-like');
    const pressure = document.getElementById('pressure');
    const sunrise = document.getElementById('sunrise');
    const sunset = document.getElementById('sunset');
    const errorMessage = document.getElementById('error-message');
    const loadingSpinner = document.getElementById('loading-spinner');
    const initialMessage = document.getElementById('initial-message');
    const mapContainer = document.getElementById('map');
    const forecastContainer = document.getElementById('forecast-container');
    const historySection = document.getElementById('history-section');
    const historyList = document.getElementById('history-list');

    let isCelsius = true;
    let lastWeatherData = null;
    let map;
    let marker;
    let searchHistory = loadSearchHistory();

    function formatTime(timestamp, timezoneOffset) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function toFahrenheit(celsius) {
        return (celsius * 9) / 5 + 32;
    }

    function formatTemperature(value) {
        return `${Math.round(value)}°${isCelsius ? 'C' : 'F'}`;
    }

    function convertTemperature(value) {
        return isCelsius ? value : toFahrenheit(value);
    }

    function formatSpeed(speed) {
        return isCelsius ? `${speed} m/s` : `${(speed * 2.237).toFixed(1)} mph`;
    }

    function setTheme(weatherId) {
        const body = document.body;
        body.classList.remove('weather-clear', 'weather-clouds', 'weather-rain', 'weather-snow', 'weather-thunderstorm', 'weather-mist');

        if (weatherId >= 200 && weatherId < 300) {
            body.classList.add('weather-thunderstorm');
        } else if (weatherId >= 300 && weatherId < 600) {
            body.classList.add('weather-rain');
        } else if (weatherId >= 600 && weatherId < 700) {
            body.classList.add('weather-snow');
        } else if (weatherId >= 700 && weatherId < 800) {
            body.classList.add('weather-mist');
        } else if (weatherId === 800) {
            body.classList.add('weather-clear');
        } else {
            body.classList.add('weather-clouds');
        }
    }

    function loadSearchHistory() {
        const stored = localStorage.getItem('weatherSearchHistory');
        return stored ? JSON.parse(stored) : [];
    }

    function saveSearchHistory() {
        localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
    }

    function updateSearchHistory(city) {
        const normalized = city.trim();
        if (!normalized) return;
        searchHistory = [normalized, ...searchHistory.filter(item => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 6);
        saveSearchHistory();
        renderSearchHistory();
    }

    function renderSearchHistory() {
        historyList.innerHTML = '';
        if (searchHistory.length === 0) {
            historySection.classList.add('hidden');
            return;
        }

        historySection.classList.remove('hidden');
        searchHistory.forEach((city) => {
            const li = document.createElement('li');
            li.textContent = city;
            li.addEventListener('click', () => getWeatherData(city));
            historyList.appendChild(li);
        });
    }

    async function getWeatherData(city) {
        errorMessage.textContent = '';
        weatherDisplay.classList.add('hidden');
        mapContainer.classList.add('hidden');
        forecastContainer.classList.add('hidden');
        initialMessage.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        try {
            const response = await fetch(`${WEATHER_URL}?q=${encodeURIComponent(city)}&appid=${OWM_API_KEY}&units=metric`);
            const data = await response.json();

            if (response.ok) {
                lastWeatherData = data;
                updateSearchHistory(data.name);
                displayWeatherData(data);
                fetchForecast(data.name);
            } else {
                displayError(data.message || 'City not found. Please check the spelling.');
            }
        } catch (error) {
            console.error('Error fetching weather data:', error);
            displayError('Could not retrieve weather data. Please check your internet connection and try again.');
        } finally {
            loadingSpinner.classList.add('hidden');
        }
    }

    async function getWeatherByCoordinates(lat, lon) {
        errorMessage.textContent = '';
        weatherDisplay.classList.add('hidden');
        mapContainer.classList.add('hidden');
        forecastContainer.classList.add('hidden');
        initialMessage.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        try {
            const response = await fetch(`${WEATHER_URL}?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric`);
            const data = await response.json();

            if (response.ok) {
                lastWeatherData = data;
                updateSearchHistory(data.name);
                displayWeatherData(data);
                fetchForecast(data.name);
            } else {
                displayError(data.message || 'Unable to retrieve location weather.');
            }
        } catch (error) {
            console.error('Error fetching weather by location:', error);
            displayError('Could not retrieve weather data. Please check your internet connection and try again.');
        } finally {
            loadingSpinner.classList.add('hidden');
        }
    }

    async function fetchForecast(city) {
        try {
            const response = await fetch(`${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${OWM_API_KEY}&units=metric`);
            const data = await response.json();
            if (response.ok) {
                displayForecastData(data);
            }
        } catch (error) {
            console.warn('Forecast unavailable:', error);
        }
    }

    function displayForecastData(data) {
        forecastContainer.innerHTML = '';
        const forecastByDate = new Map();

        data.list.forEach((item) => {
            const date = new Date(item.dt * 1000);
            const dayKey = date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
            const hour = date.getHours();
            if (!forecastByDate.has(dayKey) && (hour === 12 || forecastByDate.size === 0)) {
                forecastByDate.set(dayKey, item);
            }
        });

        const cards = Array.from(forecastByDate.values()).slice(0, 5);
        cards.forEach((item) => {
            const date = new Date(item.dt * 1000);
            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.innerHTML = `
                <h4>${date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</h4>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}" />
                <p>${item.weather[0].description.charAt(0).toUpperCase() + item.weather[0].description.slice(1)}</p>
                <p>Temp: ${formatTemperature(convertTemperature(item.main.temp))}</p>
                <p>Wind: ${formatSpeed(item.wind.speed)}</p>
            `;
            forecastContainer.appendChild(card);
        });

        forecastContainer.classList.remove('hidden');
    }

    function displayWeatherData(data) {
        const tempC = data.main.temp;
        const feelsLikeC = data.main.feels_like;
        const wind = data.wind.speed;
        const descriptionText = data.weather[0].description;

        locationName.textContent = `${data.name}, ${data.sys.country}`;
        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        weatherIcon.alt = descriptionText;
        description.textContent = descriptionText.charAt(0).toUpperCase() + descriptionText.slice(1);

        temperature.textContent = formatTemperature(convertTemperature(tempC));
        humidity.textContent = `${data.main.humidity}%`;
        windSpeed.textContent = formatSpeed(wind);
        feelsLike.textContent = formatTemperature(convertTemperature(feelsLikeC));
        pressure.textContent = `${data.main.pressure} hPa`;
        localTime.textContent = `Local time: ${formatTime(data.dt, data.timezone)}`;
        sunrise.textContent = formatTime(data.sys.sunrise, data.timezone);
        sunset.textContent = formatTime(data.sys.sunset, data.timezone);

        weatherDisplay.classList.remove('hidden');
        initializeMap(data.coord.lat, data.coord.lon, data.name);
        setTheme(data.weather[0].id);
    }

    function displayError(message) {
        errorMessage.textContent = `Error: ${message}`;
        weatherDisplay.classList.add('hidden');
        mapContainer.classList.add('hidden');
        forecastContainer.classList.add('hidden');
        historySection.classList.remove('hidden');
        initialMessage.classList.add('hidden');
    }

    function initializeMap(lat, lon, cityName) {
        if (!map) {
            map = L.map('map', { scrollWheelZoom: false }).setView([lat, lon], 10);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);
        } else {
            map.setView([lat, lon], 10);
        }

        if (marker) {
            marker.setLatLng([lat, lon]);
        } else {
            marker = L.marker([lat, lon]).addTo(map);
        }

        marker.bindPopup(`${cityName}`).openPopup();
        mapContainer.classList.remove('hidden');
    }

    searchButton.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        } else {
            displayError('Please enter a city name to search for weather.');
        }
    });

    cityInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            searchButton.click();
        }
    });

    locationButton.addEventListener('click', () => {
        if (!navigator.geolocation) {
            displayError('Geolocation is not supported by your browser.');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                getWeatherByCoordinates(position.coords.latitude, position.coords.longitude);
            },
            () => {
                displayError('Unable to retrieve your location. Please allow location access and try again.');
            }
        );
    });

    unitToggle.addEventListener('click', () => {
        isCelsius = !isCelsius;
        unitToggle.textContent = isCelsius ? 'Show °F' : 'Show °C';
        if (lastWeatherData) {
            displayWeatherData(lastWeatherData);
            if (forecastContainer.children.length) {
                fetchForecast(lastWeatherData.name);
            }
        }
    });

    renderSearchHistory();

    if (initialMessage && weatherDisplay.classList.contains('hidden')) {
        initialMessage.classList.remove('hidden');
    }
});

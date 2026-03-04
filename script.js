document.addEventListener('DOMContentLoaded', () => {
    const OWM_API_KEY = '47c3bf9475a14c5eccf1d657b6231198'; // Your OpenWeatherMap API Key
    const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

    const cityInput = document.getElementById('city-input');
    const searchButton = document.getElementById('search-button');
    const weatherDisplay = document.getElementById('weather-display');
    const locationName = document.getElementById('location-name');
    const weatherIcon = document.getElementById('weather-icon');
    const temperature = document.getElementById('temperature');
    const description = document.getElementById('description');
    const humidity = document.getElementById('humidity');
    const windSpeed = document.getElementById('wind-speed');
    const errorMessage = document.getElementById('error-message');
    const loadingSpinner = document.getElementById('loading-spinner');
    const initialMessage = document.getElementById('initial-message');

    // Function to fetch weather data
    async function getWeatherData(city) {
        // Clear previous errors and hide display
        errorMessage.textContent = '';
        weatherDisplay.classList.add('hidden');
        initialMessage.classList.add('hidden'); // Hide initial message once search starts
        loadingSpinner.classList.remove('hidden'); // Show spinner

        try {
            // Use the OWM_API_KEY variable here
            const response = await fetch(`${BASE_URL}?q=${city}&appid=${OWM_API_KEY}&units=metric`); // units=metric for Celsius
            const data = await response.json();

            if (response.ok) {
                displayWeatherData(data);
            } else {
                // OpenWeatherMap often returns a 'message' property for errors
                displayError(data.message || 'City not found. Please check the spelling.');
            }
        } catch (error) {
            console.error('Error fetching weather data:', error);
            displayError('Could not retrieve weather data. Please check your internet connection and try again.');
        } finally {
            loadingSpinner.classList.add('hidden'); // Hide spinner regardless of success or failure
        }
    }

    // Function to display weather data
    function displayWeatherData(data) {
        locationName.textContent = `${data.name}, ${data.sys.country}`;
        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        weatherIcon.alt = data.weather[0].description;
        temperature.textContent = `${Math.round(data.main.temp)}°C`;
        // Capitalize the first letter of the description
        description.textContent = data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1);
        humidity.textContent = `Humidity: ${data.main.humidity}%`;
        windSpeed.textContent = `Wind Speed: ${data.wind.speed} m/s`;

        weatherDisplay.classList.remove('hidden'); // Show the weather display
    }

    // Function to display errors
    function displayError(message) {
        errorMessage.textContent = `Error: ${message}`;
        weatherDisplay.classList.add('hidden'); // Hide weather display on error
        initialMessage.classList.add('hidden'); // Ensure initial message is hidden
    }

    // Event listener for the search button
    searchButton.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        } else {
            displayError('Please enter a city name to search for weather.');
        }
    });

    // Event listener for 'Enter' key in the input field
    cityInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            searchButton.click(); // Simulate a click on the search button
        }
    });

    // Optional: Fetch weather for a default city on load, or show initial message
    // You can uncomment the line below if you want to load weather for a city by default
    // getWeatherData('London');

    // Or ensure the initial message is visible if no default city is loaded
    if (initialMessage && weatherDisplay.classList.contains('hidden')) {
        initialMessage.classList.remove('hidden');
    }
});

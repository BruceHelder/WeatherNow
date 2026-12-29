
/* =========================================
   DISPLAY CURRENT DATE
========================================= */

// Select the date element
const currentDateElement = document.querySelector("#currentDate");

// Get today's date
const today = new Date();

// Format the date
const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

// Display the date on the page
currentDateElement.textContent = formattedDate;

/* =========================================
   SELECT HTML ELEMENTS
========================================= */

// Get the city search input
const cityInput = document.querySelector("#cityInput");

// Get the search button
const searchButton = document.querySelector("#searchButton");

// Get the current weather section
const currentWeather = document.querySelector("#currentWeather");

// Get the weather details section
const weatherDetails = document.querySelector("#weatherDetails");

// Get the forecast container
const forecastContainer = document.querySelector("#forecastContainer");


/* =========================================
   SEARCH FOR A CITY
========================================= */

// Create a function to get the city name
function searchCity() {

    // Get the text entered by the user
    const city = cityInput.value.trim();

    // Check if the input is empty
    if (city === "") {
        alert("Please enter a city name.");
        return;
    }

    // Display the city name in the console
    console.log("Searching for:", city);

    // Change the button text while searching
searchButton.textContent = "Searching...";

// Disable the button while searching
searchButton.disabled = true;

    // Display a loading message while searching
currentWeather.innerHTML = `
    <div class="weather-placeholder">
        <h2>Loading weather data...</h2>
        <p>Please wait while we fetch the latest weather.</p>
    </div>
`;

// Clear previous weather details
weatherDetails.innerHTML = "";

// Clear previous forecast cards
forecastContainer.innerHTML = "";
   
    // Get the city's geographic coordinates
    getCityCoordinates(city);

}

/* =========================================
   SEARCH BUTTON EVENT
========================================= */

// Run searchCity() when the button is clicked
searchButton.addEventListener("click", searchCity);

// Search when the user presses Enter
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchCity();
    }

});

/* =========================================
   GET CITY COORDINATES
========================================= */

// Create an asynchronous function
async function getCityCoordinates(city) {

    try {

    // Build the geocoding API URL
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    // Request data from the API
    const response = await fetch(url);

    // Convert the response into JavaScript data
    const data = await response.json();

    // Check whether the API found the city
if (!data.results || data.results.length === 0) {

    // Display an error message
    currentWeather.innerHTML = `
        <div class="weather-placeholder">
            <h2>City Not Found</h2>
            <p>Please check the city name and try again.</p>
        </div>
    `;
    // Enable the Search button again
searchButton.disabled = false;
searchButton.textContent = "Search";

    return;
}

// Get the first city from the results array
const cityData = data.results[0];

// Get the city name and country
const cityName = cityData.name;
const country = cityData.country;

// Store the city's coordinates in variables
const latitude = cityData.latitude;
const longitude = cityData.longitude;

// Display the coordinates
console.log("Latitude:", latitude);
console.log("Longitude:", longitude);

// Call the getWeather function with the retrieved coordinates
await getWeather(latitude, longitude, cityName, country);

// Enable the Search button after a successful search
searchButton.disabled = false;
searchButton.textContent = "Search";

// Restore the Search button after loading
searchButton.textContent = "Search";
searchButton.disabled = false;

} catch (error) {

    console.error("Error fetching city coordinates:", error);

    currentWeather.innerHTML = `
        <div class="weather-placeholder">
            <h2>Something went wrong</h2>
            <p>Please check your internet connection and try again.</p>
        </div>
    `;
}

searchButton.textContent = "Search";
searchButton.disabled = false;

}

/* =========================================
   GET CURRENT WEATHER
========================================= */

// Create an asynchronous function
async function getWeather(latitude, longitude, cityName, country) {

    try {

    // Build the weather API URL
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    // Request weather data from the API
    const response = await fetch(url);

    // Check whether the API request was successful
    if (!response.ok) {
    throw new Error("Weather API request failed.");
    }

    // Convert the response into JavaScript data
    const data = await response.json();

    // Display only the current weather measurements
console.log("Current weather:", data.current);

// Extract the current temperature
const temperature = data.current.temperature_2m;

// Extract the weather condition code
const weatherCode = data.current.weather_code;

// Get the daily forecast data
const forecastDates = data.daily.time;
const maxTemperatures = data.daily.temperature_2m_max;
const minTemperatures = data.daily.temperature_2m_min;
const forecastWeatherCodes = data.daily.weather_code;

// Display the 5-day forecast
displayForecast(
    forecastDates,
    maxTemperatures,
    minTemperatures,
    forecastWeatherCodes
);


// Get the weather description
const weatherDescription = getWeatherDescription(weatherCode);

// Get the appropriate weather icon
const weatherIcon = getWeatherIcon(weatherCode);

// Display the icon name in the console
console.log("Weather icon:", weatherIcon);


// Display the city, country and temperature
currentWeather.innerHTML = `
    <div class="weather-placeholder">

        <i class="fa-solid ${weatherIcon}"></i>

        <h3>${cityName}, ${country}</h3>

        <h2>${temperature}°C</h2>

        <p>${weatherDescription}</p>

    </div>
    
`;

const humidity = data.current.relative_humidity_2m;

// Display humidity on the dashboard
weatherDetails.innerHTML = `
    <div class="weather-detail-card">
        <i class="fa-solid fa-droplet"></i>
        <p>Humidity</p>
        <h3>${humidity}%</h3>
    </div>
`;

const feelsLike = data.current.apparent_temperature;

// Display feels-like temperature
weatherDetails.innerHTML += `
    <div class="weather-detail-card">
        <i class="fa-solid fa-temperature-half"></i>
        <p>Feels Like</p>
        <h3>${feelsLike}°C</h3>
    </div>
`;

const windSpeed = data.current.wind_speed_10m;

// Display wind speed
weatherDetails.innerHTML += `
    <div class="weather-detail-card">
        <i class="fa-solid fa-wind"></i>
        <p>Wind Speed</p>
        <h3>${windSpeed} km/h</h3>
    </div>
`;

const precipitation = data.current.precipitation;

// Display precipitation
weatherDetails.innerHTML += `
    <div class="weather-detail-card">
        <i class="fa-solid fa-cloud-rain"></i>
        <p>Precipitation</p>
        <h3>${precipitation} mm</h3>
    </div>
`;

// Display the description in the console
console.log("Weather condition:", weatherDescription);

// Display the weather code
console.log("Weather code:", weatherCode);

} catch (error) {

    console.error("Error fetching weather data:", error);

    currentWeather.innerHTML = `
        <div class="weather-placeholder">
            <h2>Weather Unavailable</h2>
            <p>Unable to retrieve weather data. Please try again.</p>
        </div>
    `;

}

}

/* =========================================
   GET WEATHER DESCRIPTION
========================================= */

function getWeatherDescription(code) {

    // Clear sky
    if (code === 0) {
        return "Clear Sky";
    }

    // Mainly clear
    if (code === 1) {
        return "Mainly Clear";
    }

    // Partly cloudy
    if (code === 2) {
        return "Partly Cloudy";
    }

    // Overcast
    if (code === 3) {
        return "Overcast";
    }

    // Fog
    if (code === 45 || code === 48) {
        return "Foggy";
    }

    // Drizzle
    if (code >= 51 && code <= 57) {
        return "Drizzle";
    }

    // Rain
    if (code >= 61 && code <= 67) {
        return "Rainy";
    }

    // Snow
    if (code >= 71 && code <= 77) {
        return "Snowy";
    }

    // Rain showers
    if (code >= 80 && code <= 82) {
        return "Rain Showers";
    }

    // Thunderstorms
    if (code >= 95 && code <= 99) {
        return "Thunderstorm";
    }

    // Default condition
    return "Unknown";
}

/* =========================================
   GET WEATHER ICON
========================================= */

function getWeatherIcon(code) {

    // Clear sky
    if (code === 0) {
        return "fa-sun";
    }

    // Mainly clear
    if (code === 1) {
        return "fa-cloud-sun";
    }

    // Partly cloudy
    if (code === 2) {
        return "fa-cloud-sun";
    }

    // Overcast
    if (code === 3) {
        return "fa-cloud";
    }

    // Fog
    if (code === 45 || code === 48) {
        return "fa-smog";
    }

    // Drizzle or rain
    if (code >= 51 && code <= 67) {
        return "fa-cloud-rain";
    }

    // Snow
    if (code >= 71 && code <= 77) {
        return "fa-snowflake";
    }

    // Rain showers
    if (code >= 80 && code <= 82) {
        return "fa-cloud-showers-heavy";
    }

    // Thunderstorms
    if (code >= 95 && code <= 99) {
        return "fa-cloud-bolt";
    }

    // Default icon
    return "fa-cloud";
}

/* =========================================
   DISPLAY 7-DAY FORECAST
========================================= */

function displayForecast(dates, maxTemps, minTemps, weatherCodes) {

    // Clear the forecast container
    forecastContainer.innerHTML = "";

    // Loop through the forecast days
    for (let i = 0; i < dates.length; i++) {

        // Convert the date string into a JavaScript Date object
const forecastDate = new Date(dates[i] + "T00:00:00");

// Format the date into a readable format
const date = forecastDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
});
        const maxTemp = maxTemps[i];
        const minTemp = minTemps[i];
        const weatherCode = weatherCodes[i];

        // Get the weather description and icon
        const description = getWeatherDescription(weatherCode);
        const icon = getWeatherIcon(weatherCode);

        // Create a forecast card
        forecastContainer.innerHTML += `
            <div class="forecast-card">
                <h4>${date}</h4>

                <i class="fa-solid ${icon}"></i>

                <p>${description}</p>

                <h3>${maxTemp}°C / ${minTemp}°C</h3>
            </div>
        `;
    }
}
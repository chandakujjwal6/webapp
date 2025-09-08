const apiKey = '1a66956823a24542d4193945d52c4ec6';
let searchHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];

// Autocomplete variables
let selectedLocation = null;
let searchTimeout = null;
let locationInput;
let suggestionsDropdown;

// Dark mode logic is now handled in index.html

function getLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(showPosition, showError);
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

function showPosition(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    getWeatherByCoords(lat, lon);
}

function showError(error) {
    hideLoading();
    let message = 'An error occurred while retrieving location.';
    switch(error.code) {
        case error.PERMISSION_DENIED:
            message = 'Location access denied. Please allow location access.';
            break;
        case error.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable.';
            break;
        case error.TIMEOUT:
            message = 'Location request timed out.';
            break;
    }
    alert(message);
}

function getWeather() {
    const locationInput = document.getElementById('locationInput');
    if (!locationInput) {
        alert('Location input not found.');
        return;
    }
    if (!locationInput.value.trim()) {
        alert('Please enter a city name');
        return;
    }
    const city = locationInput.value.trim();
    showLoading();
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === 200) {
                addToHistory(`${data.name}, ${data.sys.country}`, data.coord.lat, data.coord.lon);
                displayWeather(data);
                getForecast(city);
                showMap(data.coord.lat, data.coord.lon);
                displayHistory();
            } else {
                hideLoading();
                alert('City not found. Please check the spelling.');
            }
        })
        .catch(error => {
            hideLoading();
            console.error('Error fetching weather data:', error);
            alert('Error fetching weather data. Please try again.');
        });
}

function getWeatherByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === 200) {
                addToHistory(`${data.name}, ${data.sys.country}`, lat, lon);
                displayWeather(data);
                getForecastByCoords(lat, lon);
                showMap(lat, lon);
                displayHistory();
            } else {
                hideLoading();
                alert('Weather data not found for your location');
            }
        })
        .catch(error => {
            hideLoading();
            console.error('Error fetching weather data:', error);
            alert('Error fetching weather data');
        });
}

function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === '200') {
                displayForecast(data);
            }
        })
        .catch(error => console.error('Error fetching forecast:', error));
}

function getForecastByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === '200') {
                displayForecast(data);
            }
        })
        .catch(error => console.error('Error fetching forecast:', error));
}

function displayWeather(data) {
    const weatherDiv = document.getElementById('weatherDisplay');
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    weatherDiv.innerHTML = `
        <div class="weather-icon" style="animation: slideInLeft 0.8s ease;">
            <img src="${iconUrl}" alt="${data.weather[0].description}" style="width: 100px; height: 100px; animation: bounceIn 1s ease;">
        </div>
        <div class="weather-info" style="animation: slideInRight 0.8s ease;">
            <h2 style="animation: fadeInUp 0.6s ease 0.2s both;">${data.name}, ${data.sys.country}</h2>
            <p style="animation: fadeInUp 0.6s ease 0.4s both;"><strong>Temperature:</strong> ${Math.round(data.main.temp)}°C</p>
            <p style="animation: fadeInUp 0.6s ease 0.6s both;"><strong>Feels like:</strong> ${Math.round(data.main.feels_like)}°C</p>
            <p style="animation: fadeInUp 0.6s ease 0.8s both;"><strong>Weather:</strong> ${data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1)}</p>
            <p style="animation: fadeInUp 0.6s ease 1s both;"><strong>Humidity:</strong> ${data.main.humidity}%</p>
            <p style="animation: fadeInUp 0.6s ease 1.2s both;"><strong>Wind Speed:</strong> ${data.wind.speed} m/s</p>
            <p style="animation: fadeInUp 0.6s ease 1.4s both;"><strong>Pressure:</strong> ${data.main.pressure} hPa</p>
        </div>
    `;
    weatherDiv.style.display = 'flex';
}

function displayForecast(data) {
    const forecastDiv = document.getElementById('forecastDisplay');
    const dailyForecasts = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);
    
    let forecastHtml = '<h3>5-Day Forecast</h3><div class="forecast-grid">';
    dailyForecasts.forEach(day => {
        const date = new Date(day.dt * 1000);
        const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;
        forecastHtml += `
            <div class="forecast-item">
                <p><strong>${date.toLocaleDateString('en-US', { weekday: 'short' })}</strong></p>
                <img src="${iconUrl}" alt="${day.weather[0].description}">
                <p>${Math.round(day.main.temp)}°C</p>
                <p>${day.weather[0].description}</p>
            </div>
        `;
    });
    forecastHtml += '</div>';
    forecastDiv.innerHTML = forecastHtml;
    forecastDiv.style.display = 'block';
    hideLoading();
}

function showMap(lat, lon) {
    const mapContainer = document.getElementById('mapContainer');
    // Validate lat and lon as numbers
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (isNaN(latNum) || isNaN(lonNum)) {
        console.error('Invalid latitude or longitude for map:', lat, lon);
        mapContainer.style.display = 'none';
        return;
    }
    // Calculate bounding box with safe numeric values
    const bboxLeft = lonNum - 0.05;
    const bboxBottom = latNum - 0.05;
    const bboxRight = lonNum + 0.05;
    const bboxTop = latNum + 0.05;
    mapContainer.innerHTML = `
        <iframe width="100%" height="100%" frameborder="0" scrolling="no" marginheight="0" marginwidth="0"
            src="https://www.openstreetmap.org/export/embed.html?bbox=${bboxLeft}%2C${bboxBottom}%2C${bboxRight}%2C${bboxTop}&layer=mapnik&marker=${latNum}%2C${lonNum}"></iframe>
    `;
    mapContainer.style.display = 'block';
}

function addToHistory(city, lat, lon) {
    // Always save as an object with name, lat, lon
    if (!lat || !lon) return; // Only save if coordinates are available
    const historyItem = { name: city, lat: lat, lon: lon };
    // Remove duplicates by coordinates
    searchHistory = searchHistory.filter(itemString => {
        try {
            const item = JSON.parse(itemString);
            return !(item.lat == lat && item.lon == lon);
        } catch {
            return true;
        }
    });
    searchHistory.unshift(JSON.stringify(historyItem));
    if (searchHistory.length > 5) {
        searchHistory = searchHistory.slice(0, 5);
    }
    localStorage.setItem('weatherHistory', JSON.stringify(searchHistory));
}

function displayHistory() {
    const historyDiv = document.getElementById('historyDisplay');
    if (searchHistory.length > 0) {
        let historyHtml = '<h3>Recent Searches</h3><div class="history-list">';
        searchHistory.forEach(itemString => {
            try {
                const item = JSON.parse(itemString);
                const displayName = item.name || itemString;
                // Pass coordinates directly to searchFromHistory
                historyHtml += `<span class="history-item" onclick="searchFromHistory('${item.lat}', '${item.lon}')">${displayName}</span>`;
            } catch (e) {
                // If not JSON, treat as plain string
                historyHtml += `<span class="history-item" onclick="searchFromHistory('', '')">${itemString}</span>`;
            }
        });
        historyHtml += '</div>';
        historyDiv.innerHTML = historyHtml;
        historyDiv.style.display = 'block';
    }
}

function searchFromHistory(lat, lon) {
    // If coordinates are provided, search by them
    if (lat && lon) {
        getWeatherByCoords(lat, lon);
        return;
    }
    // Otherwise, do nothing or fallback (optional)
}

function showLoading() {
    document.getElementById('loading').style.display = 'block';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

function toggleDarkMode() {
    const body = document.body;
    const isDark = body.classList.toggle('dark-mode');
    const toggleIcon = document.querySelector('.toggle-icon');

    if (isDark) {
        toggleIcon.textContent = '🌙';
    } else {
        toggleIcon.textContent = '☀️';
    }
}



function getWeatherFromSearch() {
    if (!selectedLocation) {
        alert('Please select a location from the suggestions.');
        return;
    }
    showLoading();
    getWeatherByCoords(selectedLocation.lat, selectedLocation.lon);
}
window.getWeatherFromSearch = getWeatherFromSearch;

// Attach event listeners and initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    locationInput = document.getElementById('locationInput');
    suggestionsDropdown = document.getElementById('suggestions');

    displayHistory();

    const showWeatherBtn = document.getElementById('showWeatherBtn');
    if (showWeatherBtn) {
        showWeatherBtn.addEventListener('click', getWeatherFromSearch);
    }

    // Autocomplete: Fetch suggestions from Nominatim API
    locationInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const query = locationInput.value.trim();
        if (query.length < 3) {
            suggestionsDropdown.innerHTML = '';
            suggestionsDropdown.style.display = 'none';
            return;
        }
        searchTimeout = setTimeout(() => {
            fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`)
                .then(response => response.json())
                .then(data => {
                    suggestionsDropdown.innerHTML = '';
                    if (data.length === 0) {
                        suggestionsDropdown.style.display = 'none';
                        return;
                    }
                    data.forEach(place => {
                        const li = document.createElement('li');
                        li.textContent = place.display_name;
                        li.dataset.lat = place.lat;
                        li.dataset.lon = place.lon;
                        li.addEventListener('click', () => {
                            locationInput.value = place.display_name;
                            selectedLocation = { lat: place.lat, lon: place.lon };
                            suggestionsDropdown.innerHTML = '';
                            suggestionsDropdown.style.display = 'none';
                        });
                        suggestionsDropdown.appendChild(li);
                    });
                    suggestionsDropdown.style.display = 'block';
                })
                .catch(error => {
                    console.error('Error fetching location suggestions:', error);
                    suggestionsDropdown.style.display = 'none';
                });
        }, 300);
    });

    // Hide suggestions when clicking outside
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.search-container')) {
            suggestionsDropdown.innerHTML = '';
            suggestionsDropdown.style.display = 'none';
        }
    });
});

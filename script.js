const apiKey = '1a66956823a24542d4193945d52c4ec6';
let searchHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];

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
    const city = document.getElementById('cityInput').value.trim();
    if (!city) {
        alert('Please enter a city name');
        return;
    }
    showLoading();
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === 200) {
                addToHistory(city);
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
                addToHistory(`${data.name}, ${data.sys.country}`);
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
    mapContainer.innerHTML = `
        <iframe width="100%" height="100%" frameborder="0" scrolling="no" marginheight="0" marginwidth="0"
            src="https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.05}%2C${lat-0.05}%2C${lon+0.05}%2C${lat+0.05}&layer=mapnik&marker=${lat}%2C${lon}"></iframe>
    `;
    mapContainer.style.display = 'block';
}

function addToHistory(city) {
    if (!searchHistory.includes(city)) {
        searchHistory.unshift(city);
        if (searchHistory.length > 5) {
            searchHistory = searchHistory.slice(0, 5);
        }
        localStorage.setItem('weatherHistory', JSON.stringify(searchHistory));
    }
}

function displayHistory() {
    const historyDiv = document.getElementById('historyDisplay');
    if (searchHistory.length > 0) {
        let historyHtml = '<h3>Recent Searches</h3><div class="history-list">';
        searchHistory.forEach(city => {
            historyHtml += `<span class="history-item" onclick="searchFromHistory('${city}')">${city}</span>`;
        });
        historyHtml += '</div>';
        historyDiv.innerHTML = historyHtml;
        historyDiv.style.display = 'block';
    }
}

function searchFromHistory(city) {
    document.getElementById('cityInput').value = city;
    getWeather();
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



 // Display history on page load
displayHistory();

# 🌤️ Advanced Weather App

A modern, responsive weather application built with HTML, CSS, and JavaScript. Features include current weather, 5-day forecast, geolocation, dark mode, search history, and interactive maps.

## Features

- **Current Weather**: Get real-time weather data for any city
- **5-Day Forecast**: View weather predictions for the next 5 days
- **Geolocation**: Automatically fetch weather for your current location
- **Dark Mode**: Toggle between light and dark themes
- **Search History**: Keep track of your recent searches
- **Interactive Maps**: View location on OpenStreetMap
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Weather Icons**: Beautiful icons from OpenWeatherMap

## Technologies Used

- HTML5
- CSS3 (with Flexbox and Grid)
- JavaScript (ES6+)
- OpenWeatherMap API
- OpenStreetMap for maps

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/weather-app.git
   cd weather-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   This will open the app in your default browser at `http://localhost:8080` with live reload.

4. For production build (no build required for static site):
   ```bash
   npm run build
   ```

## API Key

This app uses the OpenWeatherMap API. The API key is already included in the code, but for production use, you should get your own free API key from [OpenWeatherMap](https://openweathermap.org/api).

To use your own API key:
1. Sign up at OpenWeatherMap
2. Get your API key
3. Replace the `apiKey` variable in `script.js` with your key

## Deployment

### GitHub Pages
1. Push your code to a GitHub repository
2. Go to Settings > Pages
3. Select "Deploy from a branch"
4. Choose "main" branch and "/ (root)" folder
5. Click Save

### Netlify
1. Sign up at [Netlify](https://netlify.com)
2. Drag and drop the project folder or connect your GitHub repo
3. Deploy

### Vercel
1. Sign up at [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Deploy

## File Structure

```
weather-app/
├── index.html      # Main HTML file
├── styles.css      # CSS styles
├── script.js       # JavaScript functionality
└── README.md       # This file
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- Maps powered by [OpenStreetMap](https://www.openstreetmap.org/)

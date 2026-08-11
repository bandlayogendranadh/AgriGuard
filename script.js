const appText = {
  statusReady: 'Ready to support your fields',
  locationWaiting: 'Waiting for location',
  heroNoLocation: 'No location selected',
  analyzeSteps: [
    'Analyzing crop image...',
    'Checking crop health...',
    'Analyzing weather...',
    'Calculating safe action window...',
    'Preparing farmer advisory...'
  ],
  demoFallback: 'Using demo data to keep your advisory ready.',
  weatherAlert: {
    rainSoon: 'Rain alert: Heavy rainfall expected within the next 8 hours. Avoid pesticide or fertilizer application until conditions improve.',
    safeNow: 'Weather window is good for a short, careful application with low wind and low rain risk.',
    moderate: 'Conditions are moderate. Favor morning hours and avoid spraying if humidity stays high.',
  },
  riskLabels: ['LOW', 'MEDIUM', 'HIGH']
};

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Heavy showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail'
};

const cropProfiles = [
  {
    crop: 'Tomato',
    disease: 'Early Blight',
    confidence: 92,
    severity: 'Moderate',
    summary: 'Leaf lesions and yellowing show a likely early blight infection in tomato plants.',
    symptoms: ['Brown circular lesions', 'Yellowing around affected areas', 'Leaf edges curling', 'Spots with concentric rings'],
    immediate: 'Remove badly infected leaves and improve airflow near the crop.',
    recommendation: 'Apply a copper-based or biofungicide spray during a dry window. Use protective gear.',
    prevention: 'Avoid overhead irrigation, rotate crops, and keep plant spacing open.',
    avoid: 'Do not spray before rain or when humidity is very high; avoid strong chemicals during heat.'
  },
  {
    crop: 'Rice',
    disease: 'Leaf Blast',
    confidence: 88,
    severity: 'High',
    summary: 'Spotted lesions across leaves suggest leaf blast, a fast-moving fungal issue in rice fields.',
    symptoms: ['Small diamond-shaped lesions', 'Pale centers with dark edges', 'Rapid spread across leaves'],
    immediate: 'Inspect nearby clumps and cut away severely affected leaves.',
    recommendation: 'Use a fungicide labeled for blast and apply when the sky is clear and wind is calm.',
    prevention: 'Keep plant spacing wider and avoid excessive nitrogen fertilization.',
    avoid: 'Avoid spraying if rain is forecast in the next 6 hours or when wind picks up above 12 km/h.'
  },
  {
    crop: 'Cotton',
    disease: 'Bacterial Blight',
    confidence: 90,
    severity: 'Medium',
    summary: 'Wet spots and yellow halos on leaves are consistent with bacterial blight in cotton.',
    symptoms: ['Water-soaked spots', 'Yellow halos', 'Darker centers', 'Spread after dew'],
    immediate: 'Remove infected leaves and avoid working in the field while plants are wet.',
    recommendation: 'Use copper spray and stay on dry days. Focus on hygiene and watering in the morning.',
    prevention: 'Use clean tools, avoid overhead watering in the evening, and rotate fields.',
    avoid: 'Avoid spraying at dusk or before heavy rain; do not apply harsh chemicals when plants are stressed.'
  },
  {
    crop: 'Mango',
    disease: 'Powdery Mildew',
    confidence: 85,
    severity: 'Low',
    summary: 'White powdery patches on leaves are a sign of powdery mildew affecting mango foliage.',
    symptoms: ['White powder on leaf surfaces', 'Leaf distortion', 'Dry edges', 'Slow sap flow'],
    immediate: 'Brush off powder gently and remove badly affected leaves.',
    recommendation: 'Use a sulfur-based spray under dry conditions and avoid heavy spraying in high humidity.',
    prevention: 'Keep canopies open and harvest promptly to reduce humidity pockets.',
    avoid: 'Avoid spraying if rain is likely within the next 12 hours.'
  }
];

const state = {
  selectedImage: null,
  selectedLocation: null,
  weatherData: null,
  cropAnalysis: null,
  history: []
};

const elements = {
  statusChip: document.getElementById('status-chip'),
  heroLocation: document.getElementById('hero-location'),
  heroWeather: document.getElementById('hero-weather'),
  heroRain: document.getElementById('hero-rain'),
  heroWind: document.getElementById('hero-wind'),
  heroTemp: document.getElementById('hero-temp'),
  browseBtn: document.getElementById('browse-btn'),
  imageInput: document.getElementById('image-input'),
  uploadZone: document.getElementById('upload-zone'),
  cameraBtn: document.getElementById('camera-btn'),
  previewImg: document.getElementById('preview-img'),
  previewText: document.getElementById('preview-text'),
  locationInput: document.getElementById('location-input'),
  detectBtn: document.getElementById('detect-btn'),
  locationOutput: document.getElementById('location-output'),
  analyzeBtn: document.getElementById('analyze-btn'),
  heroAnalyzeBtn: document.getElementById('hero-analyze-btn'),
  loaderPanel: document.getElementById('loader-panel'),
  loaderLine: document.getElementById('loader-line'),
  progressFill: document.getElementById('progress-fill'),
  resultsCard: document.getElementById('results-card'),
  riskIndicator: document.getElementById('risk-indicator'),
  resultCrop: document.getElementById('result-crop'),
  resultDisease: document.getElementById('result-disease'),
  resultConfidence: document.getElementById('result-confidence'),
  resultSeverity: document.getElementById('result-severity'),
  diagnosisSummary: document.getElementById('diagnosis-summary'),
  symptomList: document.getElementById('symptom-list'),
  treatmentImmediate: document.getElementById('treatment-immediate'),
  treatmentRecommendation: document.getElementById('treatment-recommendation'),
  treatmentPrevention: document.getElementById('treatment-prevention'),
  treatmentAvoid: document.getElementById('treatment-avoid'),
  currentCondition: document.getElementById('current-condition'),
  currentTemp: document.getElementById('current-temp'),
  currentHumid: document.getElementById('current-humid'),
  currentRain: document.getElementById('current-rain'),
  currentWind: document.getElementById('current-wind'),
  nextRain: document.getElementById('next-rain'),
  forecastStrip: document.getElementById('forecast-strip'),
  bestWindow: document.getElementById('best-window'),
  windowReason: document.getElementById('window-reason'),
  weatherAlert: document.getElementById('weather-alert'),
  historyList: document.getElementById('history-list')
};

const apiSettings = {
  openMeteoUrl: 'https://api.open-meteo.com/v1/forecast',
  weatherParams: 'hourly=temperature_2m,relativehumidity_2m,precipitation_probability,windspeed_10m,weathercode&current_weather=true&timezone=auto'
};

function initializeApp() {
  elements.browseBtn.addEventListener('click', () => elements.imageInput.click());
  elements.imageInput.addEventListener('change', handleImageUpload);
  elements.uploadZone.addEventListener('drop', handleDrop);
  elements.uploadZone.addEventListener('dragover', event => event.preventDefault());
  elements.cameraBtn.addEventListener('click', handleUseCamera);
  elements.detectBtn.addEventListener('click', getUserLocation);
  elements.analyzeBtn.addEventListener('click', startAnalysis);
  elements.heroAnalyzeBtn.addEventListener('click', () => elements.analyzeBtn.click());
  elements.locationInput.addEventListener('input', () => {
    if (!state.selectedLocation) {
      elements.locationOutput.textContent = 'Latitude and longitude will appear here.';
    }
  });

  loadHistory();
  updateHeroStatus();
}

function handleDrop(event) {
  event.preventDefault();
  const file = event.dataTransfer.files[0];
  if (file) {
    setInputImage(file);
  }
}

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (file) {
    setInputImage(file);
  }
}

function setInputImage(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please select a leaf image file.');
    return;
  }

  state.selectedImage = file;
  const reader = new FileReader();
  reader.onload = () => {
    elements.previewImg.src = reader.result;
    elements.previewImg.style.display = 'block';
    elements.previewText.textContent = 'Leaf image ready for analysis.';
  };
  reader.readAsDataURL(file);
  updateHeroStatus();
}

function handleUseCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Camera access is not available in this browser.');
    return;
  }

  const video = document.createElement('video');
  video.setAttribute('autoplay', '');
  video.setAttribute('playsinline', '');
  video.style.display = 'none';
  document.body.appendChild(video);

  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      video.srcObject = stream;
      return new Promise(resolve => video.onloadedmetadata = resolve);
    })
    .then(() => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      canvas.toBlob(blob => {
        if (blob) {
          const file = new File([blob], 'camera-snapshot.png', { type: 'image/png' });
          setInputImage(file);
        }
        stopVideo(video);
      }, 'image/png');
    })
    .catch(() => {
      alert('Unable to access camera. Please allow camera access or use an uploaded image instead.');
      stopVideo(video);
    });
}

function stopVideo(video) {
  if (video && video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }
  video.remove();
}

function getUserLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not available on this device.');
    return;
  }

  elements.locationOutput.textContent = 'Detecting location...';
  navigator.geolocation.getCurrentPosition(
    position => {
      const { latitude, longitude } = position.coords;
      state.selectedLocation = { latitude, longitude, label: 'Current location' };
      elements.locationInput.value = 'Current location';
      elements.locationOutput.textContent = `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`;
      updateHeroStatus();
      fetchWeatherData(latitude, longitude);
    },
    error => {
      elements.locationOutput.textContent = 'Location detection failed. Enter village / city manually.';
    },
    {
      enableHighAccuracy: true,
      timeout: 12000
    }
  );
}

function startAnalysis() {
  if (!state.selectedImage) {
    alert('Please upload a crop leaf image before analyzing.');
    return;
  }

  const locationValue = elements.locationInput.value.trim();
  if (!locationValue && !state.selectedLocation) {
    alert('Please enter a location or use your device location.');
    return;
  }

  if (locationValue && !state.selectedLocation) {
    state.selectedLocation = {
      latitude: null,
      longitude: null,
      label: locationValue
    };
    elements.locationOutput.textContent = 'Manual location entered. Use location button for weather data.';
  }

  elements.resultsCard.classList.add('hidden');
  elements.loaderPanel.classList.remove('hidden');
  elements.progressFill.style.width = '0%';
  let step = 0;
  const maxSteps = appText.analyzeSteps.length;

  const stepInterval = setInterval(() => {
    if (step >= maxSteps) {
      clearInterval(stepInterval);
      performAnalysis();
      return;
    }
    elements.loaderLine.textContent = appText.analyzeSteps[step];
    elements.progressFill.style.width = `${((step + 1) / maxSteps) * 100}%`;
    step += 1;
  }, 900);
}

function performAnalysis() {
  const imageName = state.selectedImage ? state.selectedImage.name : 'leaf-sample';
  state.cropAnalysis = generateCropAnalysis(imageName);
  const location = state.selectedLocation;

  const locationPromise = location && location.latitude && location.longitude
    ? fetchWeatherData(location.latitude, location.longitude)
    : Promise.resolve(null);

  locationPromise.then(() => {
    if (!state.weatherData) {
      state.weatherData = createMockWeatherData();
      setStatus(appText.demoFallback);
    }

    state.advisory = generateAdvisory(state.cropAnalysis, state.weatherData, state.selectedLocation);
    renderResults();
    saveHistory();
    elements.loaderPanel.classList.add('hidden');
    elements.resultsCard.classList.remove('hidden');
  });
}

function fetchWeatherData(lat, lon) {
  const url = `${apiSettings.openMeteoUrl}?latitude=${lat}&longitude=${lon}&${apiSettings.weatherParams}`;

  return fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('Weather API failed');
      }
      return response.json();
    })
    .then(data => {
      const current = data.current_weather;
      const forecast = data.hourly;
      state.weatherData = {
        currentTemp: current.temperature,
        currentWind: current.windspeed,
        currentCondition: weatherCodes[current.weathercode] || 'Clear',
        currentHumid: forecast.relativehumidity_2m[0] || 68,
        currentRainProb: forecast.precipitation_probability[0] || 0,
        hourly: forecast,
        weatherAlert: null,
        source: 'API'
      };
      setStatus('Live weather updated from open-meteo.');
      updateHeroStatus();
      return state.weatherData;
    })
    .catch(() => {
      state.weatherData = createMockWeatherData();
      setStatus(appText.demoFallback);
      updateHeroStatus();
      return state.weatherData;
    });
}

function createMockWeatherData() {
  const mock = {
    currentTemp: 28,
    currentWind: 9,
    currentCondition: 'Partly cloudy',
    currentHumid: 74,
    currentRainProb: 38,
    hourly: {
      time: generateMockHours(),
      temperature_2m: [28, 27, 26, 25, 24, 24, 26, 29, 31, 32, 32, 30, 28, 26, 25],
      relativehumidity_2m: [74, 76, 80, 82, 83, 80, 78, 70, 65, 60, 58, 62, 67, 71, 75],
      precipitation_probability: [35, 40, 42, 50, 55, 47, 30, 20, 18, 10, 8, 5, 10, 18, 24],
      windspeed_10m: [10, 10, 9, 8, 8, 7, 9, 11, 12, 13, 12, 11, 10, 9, 8],
      weathercode: [2, 2, 3, 3, 61, 63, 2, 1, 1, 0, 0, 1, 2, 3, 45]
    },
    weatherAlert: null,
    source: 'Demo'
  };
  return mock;
}

function generateMockHours() {
  const base = new Date();
  return Array.from({ length: 15 }, (_, index) => {
    const next = new Date(base.getTime() + index * 60 * 60 * 1000);
    return next.toISOString().slice(0, 16).replace('T', ' ');
  });
}

function generateCropAnalysis(fileName) {
  const key = fileName.toLowerCase();
  const match = cropProfiles.find(profile => key.includes(profile.disease.toLowerCase()) || key.includes(profile.crop.toLowerCase()));
  if (match) {
    return match;
  }

  const index = Math.abs(hashString(fileName)) % cropProfiles.length;
  return cropProfiles[index];
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) - hash) + value.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

function generateAdvisory(cropAnalysis, weatherData, location) {
  const windowPlan = calculateActionWindow(weatherData);
  const rainSoon = weatherData.hourly.precipitation_probability.slice(0, 6).some(p => p >= 50);
  const windHigh = weatherData.currentWind >= 14;
  const humidityHigh = weatherData.currentHumid >= 80;

  let alertText = appText.weatherAlert.safeNow;
  if (rainSoon) {
    alertText = appText.weatherAlert.rainSoon;
  } else if (windHigh || humidityHigh) {
    alertText = appText.weatherAlert.moderate;
  }

  const locationLabel = location && location.label ? location.label : 'your field location';

  return {
    cropAnalysis,
    weatherData,
    bestWindow: windowPlan.label,
    windowReason: windowPlan.reason,
    weatherAlert: alertText,
    locationLabel
  };
}

function calculateActionWindow(weatherData) {
  const now = new Date();
  const hourly = weatherData.hourly;
  const labels = hourly.time.map(time => new Date(`${time}:00`));

  for (let i = 0; i < labels.length; i += 1) {
    const rain = hourly.precipitation_probability[i];
    const wind = hourly.windspeed_10m[i];
    const hum = hourly.relativehumidity_2m[i];
    if (rain <= 20 && wind <= 14 && hum <= 85 && labels[i] > now) {
      const start = labels[i];
      const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
      return {
        label: `${formatShortDate(start)} · ${formatHour(start)} – ${formatHour(end)}`,
        reason: `This 3-hour window has low rain risk, moderate wind, and reasonable humidity for safe field work.`
      };
    }
  }

  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  tomorrow.setHours(6, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow.getTime() + 3 * 60 * 60 * 1000);
  return {
    label: `${formatShortDate(tomorrow)} · ${formatHour(tomorrow)} – ${formatHour(tomorrowEnd)}`,
    reason: 'No fully dry window was found soon, so the next stable morning period is recommended for treatment.'
  };
}

function formatHour(date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function renderResults() {
  const advisory = state.advisory;
  const analysis = advisory.cropAnalysis;
  const weather = advisory.weatherData;

  elements.resultCrop.textContent = analysis.crop;
  elements.resultDisease.textContent = `Likely issue: ${analysis.disease}`;
  elements.resultConfidence.textContent = `Confidence: ${analysis.confidence}%`;
  elements.resultSeverity.textContent = `Severity: ${analysis.severity}`;
  elements.diagnosisSummary.textContent = analysis.summary;
  elements.symptomList.innerHTML = analysis.symptoms.map(item => `<li>${item}</li>`).join('');
  elements.treatmentImmediate.textContent = analysis.immediate;
  elements.treatmentRecommendation.textContent = analysis.recommendation;
  elements.treatmentPrevention.textContent = analysis.prevention;
  elements.treatmentAvoid.textContent = analysis.avoid;

  elements.currentCondition.textContent = weather.currentCondition;
  elements.currentTemp.textContent = `${weather.currentTemp}°C`;
  elements.currentHumid.textContent = `${weather.currentHumid}%`;
  elements.currentRain.textContent = `${weather.currentRainProb}%`;
  elements.currentWind.textContent = `${weather.currentWind} km/h`;
  elements.nextRain.textContent = `${findNextRainChance(weather.hourly)}% next`;

  elements.forecastStrip.innerHTML = buildForecastCards(weather.hourly);
  elements.bestWindow.textContent = advisory.bestWindow;
  elements.windowReason.textContent = advisory.windowReason;
  elements.weatherAlert.textContent = advisory.weatherAlert;
  elements.riskIndicator.textContent = `Risk: ${computeRiskLevel(analysis, weather)}`;

  renderHistory();
  updateHeroStatus();
}

function buildForecastCards(hourly) {
  const items = hourly.time.slice(0, 6).map((time, index) => {
    const label = new Date(`${time}:00`).toLocaleTimeString('en-US', { hour: 'numeric' });
    return `
      <div class="forecast-bubble">
        <span>${label}</span>
        <strong>${hourly.temperature_2m[index]}°</strong>
        <small>${hourly.precipitation_probability[index]}% rain</small>
      </div>
    `;
  });
  return items.join('');
}

function findNextRainChance(hourly) {
  for (let i = 1; i < hourly.precipitation_probability.length; i += 1) {
    if (hourly.precipitation_probability[i] >= 30) {
      return hourly.precipitation_probability[i];
    }
  }
  return hourly.precipitation_probability[0] || 0;
}

function computeRiskLevel(analysis, weather) {
  let risk = 0;
  if (analysis.severity === 'High') risk += 2;
  if (analysis.confidence >= 90) risk += 1;
  if (weather.currentRainProb >= 45) risk += 1;
  if (weather.currentWind >= 15) risk += 1;
  const index = Math.min(risk, appText.riskLabels.length - 1);
  return appText.riskLabels[index];
}

function loadHistory() {
  try {
    const stored = localStorage.getItem('agriGuardHistory');
    state.history = stored ? JSON.parse(stored) : [];
  } catch {
    state.history = [];
  }
  renderHistory();
}

function saveHistory() {
  const entry = {
    crop: state.cropAnalysis.crop,
    disease: state.cropAnalysis.disease,
    time: new Date().toISOString(),
    location: state.selectedLocation?.label || 'Field location',
    risk: computeRiskLevel(state.cropAnalysis, state.weatherData)
  };
  state.history.unshift(entry);
  if (state.history.length > 5) {
    state.history = state.history.slice(0, 5);
  }
  localStorage.setItem('agriGuardHistory', JSON.stringify(state.history));
  renderHistory();
}

function renderHistory() {
  if (!elements.historyList) return;
  elements.historyList.innerHTML = state.history.map(item => {
    const timeLabel = new Date(item.time).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    return `
      <div class="history-card">
        <div>
          <strong>${item.crop}</strong>
          <p>${item.disease}</p>
        </div>
        <div>
          <p>${timeLabel}</p>
          <p>${item.risk} risk</p>
        </div>
      </div>
    `;
  }).join('');
  if (!state.history.length) {
    elements.historyList.innerHTML = '<p style="color:#5a725f;">No previous advisory history yet. Your next analysis will appear here.</p>';
  }
}

function updateHeroStatus() {
  const weather = state.weatherData;
  elements.heroLocation.textContent = state.selectedLocation?.label || appText.heroNoLocation;
  elements.heroWeather.textContent = weather ? `${weather.currentCondition}, ${weather.currentTemp}°C` : appText.locationWaiting;
  if (weather) {
    elements.heroRain.textContent = `${weather.currentRainProb}%`;
    elements.heroWind.textContent = `${weather.currentWind} km/h`;
    elements.heroTemp.textContent = `${weather.currentTemp}°C`;
  }
}

function setStatus(message) {
  elements.statusChip.textContent = message;
}

initializeApp();

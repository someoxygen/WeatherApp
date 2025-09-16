<template>
  <main class="app">
    <header class="hero">
      <h1>Weather App</h1>
      <p>Check the latest weather and keep track of your favourite cities.</p>
    </header>

    <section class="card search-card">
      <input
        v-model="searchCity"
        type="text"
        placeholder="Search for a city (e.g. Istanbul)"
        @keyup.enter="handleSearch"
      />
      <button @click="handleSearch" :disabled="loading">{{ loading ? 'Loading...' : 'Get Weather' }}</button>
    </section>

    <p v-if="error" class="error">{{ error }}</p>
    <section v-if="loading" class="card status-card">
      <p>Loading weather data...</p>
    </section>

    <section v-if="currentWeather" class="card current-card">
      <div class="current-header">
        <div>
          <h2>{{ currentWeather.city }}</h2>
          <span class="country" v-if="currentWeather.country">{{ currentWeather.country }}</span>
        </div>
        <img
          v-if="currentWeather.icon"
          :src="weatherIconUrl(currentWeather.icon)"
          :alt="currentWeather.description"
        />
      </div>
      <div class="current-body">
        <div class="temperature">{{ Math.round(currentWeather.temperature) }}&deg;</div>
        <div class="details">
          <p class="description">{{ currentWeather.description }}</p>
          <p>Humidity: {{ currentWeather.humidity }}%</p>
          <p>Wind: {{ currentWeather.windSpeed }} m/s</p>
        </div>
      </div>
      <button
        class="save"
        @click="handleSaveCity"
        :disabled="savingCity || isCurrentCitySaved"
      >
        {{ isCurrentCitySaved ? 'Saved' : savingCity ? 'Saving...' : 'Save city' }}
      </button>
    </section>

    <section v-if="forecastItems.length" class="card forecast-card">
      <h3>Forecast</h3>
      <div class="forecast-grid">
        <article v-for="item in forecastItems" :key="item.timestamp" class="forecast-item">
          <span class="time">{{ formatForecastTime(item.timestamp) }}</span>
          <img v-if="item.icon" :src="weatherIconUrl(item.icon)" :alt="item.description" />
          <span class="temp">{{ Math.round(item.temperature) }}&deg;</span>
          <span class="desc">{{ item.description }}</span>
        </article>
      </div>
    </section>

    <section class="card saved-card">
      <div class="saved-header">
        <h3>Saved cities</h3>
        <button class="refresh" @click="loadSavedCities" :disabled="loadingSaved">Refresh</button>
      </div>
      <p v-if="!savedCities.length" class="empty">You have not saved any cities yet.</p>
      <ul v-else class="saved-list">
        <li v-for="city in savedCities" :key="city._id">
          <button class="city" type="button" @click="handleSelectCity(city)">
            {{ city.name }}<span v-if="city.country">, {{ city.country }}</span>
          </button>
          <button class="remove" type="button" @click="handleDeleteCity(city._id)">Delete</button>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import {
  deleteCity,
  getCurrentWeather,
  getForecast,
  listCities,
  saveCity
} from './services/api';

const searchCity = ref('');
const currentWeather = ref(null);
const forecast = ref(null);
const savedCities = ref([]);
const loading = ref(false);
const error = ref('');
const savingCity = ref(false);
const loadingSaved = ref(false);

const forecastItems = computed(() => forecast.value?.items ?? []);
const isCurrentCitySaved = computed(() => {
  if (!currentWeather.value) return false;
  return savedCities.value.some(
    (city) => city.name.toLowerCase() === currentWeather.value.city.toLowerCase()
  );
});

const weatherIconUrl = (icon) => (icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : '');

const formatForecastTime = (timestamp) =>
  new Date(timestamp * 1000).toLocaleString(undefined, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

const loadSavedCities = async () => {
  loadingSaved.value = true;
  try {
    error.value = '';
    savedCities.value = await listCities();
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to load cities';
  } finally {
    loadingSaved.value = false;
  }
};

const fetchWeather = async (cityName) => {
  if (loading.value) return;

  const trimmed = cityName.trim();
  if (!trimmed) {
    error.value = 'Please enter a city name';
    return;
  }

  loading.value = true;
  error.value = '';
  try {
    const [weatherData, forecastData] = await Promise.all([
      getCurrentWeather(trimmed),
      getForecast(trimmed)
    ]);
    currentWeather.value = weatherData;
    forecast.value = forecastData;
    searchCity.value = weatherData.city;
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Unable to fetch weather information';
    currentWeather.value = null;
    forecast.value = null;
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  fetchWeather(searchCity.value);
};

const handleSaveCity = async () => {
  if (!currentWeather.value || isCurrentCitySaved.value) return;

  savingCity.value = true;
  try {
    error.value = '';
    await saveCity({
      name: currentWeather.value.city,
      country: currentWeather.value.country
    });
    await loadSavedCities();
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Unable to save city';
  } finally {
    savingCity.value = false;
  }
};

const handleDeleteCity = async (id) => {
  try {
    error.value = '';
    await deleteCity(id);
    await loadSavedCities();
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Unable to delete city';
  }
};

const handleSelectCity = (city) => {
  fetchWeather(city.name);
};

onMounted(() => {
  loadSavedCities();
});
</script>

<style scoped>
.app {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero h1 {
  margin: 0 0 0.5rem;
  font-size: 2.5rem;
}

.hero p {
  margin: 0;
  color: #475569;
}

.card {
  background: #fff;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 20px 45px -24px rgba(15, 23, 42, 0.4);
}

.search-card {
  display: flex;
  gap: 1rem;
}

.search-card input {
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 999px;
  border: 1px solid #cbd5f5;
  font-size: 1rem;
}

.search-card button {
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: white;
  font-weight: 600;
}

.error {
  margin: -0.5rem 0 0;
  color: #dc2626;
}

.status-card {
  display: flex;
  justify-content: center;
  align-items: center;
  color: #2563eb;
  font-weight: 600;
}

.current-card img {
  width: 96px;
  height: 96px;
}

.current-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-header h2 {
  margin: 0;
  font-size: 2rem;
}

.current-body {
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-top: 1rem;
}

.temperature {
  font-size: 3.5rem;
  font-weight: 700;
}

.details {
  color: #475569;
}

.save {
  margin-top: 1rem;
  border: none;
  background: #10b981;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  font-weight: 600;
}

.save:disabled {
  background: #9ca3af;
}

.forecast-card h3,
.saved-card h3 {
  margin: 0 0 1rem;
}

.forecast-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
}

.forecast-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: #eff6ff;
  border-radius: 12px;
}

.forecast-item img {
  width: 64px;
  height: 64px;
}

.forecast-item .time {
  font-weight: 600;
  color: #1e40af;
}

.saved-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.saved-header .refresh {
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 600;
}

.saved-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.saved-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

button.city {
  border: none;
  background: transparent;
  color: #0f172a;
  font-size: 1rem;
  text-align: left;
}

button.remove {
  border: none;
  background: #ef4444;
  color: white;
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
}

.empty {
  margin: 0;
  color: #64748b;
}

@media (max-width: 640px) {
  .search-card {
    flex-direction: column;
  }

  .current-body {
    flex-direction: column;
    align-items: flex-start;
  }

  .forecast-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
}
</style>

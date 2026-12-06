/**
 * Weather API client: uses OpenWeatherMap when VITE_API_KEY is configured and valid,
 * and falls back seamlessly to Open-Meteo (no API key required) when deployed
 * without VITE_API_KEY or if OpenWeatherMap returns 401/429.
 */

function mapWmoToOwm(code, isDay = 1) {
  const suffix = isDay ? 'd' : 'n';
  if (code === 0) return { id: 800, icon: `01${suffix}`, description: 'clear sky' };
  if (code === 1) return { id: 801, icon: `02${suffix}`, description: 'mainly clear' };
  if (code === 2) return { id: 802, icon: `03${suffix}`, description: 'partly cloudy' };
  if (code === 3) return { id: 804, icon: `04${suffix}`, description: 'overcast clouds' };
  if (code === 45 || code === 48) return { id: 741, icon: `50${suffix}`, description: 'foggy' };
  if (code >= 51 && code <= 57) return { id: 300, icon: `09${suffix}`, description: 'light drizzle' };
  if (code >= 61 && code <= 65) return { id: 500, icon: `10${suffix}`, description: 'rain' };
  if (code === 66 || code === 67) return { id: 511, icon: `13${suffix}`, description: 'freezing rain' };
  if (code >= 71 && code <= 77) return { id: 601, icon: `13${suffix}`, description: 'snowfall' };
  if (code >= 80 && code <= 82) return { id: 521, icon: `09${suffix}`, description: 'rain showers' };
  if (code === 85 || code === 86) return { id: 621, icon: `13${suffix}`, description: 'snow showers' };
  if (code >= 95 && code <= 99) return { id: 211, icon: `11${suffix}`, description: 'thunderstorm' };
  return { id: 802, icon: `03${suffix}`, description: 'cloudy' };
}

function mapEuroAqiToOwmScale(euroAqi) {
  if (typeof euroAqi !== 'number') return 1;
  if (euroAqi <= 20) return 1;
  if (euroAqi <= 40) return 2;
  if (euroAqi <= 60) return 3;
  if (euroAqi <= 80) return 4;
  return 5;
}

async function fetchFromOpenWeather({ q, lat, lon }, apiKey) {
  const query = q ? `q=${encodeURIComponent(q)}` : `lat=${lat}&lon=${lon}`;
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${query}&appid=${apiKey}&units=metric`,
  );

  if (res.status === 401 || res.status === 429) {
    const err = new Error('OpenWeatherMap auth or rate-limit');
    err.fallback = true;
    throw err;
  }

  if (res.status === 404) {
    throw new Error(q ? 'City not found' : 'Location not found');
  }

  if (!res.ok) {
    throw new Error('Unable to fetch weather right now. Please try again.');
  }

  const weather = await res.json();

  const [fRes, aRes] = await Promise.all([
    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${weather.coord.lat}&lon=${weather.coord.lon}&appid=${apiKey}&units=metric`,
    ),
    fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${weather.coord.lat}&lon=${weather.coord.lon}&appid=${apiKey}`,
    ),
  ]);

  const forecast = fRes.ok ? await fRes.json() : null;
  const airQuality = aRes.ok ? await aRes.json() : null;

  return { weather, forecast, airQuality };
}

async function resolveLocation({ q, lat, lon }) {
  if (q) {
    const searchName = async (query) => {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
      );
      if (!geoRes.ok) {
        throw new Error('Unable to search city right now. Please try again.');
      }
      const geoData = await geoRes.json();
      return geoData.results?.[0] || null;
    };

    let match = await searchName(q);
    if (!match && q.includes(',')) {
      const baseCity = q.split(',')[0].trim();
      if (baseCity) match = await searchName(baseCity);
    }

    if (!match) {
      throw new Error('City not found');
    }
    return {
      lat: match.latitude,
      lon: match.longitude,
      name: match.name,
      country: match.country_code || match.country || '',
    };
  }

  // Reverse geocode for browser coordinates
  try {
    const revRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
    );
    if (revRes.ok) {
      const rev = await revRes.json();
      return {
        lat,
        lon,
        name: rev.city || rev.locality || rev.principalSubdivision || 'Your Location',
        country: rev.countryCode || '',
      };
    }
  } catch {
    // Fallback to generic label
  }

  return { lat, lon, name: 'Your Location', country: '' };
}

async function fetchFromOpenMeteo({ q, lat, lon }) {
  const loc = await resolveLocation({ q, lat, lon });

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,visibility,is_day` +
    `&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_days=6`;

  const aqiUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}` +
    `&current=pm10,pm2_5,nitrogen_dioxide,ozone,european_aqi`;

  const [wRes, aRes] = await Promise.all([fetch(forecastUrl), fetch(aqiUrl)]);
  if (!wRes.ok) {
    throw new Error('Unable to fetch weather data. Please try again.');
  }

  const data = await wRes.json();
  const curr = data.current;
  const tz = data.utc_offset_seconds ?? 0;
  const cond = mapWmoToOwm(curr.weather_code, curr.is_day);

  // Find current hour visibility
  const hourlyTimes = data.hourly?.time || [];
  let currentHourIdx = hourlyTimes.findIndex((t) => t >= curr.time);
  if (currentHourIdx < 0) currentHourIdx = 0;
  const visibilityMeters = data.hourly?.visibility?.[currentHourIdx] ?? 10000;

  const weather = {
    name: loc.name,
    coord: { lat: loc.lat, lon: loc.lon },
    sys: {
      country: loc.country,
      sunrise: data.daily?.sunrise?.[0] ?? curr.time - 21600,
      sunset: data.daily?.sunset?.[0] ?? curr.time + 21600,
    },
    timezone: tz,
    weather: [cond],
    main: {
      temp: curr.temperature_2m,
      feels_like: curr.apparent_temperature,
      temp_min: data.daily?.temperature_2m_min?.[0] ?? curr.temperature_2m,
      temp_max: data.daily?.temperature_2m_max?.[0] ?? curr.temperature_2m,
      humidity: curr.relative_humidity_2m,
      pressure: Math.round(curr.surface_pressure),
    },
    wind: {
      speed: Number((curr.wind_speed_10m ?? 0).toFixed(1)),
      deg: curr.wind_direction_10m,
      gust: curr.wind_gusts_10m != null ? Number(curr.wind_gusts_10m.toFixed(1)) : undefined,
    },
    clouds: { all: curr.cloud_cover ?? 0 },
    visibility: visibilityMeters,
  };

  // Build 3-hour forecast slots matching OpenWeatherMap structure
  const list = [];
  for (let i = currentHourIdx; i < hourlyTimes.length && list.length < 40; i += 3) {
    const hCond = mapWmoToOwm(
      data.hourly.weather_code[i],
      data.hourly.is_day?.[i] ?? 1,
    );
    list.push({
      dt: hourlyTimes[i],
      main: {
        temp: data.hourly.temperature_2m[i],
        feels_like: data.hourly.apparent_temperature[i],
      },
      weather: [hCond],
      pop: (data.hourly.precipitation_probability?.[i] ?? 0) / 100,
      wind: { speed: data.hourly.wind_speed_10m?.[i] ?? 0 },
    });
  }

  const forecast = {
    city: { name: loc.name, country: loc.country, timezone: tz },
    list,
  };

  let airQuality = null;
  if (aRes.ok) {
    const aData = await aRes.json();
    const ac = aData.current;
    if (ac) {
      airQuality = {
        list: [
          {
            main: { aqi: mapEuroAqiToOwmScale(ac.european_aqi) },
            components: {
              pm2_5: ac.pm2_5,
              pm10: ac.pm10,
              o3: ac.ozone,
              no2: ac.nitrogen_dioxide,
            },
          },
        ],
      };
    }
  }

  return { weather, forecast, airQuality };
}

export async function getWeatherBundle(params) {
  const rawKey = import.meta.env.VITE_API_KEY;
  const apiKey = typeof rawKey === 'string' ? rawKey.trim().replace(/^["']|["']$/g, '') : '';

  if (apiKey && apiKey !== 'undefined') {
    try {
      return await fetchFromOpenWeather(params, apiKey);
    } catch (err) {
      if (!err.fallback) {
        throw err;
      }
    }
  }

  return fetchFromOpenMeteo(params);
}

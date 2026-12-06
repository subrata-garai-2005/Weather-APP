import {
  Compass,
  Cloud,
  Droplets,
  Umbrella,
  Shirt,
  Sun,
  Wind,
  Activity,
  Sparkles,
} from 'lucide-react';
import {
  calculateDewPoint,
  convertTemp,
  getWindDirection,
} from '../utils/weatherUtils';

function buildInsights(weather, forecast, airQuality) {
  const tips = [];
  const condId = weather.weather?.[0]?.id ?? 800;
  const isNight = weather.weather?.[0]?.icon?.endsWith('n');
  const feelsLike = weather.main?.feels_like ?? weather.main?.temp ?? 20;
  const windSpeed = weather.wind?.speed ?? 0;
  const aqi = airQuality?.list?.[0]?.main?.aqi;

  const next12hPop = forecast?.list?.length
    ? Math.max(...forecast.list.slice(0, 4).map((item) => item.pop || 0))
    : 0;

  // 1. Rain / Umbrella tip
  if ((condId >= 200 && condId < 600) || next12hPop >= 0.35) {
    const pct = Math.round(next12hPop * 100);
    tips.push({
      id: 'rain',
      icon: Umbrella,
      accent: 'text-sky-300',
      bg: 'bg-sky-500/12 border-sky-400/20',
      title: 'Carry an Umbrella',
      detail:
        condId >= 200 && condId < 600
          ? 'Active precipitation right now — waterproof layer advised.'
          : `Up to ${pct}% rain chance over the next 12 hours.`,
    });
  }

  // 2. Outfit / Comfort tip
  if (feelsLike >= 32) {
    tips.push({
      id: 'outfit',
      icon: Shirt,
      accent: 'text-amber-300',
      bg: 'bg-amber-500/12 border-amber-400/20',
      title: 'Heat & Hydration',
      detail: 'Light, breathable clothing and extra water recommended.',
    });
  } else if (feelsLike >= 23) {
    tips.push({
      id: 'outfit',
      icon: Shirt,
      accent: 'text-orange-200',
      bg: 'bg-white/6 border-white/10',
      title: 'Light Casual Wear',
      detail: 'Warm and comfortable — light cotton layers work best.',
    });
  } else if (feelsLike >= 14) {
    tips.push({
      id: 'outfit',
      icon: Shirt,
      accent: 'text-teal-200',
      bg: 'bg-white/6 border-white/10',
      title: 'Mild Weather',
      detail: 'Pleasant temperature — bring a light jacket for the breeze.',
    });
  } else {
    tips.push({
      id: 'outfit',
      icon: Shirt,
      accent: 'text-cyan-200',
      bg: 'bg-cyan-500/12 border-cyan-400/20',
      title: 'Bundle Up',
      detail: 'Chilly conditions — wear a warm coat or layered outerwear.',
    });
  }

  // 3. Air Quality / Outdoor activity tip
  if (aqi) {
    if (aqi >= 4) {
      tips.push({
        id: 'aqi',
        icon: Activity,
        accent: 'text-rose-300',
        bg: 'bg-rose-500/12 border-rose-400/20',
        title: 'Limit Outdoor Exertion',
        detail: 'Air quality is poor — consider indoor workouts or a mask.',
      });
    } else if (aqi === 3) {
      tips.push({
        id: 'aqi',
        icon: Activity,
        accent: 'text-amber-300',
        bg: 'bg-white/6 border-white/10',
        title: 'Moderate Air Quality',
        detail: 'Fine for brief walks; sensitive groups should pace exertion.',
      });
    } else {
      tips.push({
        id: 'aqi',
        icon: Activity,
        accent: 'text-emerald-300',
        bg: 'bg-emerald-500/10 border-emerald-400/20',
        title: 'Clean Air Outside',
        detail: 'Great air quality for running, cycling, or an outdoor walk.',
      });
    }
  }

  // 4. Wind or Clear Sun advisory
  if (windSpeed >= 8) {
    tips.push({
      id: 'wind',
      icon: Wind,
      accent: 'text-teal-300',
      bg: 'bg-teal-500/12 border-teal-400/20',
      title: 'Breezy Conditions',
      detail: 'Stronger gusts expected — secure loose outdoor items.',
    });
  } else if (condId === 800 && !isNight) {
    tips.push({
      id: 'sun',
      icon: Sun,
      accent: 'text-yellow-300',
      bg: 'bg-yellow-500/10 border-yellow-400/20',
      title: 'UV Protection',
      detail: 'Clear sunny skies — sunglasses and SPF are a smart pick.',
    });
  }

  return tips.slice(0, 4);
}

export default function WeatherInsights({ weather, forecast, airQuality, unit }) {
  if (!weather) return null;

  const windDeg = weather.wind?.deg;
  const windDir = getWindDirection(windDeg);
  const windSpeed = weather.wind?.speed ?? 0;
  const windGust = weather.wind?.gust;
  const clouds = weather.clouds?.all ?? 0;
  const dewPointC = calculateDewPoint(weather.main?.temp, weather.main?.humidity);
  const next12hRain = forecast?.list?.length
    ? Math.round(
        Math.max(...forecast.list.slice(0, 4).map((item) => item.pop || 0)) * 100,
      )
    : null;

  const tempUnit = unit === 'F' ? '°F' : '°C';
  const speedUnit = unit === 'F' ? 'mph' : 'm/s';
  const formatSpeed = (ms) =>
    unit === 'F' ? (ms * 2.237).toFixed(1) : ms.toFixed(1);

  const insights = buildInsights(weather, forecast, airQuality);

  return (
    <div className="space-y-4" id="weather-insights">
      {/* Wind Compass + Atmospheric Extras */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Wind Compass */}
        <div className="card-enter glow-card bg-white/8 backdrop-blur rounded-xl p-3 sm:p-4 border border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Compass className="w-4 h-4 text-teal-300/80" />
              <h3 className="text-[11px] sm:text-xs font-semibold text-white/70 uppercase tracking-wider">
                Wind Compass
              </h3>
            </div>
            <p className="text-lg sm:text-xl font-bold text-white leading-tight">
              {windDir.label}{' '}
              <span className="text-xs font-normal text-white/55">
                ({windDir.full})
              </span>
            </p>
            <p className="text-xs text-white/65 mt-1">
              Speed: <span className="font-semibold text-white">{formatSpeed(windSpeed)} {speedUnit}</span>
            </p>
            {windGust != null && (
              <p className="text-[11px] text-white/45 mt-0.5">
                Gusts up to {formatSpeed(windGust)} {speedUnit}
              </p>
            )}
          </div>

          {/* SVG Compass Dial */}
          <svg
            viewBox="0 0 84 84"
            className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
            aria-label={`Wind direction ${windDir.full}`}
          >
            <circle
              cx="42"
              cy="42"
              r="36"
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            <circle
              cx="42"
              cy="42"
              r="28"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="2 3"
            />
            <text x="42" y="13" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="8" fontWeight="700">
              N
            </text>
            <text x="72" y="45" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontWeight="600">
              E
            </text>
            <text x="42" y="76" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontWeight="600">
              S
            </text>
            <text x="12" y="45" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="8" fontWeight="600">
              W
            </text>

            {/* Rotating needle */}
            <g
              style={{
                transform: `rotate(${typeof windDeg === 'number' ? windDeg : 0}deg)`,
                transformOrigin: '42px 42px',
                transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <polygon points="42,18 46,42 42,38 38,42" fill="#5eead4" />
              <polygon points="42,64 45,42 42,45 39,42" fill="rgba(255,255,255,0.3)" />
              <circle cx="42" cy="42" r="3.5" fill="#ffffff" />
            </g>
          </svg>
        </div>

        {/* Atmospheric Extras */}
        <div className="card-enter glow-card bg-white/8 backdrop-blur rounded-xl p-3 sm:p-4 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 mb-2">
            <Cloud className="w-4 h-4 text-sky-300/80" />
            <h3 className="text-[11px] sm:text-xs font-semibold text-white/70 uppercase tracking-wider">
              Atmosphere
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/5 rounded-lg py-2 px-1 border border-white/8">
              <p className="text-[10px] text-white/45 uppercase">Clouds</p>
              <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                {clouds}%
              </p>
            </div>
            <div className="bg-white/5 rounded-lg py-2 px-1 border border-white/8">
              <p className="text-[10px] text-white/45 uppercase">Dew Pt</p>
              <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                {dewPointC != null ? `${convertTemp(dewPointC, unit)}${tempUnit}` : '—'}
              </p>
            </div>
            <div className="bg-white/5 rounded-lg py-2 px-1 border border-white/8">
              <p className="text-[10px] text-white/45 uppercase flex items-center justify-center gap-0.5">
                <Droplets className="w-2.5 h-2.5 text-sky-300" /> 12h
              </p>
              <p className="text-sm sm:text-base font-bold text-sky-200 mt-0.5">
                {next12hRain != null ? `${next12hRain}%` : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Lifestyle Insights */}
      {insights.length > 0 && (
        <div className="card-enter glow-card bg-white/8 backdrop-blur rounded-xl p-3 sm:p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2.5">
            <Sparkles className="w-4 h-4 text-amber-300/80" />
            <h3 className="text-xs sm:text-sm font-semibold text-white/70 uppercase tracking-wider">
              Smart Insights
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {insights.map((tip) => {
              const Icon = tip.icon;
              return (
                <div
                  key={tip.id}
                  className={`rounded-xl p-2.5 border ${tip.bg} flex items-start gap-2.5`}
                >
                  <div className="p-1.5 rounded-lg bg-white/10 shrink-0 mt-0.5">
                    <Icon className={`w-3.5 h-3.5 ${tip.accent}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white leading-snug">
                      {tip.title}
                    </p>
                    <p className="text-[11px] text-white/65 leading-snug mt-0.5">
                      {tip.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

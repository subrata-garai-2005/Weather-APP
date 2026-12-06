import { useState } from 'react';
import { Droplets, ChevronDown } from 'lucide-react';
import { convertTemp, formatCityTime } from '../utils/weatherUtils';

export default function ForecastChart({ forecast, unit }) {
  const [expandedDay, setExpandedDay] = useState(null);

  if (!forecast?.list) return null;

  const tz = forecast.city?.timezone || 0;

  // Group forecast items by calendar day
  const days = {};
  forecast.list.forEach((item) => {
    const date = new Date((item.dt + tz) * 1000);
    const dayKey = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    if (!days[dayKey]) days[dayKey] = [];
    days[dayKey].push(item);
  });

  const dayEntries = Object.entries(days).slice(0, 5);

  // Global min/max for bar width scaling
  let globalMin = Infinity;
  let globalMax = -Infinity;
  dayEntries.forEach(([, items]) => {
    items.forEach((item) => {
      if (item.main.temp < globalMin) globalMin = item.main.temp;
      if (item.main.temp > globalMax) globalMax = item.main.temp;
    });
  });
  const tempRange = globalMax - globalMin || 1;

  return (
    <div className="mt-5 section-enter" id="forecast-section">
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <h3 className="text-xs sm:text-sm font-semibold text-white/70 uppercase tracking-wider">
          5-Day Forecast
        </h3>
        <span className="text-[10px] text-white/40">Tap a day for 3h breakdown</span>
      </div>
      <div className="space-y-2 stagger">
        {dayEntries.map(([day, items], i) => {
          const temps = items.map((item) => item.main.temp);
          const minTemp = Math.min(...temps);
          const maxTemp = Math.max(...temps);
          const icon =
            items[Math.floor(items.length / 2)].weather[0].icon;
          const pop = Math.max(...items.map((item) => item.pop || 0));

          // Calculate bar positioning relative to global range
          const barLeft = ((minTemp - globalMin) / tempRange) * 100;
          const barWidth =
            ((maxTemp - minTemp) / tempRange) * 100 || 5;
          const isExpanded = expandedDay === day;

          return (
            <div
              key={day}
              className="card-enter glow-card bg-white/8 backdrop-blur rounded-xl border border-white/10 overflow-hidden"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <button
                type="button"
                onClick={() => setExpandedDay(isExpanded ? null : day)}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 text-left cursor-pointer hover:bg-white/5 transition-colors"
                aria-expanded={isExpanded}
              >
                {/* Day label */}
                <span className="text-white/85 text-xs sm:text-sm font-medium w-16 sm:w-24 shrink-0 truncate">
                  {i === 0 ? 'Today' : day.split(',')[0]}
                </span>

                {/* Rain probability */}
                <div className="hidden sm:flex items-center gap-1 w-12 shrink-0">
                  <Droplets className="w-3 h-3 text-blue-300/70" />
                  <span className="text-[11px] text-blue-300/70">
                    {Math.round(pop * 100)}%
                  </span>
                </div>

                {/* Weather icon */}
                <img
                  src={`https://openweathermap.org/img/wn/${icon}.png`}
                  alt=""
                  className="w-7 h-7 sm:w-8 sm:h-8 shrink-0"
                />

                {/* Min temp */}
                <span className="text-white/50 text-xs sm:text-sm w-7 sm:w-8 text-right shrink-0">
                  {convertTemp(minTemp, unit)}°
                </span>

                {/* Temperature bar */}
                <div className="flex-1 h-1.5 bg-white/10 rounded-full relative mx-1">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-orange-500"
                    style={{
                      left: `${barLeft}%`,
                      width: `${Math.max(barWidth, 5)}%`,
                    }}
                  />
                </div>

                {/* Max temp */}
                <span className="text-white text-xs sm:text-sm font-semibold w-7 sm:w-8 shrink-0">
                  {convertTemp(maxTemp, unit)}°
                </span>

                <ChevronDown
                  className={`w-3.5 h-3.5 text-white/40 shrink-0 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-white/80' : ''
                  }`}
                />
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-white/10 bg-black/15">
                  <div className="flex gap-2 overflow-x-auto forecast-scroll pb-1">
                    {items.map((slot) => (
                      <div
                        key={slot.dt}
                        className="min-w-[68px] rounded-lg bg-white/6 border border-white/10 px-2 py-1.5 flex flex-col items-center text-center"
                      >
                        <span className="text-[10px] text-white/60 whitespace-nowrap">
                          {formatCityTime(slot.dt, tz, { short: true })}
                        </span>
                        <img
                          src={`https://openweathermap.org/img/wn/${slot.weather[0].icon}.png`}
                          alt={slot.weather[0].description}
                          className="w-7 h-7"
                        />
                        <span className="text-xs font-semibold text-white">
                          {convertTemp(slot.main.temp, unit)}°
                        </span>
                        <span className="text-[10px] text-sky-300/80">
                          {Math.round((slot.pop || 0) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

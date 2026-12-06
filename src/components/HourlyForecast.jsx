import { useState, useMemo } from 'react';
import { Clock, Droplets, Wind } from 'lucide-react';
import { convertTemp, formatCityTime } from '../utils/weatherUtils';

/**
 * Builds a smooth cubic-bezier SVG path through a list of { x, y } points.
 */
function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export default function HourlyForecast({ forecast, unit }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const slots = useMemo(() => {
    if (!forecast?.list?.length) return [];
    const tz = forecast.city?.timezone || 0;
    return forecast.list.slice(0, 8).map((item, idx) => ({
      idx,
      dt: item.dt,
      timeLabel: idx === 0 ? 'Next' : formatCityTime(item.dt, tz, { short: true }),
      fullTime: formatCityTime(item.dt, tz),
      tempC: item.main.temp,
      feelsLikeC: item.main.feels_like,
      icon: item.weather[0].icon,
      desc: item.weather[0].description,
      pop: Math.round((item.pop || 0) * 100),
      windSpeed: item.wind?.speed ?? 0,
    }));
  }, [forecast]);

  if (slots.length < 2) return null;

  const safeIndex = Math.min(activeIndex, slots.length - 1);
  const activeSlot = slots[safeIndex];
  const tempUnit = unit === 'F' ? '°F' : '°C';

  // SVG chart dimensions
  const W = 420;
  const H = 104;
  const padX = 24;
  const padTop = 26;
  const padBottom = 18;

  const temps = slots.map((s) => s.tempC);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const range = maxT - minT || 1;

  const points = slots.map((s, i) => {
    const x = padX + (i / (slots.length - 1)) * (W - padX * 2);
    const norm = (s.tempC - minT) / range;
    const y = padTop + (1 - norm) * (H - padTop - padBottom);
    return { x, y, slot: s };
  });

  const linePath = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${H} L ${first.x.toFixed(1)} ${H} Z`;
  const activePt = points[safeIndex];

  return (
    <div
      className="card-enter glow-card bg-white/8 backdrop-blur rounded-xl p-3 sm:p-4 border border-white/10"
      id="hourly-forecast"
    >
      {/* Header + Active slot summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-white/60" />
          <h3 className="text-xs sm:text-sm font-semibold text-white/70 uppercase tracking-wider">
            24-Hour Curve
          </h3>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-white/80 bg-white/8 px-2.5 py-1 rounded-full border border-white/10">
          <span className="font-semibold text-amber-300">{activeSlot.fullTime}</span>
          <span className="text-white/30">·</span>
          <span className="font-bold text-white">
            {convertTemp(activeSlot.tempC, unit)}
            {tempUnit}
          </span>
          <span className="hidden sm:inline text-white/30">·</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-sky-300/90">
            <Droplets className="w-3 h-3" />
            {activeSlot.pop}%
          </span>
          <span className="hidden sm:inline text-white/30">·</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-teal-300/90">
            <Wind className="w-3 h-3" />
            {unit === 'F'
              ? `${(activeSlot.windSpeed * 2.237).toFixed(1)} mph`
              : `${activeSlot.windSpeed.toFixed(1)} m/s`}
          </span>
        </div>
      </div>

      {/* Smooth SVG Temperature Curve */}
      <div className="w-full overflow-hidden mb-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-24 sm:h-28 select-none"
          role="img"
          aria-label="24-hour temperature trend chart"
        >
          <defs>
            <linearGradient id="hourlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.35)" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0.0)" />
            </linearGradient>
            <linearGradient id="hourlyLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines */}
          <line
            x1={padX}
            y1={padTop}
            x2={W - padX}
            y2={padTop}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="3 4"
          />
          <line
            x1={padX}
            y1={H - padBottom}
            x2={W - padX}
            y2={H - padBottom}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="3 4"
          />

          {/* Area under curve */}
          <path d={areaPath} fill="url(#hourlyAreaGrad)" />

          {/* Smooth curve */}
          <path
            d={linePath}
            fill="none"
            stroke="url(#hourlyLineGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Active vertical guide */}
          <line
            x1={activePt.x}
            y1={activePt.y}
            x2={activePt.x}
            y2={H - 4}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Interactive nodes + temperature labels */}
          {points.map((pt, i) => {
            const isActive = i === safeIndex;
            return (
              <g
                key={pt.slot.dt}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
              >
                {/* Invisible wider hit target */}
                <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />

                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill="rgba(251, 191, 36, 0.25)"
                  />
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 4.5 : 3}
                  fill={isActive ? '#fbbf24' : '#ffffff'}
                  stroke={isActive ? '#ffffff' : 'rgba(15,23,42,0.5)'}
                  strokeWidth={isActive ? 1.5 : 1}
                />

                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fill={isActive ? '#fde68a' : 'rgba(255,255,255,0.75)'}
                  fontSize={isActive ? '11' : '10'}
                  fontWeight={isActive ? '700' : '500'}
                >
                  {convertTemp(pt.slot.tempC, unit)}°
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Scrollable hourly strip */}
      <div className="flex gap-2 overflow-x-auto forecast-scroll pb-1">
        {slots.map((slot, i) => {
          const isActive = i === safeIndex;
          return (
            <button
              key={slot.dt}
              type="button"
              onClick={() => setActiveIndex(i)}
              onMouseEnter={() => setActiveIndex(i)}
              className={`flex-1 min-w-[64px] rounded-xl px-2 py-2 flex flex-col items-center gap-1 border transition-all text-center ${
                isActive
                  ? 'bg-white/18 border-white/35 shadow-sm'
                  : 'bg-white/5 border-white/8 hover:bg-white/12'
              }`}
            >
              <span className="text-[10px] font-medium text-white/70 whitespace-nowrap">
                {slot.timeLabel}
              </span>
              <img
                src={`https://openweathermap.org/img/wn/${slot.icon}.png`}
                alt={slot.desc}
                className="w-8 h-8"
              />
              <span className="text-xs font-bold text-white">
                {convertTemp(slot.tempC, unit)}°
              </span>
              <span
                className={`text-[10px] flex items-center gap-0.5 ${
                  slot.pop >= 20 ? 'text-sky-300 font-medium' : 'text-white/35'
                }`}
              >
                <Droplets className="w-2.5 h-2.5" />
                {slot.pop}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

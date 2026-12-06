import { useState, useEffect } from 'react';
import { X, Copy, Check, Download, Share2 } from 'lucide-react';
import { convertTemp } from '../utils/weatherUtils';

const AQI_TEXT = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

const THEME_GRADIENTS = {
  'bg-sunny': ['#f59e0b', '#ea580c', '#dc2626'],
  'bg-cloudy': ['#475569', '#64748b', '#334155'],
  'bg-rainy': ['#0f172a', '#1e3a5f', '#1e40af'],
  'bg-snowy': ['#64748b', '#94a3b8', '#475569'],
  'bg-thunderstorm': ['#0f172a', '#1e293b', '#334155'],
  'bg-misty': ['#64748b', '#94a3b8', '#475569'],
  'bg-night': ['#020617', '#0f172a', '#1e293b'],
  'bg-default': ['#2563eb', '#3b82f6', '#1d4ed8'],
};

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderWeatherCardCanvas(weather, airQuality, unit, themeBg) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const colors = THEME_GRADIENTS[themeBg] || THEME_GRADIENTS['bg-default'];
  const grad = ctx.createLinearGradient(0, 0, 800, 460);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(0.5, colors[1]);
  grad.addColorStop(1, colors[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 460);

  // Subtle glass panel
  drawRoundRect(ctx, 36, 36, 728, 388, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const tempUnit = unit === 'F' ? '°F' : '°C';
  const temp = convertTemp(weather.main.temp, unit);
  const feels = convertTemp(weather.main.feels_like, unit);
  const aqi = airQuality?.list?.[0]?.main?.aqi;
  const aqiLabel = aqi ? AQI_TEXT[aqi - 1] || 'Good' : 'N/A';

  // City & Country
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Inter, system-ui, sans-serif';
  ctx.fillText(`${weather.name}, ${weather.sys.country}`, 72, 108);

  // Description
  const desc = weather.weather[0].description;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillText(desc.charAt(0).toUpperCase() + desc.slice(1), 72, 146);

  // Big temperature
  ctx.fillStyle = '#ffffff';
  ctx.font = '200 104px Inter, system-ui, sans-serif';
  ctx.fillText(`${temp}${tempUnit}`, 72, 266);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText(
    `Feels like ${feels}${tempUnit}  ·  H: ${convertTemp(weather.main.temp_max, unit)}°  ·  L: ${convertTemp(weather.main.temp_min, unit)}°`,
    72,
    306,
  );

  // Bottom stat pills
  const stats = [
    { label: 'HUMIDITY', val: `${weather.main.humidity}%` },
    {
      label: 'WIND',
      val:
        unit === 'F'
          ? `${(weather.wind.speed * 2.237).toFixed(1)} mph`
          : `${weather.wind.speed} m/s`,
    },
    { label: 'PRESSURE', val: `${weather.main.pressure} hPa` },
    { label: 'AIR QUALITY', val: aqiLabel },
  ];

  stats.forEach((st, idx) => {
    const bx = 72 + idx * 168;
    const by = 336;
    drawRoundRect(ctx, bx, by, 152, 64, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText(st.label, bx + 14, by + 24);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Inter, system-ui, sans-serif';
    ctx.fillText(st.val, bx + 14, by + 50);
  });

  // Watermark
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '500 13px Inter, system-ui, sans-serif';
  ctx.fillText('Weather App · Live Snapshot', 550, 74);

  return canvas;
}

export default function ShareWeatherModal({
  isOpen,
  onClose,
  weather,
  airQuality,
  unit,
  themeBg,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !weather) return null;

  const tempUnit = unit === 'F' ? '°F' : '°C';
  const temp = convertTemp(weather.main.temp, unit);
  const feels = convertTemp(weather.main.feels_like, unit);
  const aqi = airQuality?.list?.[0]?.main?.aqi;
  const aqiLabel = aqi ? AQI_TEXT[aqi - 1] || 'Good' : 'N/A';

  const summaryText = `🌤️ ${weather.name}, ${weather.sys.country}: ${temp}${tempUnit} (${weather.weather[0].description})\nFeels like ${feels}${tempUnit} · Humidity ${weather.main.humidity}% · Wind ${unit === 'F' ? `${(weather.wind.speed * 2.237).toFixed(1)} mph` : `${weather.wind.speed} m/s`} · AQI: ${aqiLabel}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownload = () => {
    const canvas = renderWeatherCardCanvas(weather, airQuality, unit, themeBg);
    const link = document.createElement('a');
    link.download = `weather-${weather.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      const canvas = renderWeatherCardCanvas(weather, airQuality, unit, themeBg);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], `weather-${weather.name}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${weather.name} Weather`,
            text: summaryText,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: `${weather.name} Weather`,
        text: summaryText,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div
        className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-white/20 rounded-2xl p-5 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 id="share-modal-title" className="text-sm font-semibold uppercase tracking-wider text-white/80">
            Share Weather Card
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Live Card Preview */}
        <div
          className={`${themeBg} rounded-xl p-4 border border-white/20 mb-4 shadow-inner`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-lg font-bold text-white">
                {weather.name}, <span className="font-normal text-white/70">{weather.sys.country}</span>
              </p>
              <p className="text-xs text-white/75 capitalize">
                {weather.weather[0].description}
              </p>
            </div>
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt=""
              className="w-12 h-12 -mt-1"
            />
          </div>

          <div className="text-4xl font-extralight text-white my-2">
            {temp}
            <span className="text-lg align-top ml-0.5">{tempUnit}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] text-white/80 bg-black/20 rounded-lg p-2">
            <div>
              <span className="block text-white/50 text-[9px] uppercase">Humidity</span>
              <span className="font-semibold">{weather.main.humidity}%</span>
            </div>
            <div>
              <span className="block text-white/50 text-[9px] uppercase">Wind</span>
              <span className="font-semibold">
                {unit === 'F'
                  ? `${(weather.wind.speed * 2.237).toFixed(1)} mph`
                  : `${weather.wind.speed} m/s`}
              </span>
            </div>
            <div>
              <span className="block text-white/50 text-[9px] uppercase">AQI</span>
              <span className="font-semibold">{aqiLabel}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 text-xs font-semibold transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Summary'}
          </button>

          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/30 text-xs font-semibold transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              Share via Device
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

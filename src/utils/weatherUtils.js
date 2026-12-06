/**
 * Shared weather formatting and calculation helpers.
 */

export function convertTemp(tempC, unit) {
  if (tempC == null) return '--';
  if (unit === 'F') return Math.round((tempC * 9) / 5 + 32);
  return Math.round(tempC);
}

export function formatCityTime(utcSeconds, timezoneOffsetSeconds = 0, { short = false } = {}) {
  const ms = (utcSeconds + timezoneOffsetSeconds) * 1000;
  const d = new Date(ms);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  if (short && m === 0) {
    return `${h12} ${ampm}`;
  }
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

const COMPASS_POINTS = [
  { label: 'N', full: 'North' },
  { label: 'NE', full: 'North-East' },
  { label: 'E', full: 'East' },
  { label: 'SE', full: 'South-East' },
  { label: 'S', full: 'South' },
  { label: 'SW', full: 'South-West' },
  { label: 'W', full: 'West' },
  { label: 'NW', full: 'North-West' },
];

export function getWindDirection(deg) {
  if (typeof deg !== 'number' || Number.isNaN(deg)) {
    return { label: '—', full: 'Variable' };
  }
  const index = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return COMPASS_POINTS[index];
}

/**
 * Approximate dew point (°C) using the Magnus-Tetens formula.
 */
export function calculateDewPoint(tempC, humidity) {
  if (typeof tempC !== 'number' || typeof humidity !== 'number' || humidity <= 0) {
    return null;
  }
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(humidity / 100);
  return (b * alpha) / (a - alpha);
}

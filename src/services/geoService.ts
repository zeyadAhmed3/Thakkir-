/**
 * GeoService.ts
 * Contains pure mathematical and geographical calculations.
 */

export const MECCA_COORDS = {
  lat: 21.4225,
  lon: 39.8262,
};

/**
 * Normalizes a degree to be between 0 and 360.
 */
export const normalizeDegrees = (deg: number): number => {
  return (deg + 360) % 360;
};

/**
 * Calculates the shortest difference between two angles.
 */
export const getAngleDifference = (a: number, b: number): number => {
  let diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
};

/**
 * Calculates the Qibla direction (bearing) from a given location.
 */
export const calculateQiblaDirection = (lat: number, lon: number): number => {
  const φ1 = lat * Math.PI / 180;
  const λ1 = lon * Math.PI / 180;
  const φ2 = MECCA_COORDS.lat * Math.PI / 180;
  const λ2 = MECCA_COORDS.lon * Math.PI / 180;

  const y = Math.sin(λ2 - λ1);
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(λ2 - λ1);
  const q = Math.atan2(y, x) * 180 / Math.PI;

  return normalizeDegrees(q);
};

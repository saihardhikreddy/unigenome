// Haversine distance and the travel-speed check (DSA topic 13).

export interface GeoPoint {
  lat: number;
  lng: number;
}

const R_KM = 6371;

/**
 * A location from untrusted JSON (the buyer's phone), or null when it isn't a real one.
 * Numbers sent as strings ("17.38") are accepted; anything non-numeric, missing or outside
 * the globe (lat beyond ±90, lng beyond ±180) is null, i.e. "no location".
 */
// Plain decimal numbers only. Number() also reads "0x11" (17), "0b1" and "0o7", so a hex string
// from a buggy client used to land as a real-looking coordinate instead of "no location".
export const DECIMAL = /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i;

export function toGeoPoint(lat: unknown, lng: unknown): GeoPoint | null {
  const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && DECIMAL.test(v) ? Number(v) : NaN);
  const la = num(lat);
  const ln = num(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) return null;
  return { lat: la, lng: ln };
}
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Implied speed in km/h between two timed points; Infinity when the time gap is zero but the places differ. */
export function impliedSpeedKmh(a: GeoPoint & { ts: number }, b: GeoPoint & { ts: number }): number {
  const km = haversineKm(a, b);
  const hours = Math.abs(b.ts - a.ts) / 3_600_000;
  if (hours === 0) return km < 1 ? 0 : Infinity;
  return km / hours;
}

/**
 * Round a location to about 1 km (2 decimal places) for buyer privacy. Points just west of
 * Greenwich or south of the equator used to round to -0, which String() hides but Object.is,
 * toEqual and Intl formatting ("-0") do not; "+ 0" turns it into a plain 0.
 */
const round2 = (v: number) => Math.round(v * 100) / 100 + 0;
export const roundForPrivacy = (p: GeoPoint): GeoPoint => ({ lat: round2(p.lat), lng: round2(p.lng) });

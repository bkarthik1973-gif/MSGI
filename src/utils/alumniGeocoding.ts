import { UserProfile } from '../types';
import { safeStr } from './alumniFilter';

export interface GeoCoords {
  lat: number;
  lng: number;
  canonicalCity: string;
  canonicalCountry: string;
}

export interface ResolvedAlumniLocation {
  alumni: UserProfile;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export interface UnresolvedAlumniRecord {
  alumni: UserProfile;
  rawCity: string;
  rawCountry: string;
  reason: string;
}

export interface CityCluster {
  key: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  alumni: UserProfile[];
}

export interface RegionPreset {
  id: 'world' | 'india' | 'north-america' | 'europe' | 'apac-mena';
  label: string;
  zoom: number;
  centerLngLat: [number, number];
}

// Verified city + country coordinates (WGS84). Never guess or fall back to arbitrary centroids.
const CITY_COUNTRY_COORDS: Record<string, GeoCoords> = {
  'chennai|india': { lat: 13.0827, lng: 80.2707, canonicalCity: 'Chennai', canonicalCountry: 'India' },
  'bengaluru|india': { lat: 12.9716, lng: 77.5946, canonicalCity: 'Bengaluru', canonicalCountry: 'India' },
  'bangalore|india': { lat: 12.9716, lng: 77.5946, canonicalCity: 'Bengaluru', canonicalCountry: 'India' },
  'hyderabad|india': { lat: 17.385, lng: 78.4867, canonicalCity: 'Hyderabad', canonicalCountry: 'India' },
  'pune|india': { lat: 18.5204, lng: 73.8567, canonicalCity: 'Pune', canonicalCountry: 'India' },
  'mumbai|india': { lat: 19.076, lng: 72.8777, canonicalCity: 'Mumbai', canonicalCountry: 'India' },
  'delhi|india': { lat: 28.6139, lng: 77.209, canonicalCity: 'Delhi', canonicalCountry: 'India' },
  'new delhi|india': { lat: 28.6139, lng: 77.209, canonicalCity: 'Delhi', canonicalCountry: 'India' },
  'coimbatore|india': { lat: 11.0168, lng: 76.9558, canonicalCity: 'Coimbatore', canonicalCountry: 'India' },
  'san francisco|usa': { lat: 37.7749, lng: -122.4194, canonicalCity: 'San Francisco', canonicalCountry: 'USA' },
  'toronto|canada': { lat: 43.6532, lng: -79.3832, canonicalCity: 'Toronto', canonicalCountry: 'Canada' },
  'london|united kingdom': { lat: 51.5074, lng: -0.1278, canonicalCity: 'London', canonicalCountry: 'United Kingdom' },
  'singapore|singapore': { lat: 1.3521, lng: 103.8198, canonicalCity: 'Singapore', canonicalCountry: 'Singapore' },
  'dubai|uae': { lat: 25.2048, lng: 55.2708, canonicalCity: 'Dubai', canonicalCountry: 'UAE' },
};

const COUNTRY_ALIASES: Record<string, string> = {
  'united states': 'usa',
  'united states of america': 'usa',
  us: 'usa',
  uk: 'united kingdom',
  'great britain': 'united kingdom',
  'united arab emirates': 'uae',
};

const INVALID_TOKENS = new Set(['', 'n/a', 'na', 'none', 'null', 'undefined', 'unknown', '-']);

function normalizeCityKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeCountryKey(raw: string): string {
  const lower = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return COUNTRY_ALIASES[lower] || lower;
}

export function resolveAlumniLocation(
  alumni: UserProfile
): { valid: true; location: ResolvedAlumniLocation } | { valid: false; unresolved: UnresolvedAlumniRecord } {
  const rawCity = safeStr(alumni.city);
  const rawCountry = safeStr(alumni.country);
  const cityKey = normalizeCityKey(rawCity);
  const countryKey = normalizeCountryKey(rawCountry);

  if (INVALID_TOKENS.has(cityKey) || INVALID_TOKENS.has(countryKey)) {
    return {
      valid: false,
      unresolved: {
        alumni,
        rawCity,
        rawCountry,
        reason: !rawCity || INVALID_TOKENS.has(cityKey)
          ? 'Missing Work City'
          : 'Missing Work Country',
      },
    };
  }

  const resolved = CITY_COUNTRY_COORDS[`${cityKey}|${countryKey}`];
  if (!resolved) {
    return {
      valid: false,
      unresolved: {
        alumni,
        rawCity,
        rawCountry,
        reason: `Unresolved coordinates for "${rawCity}, ${rawCountry}"`,
      },
    };
  }

  return {
    valid: true,
    location: {
      alumni,
      city: rawCity,
      country: rawCountry,
      lat: resolved.lat,
      lng: resolved.lng,
    },
  };
}

export function validateAlumniLocations(alumniList: UserProfile[]): {
  validLocations: ResolvedAlumniLocation[];
  unresolvedRecords: UnresolvedAlumniRecord[];
} {
  const validLocations: ResolvedAlumniLocation[] = [];
  const unresolvedRecords: UnresolvedAlumniRecord[] = [];

  for (const alum of alumniList) {
    const res = resolveAlumniLocation(alum);
    if (res.valid) {
      validLocations.push(res.location);
    } else {
      unresolvedRecords.push(res.unresolved);
    }
  }

  return { validLocations, unresolvedRecords };
}

// Mapping between Natural Earth ISO 3166-1 numeric codes and dataset Work Country names
export const ISO_TO_DATASET_COUNTRY: Record<string, string> = {
  '356': 'India',
  '826': 'United Kingdom',
  '784': 'UAE',
  '124': 'Canada',
  '840': 'USA',
  '702': 'Singapore',
};

export const DATASET_COUNTRY_TO_ISO: Record<string, string> = {
  India: '356',
  'United Kingdom': '826',
  UAE: '784',
  Canada: '124',
  USA: '840',
  Singapore: '702',
};

export const REGION_PRESETS: RegionPreset[] = [
  { id: 'world', label: 'World', zoom: 1, centerLngLat: [12, 18] },
  { id: 'india', label: 'India', zoom: 4.5, centerLngLat: [78.5, 20.5] },
  { id: 'north-america', label: 'North America', zoom: 2.3, centerLngLat: [-96, 42] },
  { id: 'europe', label: 'Europe', zoom: 3.6, centerLngLat: [2, 52] },
  { id: 'apac-mena', label: 'Middle East & APAC', zoom: 2.3, centerLngLat: [80, 14] },
];

export const COUNTRY_FOCUS_VIEW: Record<string, { zoom: number; centerLngLat: [number, number] }> = {
  India: { zoom: 4.5, centerLngLat: [78.5, 20.5] },
  'United Kingdom': { zoom: 5.5, centerLngLat: [-1.5, 53] },
  UAE: { zoom: 5.5, centerLngLat: [54.5, 24.5] },
  Canada: { zoom: 2.8, centerLngLat: [-85, 50] },
  USA: { zoom: 2.8, centerLngLat: [-100, 39] },
  Singapore: { zoom: 5.5, centerLngLat: [103.8, 1.4] },
};

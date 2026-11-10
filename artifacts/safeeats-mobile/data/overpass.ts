import { Restaurant, haversineKm } from '@/data/restaurants';

export const RESTAURANT_SEARCH_RADIUS_METERS = 5_000;

const OVERPASS_ENDPOINTS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];
const OVERPASS_REQUEST_TIMEOUT_MS = 18_000;
const OVERPASS_RATE_LIMIT_COOLDOWN_MS = 30_000;
const DEDUPLICATION_RADIUS_KM = 0.15;
let retryAfterTimestamp = 0;

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function buildAddress(tags: Record<string, string>): string {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  return [
    street,
    tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean).join(', ') || 'Address unavailable';
}

export async function fetchNearbyRestaurants(
  latitude: number,
  longitude: number,
  curatedRestaurants: Restaurant[],
  signal: AbortSignal,
): Promise<Restaurant[]> {
  const query = `
[out:json][timeout:18];
(
  node["amenity"~"restaurant|cafe|fast_food|bar|pub"]["name"](around:${RESTAURANT_SEARCH_RADIUS_METERS},${latitude},${longitude});
  way["amenity"~"restaurant|cafe|fast_food|bar|pub"]["name"](around:${RESTAURANT_SEARCH_RADIUS_METERS},${latitude},${longitude});
);
out center tags;
  `.trim();

  if (Date.now() < retryAfterTimestamp) {
    throw new Error('Please wait briefly before retrying the OpenStreetMap search.');
  }

  let result: { elements?: OverpassElement[] } | null = null;
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const requestController = new AbortController();
    let timedOut = false;
    const abortFromParent = () => requestController.abort();
    signal.addEventListener('abort', abortFromParent, { once: true });
    const timeout = setTimeout(() => {
      timedOut = true;
      requestController.abort();
    }, OVERPASS_REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'SafeEatsMobile/1.0',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: requestController.signal,
      });

      if (signal.aborted) {
        throw new Error('Nearby restaurant lookup was cancelled.');
      }

      if (response.status === 429 || response.status === 406) {
        retryAfterTimestamp = Date.now() + OVERPASS_RATE_LIMIT_COOLDOWN_MS;
        throw new Error('OpenStreetMap is busy. Please wait briefly before trying again.');
      }

      if (!response.ok) {
        lastError = new Error(`Nearby restaurant lookup failed (${response.status}).`);
        continue;
      }

      result = await response.json() as { elements?: OverpassElement[] };
      break;
    } catch (error) {
      if (signal.aborted) throw error;
      if (error instanceof Error && error.message.includes('OpenStreetMap is busy')) {
        throw error;
      }
      lastError = timedOut
        ? new Error('Nearby restaurant lookup timed out.')
        : error instanceof Error
          ? error
          : new Error('Nearby restaurant lookup failed.');
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort', abortFromParent);
    }
  }

  if (!result) {
    throw lastError ?? new Error('Nearby restaurant lookup failed.');
  }

  const restaurants: Restaurant[] = [];

  for (const element of result.elements ?? []) {
    const tags = element.tags ?? {};
    const name = tags.name?.trim();
    const lat = element.lat ?? element.center?.lat;
    const lng = element.lon ?? element.center?.lon;

    if (!name || lat == null || lng == null) continue;

    const alreadyListed = curatedRestaurants.some(
      (restaurant) =>
        haversineKm(restaurant.lat, restaurant.lng, lat, lng) < DEDUPLICATION_RADIUS_KM,
    );
    if (alreadyListed) continue;

    const amenity = tags.amenity?.replace(/_/g, ' ') ?? 'restaurant';
    const websiteUrl = tags.website ?? tags['contact:website'];

    restaurants.push({
      id: `osm_${element.type}_${element.id}`,
      name,
      address: buildAddress(tags),
      lat,
      lng,
      blurb: `${amenity} listed on OpenStreetMap. Allergen information has not been verified; confirm directly with the restaurant.`,
      allergens: {
        gluten: false,
        dairy: false,
        nuts: false,
        shellfish: false,
        soy: false,
        onion: false,
        garlic: false,
      },
      verified: false,
      websiteUrl,
    });
  }

  return restaurants;
}

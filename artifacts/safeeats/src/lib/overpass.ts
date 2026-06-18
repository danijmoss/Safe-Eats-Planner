import { Restaurant, Allergens } from "./restaurants";
import { haversineMeters } from "./distance";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const SEARCH_RADIUS_M = 5000;
const DEDUP_THRESHOLD_M = 150;

const UNKNOWN_ALLERGENS: Allergens = {
  gluten: false,
  dairy: false,
  nuts: false,
  shellfish: false,
  soy: false,
  onion: false,
  garlic: false,
};

interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function buildAddress(tags: Record<string, string>): string {
  const parts: string[] = [];
  if (tags["addr:housenumber"] && tags["addr:street"]) {
    parts.push(`${tags["addr:housenumber"]} ${tags["addr:street"]}`);
  } else if (tags["addr:street"]) {
    parts.push(tags["addr:street"]);
  }
  if (tags["addr:city"]) parts.push(tags["addr:city"]);
  if (tags["addr:state"]) parts.push(tags["addr:state"]);
  return parts.join(", ") || "Address unavailable";
}

export async function fetchNearbyRestaurants(
  lat: number,
  lng: number,
  localRestaurants: Restaurant[],
  signal?: AbortSignal
): Promise<Restaurant[]> {
  const query = `
[out:json][timeout:20];
(
  node["amenity"~"restaurant|cafe|fast_food|bar|pub"]["name"](around:${SEARCH_RADIUS_M},${lat},${lng});
  way["amenity"~"restaurant|cafe|fast_food|bar|pub"]["name"](around:${SEARCH_RADIUS_M},${lat},${lng});
);
out center body;
  `.trim();

  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(query)}`,
    signal,
  });

  if (!res.ok) throw new Error(`Overpass error: ${res.status}`);

  const json = await res.json() as { elements: OverpassElement[] };

  const results: Restaurant[] = [];

  for (const el of json.elements) {
    const name = el.tags?.name;
    if (!name) continue;

    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (elLat == null || elLng == null) continue;

    const tooClose = localRestaurants.some(
      (r) => haversineMeters(r.lat, r.lng, elLat, elLng) < DEDUP_THRESHOLD_M
    );
    if (tooClose) continue;

    results.push({
      id: `osm_${el.id}`,
      name,
      address: buildAddress(el.tags ?? {}),
      lat: elLat,
      lng: elLng,
      blurb: el.tags?.description || el.tags?.["note"] || `${el.tags?.amenity?.replace("_", " ") ?? "Restaurant"} sourced from OpenStreetMap.`,
      allergens: { ...UNKNOWN_ALLERGENS },
      verified: false,
    });
  }

  return results;
}

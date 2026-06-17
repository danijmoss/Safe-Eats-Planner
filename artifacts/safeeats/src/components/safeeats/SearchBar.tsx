import { useState, useRef, useEffect, useCallback } from "react";
import { Restaurant } from "@/lib/restaurants";

export interface GeoResult {
  id: string;
  displayName: string;
  shortName: string;
  lat: number;
  lng: number;
  zoom: number;
}

interface SearchBarProps {
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onFlyTo: (lat: number, lng: number, zoom: number) => void;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type: string;
  class: string;
  importance: number;
}

function zoomForType(type: string, cls: string): number {
  if (cls === "place" && ["city", "town"].includes(type)) return 12;
  if (cls === "place" && ["suburb", "village", "neighbourhood"].includes(type)) return 14;
  if (cls === "boundary") return 12;
  if (cls === "highway") return 16;
  if (cls === "amenity" || cls === "shop" || cls === "tourism") return 17;
  if (cls === "building") return 18;
  return 15;
}

function shortDisplayName(full: string): string {
  const parts = full.split(", ");
  return parts.slice(0, 3).join(", ");
}

async function geocode(query: string): Promise<GeoResult[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=us&limit=5&addressdetails=0`;
  const res = await fetch(url, {
    headers: { "Accept-Language": "en-US,en" },
  });
  if (!res.ok) return [];
  const data: NominatimResult[] = await res.json();
  return data.map((r) => ({
    id: String(r.place_id),
    displayName: r.display_name,
    shortName: shortDisplayName(r.display_name),
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    zoom: zoomForType(r.type, r.class),
  }));
}

function highlight(name: string, query: string) {
  if (!query) return <>{name}</>;
  const idx = name.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{name}</>;
  return (
    <>
      {name.slice(0, idx)}
      <mark className="bg-sage-100 text-sage-800 rounded-sm px-0.5 not-italic">
        {name.slice(idx, idx + query.length)}
      </mark>
      {name.slice(idx + query.length)}
    </>
  );
}

export default function SearchBar({ restaurants, onSelectRestaurant, onFlyTo }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [geoResults, setGeoResults] = useState<GeoResult[]>([]);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  const restaurantMatches = trimmed.length >= 1
    ? restaurants.filter((r) => r.name.toLowerCase().includes(lower)).slice(0, 3)
    : [];

  const fetchGeo = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.trim().length < 3) {
      setGeoResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await geocode(q);
        setGeoResults(results);
      } catch {
        setGeoResults([]);
      } finally {
        setLoading(false);
      }
    }, 420);
  }, []);

  useEffect(() => {
    fetchGeo(query);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchGeo]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleSelectRestaurant(r: Restaurant) {
    setQuery(r.name);
    setOpen(false);
    inputRef.current?.blur();
    onSelectRestaurant(r);
  }

  function handleSelectGeo(g: GeoResult) {
    setQuery(g.shortName);
    setOpen(false);
    inputRef.current?.blur();
    onFlyTo(g.lat, g.lng, g.zoom);
  }

  function handleClear() {
    setQuery("");
    setGeoResults([]);
    setOpen(false);
    inputRef.current?.focus();
  }

  const hasRestaurants = restaurantMatches.length > 0;
  const hasGeo = geoResults.length > 0;
  const showDropdown = open && trimmed.length >= 1 && (hasRestaurants || hasGeo || loading);

  return (
    <div
      ref={containerRef}
      className="absolute top-[88px] left-1/2 -translate-x-1/2 z-[1000] w-[min(380px,calc(100vw-32px))]"
    >
      <div className={`bg-white/97 backdrop-blur-md shadow-lg border border-slate-200 overflow-hidden transition-all duration-200 ${showDropdown ? "rounded-2xl" : "rounded-2xl"}`}>
        <div className="flex items-center gap-2 px-3.5 py-2.5">
          {loading ? (
            <svg className="shrink-0 animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4a9968" strokeWidth="2.5" strokeLinecap="round">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.3-4.3"/>
            </svg>
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            placeholder="Search restaurants, addresses, zip codes…"
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none font-medium min-w-0"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
          {query && (
            <button
              onClick={handleClear}
              className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center hover:bg-slate-300 transition-colors shrink-0"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {showDropdown && (
          <div className="border-t border-slate-100">
            {hasRestaurants && (
              <>
                <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Restaurants
                </p>
                {restaurantMatches.map((r) => (
                  <button
                    key={r.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectRestaurant(r)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sage-50 transition-colors text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-sage-100 flex items-center justify-center shrink-0">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a9968" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
                        <path d="M7 2v20"/>
                        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{highlight(r.name, trimmed)}</p>
                      <p className="text-xs text-slate-400 truncate">{r.address}</p>
                    </div>
                  </button>
                ))}
              </>
            )}

            {hasGeo && (
              <>
                <p className={`px-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 ${hasRestaurants ? "pt-2 border-t border-slate-100 mt-1" : "pt-2"}`}>
                  Places &amp; Addresses
                </p>
                {geoResults.map((g) => (
                  <button
                    key={g.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectGeo(g)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sky-50 transition-colors text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center shrink-0">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{g.shortName}</p>
                      <p className="text-xs text-slate-400 truncate">{g.displayName.split(", ").slice(1).join(", ")}</p>
                    </div>
                  </button>
                ))}
              </>
            )}

            {loading && !hasRestaurants && !hasGeo && (
              <div className="px-4 py-3 text-sm text-slate-400 text-center">Searching…</div>
            )}

            {!loading && !hasRestaurants && !hasGeo && trimmed.length >= 3 && (
              <div className="px-4 py-3 text-sm text-slate-400 text-center">No results found</div>
            )}

            <div className="px-4 py-1.5 border-t border-slate-100 flex items-center gap-1">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <span className="text-[10px] text-slate-400">Powered by OpenStreetMap</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getRestaurants, Restaurant } from "@/lib/restaurants";
import { haversineMeters, NEARBY_RADIUS_M } from "@/lib/distance";
import { fetchNearbyRestaurants } from "@/lib/overpass";
import Header from "@/components/safeeats/Header";
import MapView, { FocusLocation } from "@/components/safeeats/MapView";
import DetailsSheet from "@/components/safeeats/DetailsSheet";
import FilterBar, { AllergenKey } from "@/components/safeeats/FilterBar";
import SearchBar from "@/components/safeeats/SearchBar";
import ProfileModal from "@/components/safeeats/ProfileModal";
import SuggestModal from "@/components/safeeats/SuggestModal";
import MapLegend from "@/components/safeeats/MapLegend";
import { Plus } from "lucide-react";

const queryClient = new QueryClient();
const LOCAL_RESTAURANTS = getRestaurants();
const STORAGE_KEY = "safeeats_profile";
const MOVE_DEBOUNCE_MS = 1000;
const MIN_MOVE_METERS = 400;

function loadProfile(): Set<AllergenKey> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as AllergenKey[]);
  } catch {
    return new Set();
  }
}

function getInitialRestaurant(): Restaurant | null {
  try {
    const id = new URLSearchParams(window.location.search).get("r");
    return id ? (LOCAL_RESTAURANTS.find((r) => r.id === id) ?? null) : null;
  } catch {
    return null;
  }
}

function SafeEatsApp() {
  const [selected, setSelected] = useState<Restaurant | null>(getInitialRestaurant);
  const [activeFilters, setActiveFilters] = useState<Set<AllergenKey>>(loadProfile);
  const [focusLocation, setFocusLocation] = useState<FocusLocation | null>(() => {
    const r = getInitialRestaurant();
    return r ? { lat: r.lat, lng: r.lng, zoom: 16 } : null;
  });
  const [extraRestaurants, setExtraRestaurants] = useState<Restaurant[]>([]);
  const [suggestions, setSuggestions] = useState<Restaurant[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [showSuggest, setShowSuggest] = useState(false);
  const [osmLoading, setOsmLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const moveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetchCenterRef = useRef<{ lat: number; lng: number } | null>(null);

  const restaurants = useMemo(
    () => [...LOCAL_RESTAURANTS, ...suggestions, ...extraRestaurants],
    [extraRestaurants, suggestions]
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...activeFilters]));
  }, [activeFilters]);

  useEffect(() => {
    fetch("/api/suggestions")
      .then((r) => r.json())
      .then((data: { id: string; name: string; address: string; lat: number; lng: number; blurb: string; allergens: Restaurant["allergens"] }[]) => {
        setSuggestions(data.map((s) => ({ ...s, verified: false, suggested: true })));
      })
      .catch(() => {});
  }, []);

  const doFetch = useCallback((lat: number, lng: number) => {
    lastFetchCenterRef.current = { lat, lng };
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setOsmLoading(true);
    fetchNearbyRestaurants(lat, lng, LOCAL_RESTAURANTS, ctrl.signal)
      .then((results) => {
        if (!ctrl.signal.aborted) {
          setExtraRestaurants(results);
          setOsmLoading(false);
        }
      })
      .catch(() => { if (!ctrl.signal.aborted) setOsmLoading(false); });
  }, []);

  const handleMapMove = useCallback((lat: number, lng: number) => {
    const last = lastFetchCenterRef.current;
    if (last && haversineMeters(last.lat, last.lng, lat, lng) < MIN_MOVE_METERS) return;

    if (moveTimerRef.current) clearTimeout(moveTimerRef.current);
    moveTimerRef.current = setTimeout(() => doFetch(lat, lng), MOVE_DEBOUNCE_MS);
  }, [doFetch]);

  const handleLocate = useCallback((lat: number, lng: number) => {
    setUserLocation({ lat, lng });
    setFocusLocation({ lat, lng, zoom: 15 });
    doFetch(lat, lng);
  }, [doFetch]);

  const handleSelectRestaurant = useCallback((r: Restaurant) => setSelected(r), []);
  const handleClose = useCallback(() => setSelected(null), []);

  const handleFlyTo = useCallback((lat: number, lng: number, zoom: number) => {
    setSelected(null);
    setFocusLocation({ lat, lng, zoom });
  }, []);

  const handleToggleFilter = useCallback((key: AllergenKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => setActiveFilters(new Set()), []);

  const handleSuggestionSubmitted = useCallback((restaurant: Restaurant) => {
    setSuggestions((prev) => [...prev, restaurant]);
    setSelected(restaurant);
  }, []);

  const matchingIds = useMemo<Set<string>>(() => {
    if (activeFilters.size === 0) return new Set(restaurants.map((r) => r.id));
    return new Set(
      restaurants
        .filter((r) => {
          if (!r.verified && !r.suggested) return false;
          return [...activeFilters].every((k) => r.allergens[k] === true);
        })
        .map((r) => r.id)
    );
  }, [activeFilters, restaurants]);

  const nearbyIds = useMemo<Set<string>>(() => {
    if (!focusLocation) return new Set();
    return new Set(
      restaurants
        .filter((r) => haversineMeters(focusLocation.lat, focusLocation.lng, r.lat, r.lng) <= NEARBY_RADIUS_M)
        .map((r) => r.id)
    );
  }, [focusLocation, restaurants]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-surface">
      <Header onOpenProfile={() => setShowProfile(true)} profileCount={activeFilters.size} />
      <SearchBar
        restaurants={LOCAL_RESTAURANTS}
        onSelectRestaurant={handleSelectRestaurant}
        onFlyTo={handleFlyTo}
      />
      <div className="absolute inset-0">
        <MapView
          restaurants={restaurants}
          matchingIds={matchingIds}
          hasFilter={activeFilters.size > 0}
          nearbyIds={nearbyIds}
          selected={selected}
          focusLocation={focusLocation}
          userLocation={userLocation}
          onSelect={handleSelectRestaurant}
          onMapMove={handleMapMove}
          onLocate={handleLocate}
        />
      </div>

      <div
        className={`absolute top-[175px] left-1/2 -translate-x-1/2 z-[1000] pointer-events-none transition-all duration-300 ${
          osmLoading ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="bg-white/95 backdrop-blur-md rounded-full shadow-lg border border-slate-100 px-4 py-2 flex items-center gap-2.5">
          <div className="w-3.5 h-3.5 rounded-full border-2 border-sage-400 border-t-transparent animate-spin shrink-0" />
          <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">Finding restaurants…</span>
        </div>
      </div>

      <MapLegend />

      <button
        onClick={() => setShowSuggest(true)}
        className="absolute bottom-36 left-3 z-[1000] flex items-center gap-1.5 bg-violet-500 text-white rounded-xl shadow-lg px-3 py-2.5 hover:bg-violet-600 active:scale-95 transition-all border border-violet-600"
        aria-label="Suggest a restaurant"
      >
        <Plus className="w-4 h-4" />
        <span className="text-xs font-bold">Suggest</span>
      </button>

      <FilterBar
        active={activeFilters}
        onToggle={handleToggleFilter}
        matchCount={matchingIds.size}
        totalCount={restaurants.length}
      />
      <DetailsSheet
        restaurant={selected}
        onClose={handleClose}
        myAllergies={activeFilters}
        userLocation={userLocation}
      />
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        active={activeFilters}
        onToggle={handleToggleFilter}
        onClearAll={handleClearAll}
      />
      <SuggestModal
        isOpen={showSuggest}
        onClose={() => setShowSuggest(false)}
        onSubmitted={handleSuggestionSubmitted}
      />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeEatsApp />
    </QueryClientProvider>
  );
}

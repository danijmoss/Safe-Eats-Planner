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

const queryClient = new QueryClient();
const LOCAL_RESTAURANTS = getRestaurants();
const STORAGE_KEY = "safeeats_profile";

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
  const [showProfile, setShowProfile] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const restaurants = useMemo(
    () => [...LOCAL_RESTAURANTS, ...extraRestaurants],
    [extraRestaurants]
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...activeFilters]));
  }, [activeFilters]);

  useEffect(() => {
    if (!focusLocation) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    fetchNearbyRestaurants(focusLocation.lat, focusLocation.lng, LOCAL_RESTAURANTS, ctrl.signal)
      .then((results) => { if (!ctrl.signal.aborted) setExtraRestaurants(results); })
      .catch(() => {});

    return () => ctrl.abort();
  }, [focusLocation]);

  const handleSelectRestaurant = useCallback((r: Restaurant) => setSelected(r), []);
  const handleClose = useCallback(() => setSelected(null), []);

  const handleFlyTo = useCallback((lat: number, lng: number, zoom: number) => {
    setSelected(null);
    setExtraRestaurants([]);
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

  const matchingIds = useMemo<Set<string>>(() => {
    if (activeFilters.size === 0) return new Set(restaurants.map((r) => r.id));
    return new Set(
      restaurants
        .filter((r) => r.verified && [...activeFilters].every((k) => r.allergens[k] === true))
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
          onSelect={handleSelectRestaurant}
        />
      </div>
      <FilterBar
        active={activeFilters}
        onToggle={handleToggleFilter}
        matchCount={matchingIds.size}
        totalCount={restaurants.length}
      />
      <DetailsSheet restaurant={selected} onClose={handleClose} myAllergies={activeFilters} />
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        active={activeFilters}
        onToggle={handleToggleFilter}
        onClearAll={handleClearAll}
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

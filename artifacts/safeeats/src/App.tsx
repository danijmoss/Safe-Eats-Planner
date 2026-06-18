import { useState, useCallback, useMemo } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getRestaurants, Restaurant } from "@/lib/restaurants";
import { haversineMeters, NEARBY_RADIUS_M } from "@/lib/distance";
import Header from "@/components/safeeats/Header";
import MapView, { FocusLocation } from "@/components/safeeats/MapView";
import DetailsSheet from "@/components/safeeats/DetailsSheet";
import FilterBar, { AllergenKey } from "@/components/safeeats/FilterBar";
import SearchBar from "@/components/safeeats/SearchBar";

const queryClient = new QueryClient();
const allRestaurants = getRestaurants();

function getInitialRestaurant(): Restaurant | null {
  try {
    const id = new URLSearchParams(window.location.search).get("r");
    return id ? (allRestaurants.find((r) => r.id === id) ?? null) : null;
  } catch {
    return null;
  }
}

function SafeEatsApp() {
  const [selected, setSelected] = useState<Restaurant | null>(getInitialRestaurant);
  const [activeFilters, setActiveFilters] = useState<Set<AllergenKey>>(new Set());
  const [focusLocation, setFocusLocation] = useState<FocusLocation | null>(() => {
    const r = getInitialRestaurant();
    return r ? { lat: r.lat, lng: r.lng, zoom: 16 } : null;
  });

  const handleSelectRestaurant = useCallback((r: Restaurant) => setSelected(r), []);
  const handleClose = useCallback(() => setSelected(null), []);

  const handleFlyTo = useCallback((lat: number, lng: number, zoom: number) => {
    setSelected(null);
    setFocusLocation({ lat, lng, zoom });
  }, []);

  const handleToggleFilter = useCallback((key: AllergenKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const matchingIds = useMemo<Set<string>>(() => {
    if (activeFilters.size === 0) return new Set(allRestaurants.map((r) => r.id));
    return new Set(
      allRestaurants
        .filter((r) => [...activeFilters].every((k) => r.allergens[k] === true))
        .map((r) => r.id)
    );
  }, [activeFilters]);

  const nearbyIds = useMemo<Set<string>>(() => {
    if (!focusLocation) return new Set();
    return new Set(
      allRestaurants
        .filter((r) =>
          haversineMeters(focusLocation.lat, focusLocation.lng, r.lat, r.lng) <= NEARBY_RADIUS_M
        )
        .map((r) => r.id)
    );
  }, [focusLocation]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-surface">
      <Header />
      <SearchBar
        restaurants={allRestaurants}
        onSelectRestaurant={handleSelectRestaurant}
        onFlyTo={handleFlyTo}
      />
      <div className="absolute inset-0">
        <MapView
          restaurants={allRestaurants}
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
        totalCount={allRestaurants.length}
      />
      <DetailsSheet restaurant={selected} onClose={handleClose} />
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

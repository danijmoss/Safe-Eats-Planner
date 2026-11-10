import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { RESTAURANTS, Restaurant, haversineKm } from '@/data/restaurants';
import {
  fetchNearbyRestaurants,
  RESTAURANT_SEARCH_RADIUS_METERS,
} from '@/data/overpass';

export interface MapCenter {
  latitude: number;
  longitude: number;
}

export const DEFAULT_MAP_CENTER: MapCenter = {
  latitude: 37.5407,
  longitude: -77.436,
};

interface RestaurantAreaContextValue {
  center: MapCenter;
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
  setCenter: (center: MapCenter) => void;
  refresh: () => void;
}

const RestaurantAreaContext = createContext<RestaurantAreaContextValue | null>(null);
const SEARCH_RADIUS_KM = RESTAURANT_SEARCH_RADIUS_METERS / 1000;
const MIN_CENTER_CHANGE_KM = 0.15;
const CACHE_RADIUS_KM = 0.8;
const CLEAR_OLD_RESULTS_KM = SEARCH_RADIUS_KM * 0.75;

export function RestaurantAreaProvider({ children }: { children: React.ReactNode }) {
  const [center, setCenterState] = useState<MapCenter>(DEFAULT_MAP_CENTER);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const lastSuccessfulCenter = useRef<MapCenter | null>(null);
  const lastSuccessfulRefreshVersion = useRef(0);

  const setCenter = useCallback((nextCenter: MapCenter) => {
    setCenterState((current) => {
      const movedKm = haversineKm(
        current.latitude,
        current.longitude,
        nextCenter.latitude,
        nextCenter.longitude,
      );
      return movedKm < MIN_CENTER_CHANGE_KM ? current : nextCenter;
    });
  }, []);

  const refresh = useCallback(() => setRefreshVersion((version) => version + 1), []);

  useEffect(() => {
    const lastCenter = lastSuccessfulCenter.current;
    const fromLastFetchKm = lastCenter
      ? haversineKm(
          lastCenter.latitude,
          lastCenter.longitude,
          center.latitude,
          center.longitude,
        )
      : Infinity;

    if (
      refreshVersion === lastSuccessfulRefreshVersion.current &&
      fromLastFetchKm < CACHE_RADIUS_KM
    ) {
      setLoading(false);
      return;
    }

    const curatedNearby = RESTAURANTS.filter(
      (restaurant) =>
        haversineKm(
          center.latitude,
          center.longitude,
          restaurant.lat,
          restaurant.lng,
        ) <= SEARCH_RADIUS_KM,
    );

    if (fromLastFetchKm > CLEAR_OLD_RESULTS_KM) {
      setRestaurants(curatedNearby);
    }
    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchNearbyRestaurants(
        center.latitude,
        center.longitude,
        curatedNearby,
        controller.signal,
      )
        .then((nearby) => {
          if (controller.signal.aborted) return;
          lastSuccessfulCenter.current = center;
          lastSuccessfulRefreshVersion.current = refreshVersion;
          setRestaurants([...curatedNearby, ...nearby]);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setRestaurants(curatedNearby);
          setError('Could not load nearby places. Check your connection and try again.');
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 650);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [center, refreshVersion]);

  return (
    <RestaurantAreaContext.Provider
      value={{ center, restaurants, loading, error, setCenter, refresh }}
    >
      {children}
    </RestaurantAreaContext.Provider>
  );
}

export function useRestaurantArea() {
  const value = useContext(RestaurantAreaContext);
  if (!value) {
    throw new Error('useRestaurantArea must be used within RestaurantAreaProvider');
  }
  return value;
}

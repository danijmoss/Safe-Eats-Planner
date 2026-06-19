import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Restaurant } from "@/lib/restaurants";

const RICHMOND_CENTER: [number, number] = [37.5407, -77.436];
const ZOOM = 13;

function markerHtml(
  selected: boolean,
  dimmed: boolean,
  nearby: boolean,
  external: boolean,
  suggested: boolean,
): string {
  let fill: string;
  if (dimmed) fill = "#b0c4ba";
  else if (suggested && selected) fill = "#6d28d9";
  else if (suggested) fill = "#8b5cf6";
  else if (external && selected) fill = "#0284c7";
  else if (external) fill = "#38bdf8";
  else if (selected) fill = "#2d7a4f";
  else fill = "#4a9968";

  const dotFill = dimmed ? "#e8f0ec" : "white";
  const opacity = dimmed ? "0.55" : "1";
  const shadowStd = selected || nearby ? "3" : dimmed ? "1" : "2";
  const shadowOpacity = dimmed ? "0.06" : selected ? "0.3" : "0.2";
  const ringColor = suggested ? "#8b5cf6" : external ? "#38bdf8" : "#4a9968";
  const sid = `sh${selected ? "s" : dimmed ? "d" : nearby ? "n" : suggested ? "u" : external ? "e" : "r"}`;

  const svg = `<svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="opacity:${opacity}">
  <filter id="${sid}" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="2" stdDeviation="${shadowStd}" flood-opacity="${shadowOpacity}"/>
  </filter>
  <path d="M18 2C10.268 2 4 8.268 4 16c0 10.5 14 26 14 26S32 26.5 32 16C32 8.268 25.732 2 18 2z" fill="${fill}" filter="url(#${sid})"/>
  <circle cx="18" cy="16" r="6" fill="${dotFill}" opacity="0.9"/>
</svg>`;

  if (!nearby) return svg;

  return `<div class="se-marker-wrap">
  <div class="se-pulse-ring" style="border-color:${ringColor}"></div>
  <div class="se-pulse-ring se-pulse-ring-delay" style="border-color:${ringColor}"></div>
  ${svg}
</div>`;
}

function createIcon(selected: boolean, dimmed: boolean, nearby: boolean, external: boolean, suggested: boolean) {
  return L.divIcon({
    html: markerHtml(selected, dimmed, nearby, external, suggested),
    className: "",
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -44],
  });
}

export interface FocusLocation {
  lat: number;
  lng: number;
  zoom: number;
}

interface MapViewProps {
  restaurants: Restaurant[];
  matchingIds: Set<string>;
  hasFilter: boolean;
  nearbyIds: Set<string>;
  selected: Restaurant | null;
  focusLocation: FocusLocation | null;
  userLocation: { lat: number; lng: number } | null;
  onSelect: (restaurant: Restaurant) => void;
  onMapMove: (lat: number, lng: number) => void;
  onLocate: (lat: number, lng: number) => void;
}

export default function MapView({
  restaurants, matchingIds, hasFilter, nearbyIds, selected, focusLocation, userLocation, onSelect, onMapMove, onLocate,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const onMapMoveRef = useRef(onMapMove);
  const onLocateRef = useRef(onLocate);
  useEffect(() => { onMapMoveRef.current = onMapMove; }, [onMapMove]);
  useEffect(() => { onLocateRef.current = onLocate; }, [onLocate]);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    const map = L.map(containerRef.current, {
      center: RICHMOND_CENTER,
      zoom: ZOOM,
      zoomControl: false,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);

    map.on("moveend", () => {
      const c = map.getCenter();
      onMapMoveRef.current(c.lat, c.lng);
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markersRef.current.clear(); };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    const sorted = [...restaurants].sort((a, b) => {
      const score = (r: Restaurant) =>
        (r.suggested ? 1 : !r.verified ? 1 : 2) +
        (hasFilter && !matchingIds.has(r.id) ? 0 : 2) +
        (nearbyIds.has(r.id) ? 4 : 0) +
        (selected?.id === r.id ? 8 : 0);
      return score(a) - score(b);
    });

    sorted.forEach((r) => {
      const isSelected = selected?.id === r.id;
      const isDimmed = hasFilter && !matchingIds.has(r.id);
      const isNearby = nearbyIds.has(r.id) && !isDimmed;
      const isExternal = !r.verified && !r.suggested;
      const isSuggested = Boolean(r.suggested);
      const marker = L.marker([r.lat, r.lng], {
        icon: createIcon(isSelected, isDimmed, isNearby, isExternal, isSuggested),
        title: r.name,
        zIndexOffset: isSelected ? 1000 : isNearby ? 500 : isDimmed ? -100 : 0,
      });
      marker.on("click", () => onSelect(r));
      marker.addTo(map);
      markersRef.current.set(r.id, marker);
    });
  }, [restaurants, matchingIds, hasFilter, nearbyIds, selected, onSelect]);

  useEffect(() => {
    const map = mapRef.current;
    if (userMarkerRef.current) { userMarkerRef.current.remove(); userMarkerRef.current = null; }
    if (!map || !userLocation) return;
    const icon = L.divIcon({
      html: `<div class="se-user-marker"><div class="se-user-pulse-ring"></div><div class="se-user-pulse-ring se-user-pulse-ring-delay"></div><div class="se-user-dot"></div></div>`,
      className: "",
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
    userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon, zIndexOffset: 2000, title: "You are here" }).addTo(map);
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected) return;
    map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 15), { animate: true, duration: 0.6 });
  }, [selected]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusLocation) return;
    map.flyTo([focusLocation.lat, focusLocation.lng], focusLocation.zoom, { animate: true, duration: 0.8 });
  }, [focusLocation]);

  function handleLocateMe() {
    const map = mapRef.current;
    if (!map) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        map.flyTo([lat, lng], 15, { animate: true, duration: 1 });
        onLocateRef.current(lat, lng);
      },
      () => map.flyTo(RICHMOND_CENTER, ZOOM, { animate: true, duration: 0.8 })
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {nearbyIds.size > 0 && (
        <div className="absolute top-[140px] left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
          <div className="bg-sage-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-white inline-block animate-pulse" />
            {nearbyIds.size} restaurant{nearbyIds.size !== 1 ? "s" : ""} within 1.2 mi
          </div>
        </div>
      )}

      <button
        onClick={handleLocateMe}
        className="absolute bottom-36 right-3 z-[1000] w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-slate-50 transition-colors border border-slate-200"
        aria-label="Center on my location"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4a9968" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
          <circle cx="12" cy="12" r="9" strokeOpacity="0.3"/>
        </svg>
      </button>
    </div>
  );
}

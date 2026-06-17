import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Restaurant } from "@/lib/restaurants";

const RICHMOND_CENTER: [number, number] = [37.5407, -77.436];
const ZOOM = 13;

function markerSvg(selected: boolean, dimmed: boolean) {
  const fill = selected ? "#2d7a4f" : dimmed ? "#b0c4ba" : "#4a9968";
  const dotFill = dimmed ? "#e8f0ec" : "white";
  const opacity = dimmed ? "0.6" : "1";
  return `
<svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="opacity:${opacity}">
  <filter id="shadow${selected ? "s" : dimmed ? "d" : "n"}" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="${dimmed ? "0.08" : "0.22"}"/>
  </filter>
  <path d="M18 2C10.268 2 4 8.268 4 16c0 10.5 14 26 14 26S32 26.5 32 16C32 8.268 25.732 2 18 2z"
    fill="${fill}" filter="url(#shadow${selected ? "s" : dimmed ? "d" : "n"})"/>
  <circle cx="18" cy="16" r="6" fill="${dotFill}" opacity="0.9"/>
</svg>`;
}

function createIcon(selected: boolean, dimmed: boolean) {
  return L.divIcon({
    html: markerSvg(selected, dimmed),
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
  selected: Restaurant | null;
  focusLocation: FocusLocation | null;
  onSelect: (restaurant: Restaurant) => void;
}

export default function MapView({ restaurants, matchingIds, hasFilter, selected, focusLocation, onSelect }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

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
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    const dimmedFirst: Restaurant[] = [];
    const normalFirst: Restaurant[] = [];
    restaurants.forEach((r) => {
      if (hasFilter && !matchingIds.has(r.id)) dimmedFirst.push(r);
      else normalFirst.push(r);
    });

    [...dimmedFirst, ...normalFirst].forEach((r) => {
      const isSelected = selected?.id === r.id;
      const isDimmed = hasFilter && !matchingIds.has(r.id);
      const marker = L.marker([r.lat, r.lng], {
        icon: createIcon(isSelected, isDimmed),
        title: r.name,
        zIndexOffset: isSelected ? 1000 : isDimmed ? -100 : 0,
      });
      marker.on("click", () => onSelect(r));
      marker.addTo(map);
      markersRef.current.set(r.id, marker);
    });
  }, [restaurants, matchingIds, hasFilter, selected, onSelect]);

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
      (pos) => map.flyTo([pos.coords.latitude, pos.coords.longitude], 15, { animate: true, duration: 1 }),
      () => map.flyTo(RICHMOND_CENTER, ZOOM, { animate: true, duration: 0.8 })
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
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

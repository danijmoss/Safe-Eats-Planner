import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getRestaurants, Restaurant } from "@/lib/restaurants";
import Header from "@/components/safeeats/Header";
import MapView from "@/components/safeeats/MapView";
import DetailsSheet from "@/components/safeeats/DetailsSheet";

const queryClient = new QueryClient();
const restaurants = getRestaurants();

function SafeEatsApp() {
  const [selected, setSelected] = useState<Restaurant | null>(null);

  const handleSelect = useCallback((r: Restaurant) => {
    setSelected(r);
  }, []);

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-surface">
      <Header />
      <div className="absolute inset-0">
        <MapView
          restaurants={restaurants}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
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

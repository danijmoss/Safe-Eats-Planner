import { useEffect, useRef } from "react";
import { Restaurant } from "@/lib/restaurants";
import AllergenRow from "./AllergenRow";
import { X, MapPin } from "lucide-react";

interface DetailsSheetProps {
  restaurant: Restaurant | null;
  onClose: () => void;
}

export default function DetailsSheet({ restaurant, onClose }: DetailsSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    function onTouchStart(e: TouchEvent) {
      startY.current = e.touches[0].clientY;
    }
    function onTouchEnd(e: TouchEvent) {
      if (startY.current === null) return;
      const deltaY = e.changedTouches[0].clientY - startY.current;
      if (deltaY > 60) onClose();
      startY.current = null;
    }

    sheet.addEventListener("touchstart", onTouchStart, { passive: true });
    sheet.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      sheet.removeEventListener("touchstart", onTouchStart);
      sheet.removeEventListener("touchend", onTouchEnd);
    };
  }, [onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-[1500] bg-black/20 backdrop-blur-[1px] transition-opacity duration-300 ${
          restaurant ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <div
        ref={sheetRef}
        className={`fixed bottom-0 left-0 right-0 z-[2000] bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${
          restaurant ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {restaurant && (
          <div className="px-6 pb-8 pt-3">
            <div className="flex items-start justify-between mb-1">
              <div className="flex-1 pr-2">
                <h2 className="text-xl font-bold text-slate-800 leading-tight">{restaurant.name}</h2>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-sage-500 shrink-0" />
                  <p className="text-xs text-slate-500 leading-snug">{restaurant.address}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mt-3 mb-5">{restaurant.blurb}</p>

            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Allergen Safety</p>
              <AllergenRow allergens={restaurant.allergens} />
              <p className="text-[10px] text-slate-400 mt-3 text-center">
                Green = safe &amp; free of allergen &nbsp;·&nbsp; Grey = contains or unknown
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

import { useEffect, useRef, useState, useCallback } from "react";
import { Restaurant } from "@/lib/restaurants";
import AllergenRow from "./AllergenRow";
import { X, MapPin, Share2, Check, AlertCircle } from "lucide-react";

interface DetailsSheetProps {
  restaurant: Restaurant | null;
  onClose: () => void;
}

export default function DetailsSheet({ restaurant, onClose }: DetailsSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    function onTouchStart(e: TouchEvent) { startY.current = e.touches[0].clientY; }
    function onTouchEnd(e: TouchEvent) {
      if (startY.current === null) return;
      if (e.changedTouches[0].clientY - startY.current > 60) onClose();
      startY.current = null;
    }
    sheet.addEventListener("touchstart", onTouchStart, { passive: true });
    sheet.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      sheet.removeEventListener("touchstart", onTouchStart);
      sheet.removeEventListener("touchend", onTouchEnd);
    };
  }, [onClose]);

  useEffect(() => { if (!restaurant) setCopied(false); }, [restaurant]);

  const handleShare = useCallback(() => {
    if (!restaurant || !restaurant.verified) return;
    const url = `${window.location.origin}${window.location.pathname}?r=${restaurant.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  }, [restaurant]);

  return (
    <>
      <div
        className={`fixed inset-0 z-[1500] bg-black/20 backdrop-blur-[1px] transition-opacity duration-300 ${restaurant ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className={`fixed bottom-0 left-0 right-0 z-[2000] bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${restaurant ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {restaurant && (
          <div className="px-6 pb-8 pt-3">
            <div className="flex items-start justify-between mb-1">
              <div className="flex-1 pr-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-800 leading-tight">{restaurant.name}</h2>
                  {!restaurant.verified && (
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide bg-sky-100 text-sky-600 px-2 py-0.5 rounded-full">OSM</span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-sage-500 shrink-0" />
                  <p className="text-xs text-slate-500 leading-snug">{restaurant.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {restaurant.verified && (
                  <button
                    onClick={handleShare}
                    className={`h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold border transition-all duration-200 ${copied ? "bg-sage-500 text-white border-sage-600" : "bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200"}`}
                  >
                    {copied ? <><Check className="w-3.5 h-3.5" /><span>Copied!</span></> : <><Share2 className="w-3.5 h-3.5" /><span>Share</span></>}
                  </button>
                )}
                <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mt-3 mb-4">{restaurant.blurb}</p>

            {!restaurant.verified ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-sky-700">Allergen info not yet verified</p>
                  <p className="text-xs text-sky-600 mt-1 leading-relaxed">
                    This restaurant was found via OpenStreetMap. Please contact them directly to confirm what allergens they can accommodate.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl p-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Allergen Safety</p>
                <AllergenRow allergens={restaurant.allergens} />
                <p className="text-[10px] text-slate-400 mt-3 text-center">
                  Green = safe &amp; free of allergen &nbsp;·&nbsp; Grey = contains or unknown
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

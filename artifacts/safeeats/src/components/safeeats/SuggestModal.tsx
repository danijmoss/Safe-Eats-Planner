import { useState, useCallback } from "react";
import { Restaurant, Allergens } from "@/lib/restaurants";
import { AllergenKey } from "./FilterBar";
import { MapPin, Loader2, CheckCircle, X } from "lucide-react";

const ALLERGEN_CHIPS: { key: AllergenKey; label: string; emoji: string }[] = [
  { key: "gluten",    label: "Gluten-free",    emoji: "🌾" },
  { key: "dairy",     label: "Dairy-free",     emoji: "🥛" },
  { key: "nuts",      label: "Nut-free",       emoji: "🥜" },
  { key: "shellfish", label: "Shellfish-free", emoji: "🦐" },
  { key: "soy",       label: "Soy-free",       emoji: "🫘" },
  { key: "onion",     label: "Onion-free",     emoji: "🧅" },
  { key: "garlic",    label: "Garlic-free",    emoji: "🧄" },
];

const EMPTY_ALLERGENS: Allergens = {
  gluten: false, dairy: false, nuts: false, shellfish: false,
  soy: false, onion: false, garlic: false,
};

interface GeoResult { lat: number; lng: number; display: string }

interface SuggestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: (restaurant: Restaurant) => void;
}

export default function SuggestModal({ isOpen, onClose, onSubmitted }: SuggestModalProps) {
  const [name, setName] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [geo, setGeo] = useState<GeoResult | null>(null);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState(false);
  const [blurb, setBlurb] = useState("");
  const [allergens, setAllergens] = useState<Allergens>({ ...EMPTY_ALLERGENS });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const reset = useCallback(() => {
    setName(""); setAddressInput(""); setGeo(null); setGeocoding(false);
    setGeocodeError(false); setBlurb(""); setAllergens({ ...EMPTY_ALLERGENS });
    setSubmitting(false); setSubmitted(false); setError("");
  }, []);

  const handleClose = useCallback(() => { reset(); onClose(); }, [reset, onClose]);

  const handleGeocode = useCallback(async () => {
    if (!addressInput.trim()) return;
    setGeocoding(true);
    setGeocode(null);
    setGeocodeError(false);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(addressInput)}`
      );
      const data = await res.json() as { lat: string; lon: string; display_name: string }[];
      if (data.length > 0) {
        setGeo({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), display: data[0].display_name });
      } else {
        setGeocodeError(true);
      }
    } catch {
      setGeocodeError(true);
    } finally {
      setGeocoding(false);
    }
  }, [addressInput]);

  const toggleAllergen = useCallback((key: AllergenKey) => {
    setAllergens((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!name.trim()) { setError("Please enter a restaurant name."); return; }
    if (!geo) { setError("Please find and confirm the address first."); return; }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), address: geo.display, lat: geo.lat, lng: geo.lng, blurb: blurb.trim(), allergens }),
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json() as { id: string; name: string; address: string; lat: number; lng: number; blurb: string; allergens: Allergens };
      setSubmitted(true);
      onSubmitted({
        ...data,
        verified: false,
        suggested: true,
      });
      setTimeout(() => { reset(); onClose(); }, 2500);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [name, geo, blurb, allergens, onSubmitted, reset, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-[3000] bg-black/30 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={handleClose}
      />
      <div
        className={`fixed bottom-0 left-0 right-0 z-[3100] bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${isOpen ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {submitted ? (
          <div className="px-6 pb-12 pt-4 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-violet-600" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-slate-800">Thanks for the suggestion!</p>
              <p className="text-sm text-slate-500 mt-1"><span className="font-semibold text-violet-600">{name}</span> is now showing on the map.</p>
            </div>
          </div>
        ) : (
          <div className="px-6 pb-8 pt-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Suggest a Restaurant</h2>
                <p className="text-xs text-slate-500 mt-0.5">Help others find allergy-safe spots near them</p>
              </div>
              <button onClick={handleClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Restaurant Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. The Fig Tree"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Address *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={addressInput}
                    onChange={(e) => { setAddressInput(e.target.value); setGeo(null); setGeocodeError(false); }}
                    onKeyDown={(e) => { if (e.key === "Enter") handleGeocode(); }}
                    placeholder="Street address, city, state…"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                  />
                  <button
                    onClick={handleGeocode}
                    disabled={geocoding || !addressInput.trim()}
                    className="px-4 py-3 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-600 transition-colors disabled:opacity-40 flex items-center gap-1.5 shrink-0"
                  >
                    {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                    Find
                  </button>
                </div>
                {geo && (
                  <div className="mt-2 flex items-start gap-2 bg-violet-50 border border-violet-200 rounded-xl px-3 py-2.5">
                    <CheckCircle className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-violet-700 leading-relaxed">{geo.display}</p>
                  </div>
                )}
                {geocodeError && (
                  <p className="mt-1.5 text-xs text-red-500">Address not found. Try adding a city or state.</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Description <span className="font-normal normal-case text-slate-400">(optional)</span></label>
                <textarea
                  value={blurb}
                  onChange={(e) => setBlurb(e.target.value)}
                  placeholder="Brief description — cuisine type, atmosphere, any allergy-friendly notes…"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Which allergens is this restaurant safe for?</label>
                <div className="grid grid-cols-2 gap-2">
                  {ALLERGEN_CHIPS.map(({ key, label, emoji }) => {
                    const on = allergens[key];
                    return (
                      <button
                        key={key}
                        onClick={() => toggleAllergen(key)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all duration-150 ${on ? "bg-violet-50 border-violet-400" : "bg-white border-slate-100 hover:border-slate-200"}`}
                      >
                        <span className="text-xl leading-none">{emoji}</span>
                        <span className={`text-xs font-bold leading-tight ${on ? "text-violet-700" : "text-slate-500"}`}>{label}</span>
                        <div className={`ml-auto w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${on ? "bg-violet-500 border-violet-500" : "border-slate-300"}`}>
                          {on && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400 mt-2">Only tick allergens you know for certain the restaurant accommodates.</p>
              </div>

              {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-violet-500 text-white font-bold text-sm hover:bg-violet-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</> : "Add to SafeEats Map"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

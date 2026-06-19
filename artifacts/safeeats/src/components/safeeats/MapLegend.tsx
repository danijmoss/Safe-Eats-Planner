import { useState } from "react";
import { Info, X } from "lucide-react";

const ITEMS = [
  {
    dot: "#4a9968",
    label: "Verified restaurant",
    desc: "Allergen info confirmed",
  },
  {
    dot: "#38bdf8",
    label: "OpenStreetMap result",
    desc: "No allergen info available",
  },
  {
    dot: "#8b5cf6",
    label: "Community suggestion",
    desc: "User-provided allergen info",
  },
  {
    dot: "#b0c4ba",
    label: "Filtered out",
    desc: "Doesn't match your active filters",
  },
];

export default function MapLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute bottom-48 left-3 z-[1000] flex flex-col items-start gap-2">
      {open && (
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 p-4 w-56">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">Map Legend</p>
            <button
              onClick={() => setOpen(false)}
              className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
            >
              <X className="w-3 h-3 text-slate-500" />
            </button>
          </div>
          <div className="space-y-3">
            {ITEMS.map(({ dot, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  <svg width="20" height="26" viewBox="0 0 20 26" fill="none">
                    <path
                      d="M10 1C5.58 1 2 4.58 2 9c0 6.25 8 16 8 16s8-9.75 8-16c0-4.42-3.58-8-8-8z"
                      fill={dot}
                    />
                    <circle cx="10" cy="9" r="3.5" fill="white" opacity="0.9" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700 leading-tight">{label}</p>
                  <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-xl shadow-md px-3 py-2.5 border text-xs font-bold transition-all ${
          open
            ? "bg-slate-700 text-white border-slate-800"
            : "bg-white/95 backdrop-blur-md text-slate-600 border-slate-200 hover:border-slate-300"
        }`}
        aria-label="Toggle map legend"
      >
        <Info className="w-3.5 h-3.5" />
        <span>Legend</span>
      </button>
    </div>
  );
}

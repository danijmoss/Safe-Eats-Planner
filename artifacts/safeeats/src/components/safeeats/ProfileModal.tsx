import { AllergenKey } from "./FilterBar";

interface ProfileChip {
  key: AllergenKey;
  label: string;
  emoji: string;
  description: string;
}

const PROFILE_ITEMS: ProfileChip[] = [
  { key: "gluten",    label: "Gluten-free",     emoji: "🌾", description: "Wheat, barley, rye" },
  { key: "dairy",     label: "Dairy-free",      emoji: "🥛", description: "Milk, cheese, butter" },
  { key: "nuts",      label: "Nut-free",        emoji: "🥜", description: "Tree nuts & peanuts" },
  { key: "shellfish", label: "Shellfish-free",  emoji: "🦐", description: "Shrimp, crab, lobster" },
  { key: "soy",       label: "Soy-free",        emoji: "🫘", description: "Soybeans & soy products" },
  { key: "onion",     label: "Onion-free",      emoji: "🧅", description: "Onion (Allium)" },
  { key: "garlic",    label: "Garlic-free",     emoji: "🧄", description: "Garlic (Allium)" },
];

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  active: Set<AllergenKey>;
  onToggle: (key: AllergenKey) => void;
  onClearAll: () => void;
}

export default function ProfileModal({ isOpen, onClose, active, onToggle, onClearAll }: ProfileModalProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-[3000] bg-black/30 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      <div
        className={`fixed bottom-0 left-0 right-0 z-[3100] bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${isOpen ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        <div className="px-6 pb-8 pt-2">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="text-lg font-bold text-slate-800">My Allergy Profile</h2>
              <p className="text-xs text-slate-500 mt-0.5">Saved filters apply automatically every visit</p>
            </div>
            {active.size > 0 && (
              <button
                onClick={onClearAll}
                className="text-xs font-semibold text-slate-400 hover:text-red-400 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2">
            {PROFILE_ITEMS.map(({ key, label, emoji, description }) => {
              const on = active.has(key);
              return (
                <button
                  key={key}
                  onClick={() => onToggle(key)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl border-2 transition-all duration-150 text-left ${
                    on
                      ? "bg-sage-50 border-sage-400"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="text-2xl leading-none">{emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold leading-none ${on ? "text-sage-700" : "text-slate-700"}`}>{label}</p>
                    <p className="text-xs text-slate-400 mt-1">{description}</p>
                  </div>
                  <div className={`w-11 h-6 rounded-full flex items-center transition-all duration-200 shrink-0 ${on ? "bg-sage-500 justify-end" : "bg-slate-200 justify-start"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow-sm mx-0.5 transition-all duration-200`} />
                  </div>
                </button>
              );
            })}
          </div>

          <button
            onClick={onClose}
            className="mt-5 w-full py-3 rounded-2xl bg-sage-500 text-white font-bold text-sm hover:bg-sage-600 transition-colors"
          >
            Done — {active.size > 0 ? `${active.size} filter${active.size !== 1 ? "s" : ""} active` : "no filters set"}
          </button>
        </div>
      </div>
    </>
  );
}

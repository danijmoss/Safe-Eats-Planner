import { Allergens } from "@/lib/restaurants";

export type AllergenKey = keyof Allergens;

interface FilterChip {
  key: AllergenKey;
  label: string;
  icon: React.ReactNode;
}

const CHIPS: FilterChip[] = [
  { key: "gluten",    label: "Gluten-free",      icon: <span className="text-[15px] leading-none">🌾</span> },
  { key: "dairy",     label: "Dairy-free",       icon: <span className="text-[15px] leading-none">🥛</span> },
  { key: "nuts",      label: "Nut-free",         icon: <span className="text-[15px] leading-none">🥜</span> },
  { key: "shellfish", label: "Shellfish-free",   icon: <span className="text-[15px] leading-none">🦐</span> },
  { key: "soy",       label: "Soy-free",         icon: <span className="text-[15px] leading-none">🫘</span> },
  { key: "onion",     label: "Onion (Allium)",   icon: <span className="text-[15px] leading-none">🧅</span> },
  { key: "garlic",    label: "Garlic (Allium)",  icon: <span className="text-[15px] leading-none">🧄</span> },
];

interface FilterBarProps {
  active: Set<AllergenKey>;
  onToggle: (key: AllergenKey) => void;
  matchCount: number;
  totalCount: number;
}

export default function FilterBar({ active, onToggle, matchCount, totalCount }: FilterBarProps) {
  const hasFilter = active.size > 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[1000] pointer-events-none">
      <div className="pointer-events-auto">
        {hasFilter && (
          <div className="flex justify-center pb-1">
            <div className="bg-white/90 backdrop-blur-md rounded-full px-3 py-1 shadow border border-sage-200 text-xs font-semibold text-sage-700">
              {matchCount === totalCount
                ? `All ${totalCount} restaurants match`
                : `${matchCount} of ${totalCount} restaurants match`}
            </div>
          </div>
        )}

        <div className="bg-white/85 backdrop-blur-md border-t border-slate-100 px-3 pt-3 pb-safe">
          <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
            {CHIPS.map(({ key, label, icon }) => {
              const on = active.has(key);
              return (
                <button
                  key={key}
                  onClick={() => onToggle(key)}
                  className={`flex items-center gap-1.5 shrink-0 px-3.5 py-2 rounded-full text-sm font-semibold border transition-all duration-150 select-none ${
                    on
                      ? "bg-sage-500 text-white border-sage-600 shadow-md scale-105"
                      : "bg-white text-slate-600 border-slate-200 hover:border-sage-300 hover:text-sage-700"
                  }`}
                >
                  <span className="flex items-center justify-center">{icon}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

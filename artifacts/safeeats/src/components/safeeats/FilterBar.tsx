import { Allergens } from "@/lib/restaurants";

export type AllergenKey = keyof Allergens;

interface FilterChip {
  key: AllergenKey;
  label: string;
  icon: React.ReactNode;
}

function OnionIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>
    </svg>
  );
}

function GarlicIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 0 1 5 5c0 3-2.5 5.5-5 8-2.5-2.5-5-5-5-8a5 5 0 0 1 5-5z"/>
      <path d="M8.5 7C9.5 5.5 10.8 4.5 12 4"/>
      <path d="M7 15c-1.5 1-2.5 2.5-2.5 4.5 0 1.5.5 2.5 1.5 3"/>
      <path d="M17 15c1.5 1 2.5 2.5 2.5 4.5 0 1.5-.5 2.5-1.5 3"/>
      <path d="M9 22c1-1 3-1 3-1s2 0 3 1"/>
    </svg>
  );
}

const CHIPS: FilterChip[] = [
  { key: "gluten",    label: "Gluten-free",       icon: <span className="text-[15px] leading-none">🌾</span> },
  { key: "dairy",     label: "Dairy-free",        icon: <span className="text-[15px] leading-none">🥛</span> },
  { key: "nuts",      label: "Nut-free",          icon: <span className="text-[15px] leading-none">🥜</span> },
  { key: "shellfish", label: "Shellfish-free",    icon: <span className="text-[15px] leading-none">🦐</span> },
  { key: "soy",       label: "Soy-free",          icon: <span className="text-[15px] leading-none">🫘</span> },
  { key: "onion",     label: "Onion (Allium)",    icon: <OnionIcon /> },
  { key: "garlic",    label: "Garlic (Allium)",   icon: <GarlicIcon /> },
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
                  <span className="flex items-center justify-center w-[17px] h-[17px]">{icon}</span>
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

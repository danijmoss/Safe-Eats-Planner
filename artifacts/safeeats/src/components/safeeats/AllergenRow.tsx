import { Allergens } from "@/lib/restaurants";
import { AllergenKey } from "./FilterBar";

interface AllergenItem {
  key: AllergenKey;
  label: string;
  icon: React.ReactNode;
}

function WheatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 22 16 8"/>
      <path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94z"/>
      <path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94z"/>
      <path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94z"/>
      <path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4z"/>
      <path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0z"/>
    </svg>
  );
}

function MilkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2h8"/>
      <path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.788a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.789V2"/>
      <path d="M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/>
    </svg>
  );
}

function NutIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.47 14.37A2 2 0 0 1 2 13V7a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v6a2 2 0 0 1-2 2H4a2 2 0 0 1-1.53-.63z"/>
      <path d="M12 12v9"/>
      <path d="M8 12v2a4 4 0 0 0 8 0v-2"/>
      <path d="m3 7 2.5 2.5L8 7"/>
    </svg>
  );
}

function ShellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44"/>
    </svg>
  );
}

function BeanIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-2.84 2.84-4.875 3.98-5 7 0 5 7 6 10 3 3-3 2-10-3-10-.58 0-1.1.134-1.835.598z"/>
      <path d="M5.001 16c.105 1.37.58 2.5 2 4"/>
    </svg>
  );
}

function OnionIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {/* Outer bulb — teardrop shape, wide at base, narrows to point at top */}
      <path d="M12 21a7 7 0 0 0 7-7c0-2.1-1.1-4.1-3-5.5C14 7 12.8 4.3 12 2c-.8 2.3-2 5-4 6.5-1.9 1.4-3 3.4-3 5.5a7 7 0 0 0 7 7z"/>
      {/* Inner layer lines */}
      <path d="M9.5 17a4 4 0 0 1 2.5-.9 4 4 0 0 1 2.5.9"/>
      <path d="M9 13.5c.8-1.2 1.8-1.8 3-1.8s2.2.6 3 1.8"/>
    </svg>
  );
}

function GarlicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {/* Three cloves sprouting upward */}
      <path d="M9 11C8.3 9 8 7 9.5 5"/>
      <path d="M15 11c.7-2 1-4-.5-6"/>
      <path d="M12 10V4"/>
      {/* Shared clove base + leaf tip */}
      <path d="M9.5 5c.7-.8 1.5-1.2 2.5-1.2s1.8.4 2.5 1.2"/>
      {/* Rounded papery head */}
      <path d="M6 14c0-2 1.3-3.5 3-4l6 0c1.7.5 3 2 3 4 0 3.9-2.7 7-6 7S6 17.9 6 14z"/>
      {/* Clove dividers on head */}
      <path d="M9.5 11v3"/>
      <path d="M14.5 11v3"/>
    </svg>
  );
}

const ALLERGENS: AllergenItem[] = [
  { key: "gluten",    label: "Gluten",    icon: <WheatIcon /> },
  { key: "dairy",     label: "Dairy",     icon: <MilkIcon /> },
  { key: "nuts",      label: "Nuts",      icon: <NutIcon /> },
  { key: "shellfish", label: "Shellfish", icon: <ShellIcon /> },
  { key: "soy",       label: "Soy",       icon: <BeanIcon /> },
  { key: "onion",     label: "Onion",     icon: <OnionIcon /> },
  { key: "garlic",    label: "Garlic",    icon: <GarlicIcon /> },
];

interface AllergenRowProps {
  allergens: Allergens;
  myAllergies?: Set<AllergenKey>;
}

function AllergenCell({
  item,
  safe,
  isMine,
}: {
  item: AllergenItem;
  safe: boolean;
  isMine: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1 flex-1">
      {/* Reserved space for "My Allergy" badge — always present to keep icons aligned */}
      <div className="h-[18px] flex items-center justify-center">
        {isMine && (
          <span className="text-[8px] font-bold tracking-wide text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full whitespace-nowrap leading-none">
            My Allergy
          </span>
        )}
      </div>

      <div
        className={[
          "relative w-10 h-10 rounded-xl flex items-center justify-center transition-all",
          safe ? "bg-sage-100 text-sage-600" : "bg-slate-100 text-slate-300",
          isMine ? "ring-2 ring-amber-400 ring-offset-1" : "",
        ].join(" ")}
      >
        {item.icon}
        {!safe && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl overflow-hidden">
            <div className="absolute w-[130%] h-[1.5px] bg-slate-300 rotate-45 rounded-full" />
          </div>
        )}
      </div>

      <span className={`text-[10px] font-semibold leading-none text-center ${safe ? "text-sage-700" : "text-slate-300"}`}>
        {item.label}
      </span>
    </div>
  );
}

export default function AllergenRow({ allergens, myAllergies }: AllergenRowProps) {
  const safeItems = ALLERGENS.filter((item) => allergens[item.key]);
  const unsafeItems = ALLERGENS.filter((item) => !allergens[item.key]);

  return (
    <div className="flex flex-col gap-4 w-full">
      {safeItems.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sage-600">
              ✓ Free of
            </span>
            <div className="flex-1 h-px bg-sage-100" />
          </div>
          <div className="flex flex-wrap gap-2">
            {safeItems.map((item) => (
              <AllergenCell
                key={item.key}
                item={item}
                safe={true}
                isMine={myAllergies?.has(item.key) ?? false}
              />
            ))}
          </div>
        </div>
      )}

      {unsafeItems.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Contains or unknown
            </span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>
          <div className="flex flex-wrap gap-2">
            {unsafeItems.map((item) => (
              <AllergenCell
                key={item.key}
                item={item}
                safe={false}
                isMine={myAllergies?.has(item.key) ?? false}
              />
            ))}
          </div>
        </div>
      )}

      {safeItems.length === 0 && unsafeItems.length === 0 && (
        <p className="text-xs text-slate-400 text-center py-2">No allergen data available</p>
      )}
    </div>
  );
}

import { Allergens } from "@/lib/restaurants";

interface AllergenItem {
  key: keyof Allergens;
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
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>
    </svg>
  );
}

function GarlicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 0 1 5 5c0 3-2.5 5.5-5 8-2.5-2.5-5-5-5-8a5 5 0 0 1 5-5z"/>
      <path d="M8.5 7C9.5 5.5 10.8 4.5 12 4"/>
      <path d="M7 15c-1.5 1-2.5 2.5-2.5 4.5 0 1.5.5 2.5 1.5 3"/>
      <path d="M17 15c1.5 1 2.5 2.5 2.5 4.5 0 1.5-.5 2.5-1.5 3"/>
      <path d="M9 22c1-1 3-1 3-1s2 0 3 1"/>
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
}

export default function AllergenRow({ allergens }: AllergenRowProps) {
  const row1 = ALLERGENS.slice(0, 5);
  const row2 = ALLERGENS.slice(5);

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center justify-between gap-1.5">
        {row1.map(({ key, label, icon }) => {
          const safe = allergens[key];
          return (
            <div key={key} className="flex flex-col items-center gap-1.5 flex-1">
              <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${safe ? "bg-sage-100 text-sage-600" : "bg-slate-100 text-slate-300"}`}>
                {icon}
                {!safe && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl overflow-hidden">
                    <div className="absolute w-[130%] h-[1.5px] bg-slate-300 rotate-45 rounded-full" />
                  </div>
                )}
              </div>
              <span className={`text-[10px] font-semibold leading-none text-center ${safe ? "text-sage-700" : "text-slate-300"}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-6">
        {row2.map(({ key, label, icon }) => {
          const safe = allergens[key];
          return (
            <div key={key} className="flex flex-col items-center gap-1.5">
              <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${safe ? "bg-sage-100 text-sage-600" : "bg-slate-100 text-slate-300"}`}>
                {icon}
                {!safe && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl overflow-hidden">
                    <div className="absolute w-[130%] h-[1.5px] bg-slate-300 rotate-45 rounded-full" />
                  </div>
                )}
              </div>
              <span className={`text-[10px] font-semibold leading-none text-center ${safe ? "text-sage-700" : "text-slate-300"}`}>
                {label} <span className="text-slate-400 font-normal">(Allium)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

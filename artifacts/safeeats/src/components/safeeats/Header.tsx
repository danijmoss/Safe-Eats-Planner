interface HeaderProps {
  onOpenProfile: () => void;
  profileCount: number;
}

export default function Header({ onOpenProfile, profileCount }: HeaderProps) {
  return (
    <div className="absolute top-4 left-0 right-0 z-[1000] flex items-start justify-center px-4 pointer-events-none">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl px-5 py-3 shadow-lg border border-sage-200 flex flex-col items-center gap-0.5 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-sage-500 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">SafeEats</span>
        </div>
        <p className="text-xs text-slate-500 font-medium">Find allergy-safe restaurants near you</p>
      </div>

      <button
        onClick={onOpenProfile}
        className="pointer-events-auto absolute right-4 top-0 flex items-center gap-1.5 bg-white/90 backdrop-blur-md rounded-2xl px-3 py-2.5 shadow-lg border border-sage-200 hover:border-sage-400 transition-colors"
        title="My Allergy Profile"
      >
        <div className="relative">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4a9968" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4"/>
            <path d="M20 21a8 8 0 1 0-16 0"/>
          </svg>
          {profileCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-sage-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
              {profileCount}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-sage-700">My Allergies</span>
      </button>
    </div>
  );
}

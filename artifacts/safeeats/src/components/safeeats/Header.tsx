export default function Header() {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl px-5 py-3 shadow-lg border border-sage-200 flex flex-col items-center gap-0.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-sage-500 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">SafeEats</span>
        </div>
        <p className="text-xs text-slate-500 font-medium">Find allergy-safe restaurants in Richmond, VA</p>
      </div>
    </div>
  );
}

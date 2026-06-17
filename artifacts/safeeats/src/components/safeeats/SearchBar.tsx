import { useState, useRef, useEffect } from "react";
import { Restaurant } from "@/lib/restaurants";

interface SearchBarProps {
  restaurants: Restaurant[];
  onSelect: (restaurant: Restaurant) => void;
}

export default function SearchBar({ restaurants, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim().toLowerCase();
  const suggestions = trimmed.length >= 1
    ? restaurants.filter((r) => r.name.toLowerCase().includes(trimmed)).slice(0, 5)
    : [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(r: Restaurant) {
    setQuery(r.name);
    setOpen(false);
    inputRef.current?.blur();
    onSelect(r);
  }

  function handleClear() {
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  }

  const showDropdown = open && suggestions.length > 0;

  return (
    <div
      ref={containerRef}
      className="absolute top-[88px] left-1/2 -translate-x-1/2 z-[1000] w-[min(360px,calc(100vw-32px))]"
    >
      <div className={`bg-white/95 backdrop-blur-md shadow-lg border border-slate-200 transition-all duration-200 ${showDropdown ? "rounded-2xl" : "rounded-2xl"}`}>
        <div className="flex items-center gap-2 px-3.5 py-2.5">
          <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            className="shrink-0"
          >
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            placeholder="Search restaurants…"
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none font-medium"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
          {query && (
            <button
              onClick={handleClear}
              className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center hover:bg-slate-300 transition-colors shrink-0"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {showDropdown && (
          <div className="border-t border-slate-100 pb-1">
            {suggestions.map((r, i) => (
              <button
                key={r.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(r)}
                className={`w-full flex flex-col items-start px-4 py-2.5 hover:bg-sage-50 transition-colors text-left ${i < suggestions.length - 1 ? "border-b border-slate-50" : ""}`}
              >
                <span className="text-sm font-semibold text-slate-800">{highlight(r.name, trimmed)}</span>
                <span className="text-xs text-slate-400 mt-0.5">{r.address}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function highlight(name: string, query: string) {
  if (!query) return <>{name}</>;
  const idx = name.toLowerCase().indexOf(query);
  if (idx === -1) return <>{name}</>;
  return (
    <>
      {name.slice(0, idx)}
      <mark className="bg-sage-100 text-sage-800 rounded-sm px-0.5">{name.slice(idx, idx + query.length)}</mark>
      {name.slice(idx + query.length)}
    </>
  );
}

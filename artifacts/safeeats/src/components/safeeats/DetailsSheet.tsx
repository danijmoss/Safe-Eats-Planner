import { useEffect, useRef, useState, useCallback } from "react";
import { Restaurant } from "@/lib/restaurants";
import AllergenRow from "./AllergenRow";
import { AllergenKey } from "./FilterBar";
import {
  X, MapPin, Share2, Check, AlertCircle, ThumbsUp, ThumbsDown,
  Users, Flag, Navigation, ExternalLink, Clock, ChevronDown, BookOpen, Mail, Link, Globe,
} from "lucide-react";
import { haversineMeters } from "@/lib/distance";
import {
  WeeklyHours, isOpenNow, formatSlot, getTodayKey,
  DAY_KEYS, DAY_SHORT, DAY_LABELS,
} from "@/lib/hours";

interface Tally { accurate: number; inaccurate: number; total: number }
type Vote = "accurate" | "inaccurate";

const VOTE_KEY = (id: string) => `safeeats_vote_${id}`;
const REPORTED_KEY = (id: string) => `safeeats_reported_${id}`;

function getSavedVote(id: string): Vote | null {
  try { return (localStorage.getItem(VOTE_KEY(id)) as Vote) || null; } catch { return null; }
}
function saveVote(id: string, vote: Vote) {
  try { localStorage.setItem(VOTE_KEY(id), vote); } catch {}
}
function hasReported(id: string): boolean {
  try { return !!localStorage.getItem(REPORTED_KEY(id)); } catch { return false; }
}
function markReported(id: string) {
  try { localStorage.setItem(REPORTED_KEY(id), "1"); } catch {}
}

function formatDistance(meters: number): string {
  const miles = meters / 1609.34;
  if (miles < 0.1) return "< 0.1 mi";
  return `${miles.toFixed(1)} mi`;
}

const REPORT_REASONS = [
  "Allergen info is incorrect",
  "Restaurant is permanently closed",
  "Wrong location on map",
  "Duplicate listing",
  "Other",
];

function HoursSection({ hours }: { hours: WeeklyHours }) {
  const [expanded, setExpanded] = useState(false);
  const todayKey = getTodayKey();
  const todaySlot = hours[todayKey];
  const openStatus = isOpenNow(hours);

  return (
    <div className="mt-3 bg-slate-50 rounded-2xl px-4 py-3">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {openStatus === true && (
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">Open Now</span>
          )}
          {openStatus === false && (
            <span className="text-xs font-bold text-red-500 bg-red-50 border border-red-200 rounded-full px-2 py-0.5">Closed</span>
          )}
          {openStatus === null && (
            <span className="text-xs font-bold text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">Closed Today</span>
          )}
          {todaySlot && (
            <span className="text-xs text-slate-500">{formatSlot(todaySlot)}</span>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
          {DAY_KEYS.map((day) => {
            const slot = hours[day];
            const isToday = day === todayKey;
            return (
              <div key={day} className={`flex items-center justify-between text-xs ${isToday ? "font-semibold text-slate-800" : "text-slate-500"}`}>
                <span className={isToday ? "text-sage-600" : ""}>{DAY_LABELS[day].slice(0, 3)}{isToday ? " (today)" : ""}</span>
                <span>{slot ? formatSlot(slot) : <span className="text-slate-300">Closed</span>}</span>
              </div>
            );
          })}
          <p className="text-[10px] text-slate-300 pt-1">Hours may vary — confirm with the restaurant.</p>
        </div>
      )}
    </div>
  );
}

interface ReportSectionProps { restaurantId: string }

function ReportSection({ restaurantId }: ReportSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(() => hasReported(restaurantId));

  if (done) {
    return (
      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1">
        <Flag className="w-3 h-3" /> Issue reported — thank you.
      </p>
    );
  }

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="text-[11px] text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 mt-1"
      >
        <Flag className="w-3 h-3" /> Report an issue
      </button>
    );
  }

  async function handleSubmit() {
    if (!reason) return;
    setSubmitting(true);
    try {
      await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, reason }),
      });
      markReported(restaurantId);
      setDone(true);
    } catch {}
    setSubmitting(false);
  }

  return (
    <div className="mt-2 bg-red-50 border border-red-100 rounded-xl p-3">
      <p className="text-xs font-semibold text-red-700 mb-2">What's the issue?</p>
      <div className="space-y-1.5">
        {REPORT_REASONS.map((r) => (
          <label key={r} className="flex items-center gap-2 cursor-pointer">
            <div
              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${reason === r ? "border-red-500 bg-red-500" : "border-slate-300"}`}
              onClick={() => setReason(r)}
            >
              {reason === r && <div className="w-2 h-2 rounded-full bg-white" />}
            </div>
            <span className="text-xs text-slate-600">{r}</span>
          </label>
        ))}
      </div>
      <div className="flex gap-2 mt-3">
        <button
          onClick={handleSubmit}
          disabled={!reason || submitting}
          className="flex-1 py-2 rounded-lg bg-red-500 text-white text-xs font-bold disabled:opacity-40 hover:bg-red-600 transition-colors"
        >
          {submitting ? "Submitting…" : "Submit Report"}
        </button>
        <button
          onClick={() => { setExpanded(false); setReason(""); }}
          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

interface DetailsSheetProps {
  restaurant: Restaurant | null;
  onClose: () => void;
  myAllergies: Set<AllergenKey>;
  userLocation?: { lat: number; lng: number } | null;
}

export default function DetailsSheet({ restaurant, onClose, myAllergies, userLocation }: DetailsSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const [tally, setTally] = useState<Tally | null>(null);
  const [myVote, setMyVote] = useState<Vote | null>(null);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    function onTouchStart(e: TouchEvent) { startY.current = e.touches[0].clientY; }
    function onTouchEnd(e: TouchEvent) {
      if (startY.current === null) return;
      if (e.changedTouches[0].clientY - startY.current > 60) onClose();
      startY.current = null;
    }
    sheet.addEventListener("touchstart", onTouchStart, { passive: true });
    sheet.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      sheet.removeEventListener("touchstart", onTouchStart);
      sheet.removeEventListener("touchend", onTouchEnd);
    };
  }, [onClose]);

  // Close share menu on outside click
  useEffect(() => {
    if (!showShareMenu) return;
    function handleOutside(e: MouseEvent) {
      if (shareMenuRef.current && !shareMenuRef.current.contains(e.target as Node)) {
        setShowShareMenu(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showShareMenu]);

  useEffect(() => {
    if (!restaurant) { setCopied(false); setShowShareMenu(false); setTally(null); setMyVote(null); return; }
    if (!restaurant.verified) return;
    setTally(null);
    setMyVote(getSavedVote(restaurant.id));
    fetch(`/api/ratings/${restaurant.id}`)
      .then((r) => r.json())
      .then((data: Tally) => setTally(data))
      .catch(() => {});
  }, [restaurant]);

  const getShareUrl = useCallback(() => {
    if (!restaurant) return window.location.href;
    return `${window.location.origin}${window.location.pathname}?r=${restaurant.id}`;
  }, [restaurant]);

  const getShareText = useCallback(() => {
    if (!restaurant) return "";
    const safeList = (Object.entries(restaurant.allergens) as [string, boolean][])
      .filter(([, v]) => v)
      .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
    const safeStr = safeList.length ? `Safe for: ${safeList.join(", ")}. ` : "";
    return `Check out ${restaurant.name} on SafeEats! ${safeStr}${restaurant.address}`;
  }, [restaurant]);

  const handleCopyLink = useCallback(() => {
    const url = getShareUrl();
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setShowShareMenu(false);
      setTimeout(() => setCopied(false), 2200);
    });
  }, [getShareUrl]);

  const handleShareEmail = useCallback(() => {
    const url = getShareUrl();
    const text = getShareText();
    const subject = encodeURIComponent(`SafeEats: ${restaurant?.name ?? "Restaurant"}`);
    const body = encodeURIComponent(`${text}\n\n${url}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
    setShowShareMenu(false);
  }, [getShareUrl, getShareText, restaurant]);

  const handleShareTwitter = useCallback(() => {
    const url = getShareUrl();
    const text = encodeURIComponent(getShareText());
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`, "_blank");
    setShowShareMenu(false);
  }, [getShareUrl, getShareText]);

  const handleShareFacebook = useCallback(() => {
    const url = getShareUrl();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");
    setShowShareMenu(false);
  }, [getShareUrl]);

  const handleShareWhatsApp = useCallback(() => {
    const url = getShareUrl();
    const text = encodeURIComponent(`${getShareText()} ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
    setShowShareMenu(false);
  }, [getShareUrl, getShareText]);

  const handleVote = useCallback(async (vote: Vote) => {
    if (!restaurant || myVote || voting) return;
    setVoting(true);
    try {
      const res = await fetch(`/api/ratings/${restaurant.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote }),
      });
      if (res.ok) {
        const data: Tally = await res.json();
        setTally(data);
        setMyVote(vote);
        saveVote(restaurant.id, vote);
      }
    } catch {}
    setVoting(false);
  }, [restaurant, myVote, voting]);

  const isSuggested = Boolean(restaurant?.suggested);
  const isOSM = restaurant && !restaurant.verified && !isSuggested;

  const distanceMeters =
    restaurant && userLocation
      ? haversineMeters(userLocation.lat, userLocation.lng, restaurant.lat, restaurant.lng)
      : null;

  const directionsUrl = userLocation
    ? `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${restaurant?.lat},${restaurant?.lng}`
    : `https://www.google.com/maps/dir//${restaurant?.lat},${restaurant?.lng}`;

  return (
    <>
      <div
        className={`fixed inset-0 z-[1500] bg-black/20 backdrop-blur-[1px] transition-opacity duration-300 ${restaurant ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className={`fixed bottom-0 left-0 right-0 z-[2000] bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${restaurant ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        {restaurant && (
          <div className="pb-8 max-h-[80vh] overflow-y-auto">
            {/* Restaurant photo */}
            {restaurant.imageUrl && (
              <div className="px-4 pb-3">
                <img
                  src={restaurant.imageUrl}
                  alt={`${restaurant.name} exterior`}
                  className="w-full h-40 object-cover rounded-2xl bg-slate-100"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                />
              </div>
            )}
            <div className="px-6 pt-1">
            {/* Header row */}
            <div className="flex items-start justify-between mb-1">
              <div className="flex-1 pr-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-800 leading-tight">{restaurant.name}</h2>
                  {isOSM && (
                    <span className="text-[10px] font-bold uppercase tracking-wide bg-sky-100 text-sky-600 px-2 py-0.5 rounded-full">OSM</span>
                  )}
                  {isSuggested && (
                    <span className="text-[10px] font-bold uppercase tracking-wide bg-violet-100 text-violet-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Users className="w-2.5 h-2.5" />Community
                    </span>
                  )}
                </div>

                {/* Address + distance */}
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sage-500 shrink-0" />
                    <p className="text-xs text-slate-500 leading-snug">{restaurant.address}</p>
                  </div>
                  {distanceMeters !== null && (
                    <div className="flex items-center gap-1 bg-sage-50 border border-sage-200 rounded-full px-2 py-0.5">
                      <Navigation className="w-3 h-3 text-sage-500 shrink-0" />
                      <span className="text-[11px] font-semibold text-sage-700">{formatDistance(distanceMeters)} away</span>
                    </div>
                  )}
                </div>

                {/* Action links row */}
                <div className="flex items-center gap-4 mt-2 flex-wrap">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Get directions
                  </a>
                  {restaurant.websiteUrl && (
                    <a
                      href={restaurant.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      Website
                    </a>
                  )}
                  {restaurant.menuUrl && (
                    <a
                      href={restaurant.menuUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700 transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      View menu
                    </a>
                  )}
                </div>
              </div>

              {/* Share + close */}
              <div className="flex items-center gap-2 shrink-0">
                {restaurant.verified && (
                  <div className="relative" ref={shareMenuRef}>
                    <button
                      onClick={() => setShowShareMenu((v) => !v)}
                      className={`h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold border transition-all duration-200 ${copied ? "bg-sage-500 text-white border-sage-600" : "bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200"}`}
                    >
                      {copied
                        ? <><Check className="w-3.5 h-3.5" /><span>Copied!</span></>
                        : <><Share2 className="w-3.5 h-3.5" /><span>Share</span></>}
                    </button>

                    {/* Share dropdown */}
                    {showShareMenu && (
                      <div className="absolute right-0 top-10 z-[3000] bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 min-w-[190px] animate-in fade-in slide-in-from-top-2 duration-150">
                        <button
                          onClick={handleCopyLink}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Link className="w-4 h-4 text-slate-400 shrink-0" />
                          Copy link
                        </button>
                        <button
                          onClick={handleShareEmail}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                          Email
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <button
                          onClick={handleShareTwitter}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          {/* X / Twitter */}
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.402 6.231H2.744l7.728-8.83L1.254 2.25H8.08l4.253 5.623L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                          </svg>
                          X (Twitter)
                        </button>
                        <button
                          onClick={handleShareFacebook}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          {/* Facebook */}
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M24 12.073C24 5.404 18.627 0 12 0S0 5.404 0 12.073c0 6.027 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047V9.43c0-3.021 1.793-4.688 4.533-4.688 1.312 0 2.686.235 2.686.235v2.953h-1.514c-1.491 0-1.956.93-1.956 1.874v2.25h3.328l-.532 3.49h-2.796v8.437C19.612 23.093 24 18.1 24 12.073z" />
                          </svg>
                          Facebook
                        </button>
                        <button
                          onClick={handleShareWhatsApp}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          {/* WhatsApp */}
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                          </svg>
                          WhatsApp
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </div>

            {/* Hours */}
            {restaurant.hours && <HoursSection hours={restaurant.hours} />}

            {/* Blurb */}
            {restaurant.blurb && (
              <p className="text-sm text-slate-600 leading-relaxed mt-3 mb-4">{restaurant.blurb}</p>
            )}

            {/* OSM notice / allergen section */}
            {isOSM ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-sky-700">Allergen info not yet verified</p>
                  <p className="text-xs text-sky-600 mt-1 leading-relaxed">Found via OpenStreetMap. Contact the restaurant directly to confirm what allergens they accommodate.</p>
                </div>
              </div>
            ) : (
              <>
                {isSuggested && (
                  <div className="bg-violet-50 border border-violet-200 rounded-xl px-3 py-2.5 flex gap-2 mb-3">
                    <Users className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-violet-700 leading-relaxed">
                        <span className="font-semibold">Community suggested.</span> Allergen info is user-provided — please verify before dining.
                      </p>
                      <ReportSection restaurantId={restaurant.id} />
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Allergen Safety</p>
                  <AllergenRow allergens={restaurant.allergens} myAllergies={myAllergies} />
                  <div className="flex items-center justify-center gap-5 mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-lg bg-sage-100 border-2 border-sage-300 shrink-0" />
                      <span className="text-xs font-semibold text-slate-600">Safe / free of allergen</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-lg bg-slate-100 border-2 border-slate-200 shrink-0" />
                      <span className="text-xs font-semibold text-slate-600">Contains or unknown</span>
                    </div>
                  </div>
                </div>

                {restaurant.verified && (
                  <div className="mt-3 bg-slate-50 rounded-2xl px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500 mb-2">Was this allergen info accurate?</p>
                    {myVote ? (
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                          Thanks for your feedback!{" "}
                          {tally && tally.total > 0 && (
                            <span className="font-semibold text-slate-600">
                              {tally.accurate} of {tally.total} {tally.total === 1 ? "person" : "people"} said accurate.
                            </span>
                          )}
                        </p>
                        <div className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${myVote === "accurate" ? "bg-sage-100 text-sage-700" : "bg-red-100 text-red-600"}`}>
                          {myVote === "accurate" ? <ThumbsUp className="w-3.5 h-3.5" /> : <ThumbsDown className="w-3.5 h-3.5" />}
                          <span>{myVote === "accurate" ? "Accurate" : "Inaccurate"}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleVote("accurate")}
                          disabled={voting}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sage-100 text-sage-700 text-xs font-bold hover:bg-sage-200 transition-colors disabled:opacity-50"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Accurate</span>
                          {tally && tally.accurate > 0 && <span className="bg-sage-200 text-sage-800 rounded-full px-1.5 py-0.5 text-[9px]">{tally.accurate}</span>}
                        </button>
                        <button
                          onClick={() => handleVote("inaccurate")}
                          disabled={voting}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>Inaccurate</span>
                          {tally && tally.inaccurate > 0 && <span className="bg-red-100 text-red-700 rounded-full px-1.5 py-0.5 text-[9px]">{tally.inaccurate}</span>}
                        </button>
                        {tally && tally.total > 0 && (
                          <span className="text-[10px] text-slate-400 ml-auto">{tally.total} {tally.total === 1 ? "vote" : "votes"}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
            </div>{/* end px-6 pt-1 */}
          </div>
        )}
      </div>
    </>
  );
}

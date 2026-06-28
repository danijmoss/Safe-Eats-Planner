export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export type WeeklyHours = Partial<Record<DayKey, string>>; // "HH:MM-HH:MM" or omit if closed

export const DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const DAY_LABELS: Record<DayKey, string> = {
  sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday",
  thu: "Thursday", fri: "Friday", sat: "Saturday",
};
export const DAY_SHORT: Record<DayKey, string> = {
  sun: "Sun", mon: "Mon", tue: "Tue", wed: "Wed",
  thu: "Thu", fri: "Fri", sat: "Sat",
};

export function getTodayKey(): DayKey {
  return DAY_KEYS[new Date().getDay()];
}

export function isOpenNow(hours: WeeklyHours): boolean | null {
  const slot = hours[getTodayKey()];
  if (!slot) return null;
  const [openStr, closeStr] = slot.split("-");
  const [oh, om] = openStr.split(":").map(Number);
  const [ch, cm] = closeStr.split(":").map(Number);
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const open = oh * 60 + om;
  const close = ch * 60 + cm;
  return close <= open
    ? cur >= open || cur < close  // crosses midnight
    : cur >= open && cur < close;
}

export function fmt12(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hr = h % 12 || 12;
  return m === 0 ? `${hr} ${period}` : `${hr}:${m.toString().padStart(2, "0")} ${period}`;
}

export function formatSlot(slot: string): string {
  const [start, end] = slot.split("-");
  return `${fmt12(start)} – ${fmt12(end)}`;
}

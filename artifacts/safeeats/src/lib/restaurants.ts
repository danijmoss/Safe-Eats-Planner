import data from "../data/restaurants.json";
import { WeeklyHours } from "./hours";

export interface Allergens {
  gluten: boolean;
  dairy: boolean;
  nuts: boolean;
  shellfish: boolean;
  soy: boolean;
  onion: boolean;
  garlic: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  blurb: string;
  allergens: Allergens;
  verified: boolean;
  suggested?: boolean;
  hours?: WeeklyHours;
  menuUrl?: string;
  websiteUrl?: string;
  imageUrl?: string;
}

export function getRestaurants(): Restaurant[] {
  return (data as Omit<Restaurant, "verified" | "suggested">[]).map((r) => ({
    ...r,
    verified: true,
    suggested: false,
  }));
}

import data from "../data/restaurants.json";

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
}

export function getRestaurants(): Restaurant[] {
  return data as Restaurant[];
}

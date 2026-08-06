export type AllergenKey = 'gluten' | 'dairy' | 'nuts' | 'shellfish' | 'soy' | 'onion' | 'garlic';

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  blurb: string;
  allergens: Record<AllergenKey, boolean>;
  verified: boolean;
  hours?: Partial<Record<string, string>>;
  menuUrl?: string;
  websiteUrl?: string;
  imageUrl?: string;
}

export const ALLERGEN_KEYS: AllergenKey[] = [
  'gluten', 'dairy', 'nuts', 'shellfish', 'soy', 'onion', 'garlic',
];

export const ALLERGEN_LABELS: Record<AllergenKey, string> = {
  gluten: 'Gluten',
  dairy: 'Dairy',
  nuts: 'Nuts',
  shellfish: 'Shellfish',
  soy: 'Soy',
  onion: 'Onion',
  garlic: 'Garlic',
};

export const ALLERGEN_DESCRIPTIONS: Record<AllergenKey, string> = {
  gluten: 'Wheat, barley, rye, oats',
  dairy: 'Milk, cheese, butter, cream',
  nuts: 'Almonds, cashews, walnuts, etc.',
  shellfish: 'Shrimp, crab, lobster, clams',
  soy: 'Soybeans and soy-derived products',
  onion: 'Onions, leeks, shallots, chives',
  garlic: 'Garlic and garlic-derived products',
};

export const RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    name: 'The Roosevelt',
    address: '623 N 25th St, Richmond, VA 23223',
    lat: 37.5484,
    lng: -77.4234,
    blurb: 'A fan-favorite neighborhood bistro with a seasonal menu. Staff are allergy-aware and happy to accommodate.',
    allergens: { gluten: false, dairy: true, nuts: true, shellfish: true, soy: true, onion: false, garlic: false },
    verified: true,
    hours: { tue: '17:00-22:00', wed: '17:00-22:00', thu: '17:00-22:00', fri: '17:00-23:00', sat: '17:00-23:00', sun: '17:00-21:00' },
    websiteUrl: 'https://www.therooseveltrichmond.com',
    menuUrl: 'https://www.therooseveltrichmond.com/menus',
    imageUrl: 'https://www.southernliving.com/thmb/LFcv_OLg3xwUJiDOBVbSWZZq5hQ=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/bos-the-roosevelt-01-exterior-day-1-8ffac0a1b66c4c849e5986377528eca2.jpg',
  },
  {
    id: '2',
    name: 'Rappahannock Oyster Bar',
    address: '320 E Grace St, Richmond, VA 23219',
    lat: 37.5407,
    lng: -77.4346,
    blurb: 'Farm-to-table seafood with a commitment to responsible sourcing. Gluten-free options prominently marked.',
    allergens: { gluten: true, dairy: true, nuts: true, shellfish: false, soy: true, onion: false, garlic: false },
    verified: true,
    hours: { mon: '11:30-22:00', tue: '11:30-22:00', wed: '11:30-22:00', thu: '11:30-22:00', fri: '11:30-23:00', sat: '11:30-23:00', sun: '11:30-21:00' },
    websiteUrl: 'https://www.rroysterbar.com',
    menuUrl: 'https://www.rroysterbar.com/menus',
    imageUrl: 'https://www.mcmillanpazdansmith.com/wp-content/uploads/slider41/rappahannock-oyster-bar-4.jpg',
  },
  {
    id: '3',
    name: 'Secco Wine Bar',
    address: '2933 W Cary St, Richmond, VA 23221',
    lat: 37.5527,
    lng: -77.4783,
    blurb: 'Wine-focused dining with a rotating small-plates menu. Excellent nut-free and dairy-free choices available.',
    allergens: { gluten: false, dairy: false, nuts: true, shellfish: true, soy: true, onion: true, garlic: true },
    verified: true,
    hours: { tue: '16:00-23:00', wed: '16:00-23:00', thu: '16:00-23:00', fri: '14:00-00:00', sat: '14:00-00:00', sun: '14:00-22:00' },
    websiteUrl: 'https://www.seccowinebar.com',
    menuUrl: 'https://www.seccowinebar.com/menu',
    imageUrl: 'https://s3-media0.fl.yelpcdn.com/bphoto/ibWepfR677uKpQr6sebPqg/l.jpg',
  },
  {
    id: '4',
    name: "Perly's",
    address: '111 E Grace St, Richmond, VA 23219',
    lat: 37.5399,
    lng: -77.4359,
    blurb: 'A Richmond institution serving classic Jewish-American deli fare. Ask your server about allergen modifications.',
    allergens: { gluten: false, dairy: false, nuts: false, shellfish: true, soy: false, onion: false, garlic: false },
    verified: true,
    hours: { tue: '08:00-15:00', wed: '08:00-15:00', thu: '08:00-15:00', fri: '08:00-15:00', sat: '09:00-15:00', sun: '09:00-15:00' },
    websiteUrl: 'https://www.perlysrichmond.com',
    menuUrl: 'https://www.perlysrichmond.com/menu',
    imageUrl: 'https://nctriangledining.com/wp-content/uploads/2021/12/PerlysRVA-CounterDiners.jpg.webp',
  },
  {
    id: '5',
    name: "L'Opossum",
    address: '626 China St, Richmond, VA 23220',
    lat: 37.5518,
    lng: -77.4628,
    blurb: 'Theatrical and inventive, this beloved spot offers vegan and gluten-free menus on request.',
    allergens: { gluten: true, dairy: true, nuts: false, shellfish: true, soy: false, onion: true, garlic: false },
    verified: true,
    hours: { tue: '17:30-22:30', wed: '17:30-22:30', thu: '17:30-22:30', fri: '17:30-23:00', sat: '17:30-23:00', sun: '17:30-21:30' },
    websiteUrl: 'https://www.lopossum.com',
    menuUrl: 'https://www.lopossum.com/menus',
    imageUrl: 'https://images.squarespace-cdn.com/content/v1/53c7d015e4b026acf2ddabcd/1554054284611-C8XEMOKNBF2SKKV6AC1K/Exterior+of+Restaurant+at+Night.jpg',
  },
  {
    id: '6',
    name: 'Brenner Pass',
    address: '608 Johnston Willis Dr, Richmond, VA 23235',
    lat: 37.5013,
    lng: -77.5603,
    blurb: 'Alpine-inspired cuisine with an extensive menu. Soy-free and shellfish-free dishes always available.',
    allergens: { gluten: false, dairy: false, nuts: false, shellfish: true, soy: true, onion: false, garlic: false },
    verified: true,
    hours: { mon: '17:00-22:00', tue: '17:00-22:00', wed: '17:00-22:00', thu: '17:00-22:00', fri: '17:00-23:00', sat: '17:00-23:00', sun: '17:00-21:00' },
    websiteUrl: 'https://www.brennerpassrva.com',
    menuUrl: 'https://www.brennerpassrva.com/menus',
    imageUrl: 'https://resizer.otstatic.com/v2/photos/xlarge/1/25899177.webp',
  },
  {
    id: '7',
    name: 'ZZQ Texas Craft Barbeque',
    address: '3201 W Moore St, Richmond, VA 23230',
    lat: 37.5607,
    lng: -77.4779,
    blurb: 'Award-winning craft BBQ that is naturally gluten-free and nut-free. A paradise for allergy-conscious meat lovers.',
    allergens: { gluten: true, dairy: true, nuts: true, shellfish: true, soy: false, onion: true, garlic: true },
    verified: true,
    hours: { wed: '11:00-21:00', thu: '11:00-21:00', fri: '11:00-21:00', sat: '11:00-21:00', sun: '11:00-19:00' },
    websiteUrl: 'https://www.zzqrva.com',
    menuUrl: 'https://www.zzqrva.com/menu',
    imageUrl: 'https://s3-media0.fl.yelpcdn.com/bphoto/qDWdttg3eoon2lNnxfJj-g/l.jpg',
  },
  {
    id: '8',
    name: 'Cobra Cabana',
    address: '132 W 7th St, Richmond, VA 23224',
    lat: 37.5175,
    lng: -77.4419,
    blurb: 'A funky South American and Cuban-inspired spot with plenty of dairy-free and shellfish-free menu items.',
    allergens: { gluten: false, dairy: true, nuts: true, shellfish: true, soy: true, onion: false, garlic: false },
    verified: true,
    hours: { mon: '11:00-22:00', tue: '11:00-22:00', wed: '11:00-22:00', thu: '11:00-22:00', fri: '11:00-23:00', sat: '11:00-23:00', sun: '12:00-21:00' },
    websiteUrl: 'https://www.cobracabana.com',
    menuUrl: 'https://www.cobracabana.com/menu',
    imageUrl: 'https://s3-media0.fl.yelpcdn.com/bphoto/U9uRY7UJvpULrFy7mFJRJw/l.jpg',
  },
];

/** Returns true if open, false if closed, null if no hours data */
export function getIsOpenNow(hours?: Partial<Record<string, string>>): boolean | null {
  if (!hours) return null;
  const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const today = dayKeys[new Date().getDay()];
  const slot = hours[today];
  if (!slot) return false;
  const toMins = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m ?? 0);
  };
  const [start, end] = slot.split('-');
  const now = new Date().getHours() * 60 + new Date().getMinutes();
  const startMins = toMins(start);
  let endMins = toMins(end);
  if (endMins <= startMins) endMins += 1440; // midnight crossover
  return now >= startMins && now < endMins;
}

/** Haversine distance in km */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistanceMi(km: number): string {
  const mi = km * 0.621371;
  if (mi < 0.1) return '< 0.1 mi';
  return `${mi.toFixed(1)} mi`;
}

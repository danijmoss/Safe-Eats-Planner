import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface Allergens {
  gluten: boolean; dairy: boolean; nuts: boolean;
  shellfish: boolean; soy: boolean; onion: boolean; garlic: boolean;
}

interface Suggestion {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  blurb: string;
  allergens: Allergens;
  submittedAt: string;
}

const ALLERGEN_KEYS = ["gluten", "dairy", "nuts", "shellfish", "soy", "onion", "garlic"];
const store: Suggestion[] = [];

router.get("/suggestions", (_req, res) => {
  res.json(store);
});

router.post("/suggestions", (req, res) => {
  const { name, address, lat, lng, blurb, allergens } = req.body as Partial<Suggestion>;

  if (!name?.trim()) { res.status(400).json({ error: "name is required" }); return; }
  if (!address?.trim()) { res.status(400).json({ error: "address is required" }); return; }
  if (typeof lat !== "number" || typeof lng !== "number") {
    res.status(400).json({ error: "lat and lng must be numbers" }); return;
  }
  if (!allergens || typeof allergens !== "object") {
    res.status(400).json({ error: "allergens is required" }); return;
  }

  const safeAllergens: Allergens = Object.fromEntries(
    ALLERGEN_KEYS.map((k) => [k, Boolean((allergens as Record<string, unknown>)[k])])
  ) as Allergens;

  const entry: Suggestion = {
    id: `sug_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    address: address.trim(),
    lat,
    lng,
    blurb: typeof blurb === "string" ? blurb.trim() : "",
    allergens: safeAllergens,
    submittedAt: new Date().toISOString(),
  };

  store.push(entry);
  res.status(201).json(entry);
});

export default router;

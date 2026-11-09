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

  const submittedAllergens = allergens as Partial<Record<keyof Allergens, unknown>>;
  const safeAllergens: Allergens = {
    gluten: Boolean(submittedAllergens.gluten),
    dairy: Boolean(submittedAllergens.dairy),
    nuts: Boolean(submittedAllergens.nuts),
    shellfish: Boolean(submittedAllergens.shellfish),
    soy: Boolean(submittedAllergens.soy),
    onion: Boolean(submittedAllergens.onion),
    garlic: Boolean(submittedAllergens.garlic),
  };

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

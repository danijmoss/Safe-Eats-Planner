import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface Tally { accurate: number; inaccurate: number }
const store = new Map<string, Tally>();

router.get("/ratings/:id", (req, res) => {
  const t = store.get(req.params.id) ?? { accurate: 0, inaccurate: 0 };
  res.json({ ...t, total: t.accurate + t.inaccurate });
});

router.post("/ratings/:id", (req, res) => {
  const { vote } = req.body as { vote?: string };
  if (vote !== "accurate" && vote !== "inaccurate") {
    res.status(400).json({ error: "vote must be 'accurate' or 'inaccurate'" });
    return;
  }
  const cur = store.get(req.params.id) ?? { accurate: 0, inaccurate: 0 };
  const next: Tally = { ...cur, [vote]: cur[vote as keyof Tally] + 1 };
  store.set(req.params.id, next);
  res.json({ ...next, total: next.accurate + next.inaccurate });
});

export default router;

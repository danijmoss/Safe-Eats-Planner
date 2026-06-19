import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface Report {
  id: string;
  restaurantId: string;
  reason: string;
  reportedAt: string;
}

const store: Report[] = [];

router.get("/reports", (_req, res) => {
  res.json(store);
});

router.post("/reports", (req, res) => {
  const { restaurantId, reason } = req.body as Partial<Report>;
  if (!restaurantId?.trim()) { res.status(400).json({ error: "restaurantId is required" }); return; }
  if (!reason?.trim()) { res.status(400).json({ error: "reason is required" }); return; }
  const entry: Report = {
    id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    restaurantId: restaurantId.trim(),
    reason: reason.trim(),
    reportedAt: new Date().toISOString(),
  };
  store.push(entry);
  req.log.info({ restaurantId, reason }, "new report submitted");
  res.status(201).json(entry);
});

export default router;

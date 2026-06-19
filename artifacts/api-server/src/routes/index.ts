import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ratingsRouter from "./ratings";
import suggestionsRouter from "./suggestions";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ratingsRouter);
router.use(suggestionsRouter);
router.use(reportsRouter);

export default router;

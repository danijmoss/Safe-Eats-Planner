import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ratingsRouter from "./ratings";
import suggestionsRouter from "./suggestions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ratingsRouter);
router.use(suggestionsRouter);

export default router;

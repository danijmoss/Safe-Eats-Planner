import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ratingsRouter from "./ratings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ratingsRouter);

export default router;

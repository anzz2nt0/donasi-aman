import { Router, type IRouter } from "express";
import healthRouter from "./health";
import programsRouter from "./programs";
import donationsRouter from "./donations";
import statsRouter from "./stats";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(programsRouter);
router.use(donationsRouter);
router.use(statsRouter);
router.use(adminRouter);

export default router;

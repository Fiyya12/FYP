import { Router } from "express";
import * as controller from "../controllers/attendance.controller";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.use(authenticate);

router.get("/mine", controller.getMyAttendance);

router.post("/clock-in", controller.clockIn);

router.post("/clock-out", controller.clockOut);

router.get(
  "/",
  authorizeRoles("ADMIN", "ASSET_MANAGER"),
  controller.getAllAttendance
);

export default router;
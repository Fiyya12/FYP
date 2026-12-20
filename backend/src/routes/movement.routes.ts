import { Router } from "express";
import * as controller from "../controllers/movement.controller";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorizeRoles("ADMIN", "ASSET_MANAGER", "VIEWER"),
  controller.getMovements
);

router.get(
  "/staff",
  authorizeRoles("ADMIN", "ASSET_MANAGER"),
  controller.getStaff
);

router.post(
  "/",
  authorizeRoles("ADMIN", "ASSET_MANAGER"),
  controller.createMovement
);

router.patch(
  "/:id/collect",
  authorizeRoles("ADMIN", "ASSET_MANAGER", "VIEWER"),
  controller.collectMovement
);

router.patch(
  "/:id/complete",
  authorizeRoles("ADMIN", "ASSET_MANAGER", "VIEWER"),
  controller.completeMovement
);

export default router;
import type { Request, Response } from "express";
import * as service from "../services/movement.service";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

export const getStaff = asyncHandler(
  async (_req: Request, res: Response) => {
    const staff = await service.getStaff();

    res.json({
      success: true,
      data: staff
    });
  }
);

//export const getMovements = asyncHandler(
//  async (_req: Request, res: Response) => {
//    const movements = await service.getMovements();

//    res.json({
//      success: true,
//      data: movements
//    });
//  }
//);
export const getMovements = asyncHandler(
  async (req: Request, res: Response) => {
    const isManager =
      req.user!.role === "ADMIN" ||
      req.user!.role === "ASSET_MANAGER";

    const movements = await service.getMovements(
      isManager ? undefined : req.user!.userId
    );

    res.json({
      success: true,
      data: movements
    });
  }
);

export const createMovement = asyncHandler(
  async (req: Request, res: Response) => {
    const { assetId, staffId, toLocationId, remarks } = req.body;

    if (!assetId || !staffId || !toLocationId) {
      throw new ApiError(
        400,
        "Record, staff and destination are required"
      );
    }

    const movement = await service.createMovement({
      assetId,
      staffId,
      toLocationId,
      remarks
    });

    res.status(201).json({
      success: true,
      message: "Staff assigned successfully",
      data: movement
    });
  }
);

export const collectMovement = asyncHandler(
  async (req: Request, res: Response) => {
    const movement = await service.collectMovement(
      req.params.id as string,
      req.user!.userId
    );

    res.json({
      success: true,
      message: "Record collected successfully",
      data: movement
    });
  }
);

export const completeMovement = asyncHandler(
  async (req: Request, res: Response) => {
    const movement = await service.completeMovement(
      req.params.id as string,
      req.user!.userId
    );

    res.json({
      success: true,
      message: "Record delivered successfully",
      data: movement
    });
  }
);
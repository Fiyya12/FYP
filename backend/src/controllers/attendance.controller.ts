import type { Request, Response } from "express";
import * as service from "../services/attendance.service";
import { asyncHandler } from "../utils/asyncHandler";

export const getMyAttendance = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await service.getMyAttendance(
      req.user!.userId
    );

    res.json({
      success: true,
      data: result
    });
  }
);

export const getAllAttendance = asyncHandler(
  async (_req: Request, res: Response) => {
    const result = await service.getAllAttendance();

    res.json({
      success: true,
      data: result
    });
  }
);

export const clockIn = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await service.clockIn(
      req.user!.userId
    );

    res.status(201).json({
      success: true,
      message: "Clocked in successfully",
      data: result
    });
  }
);

export const clockOut = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await service.clockOut(
      req.user!.userId
    );

    res.json({
      success: true,
      message: "Clocked out successfully",
      data: result
    });
  }
);
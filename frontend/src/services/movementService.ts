import { apiClient } from "./api";
import type { Movement, Staff } from "../types/movement";

export async function getMovements(staffId?: string): Promise<Movement[]> {
  //where: staffId ? { staffId } : undefined,
  const res = await apiClient.get("/movements");
  return res.data.data;
}

export async function getStaff(): Promise<Staff[]> {
  const res = await apiClient.get("/movements/staff");
  return res.data.data;
}

export async function createMovement(data: {
  assetId: string;
  staffId: string;
  toLocationId: string;
  remarks?: string;
}) {
  const res = await apiClient.post("/movements", data);
  return res.data.data as Movement;
}

export async function collectMovement(id: string) {
  const res = await apiClient.patch(
    `/movements/${id}/collect`
  );

  return res.data.data as Movement;
}

export async function completeMovement(id: string) {
  const res = await apiClient.patch(
    `/movements/${id}/complete`
  );

  return res.data.data as Movement;
}
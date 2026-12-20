import { apiClient } from "./api";
import type {
  Attendance,
  MyAttendance
} from "../types/attendance";

export async function getMyAttendance(): Promise<MyAttendance> {
  const res = await apiClient.get("/attendance/mine");
  return res.data.data;
}

export async function getAllAttendance(): Promise<Attendance[]> {
  const res = await apiClient.get("/attendance");
  return res.data.data;
}

export async function clockIn(): Promise<Attendance> {
  const res = await apiClient.post("/attendance/clock-in");
  return res.data.data;
}

export async function clockOut(): Promise<Attendance> {
  const res = await apiClient.post("/attendance/clock-out");
  return res.data.data;
}
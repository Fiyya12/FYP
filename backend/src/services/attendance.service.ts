import prisma from "../utils/prisma";
import { ApiError } from "../utils/ApiError";

export async function getMyAttendance(staffId: string) {
  const active = await prisma.staffAttendance.findFirst({
    where: {
      staffId,
      clockOut: null
    },
    orderBy: {
      clockIn: "desc"
    }
  });

  const history = await prisma.staffAttendance.findMany({
    where: { staffId },
    orderBy: {
      clockIn: "desc"
    },
    take: 100
  });

  return { active, history };
}

export async function getAllAttendance() {
  return prisma.staffAttendance.findMany({
    include: {
      staff: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    },
    orderBy: {
      clockIn: "desc"
    },
    take: 300
  });
}

export async function clockIn(staffId: string) {
  const active = await prisma.staffAttendance.findFirst({
    where: {
      staffId,
      clockOut: null
    }
  });

  if (active) {
    throw new ApiError(409, "You are already clocked in");
  }

  return prisma.staffAttendance.create({
    data: {
      staffId,
      clockIn: new Date(),
      workDate: new Date()
    }
  });
}

export async function clockOut(staffId: string) {
  const active = await prisma.staffAttendance.findFirst({
    where: {
      staffId,
      clockOut: null
    },
    orderBy: {
      clockIn: "desc"
    }
  });

  if (!active) {
    throw new ApiError(409, "You are not currently clocked in");
  }

  return prisma.staffAttendance.update({
    where: {
      id: active.id
    },
    data: {
      clockOut: new Date()
    }
  });
}
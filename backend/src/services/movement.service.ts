import { MovementStatus, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";
import { ApiError } from "../utils/ApiError";

const includeMovement = {
  asset: true,
  staff: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  },
  fromLocation: true,
  toLocation: true
};

export async function getMovements(staffId?: string) {
  return prisma.recordMovement.findMany({
    where: staffId ? { staffId } : undefined,
    include: {
      asset: true,
      staff: true,
      fromLocation: true,
      toLocation: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
export async function getStaff() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    },
    orderBy: {
      name: "asc"
    }
  });
}

export async function createMovement(data: {
  assetId: string;
  staffId: string;
  toLocationId: string;
  remarks?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const asset = await tx.asset.findUnique({
      where: { id: data.assetId }
    });

    const staff = await tx.user.findUnique({
      where: { id: data.staffId }
    });

    const destination = await tx.location.findUnique({
      where: { id: data.toLocationId }
    });

    if (!asset || !staff || !destination) {
      throw new ApiError(404, "Record, staff or location not found");
    }

    if (["RETIRED", "LOST", "DAMAGED"].includes(asset.status)) {
      throw new ApiError(400, "This record cannot be moved");
    }

    const active = await tx.recordMovement.findFirst({
      where: {
        assetId: data.assetId,
        status: {
          in: ["ASSIGNED", "IN_TRANSIT"]
        }
      }
    });

    if (active) {
      throw new ApiError(409, "Record already has an active movement");
    }

    if (asset.locationId === data.toLocationId) {
      throw new ApiError(400, "Destination must differ from current location");
    }

    const movement = await tx.recordMovement.create({
      data: {
        assetId: data.assetId,
        staffId: data.staffId,
        fromLocationId: asset.locationId,
        toLocationId: data.toLocationId,
        remarks: data.remarks,
        status: "ASSIGNED"
      },
      include: includeMovement
    });

    await tx.asset.update({
      where: { id: asset.id },
      data: { status: "IN_TRANSIT" }
    });

    return movement;
  });
}

export async function collectMovement(
  id: string,
  staffId: string
) {
  const movement = await prisma.recordMovement.findUnique({
    where: { id }
  });

  if (!movement) {
    throw new ApiError(404, "Movement not found");
  }

  if (movement.staffId !== staffId) {
    throw new ApiError(403, "Not your assigned movement");
  }

  if (movement.status !== "ASSIGNED") {
    throw new ApiError(400, "Movement cannot be collected");
  }

  return prisma.recordMovement.update({
    where: { id },
    data: {
      status: "IN_TRANSIT",
      collectedAt: new Date()
    },
    include: includeMovement
  });
}

export async function completeMovement(
  id: string,
  staffId: string
) {
  return prisma.$transaction(async (tx) => {
    const movement = await tx.recordMovement.findUnique({
      where: { id }
    });

    if (!movement) {
      throw new ApiError(404, "Movement not found");
    }

    if (movement.staffId !== staffId) {
      throw new ApiError(403, "Not your assigned movement");
    }

    if (movement.status !== "IN_TRANSIT") {
      throw new ApiError(400, "Record must be collected first");
    }

    const updated = await tx.recordMovement.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt: new Date()
      },
      include: includeMovement
    });

    await tx.asset.update({
      where: { id: movement.assetId },
      data: {
        locationId: movement.toLocationId,
        status: "AVAILABLE"
      }
    });

    return updated;
  });
}
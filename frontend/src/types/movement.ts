export type MovementStatus =
  | "ASSIGNED"
  | "IN_TRANSIT"
  | "COMPLETED"
  | "CANCELLED";

export interface Movement {
  id: string;
  assetId: string;
  staffId: string;
  fromLocationId: string | null;
  toLocationId: string;
  remarks: string | null;
  status: MovementStatus;

  assignedAt: string;
  collectedAt: string | null;
  completedAt: string | null;

  asset: {
    id: string;
    assetCode: string;
    name: string;
  };

  staff: {
    id: string;
    name: string;
    email: string;
    role: string;
  };

  fromLocation: {
    id: string;
    name: string;
  } | null;

  toLocation: {
    id: string;
    name: string;
  };
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: string;
}
import { useEffect, useState } from "react";
import { PageContainer } from "../components/layout/PageContainer";
import { useAuth } from "../context/AuthContext";
import { listAssets } from "../services/assetService";
import { listLocations } from "../services/locationService";
import {
  getMovements,
  getStaff,
  createMovement,
  collectMovement,
  completeMovement
} from "../services/movementService";

import type { Movement, Staff } from "../types/movement";
import type { Asset } from "../types/asset";
import type { Location } from "../types/location";

export function RecordMovements() {
  const { user } = useAuth();

  const isAdmin =
    user?.role === "ADMIN" ||
    user?.role === "ASSET_MANAGER";

  const [movements, setMovements] = useState<Movement[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const [assetId, setAssetId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [toLocationId, setToLocationId] = useState("");
  const [remarks, setRemarks] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [m, a, l] = await Promise.all([
        getMovements(),
        listAssets({ page: 1, limit: 500 }),
        listLocations()
      ]);

      setMovements(m);
      setAssets(a.data);
      setLocations(l);

      if (isAdmin) {
        setStaff(await getStaff());
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load data"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await createMovement({
        assetId,
        staffId,
        toLocationId,
        remarks
      });

      setAssetId("");
      setStaffId("");
      setToLocationId("");
      setRemarks("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Assignment failed"
      );
    }
  }

  async function handleCollect(id: string) {
    if (!window.confirm("Confirm that you have collected this record?")) {
      return;
    }

    try {
      await collectMovement(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Collection failed");
    }
  }

  async function handleComplete(id: string) {
    if (!window.confirm("Confirm that this physical record has been delivered?")) {
      return;
    }

    try {
      await completeMovement(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delivery failed");
    }
  }

  const myMovements = isAdmin
    ? movements
    : movements.filter(m => m.staffId === user?.id);

  return (
    <PageContainer>
      <div className="page-header">
        <div>
          <h1>Record Movement</h1>
          <p>
            Assign and track physical records transferred
            between archive locations.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {isAdmin && (
        <div className="card">
          <h2>Assign Staff to Move Record</h2>

          <form onSubmit={handleAssign}>
            <div className="form-group">
              <label>Record</label>

              <select
                className="form-select"
                value={assetId}
                onChange={e => setAssetId(e.target.value)}
                required
              >
                <option value="">Select Record</option>

                {assets
                  .filter(a => !["RETIRED", "LOST", "DAMAGED", "IN_TRANSIT"].includes(a.status))
                  .map(a => (
                    <option key={a.id} value={a.id}>
                      {a.assetCode} - {a.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label>Staff in Charge</label>

              <select
                className="form-select"
                value={staffId}
                onChange={e => setStaffId(e.target.value)}
                required
              >
                <option value="">Select Staff</option>

                {staff.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Destination Location</label>

              <select
                className="form-select"
                value={toLocationId}
                onChange={e => setToLocationId(e.target.value)}
                required
              >
                <option value="">Select Destination</option>

                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name} - {l.building} {l.room}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Remarks</label>

              <textarea
                className="form-input"
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                placeholder="Reason for moving this record"
              />
            </div>

            <button
              className="btn btn-primary"
              type="submit"
            >
              Assign Staff
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h2>Movement History</h2>

        {loading ? (
          <p>Loading movements...</p>
        ) : myMovements.length === 0 ? (
          <p>No movement records found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Record</th>
                  <th>Staff</th>
                  <th>From</th>
                  <th>Destination</th>
                  <th>Assigned</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {myMovements.map(m => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.asset.assetCode}</strong>
                      <br />
                      {m.asset.name}
                    </td>

                    <td>{m.staff.name}</td>

                    <td>
                      {m.fromLocation?.name ?? "Unassigned"}
                    </td>

                    <td>{m.toLocation.name}</td>

                    <td>
                      {new Date(m.assignedAt).toLocaleString()}
                    </td>

                    <td>
                      <span className="status-badge">
                        {m.status.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      {m.status === "ASSIGNED" &&
                        m.staffId === user?.id && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleCollect(m.id)}
                          >
                            Mark as Collected
                          </button>
                        )}

                      {m.status === "IN_TRANSIT" &&
                        m.staffId === user?.id && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleComplete(m.id)}
                          >
                            Confirm Delivered
                          </button>
                        )}

                      {m.status === "COMPLETED" && (
                        <span>Delivered</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
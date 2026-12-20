import { useEffect, useState } from "react";
import { PageContainer } from "../components/layout/PageContainer";
import {
  getMyAttendance,
  clockIn,
  clockOut
} from "../services/attendanceService";

import type {
  Attendance,
  MyAttendance
} from "../types/attendance";

export function StaffAttendance() {
  const [attendance, setAttendance] =
    useState<MyAttendance>({
      active: null,
      history: []
    });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAttendance() {
    try {
      const result = await getMyAttendance();
      setAttendance(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load attendance"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance();
  }, []);

  async function handleClockIn() {
    setError("");

    try {
      await clockIn();
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Clock-in failed");
    }
  }

  async function handleClockOut() {
    setError("");

    try {
      await clockOut();
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Clock-out failed");
    }
  }

  function duration(record: Attendance) {
    if (!record.clockOut) {
      return "In progress";
    }

    const diff =
      new Date(record.clockOut).getTime() -
      new Date(record.clockIn).getTime();

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);

    return `${hours}h ${minutes}m`;
  }

  return (
    <PageContainer>
      <div className="page-header">
        <div>
          <h1>Staff Attendance</h1>
          <p>Record your daily working hours.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="card">
        <h2>Today's Attendance</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <div className="attendance-status">
              <h3>
                {attendance.active
                  ? "Currently Clocked In"
                  : "Not Clocked In"}
              </h3>

              {attendance.active && (
                <p>
                  Clock-in time:{" "}
                  {new Date(
                    attendance.active.clockIn
                  ).toLocaleTimeString()}
                </p>
              )}
            </div>

            {!attendance.active ? (
              <button
                className="btn btn-primary"
                onClick={handleClockIn}
              >
                Clock In
              </button>
            ) : (
              <button
                className="btn btn-danger"
                onClick={handleClockOut}
              >
                Clock Out
              </button>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h2>My Attendance History</h2>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Working Duration</th>
              </tr>
            </thead>

            <tbody>
              {attendance.history.map(record => (
                <tr key={record.id}>
                  <td>
                    {new Date(record.workDate).toLocaleDateString()}
                  </td>

                  <td>
                    {new Date(record.clockIn).toLocaleTimeString()}
                  </td>

                  <td>
                    {record.clockOut
                      ? new Date(record.clockOut).toLocaleTimeString()
                      : "Not clocked out"}
                  </td>

                  <td>{duration(record)}</td>
                </tr>
              ))}

              {attendance.history.length === 0 && (
                <tr>
                  <td colSpan={4}>No attendance history.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageContainer>
  );
}
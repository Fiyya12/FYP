import { useEffect, useState } from "react";
import { PageContainer } from "../components/layout/PageContainer";
import { getAllAttendance } from "../services/attendanceService";
import type { Attendance } from "../types/attendance";

export function AttendanceHistory() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllAttendance()
      .then(setRecords)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function calculateDuration(record: Attendance) {
    if (!record.clockOut) return "Working";

    const ms =
      new Date(record.clockOut).getTime() -
      new Date(record.clockIn).getTime();

    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);

    return `${hours}h ${minutes}m`;
  }

  return (
    <PageContainer>
      <div className="page-header">
        <div>
          <h1>Attendance History</h1>
          <p>Monitor staff clock-in and clock-out records.</p>
        </div>
      </div>

      <div className="card">
        <h2>All Staff Attendance</h2>

        {loading ? (
          <p>Loading attendance...</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Staff Name</th>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {records.map(record => (
                  <tr key={record.id}>
                    <td>{record.staff?.name ?? "Unknown"}</td>

                    <td>
                      {new Date(record.workDate).toLocaleDateString()}
                    </td>

                    <td>
                      {new Date(record.clockIn).toLocaleTimeString()}
                    </td>

                    <td>
                      {record.clockOut
                        ? new Date(record.clockOut).toLocaleTimeString()
                        : "-"}
                    </td>

                    <td>{calculateDuration(record)}</td>

                    <td>
                      {record.clockOut
                        ? "Completed"
                        : "Currently Working"}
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
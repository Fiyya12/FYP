export interface Attendance {
  id: string;
  staffId: string;
  clockIn: string;
  clockOut: string | null;
  workDate: string;

  staff?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface MyAttendance {
  active: Attendance | null;
  history: Attendance[];
}
import { AttendanceForm } from "../components/AttendanceForm";
import { ExportAttendance } from "../components/ExportAttendance";
import ProtectedRoute from "../components/ProtectedRoute";
import { Attendance } from "../components/recharts/Attendance";
import { AttendanceClass } from "../components/recharts/AttendanceClass";

const weeklyAttendance = [
  { day: "Lun", asistencias: 85 },
  { day: "Mar", asistencias: 92 },
  { day: "Mié", asistencias: 78 },
  { day: "Jue", asistencias: 88 },
  { day: "Vie", asistencias: 95 },
];

const classAttendance = [
  { name: "Spinning", asistencias: 145 },
  { name: "Yoga", asistencias: 120 },
  { name: "CrossFit", asistencias: 98 },
  { name: "Pilates", asistencias: 87 },
  { name: "Zumba", asistencias: 156 },
];

const topMembers = [
  { name: "Carlos Rodríguez", asistencias: 24, clases: "Spinning, CrossFit" },
  { name: "Ana Martínez", asistencias: 22, clases: "Yoga, Pilates" },
  { name: "Luis García", asistencias: 21, clases: "CrossFit, Spinning" },
  { name: "María López", asistencias: 20, clases: "Zumba, Yoga" },
  { name: "Pedro Sánchez", asistencias: 19, clases: "Spinning, Yoga" },
];

export default function ReportesPage() {
  return (
    <ProtectedRoute >
    <div className="space-y-6">
      <div className="flex-col gap-4 md:justify-between md:flex-row flex md:items-center">
        <h1 className="text-3xl font-bold tracking-tight">Reportes de Asistencia</h1>
        <ExportAttendance />
      </div>
      <AttendanceForm />
      <div className="grid gap-4 md:grid-cols-1">
        <AttendanceClass />
      </div>
    </div>
    </ProtectedRoute>
  );
}
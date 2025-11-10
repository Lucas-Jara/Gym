"use client";
import { getAttendanceByClass, getAttendanceByClasse, registerAttendence } from '@/actions';
import { endOfMonth, endOfWeek, endOfYear, isWithinInterval, startOfMonth, startOfWeek, startOfYear } from 'date-fns';
import { es } from 'date-fns/locale';
import React, { createContext, useContext, useState, ReactNode, useMemo, useEffect } from 'react';
import { DateRange } from 'react-day-picker';

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  timestamp: Date;
  class?: string;
}

interface AttendanceContextType {
  dateRange: { from: Date; to: Date };
  attendances: AttendanceRecord[];
  addAttendance: (miembroId: string, claseId: string, fehca: string) => void;
  getAttendancesByPeriod: (startDate: Date, endDate: Date) => AttendanceRecord[];
  filteredAttendances: AttendanceRecord[];
  reportData: {
    claseId: any;
    claseNombre: any;
    entrenador: string;
    cupo: any;
    inscriptosCount: any;
    asistenciasCount: any;
    porcentajeAsistencia: string;
    horario: string;
    dia: any;
    asistencias: any;
    error: any;
  }[];
  weeklyAttendance: { day: string; asistencias: number }[];
  attendanceClasses: { name: string; asistencias: number }[];
  updatedDateRange: (range: DateRange | undefined) => void;
  totalAttendance: number;
  averageDaily: number;
}

interface Attendance {
  miembroId: string;
  claseId: string;
  fecha: string;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export const AttendanceProvider = ({ children }: { children: ReactNode }) => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
  const [attendanceClasses, setAttendanceClasses] = useState<{ name: string; asistencias: number }[]>([]);
  const [reportData, setReportData] = useState<{
    claseId: any;
    claseNombre: any;
    entrenador: string;
    cupo: any;
    inscriptosCount: any;
    asistenciasCount: any;
    porcentajeAsistencia: string;
    horario: string;
    dia: any;
    asistencias: any;
    error: any;
  }[]>([])

  const defaultDateRange = {
    from: dateRange?.from || new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
    to: dateRange?.to || new Date()
  };


  useEffect(() => {
    getAttendanceByClasse(defaultDateRange.from, defaultDateRange.to).then(setReportData)
  }, [])

  useEffect(() => {
    // Se formatear las fechas -> 2025-065-05
    getAttendanceByClass(defaultDateRange.from.toISOString().split('T')[0], defaultDateRange.to.toISOString().split('T')[0]).then((data) => {
      setAttendanceClasses(data);
    });
  }, [dateRange]);

  const addAttendance = async (miembroId: string, claseId: string, fecha: string) => {
    if (!miembroId || !claseId) {
      console.error("Faltan datos: miembroId o claseId.");
      return;
    }

    try {
      const response = await registerAttendence(miembroId, claseId, fecha);
      console.log("Asistencia registrada correctamente.");
      return response;
    } catch (error) {
      console.error("Error al registrar asistencia:", error);
    }
  };


  const getAttendancesByPeriod = (startDate: Date, endDate: Date) => {
    return attendances.filter(
      (attendance) =>
        attendance.timestamp >= startDate && attendance.timestamp <= endDate
    );
  };

  const filteredAttendances = useMemo(() => {
    const now = new Date();

    if (dateRange?.from && dateRange?.to) {
      return attendances.filter(attendance => {
        const attendanceDate = new Date(attendance.timestamp);
        return isWithinInterval(attendanceDate, { start: dateRange.from!, end: dateRange.to! });
      });
    }

    return attendances;
  }, [attendances, dateRange]);


  // Calcular asistencias por día de la semana
  const weeklyAttendance = useMemo(() => {
    const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const counts = new Array(7).fill(0);

    filteredAttendances.forEach(attendance => {
      const day = new Date(attendance.timestamp).getDay();
      counts[day]++;
    });

    return days.map((day, index) => ({
      day,
      asistencias: counts[index]
    })).slice(1).concat([{ day: days[0], asistencias: counts[0] }]); // Reordenar para que Lun sea primero
  }, [filteredAttendances]);


  const updatedDateRange = (range: DateRange | undefined) => {
    setDateRange(range);
  }

  const totalAttendance = filteredAttendances.length;
  const averageDaily = weeklyAttendance.reduce((sum, day) => sum + day.asistencias, 0) / 7;


  return (
    <AttendanceContext.Provider value={{ dateRange: defaultDateRange, attendances, addAttendance, getAttendancesByPeriod, filteredAttendances, weeklyAttendance, attendanceClasses, updatedDateRange, totalAttendance, averageDaily, reportData }}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error('useAttendance debe usarse dentro de un AttendanceProvider');
  }
  return context;
};

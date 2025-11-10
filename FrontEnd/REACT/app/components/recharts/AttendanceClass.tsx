"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAttendance } from "@/contexts/AttendanceContext";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";


export const AttendanceClass = () => {
  const { attendanceClasses } = useAttendance();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Asistencia por Clase</CardTitle>
                <CardDescription>
                    Clases más concurridas del gimnasio
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={attendanceClasses} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis type="number" className="text-xs" />
                        <YAxis dataKey="name" type="category" className="text-xs" width={80} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--secondary)',
                                border: '1px solid var(--primary)',
                                borderRadius: '0.5rem'
                            }}
                        />
                        <Bar dataKey="asistencias" fill="var(--primary)" radius={[0, 8, 8, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
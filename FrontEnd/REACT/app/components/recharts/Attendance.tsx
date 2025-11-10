"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAttendance } from "@/contexts/AttendanceContext";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";


export const Attendance = () => {

  const { weeklyAttendance } = useAttendance();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Asistencia Semanal</CardTitle>
                <CardDescription>
                    Número de asistencias por día
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={weeklyAttendance}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="day" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--secondary)',
                                border: '1px solid var(--primary)',
                                borderRadius: '0.5rem'
                            }}
                        />
                        <Line
                            type="monotone"
                            dataKey="asistencias"
                            stroke="var(--primary)"
                            strokeWidth={2}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
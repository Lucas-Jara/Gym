"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const revenueData = [
    { month: "Ene", ingresos: 45000 },
    { month: "Feb", ingresos: 52000 },
    { month: "Mar", ingresos: 48000 },
    { month: "Abr", ingresos: 61000 },
    { month: "May", ingresos: 55000 },
    { month: "Jun", ingresos: 67000 },
];

export const Revenue = () => {

    return (
        <Card>
            <CardHeader>
                <CardTitle>Ingresos Mensuales</CardTitle>
                <CardDescription>
                    Evolución de ingresos en los últimos 6 meses
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'hsl(0 0% 100%)',
                                border: '1px solid hsl(var(--border))',
                                borderRadius: '0.5rem',
                            }}
                        />
                        <Bar dataKey="ingresos" fill="hsl(262 83% 58%)" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
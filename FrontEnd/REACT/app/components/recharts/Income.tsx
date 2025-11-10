"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePayments } from "@/contexts/PaymentContext";
import { formatCurrency } from "@/lib/utils";
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";


const COLORS = ['hsl(262 83% 58%)', 'hsl(177 70% 48%)', 'hsl(142 76% 36%)', 'hsl(240 5% 96%)'];

export const Income = () => {
    const { membershipData, paymentMethodData } = usePayments();

    return (
        <div className="grid gap-4 md:grid-cols-1">
            <Card>
                <CardHeader>
                    <CardTitle>Ingresos por Tipo de Membresía</CardTitle>
                    <CardDescription>
                        Distribución de ingresos según membresía
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={membershipData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                dataKey="value"
                            >
                                {membershipData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--secondary)',
                                    border: '1px solid var(--primary)',
                                    borderRadius: '0.5rem'
                                }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Ingresos por Método de Pago</CardTitle>
                    <CardDescription>
                        Distribución de ingresos según método de pago
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {paymentMethodData.map((membership, index) => (
                            <div key={membership.name} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-4 h-4 rounded"
                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                    />
                                    <div>
                                        <p className="font-semibold">{membership.name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg">{formatCurrency(membership.value)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
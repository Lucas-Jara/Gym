"use client"

import { DollarSign } from "lucide-react"
import { StatCard } from "./StatCard"
import { usePayments } from "@/contexts/PaymentContext"
import { formatCurrency } from "@/lib/utils"


export const PaymentStatsCard = () => {
    const { paymentDataStatsCard } = usePayments();
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <StatCard
                title="Ingresos por Día"
                value={formatCurrency(paymentDataStatsCard.dailyData)}
                icon={DollarSign}
            />
            <StatCard
                title="Ingresos del Mes"
                value={formatCurrency(paymentDataStatsCard.monthlyData)}
                icon={DollarSign}
            />
            <StatCard
                title="Ingresos por Año"
                value={formatCurrency(paymentDataStatsCard.yearlyData)}
                icon={DollarSign}
            />
        </div>
    )
}
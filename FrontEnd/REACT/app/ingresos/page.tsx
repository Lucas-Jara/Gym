import { DollarSign } from "lucide-react";
import { ExportIncome } from "../components/ExportIncome";
import { StatCard } from "../components/StatCard";
import { Income } from "../components/recharts/Income";
import ProtectedRoute from "../components/ProtectedRoute";
import { PaymentStatsCard } from "../components/PaymentStatsCard";

const membershipData = [
  { name: "Básica", value: 35, ingresos: 28000 },
  { name: "Mensual", value: 40, ingresos: 48000 },
  { name: "Premium", value: 20, ingresos: 30000 },
  { name: "Anual", value: 5, ingresos: 15000 },
];

export default function IngresosPage() {
  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex-col gap-4 md:justify-between md:flex-row flex md:items-center">
          <h1 className="text-3xl font-bold tracking-tight">Reportes de Ingresos</h1>
          <ExportIncome />
        </div>
        <PaymentStatsCard />
        <Income />
      </div>
    </ProtectedRoute>
  )
}
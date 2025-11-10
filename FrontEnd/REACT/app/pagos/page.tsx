import { PaymentForm } from "../components/PaymentForm";
import { PaymentTable } from "../components/PaymentTable";
import ProtectedRoute from "../components/ProtectedRoute";

export default async function PagosPage() {

  // const memberships = await getMemberships();

  // const memberships = [
  //   { id: "basic", name: "Básica", price: 800 },
  //   { id: "monthly", name: "Mensual", price: 1200 },
  //   { id: "premium", name: "Premium", price: 1500 },
  // ];

  // const discounts = [
  //   { id: "0", name: "Sin Descuento", percentage: 0 },
  //   { id: "10", name: "Descuento Estudiantil", percentage: 10 },
  //   { id: "15", name: "Descuento Promocional", percentage: 15 },
  //   { id: "20", name: "Descuento Corporativo", percentage: 50 },
  // ]

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Pagos</h1>
        {/* <PaymentForm memberships={memberships} discounts={discounts} /> */}
        <PaymentTable />
      </div>
    </ProtectedRoute>
  );
}
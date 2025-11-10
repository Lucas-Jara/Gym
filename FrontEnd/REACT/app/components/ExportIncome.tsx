"use client";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "./DateRangePicker";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { format, isWithinInterval } from "date-fns";
import jsPDF from "jspdf";
import { es } from "date-fns/locale";
import autoTable from "jspdf-autotable";
import { usePayments } from "@/contexts/PaymentContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export const ExportIncome = () => {
  const { period, updatedPeriod, membersPaymentHistory } = usePayments();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();


  const generatePDF = () => {
    const doc = new jsPDF();

    // Título
    doc.setFontSize(18);
    doc.text("Reportes de Pago", 14, 20);

    // Fecha de generación
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

    // Estadísticas principales
    const totalIncome = membersPaymentHistory.reduce((sum, payment) => {
      const amount = parseFloat(payment.monto.replace('$', '').replace(',', ''));
      return sum + amount;
    }, 0);

    const averagePayment = membersPaymentHistory.length > 0 ? totalIncome / membersPaymentHistory.length : 0;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text("Estadísticas Generales", 14, 50);

    doc.setFontSize(10);
    doc.text(`Ingresos Totales: $${totalIncome.toFixed(2)}`, 14, 58);
    doc.text(`Promedio por Pago: $${averagePayment.toFixed(2)}`, 14, 64);
    doc.text(`Total de Pagos: ${membersPaymentHistory.length}`, 14, 70);

    // Tabla de pagos
    autoTable(doc, {
      startY: 80,
      head: [["Miembro", "Membresía", "Fecha", "Método", "Monto"]],
      body: membersPaymentHistory.map(payment => [
        payment.miembro,
        payment.membresia,
        payment.fecha,
        payment.metodo,
        payment.monto
      ]),
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [243, 244, 246]
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      columnStyles: {
        0: { cellWidth: 40 }, // Miembro
        1: { cellWidth: 25 }, // Membresía
        2: { cellWidth: 25 }, // Fecha
        3: { cellWidth: 25 }, // Método
        4: { cellWidth: 25 }, // Monto
      },
      margin: { top: 80 }
    });

    // Pie de página
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Guardar el PDF
    const fileName = `reporte-pagos-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="flex-col gap-2 md:flex-row flex">
      <Select value={period} onValueChange={updatedPeriod}>
        <SelectTrigger className="w-[180px] md:w-full">
          <SelectValue placeholder="Periodo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="week">Semana</SelectItem>
          <SelectItem value="month">Mes</SelectItem>
          <SelectItem value="year">Año</SelectItem>
          <SelectItem value="custom">Período personalizado</SelectItem>
        </SelectContent>
      </Select>
      {period === "custom" && (
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
      )}
      <Button variant="outline" onClick={generatePDF}>Exportar PDF</Button>
    </div>
  )
}
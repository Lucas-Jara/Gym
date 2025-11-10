import { Payment, Period } from "@/interfaces";
import { clsx, type ClassValue } from "clsx"
import jsPDF from "jspdf";
import { twMerge } from "tailwind-merge"
import { ClipboardList, CreditCard, TrendingUp, Users } from "lucide-react";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generatePaymentTicket(payment: Payment) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Título
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  const title = "TICKET DE PAGO";
  const titleWidth = doc.getTextWidth(title);
  doc.text(title, (pageWidth - titleWidth) / 2, 20);

  // Línea decorativa
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(20, 25, pageWidth - 20, 25);

  // Información del gimnasio
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const gymName = "Gimnasio Cuerpo Sano";
  const gymNameWidth = doc.getTextWidth(gymName);
  doc.text(gymName, (pageWidth - gymNameWidth) / 2, 35);

  // Fecha y hora
  const currentDate = new Date();
  const dateStr = currentDate.toLocaleDateString('es-AR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const timeStr = currentDate.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit'
  });
  const dateTimeStr = `${dateStr} - ${timeStr}`;
  const dateTimeWidth = doc.getTextWidth(dateTimeStr);
  doc.text(dateTimeStr, (pageWidth - dateTimeWidth) / 2, 42);

  // Número de ticket
  doc.setFontSize(9);
  const ticketNum = `Ticket #${payment.id.padStart(6, '0')}`;
  const ticketNumWidth = doc.getTextWidth(ticketNum);
  doc.text(ticketNum, (pageWidth - ticketNumWidth) / 2, 48);

  // Línea separadora
  doc.line(20, 52, pageWidth - 20, 52);

  // Detalles del pago
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  const detailsTitle = "DETALLES DEL PAGO";
  const detailsTitleWidth = doc.getTextWidth(detailsTitle);
  doc.text(detailsTitle, (pageWidth - detailsTitleWidth) / 2, 62);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  let yPos = 75;
  const leftMargin = 40;

  // Miembro
  doc.setFont("helvetica", "bold");
  doc.text("Miembro:", leftMargin, yPos);
  doc.setFont("helvetica", "normal");
  const memberNameWidth = doc.getTextWidth(payment.memberName);
  doc.text(payment.memberName, pageWidth - leftMargin - memberNameWidth, yPos);

  yPos += 10;

  // Membresía
  doc.setFont("helvetica", "bold");
  doc.text("Membresía:", leftMargin, yPos);
  doc.setFont("helvetica", "normal");
  const membershipWidth = doc.getTextWidth(payment.membershipType);
  doc.text(payment.membershipType, pageWidth - leftMargin - membershipWidth, yPos);

  yPos += 10;

  // Método de pago
  doc.setFont("helvetica", "bold");
  doc.text("Método de pago:", leftMargin, yPos);
  doc.setFont("helvetica", "normal");
  const methodWidth = doc.getTextWidth(payment.method);
  doc.text(payment.method, pageWidth - leftMargin - methodWidth, yPos);

  yPos += 10;

  // Precio original
  const originalPrice = payment.discount
    ? payment.amount / (1 - payment.discount / 100)
    : payment.amount;

  doc.setFont("helvetica", "bold");
  doc.text("Precio original:", leftMargin, yPos);
  doc.setFont("helvetica", "normal");
  const priceStr = `$${originalPrice.toFixed(2)}`;
  const priceWidth = doc.getTextWidth(priceStr);
  doc.text(priceStr, pageWidth - leftMargin - priceWidth, yPos);

  yPos += 10;

  // Descuento (si aplica)
  if (payment.discount && payment.discount > 0) {
    doc.setFont("helvetica", "bold");
    doc.text("Descuento:", leftMargin, yPos);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(220, 38, 38); // Color rojo para descuento
    const discountStr = `-${payment.discount}% ($${(originalPrice * payment.discount / 100).toFixed(2)})`;
    const discountWidth = doc.getTextWidth(discountStr);
    doc.text(discountStr, pageWidth - leftMargin - discountWidth, yPos);
    doc.setTextColor(0, 0, 0); // Volver a negro
    yPos += 10;
  }

  // Línea antes del total
  doc.setLineWidth(0.3);
  doc.line(leftMargin, yPos + 2, pageWidth - leftMargin, yPos + 2);
  yPos += 12;

  // Total
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL PAGADO:", leftMargin, yPos);
  const totalStr = `$${payment.amount.toFixed(2)}`;
  const totalWidth = doc.getTextWidth(totalStr);
  doc.text(totalStr, pageWidth - leftMargin - totalWidth, yPos);

  // Línea final
  yPos += 8;
  doc.setLineWidth(0.5);
  doc.line(20, yPos, pageWidth - 20, yPos);

  // Mensaje de agradecimiento
  yPos += 15;
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  const thanksMsg = "¡Gracias por tu pago!";
  const thanksMsgWidth = doc.getTextWidth(thanksMsg);
  doc.text(thanksMsg, (pageWidth - thanksMsgWidth) / 2, yPos);

  yPos += 8;
  const footerMsg = "Conserva este ticket para cualquier aclaración";
  const footerMsgWidth = doc.getTextWidth(footerMsg);
  doc.text(footerMsg, (pageWidth - footerMsgWidth) / 2, yPos);

  // Guardar PDF
  doc.save(`ticket-pago-${payment.memberName.split(" ").join("-").toLowerCase()}.pdf`);
};

export const formatCurrency = ( value: number ) => {
  const formatter = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return formatter.format( value );
}

export const menuItems = [
  { title: "Clases", url: "/HTML/clases.html", icon: CreditCard },
  { title: "Actividades", url: "/HTML/actividades.html", icon: CreditCard },
  { title: "Entrenadores", url: "/HTML/Entrenadores.html", icon: CreditCard },
  { title: "Miembros", url: "/HTML/miembros.html", icon: Users },
  { title: "Membresías", url: "/HTML/membresias.html", icon: CreditCard },
  { title: "Pagos", url: "/pagos", icon: CreditCard },
  { title: "Reporte de Ingresos", url: "/ingresos", icon: TrendingUp },
  { title: "Reporte de Asistencia", url: "/asistencia", icon: ClipboardList },
];


export const getRangeByPeriod = (p: Period): { from: Date; to: Date } => {
    const today = new Date();
    const to = new Date(today);
    const from = new Date(today);

    switch (p) {
      case "week":
        from.setDate(today.getDate() - 7);
        break;
      case "month":
        from.setMonth(today.getMonth() - 1);
        break;
      case "year":
        from.setFullYear(today.getFullYear() - 1);
        break;
      default:
        // para custom no definimos nada aquí
        break;
    }
    return { from, to };
  };
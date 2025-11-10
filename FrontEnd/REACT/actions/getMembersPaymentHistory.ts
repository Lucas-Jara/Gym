"use server"

interface Ticket {
  id: number;
  fechaEmision: string;
  detalle: string;
}

interface Pago {
  id: number;
  membresiaId: number;
  monto: number;
  fecha: string;
  metodoPago: string;
  ticket: Ticket;
}

interface Membresia {
  id: number;
  miembroId: number;
  tipoMembresiaId: number;
  fechaInicio: string;
  fechaVencimiento: string;
  pagos: Pago[];
}

interface Miembro {
  id: number;
  nombre: string;
  apellido: string;
  dni: number;
  direccion: string;
  telefono: number;
  fechaNacimiento: string;
  urlFoto: string | null;
  descuento: string;
  membresia: Membresia;
}

export interface PaymentHistoryItem {
  miembro: string;
  membresia: string;
  fecha: string;
  metodo: string;
  monto: string;
  ticket: Ticket;
  dni: number;
}

// Función para mapear el tipo de membresía según la duración
const getTipoMembresia = (fechaInicio: string, fechaVencimiento: string): string => {
  const inicio = new Date(fechaInicio);
  const vencimiento = new Date(fechaVencimiento);
  const diffTime = Math.abs(vencimiento.getTime() - inicio.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 31) return "Mensual";
  if (diffDays <= 93) return "Básica";
  return "Premium";
};

// Función para formatear el método de pago
const formatMetodoPago = (metodo: string): string => {
  const methods: { [key: string]: string } = {
    'QR': 'QR',
    'TarjetaDebito': 'Tarjeta',
    'TarjetaCredito': 'Tarjeta',
    'Efectivo': 'Efectivo',
    'Transferencia': 'Transferencia'
  };
  return methods[metodo] || metodo;
};

// Función principal para obtener el historial de pagos
export async function getMembersPaymentHistory(): Promise<PaymentHistoryItem[]> {
  try {
    const response = await fetch(`https://localhost:7271/api/Miembro`);
    const data: Miembro[] = await response.json();
    
    const paymentHistory: PaymentHistoryItem[] = [];

    data.forEach(miembro => {
      if (miembro.membresia && miembro.membresia.pagos) {
        miembro.membresia.pagos.forEach(pago => {
          const tipoMembresia = getTipoMembresia(
            miembro.membresia.fechaInicio,
            miembro.membresia.fechaVencimiento
          );

          paymentHistory.push({
            miembro: `${miembro.nombre} ${miembro.apellido}`,
            membresia: tipoMembresia,
            fecha: pago.fecha.split('T')[0],
            metodo: formatMetodoPago(pago.metodoPago),
            monto: `$${(pago.monto / 100).toFixed(2)}`, // Asumiendo que viene en centavos
            ticket: pago.ticket,
            dni: miembro.dni
          });
        });
      }
    });

    return paymentHistory.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    
  } catch (error) {
    console.error('Error fetching payment history:', error);
    return [];
  }
}

// Función para paginar los resultados
export async function paginatePayments(
  payments: PaymentHistoryItem[], 
  page: number, 
  pageSize: number
): Promise<{ paginatedPayments: PaymentHistoryItem[]; totalPages: number; }> {
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedPayments = payments.slice(startIndex, endIndex);
  const totalPages = Math.ceil(payments.length / pageSize);

  return {
    paginatedPayments,
    totalPages
  };
}
"use server"


if (process.env.NODE_ENV === 'development') {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

import { Payment, Membership, Discount } from "@/interfaces/";
import { formatCurrency } from "@/lib/utils";

interface PaymentData {
    id: number;
    membresiaId: number;
    monto: number;
    fecha: Date;
    metodoPago: MetodoPago;
}

type MetodoPago = 'Efectivo' | 'TarjetaDebito' | 'TarjetaCredito' | 'QR';

interface MemberData {
    id: number;
    nombre: string;
    apellido: string;
    dni: number;
}

export async function getAttendanceByClasse(from: Date, to: Date) {
    try {
        // Obtener todas las clases
        const resp = await fetch(`https://localhost:7271/api/Clase`);
        if (!resp.ok) {
            throw new Error(`Error al obtener clases: ${resp.status}`);
        }
        const classesData = await resp.json();

        // Crear array de promesas para obtener asistencias de cada clase
        const attendancePromises = classesData.map(async (classe: { id: string | number }) => {
            try {
                const attendanceResp = await fetch(
                    `https://localhost:7271/api/Asistencia/by-clase?id=${classe.id}`
                );
                
                if (!attendanceResp.ok) {
                    console.warn(`Error al obtener asistencias para clase ${classe.id}: ${attendanceResp.status}`);
                    return {
                        clase: classe,
                        asistencias: [],
                        error: true
                    };
                }
                
                const asistencias = await attendanceResp.json();
                
                // Filtrar asistencias por fecha del lado del cliente
                const asistenciasFiltradas = asistencias.filter((asistencia: any) => {
                    const fechaAsistencia = new Date(asistencia.fecha);
                    // Ajustar horas para comparar solo la fecha
                    const fechaFrom = new Date(from);
                    fechaFrom.setHours(0, 0, 0, 0);
                    const fechaTo = new Date(to);
                    fechaTo.setHours(23, 59, 59, 999);
                    
                    return fechaAsistencia >= fechaFrom && fechaAsistencia <= fechaTo;
                });

                return {
                    clase: classe,
                    asistencias: asistenciasFiltradas,
                    error: false
                };
            } catch (error) {
                console.error(`Error en fetch para clase ${classe.id}:`, error);
                return {
                    clase: classe,
                    asistencias: [],
                    error: true
                };
            }
        });

        // Esperar a que todas las promesas se resuelvan
        const results = await Promise.all(attendancePromises);
        
        // Procesar resultados para el reporte
        const reporte = results.map(result => {
            const porcentajeAsistencia = result.clase.cupo > 0 ? 
                (result.asistencias.length / result.clase.cupo) * 100 : 0;
            
            return {
                claseId: result.clase.id,
                claseNombre: result.clase.nombre,
                entrenador: `${result.clase.entrenadorNombre} ${result.clase.entrenadorApellido}`,
                cupo: result.clase.cupo,
                inscriptosCount: result.clase.inscriptosCount,
                asistenciasCount: result.asistencias.length,
                porcentajeAsistencia: porcentajeAsistencia.toFixed(2) + '%',
                horario: `${result.clase.horaInicio} - ${result.clase.horaFin}`,
                dia: result.clase.dia,
                asistencias: result.asistencias,
                error: result.error,
                periodo: {
                    from: from.toISOString().split('T')[0],
                    to: to.toISOString().split('T')[0]
                }
            };
        });

        console.log('Reporte generado para el período:', from.toLocaleDateString(), 'a', to.toLocaleDateString());
        console.log('Total de clases procesadas:', reporte.length);
        console.log('Total de asistencias en el período:', reporte.reduce((sum, clase) => sum + clase.asistenciasCount, 0));
        
        return reporte;

    } catch (error) {
        console.error('Error general en getAttendanceByClasse:', error);
        throw error;
    }
}

export async function getClasses() {
    const resp = await fetch(`https://localhost:7271/api/Clase`);
    const data = await resp.json();

    const formatedData = data.map((clase: { id: string, nombre: string }) => ({
        id: clase.id,
        name: clase.nombre
    }))
    return formatedData;
}

export async function getMemberByDNI(DNI: string): Promise<{ id: string; fullname: string; dni: string }[]> {
    const resp = await fetch(`https://localhost:7271/api/Miembro`);
    const data = await resp.json();

    const formattedData = data
        .map((member: { id: string; nombre: string; apellido: string; dni: string }) => ({
            id: member.id,
            fullname: `${member.nombre} ${member.apellido}`,
            dni: member.dni,
        }))


    return formattedData;
}


export async function registerAttendence(miembroId: string, claseId: string, fecha: string) {
    fetch(`https://localhost:7271/api/Asistencia`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ miembroId, claseId, fecha }),
    })
}


export async function getMemberships(): Promise<Membership[]> {
    const resp = await fetch(`https://localhost:7271/api/TipoMembresia`);
    if (!resp.ok) {
        throw new Error("Failed to fetch memberships");
    }
    const data = await resp.json();
    return data;
}

export async function getPaymentDataTable() {

}

// Necesito obtener los datos para mostrar en el StatCard de ingresos totales diarios, mensuales y anuales
export async function getPaymentDataStatCard(from: string, to: string): Promise<{ daily: number; monthly: number; yearly: number }> {
    try {
        const [dailyResp, monthlyResp, yearlyResp] = await Promise.all([
            fetch(`https://localhost:7271/api/Reporte/ingresos?Periodo=diario`),
            fetch(`https://localhost:7271/api/Reporte/ingresos?Periodo=mensual`),
            fetch(`https://localhost:7271/api/Reporte/ingresos?Periodo=anual`),
        ]);
        const dailyData = await dailyResp.json();
        const monthlyData = await monthlyResp.json();
        const yearlyData = await yearlyResp.json();
        return {
            daily: dailyData.totalGeneral || 0,
            monthly: monthlyData.totalGeneral || 0,
            yearly: yearlyData.totalGeneral || 0,
        };
    } catch (error) {
        return { daily: 0, monthly: 0, yearly: 0 };
    }
}

export async function getPaymentMethods(): Promise<Membership[]> {
    const resp = await fetch(`https://localhost:7271/api/TipoMembresia`);
    if (!resp.ok) {
        throw new Error("Failed to fetch memberships");
    }
    const data = await resp.json();
    return data;
}

export async function getAttendanceByClass(from: string, to: string): Promise<{ name: string; asistencias: number }[]> {
        const resp = await fetch(`https://localhost:7271/api/Reporte/asistencia?FechaInicio=${from}&FechaFin=${to}`);
        const data = await resp.json();
        if (data.message) {
            return []
        }
        const formattedData = data.registros.map((item: { clave: string; valor: number }) => ({
            name: item.clave,
            asistencias: item.valor,
        }));
        return formattedData;
}

export async function getPaymentByMembership(from: string, to: string) {
    try {
        const resp = await fetch(`https://localhost:7271/api/Reporte/ingresos?FechaInicio=2024-05-05`);
        if (!resp.ok) {
            throw new Error("Failed to fetch payment by membership");
        }

        const data = await resp.json();
        const formattedData = data.registros.map((item: { clave: string; valor: number }) => ({
            name: item.clave,
            ingresos: formatCurrency(item.valor),
            value: item.valor,
        }));
        return formattedData;
    } catch (error) {
        return [];
    }
}


export async function getReportPaymentMethod(from: string, to: string) {
    try {
        const resp = await fetch(`https://localhost:7271/api/Reporte/financieros?FechaInicio=2024-05-05`);
        if (!resp.ok) {
            throw new Error("Failed to fetch report payment method");
        }
        const data = await resp.json();
        const formattedData = data.detalle.map((item: { clave: string; valor: number }) => ({
            name: item.clave,
            value: item.valor,
        }));
        return formattedData;
    }
    catch (error) {
        return [];
    }
}


export async function getMembersPaymentReport(from: string, to: string) {
    try {
        // Obtener todos los miembros
        const resp = await fetch(`https://localhost:7271/api/Miembro`);
        if (!resp.ok) {
            throw new Error(`Error al obtener miembros: ${resp.status}`);
        }
        const miembrosData = await resp.json();

        // Procesar datos para el reporte de pagos
        const reportePagos = procesarPagosParaReporte(miembrosData, from, to);
        
        return reportePagos;

    } catch (error) {
        console.error('Error general en getMembersPaymentReport:', error);
        throw error;
    }
}

// Función auxiliar para procesar los pagos
function procesarPagosParaReporte(miembrosData: any[], from: string, to: string) {
    const todosLosPagos: any[] = [];

    miembrosData.forEach(miembro => {
        if (miembro.membresia && miembro.membresia.pagos && Array.isArray(miembro.membresia.pagos)) {
            miembro.membresia.pagos.forEach((pago: any) => {
                const fechaPago = new Date(pago.fecha);
                
                // Filtrar por rango de fechas si se especificó
                if (from && to) {
                    const fechaFrom = new Date(from);
                    fechaFrom.setHours(0, 0, 0, 0);
                    const fechaTo = new Date(to);
                    fechaTo.setHours(23, 59, 59, 999);

                    if (fechaPago < fechaFrom || fechaPago > fechaTo) {
                        return; // Saltar este pago si no está en el rango
                    }
                }

                todosLosPagos.push({
                    id: pago.id,
                    miembroId: miembro.id,
                    miembroNombre: `${miembro.nombre} ${miembro.apellido}`,
                    dni: miembro.dni,
                    membresiaId: miembro.membresia.id,
                    monto: pago.monto,
                    fechaPago: pago.fecha,
                    metodoPago: pago.metodoPago,
                    fechaVencimientoMembresia: miembro.membresia.fechaVencimiento,
                    descuento: miembro.descuento,
                    ticketDetalle: pago.ticket?.detalle || 'Sin detalle'
                });
            });
        }
    });

    // Ordenar pagos por fecha (más recientes primero)
    const pagosOrdenados = todosLosPagos.sort((a, b) => 
        new Date(b.fechaPago).getTime() - new Date(a.fechaPago).getTime()
    );

    return pagosOrdenados;
}
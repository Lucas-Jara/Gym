"use client";
import { DateRangePicker } from "./DateRangePicker";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAttendance } from "@/contexts/AttendanceContext";
import { useEffect, useState } from "react";
import { getAttendanceByClasse } from "@/actions";

export const ExportAttendance = () => {
    
    const { dateRange, updatedDateRange, weeklyAttendance, attendanceClasses, totalAttendance, averageDaily, reportData } = useAttendance();



    const generatePDF = () => {
        const doc = new jsPDF();

        // Título principal
        doc.setFontSize(18);
        doc.text("Reporte de Asistencias por Clase", 14, 20);

        // Fecha de generación
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        // Estadísticas generales
        const totalClases = reportData.length;
        const totalAsistencias = reportData.reduce((sum, clase) => sum + clase.asistenciasCount, 0);
        const promedioAsistenciaPorClase = totalAsistencias / totalClases;

        doc.setFontSize(14);
        doc.text("Resumen General", 14, 45);
        doc.setFontSize(10);
        doc.text(`Total de Clases: ${totalClases}`, 14, 53);
        doc.text(`Total de Asistencias: ${totalAsistencias}`, 14, 60);
        doc.text(`Promedio por Clase: ${promedioAsistenciaPorClase.toFixed(1)}`, 14, 67);

        // Tabla principal de clases
        autoTable(doc, {
            startY: 75,
            head: [["Clase", "Entrenador", "Cupo", "Inscriptos", "Asistencias", "% Asistencia", "Día", "Horario"]],
            body: reportData.map((clase) => [
                clase.claseNombre || clase.claseNombre,
                clase.entrenador || `${clase.entrenador}`,
                clase.cupo?.toString() || "0",
                clase.inscriptosCount?.toString() || "0",
                clase.asistenciasCount?.toString() || "0",
                clase.porcentajeAsistencia || "0%",
                getDiaSemana(clase.dia),
                `${clase.horario?.substring(0, 5)}`
            ]),
            headStyles: {
                fillColor: [13, 110, 253],
                textColor: 255,
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 8,
                cellPadding: 2
            },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 25 },
                2: { cellWidth: 15 },
                3: { cellWidth: 15 },
                4: { cellWidth: 15 },
                5: { cellWidth: 15 },
                6: { cellWidth: 15 },
                7: { cellWidth: 25 }
            }
        });

        // Detalle de asistencias por clase (páginas adicionales)
        reportData.forEach((clase, index) => {
            if (clase.asistencias && clase.asistencias.length > 0) {
                // Nueva página para cada clase (excepto la primera)
                if (index > 0) {
                    doc.addPage();
                }

                const startY = index === 0 ? (doc as any).lastAutoTable.finalY + 15 : 20;

                // Título de la clase específica
                doc.setFontSize(14);
                doc.text(`Clase: ${clase.claseNombre || clase.claseNombre}`, 14, startY - 5);

                // Tabla de asistencias de la clase
                autoTable(doc, {
                    startY: startY,
                    head: [["Miembro", "Fecha de Asistencia"]],
                    body: clase.asistencias.map((asistencia: any) => [
                        `${asistencia.miembroNombre} ${asistencia.miembroApellido}`,
                        new Date(asistencia.fecha).toLocaleDateString('es-ES')
                    ]),
                    headStyles: {
                        fillColor: [40, 167, 69],
                        textColor: 255,
                        fontStyle: 'bold'
                    },
                    styles: {
                        fontSize: 8,
                        cellPadding: 2
                    }
                });

                // Resumen de la clase específica
                const finalY = (doc as any).lastAutoTable.finalY + 10;
                doc.setFontSize(10);
                doc.text(`Resumen de la clase:`, 14, finalY);
                doc.text(`- Total de asistencias: ${clase.asistenciasCount}`, 14, finalY + 7);
                doc.text(`- Porcentaje de asistencia: ${clase.porcentajeAsistencia || '0%'}`, 14, finalY + 14);
                doc.text(`- Cupo utilizado: ${clase.inscriptosCount || 0}/${clase.cupo || 0}`, 14, finalY + 21);
            }
        });

        // Pie de página
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.text(
                `Página ${i} de ${pageCount} - Centro Deportivo`,
                doc.internal.pageSize.width / 2,
                doc.internal.pageSize.height - 10,
                { align: 'center' }
            );
        }

        // Guardar el PDF
        doc.save(`reporte-asistencias-clases-${new Date().toISOString().split('T')[0]}.pdf`);
    };

    // Función auxiliar para convertir número de día a texto
    const getDiaSemana = (diaNumero: number): string => {
        const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        return dias[diaNumero] || `Día ${diaNumero}`;
    };

    return (
        <div className="flex-col gap-2 md:flex-row flex">
            <DateRangePicker dateRange={dateRange} onDateRangeChange={updatedDateRange} />
            <Button variant="outline" onClick={generatePDF}>Exportar PDF</Button>
        </div>
    )
}
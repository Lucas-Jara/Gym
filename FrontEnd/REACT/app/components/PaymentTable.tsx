"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from "react";
import { getMembersPaymentHistory, paginatePayments, PaymentHistoryItem } from "@/actions/getMembersPaymentHistory";

export const PaymentTable = () => {
    const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);
    const [paginatedPayments, setPaginatedPayments] = useState<PaymentHistoryItem[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(5);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadPayments = async () => {
            setIsLoading(true);
            try {
                const paymentData = await getMembersPaymentHistory();
                setPayments(paymentData);
            } catch (error) {
                console.error("Error loading payments:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadPayments();
    }, []);

    useEffect(() => {
        const applyPagination = async () => {
            const { paginatedPayments: paginated, totalPages: pages } = await paginatePayments(
                payments,
                currentPage,
                pageSize
            );
            setPaginatedPayments(paginated);
            setTotalPages(pages);
        };
        applyPagination();
    }, [payments, currentPage, pageSize]);

    const handlePreviousPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
    const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const handlePageChange = (page: number) => setCurrentPage(page);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Historial de Pagos</CardTitle>
                <CardDescription>
                    Lista de todos los pagos registrados
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Miembro</TableHead>
                            <TableHead>Membresía</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Método</TableHead>
                            <TableHead className="text-right">Monto</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-4">
                                    Cargando pagos...
                                </TableCell>
                            </TableRow>
                        ) : paginatedPayments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-4">
                                    No se encontraron pagos
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedPayments.map((payment, index) => (
                                <TableRow key={`${payment.dni}-${payment.fecha}-${index}`}>
                                    <TableCell className="font-medium">{payment.miembro}</TableCell>
                                    <TableCell>{payment.membresia}</TableCell>
                                    <TableCell>{payment.fecha}</TableCell>
                                    <TableCell>{payment.metodo}</TableCell>
                                    <TableCell className="text-right font-semibold">
                                        {payment.monto}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                {/* Paginación */}
                {payments.length > 0 && (
                    <div className="flex items-center justify-between mt-6">
                        <div className="text-sm text-muted-foreground">
                            Mostrando {(currentPage - 1) * pageSize + 1} -{" "}
                            {Math.min(currentPage * pageSize, payments.length)} de{" "}
                            {payments.length} pagos
                        </div>
                        
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1}
                            >
                                Anterior
                            </Button>
                            
                            <div className="flex items-center space-x-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handlePageChange(page)}
                                        className="w-8 h-8 p-0"
                                    >
                                        {page}
                                    </Button>
                                ))}
                            </div>
                            
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
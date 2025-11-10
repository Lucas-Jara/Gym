"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, } from "react-hook-form";
import { paymentFormSchema } from "@/schemas/payment";
import { Payment, Membership, Discount } from "@/interfaces";
import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, CreditCard, User, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SelectMembership } from "./SelectMemberShip";
import { SelectDiscount } from "./SelectDiscount";
import { SearchMember } from "./SearchMember";
import { generatePaymentTicket } from "@/lib/utils";
import { usePayments } from "@/contexts/PaymentContext";

const initialPayments: Payment[] = [
    { id: "1", memberName: "Carlos Rodríguez", membershipType: "Premium", amount: 1500, date: "2024-06-15", method: "Tarjeta" },
    { id: "2", memberName: "Ana Martínez", membershipType: "Básica", amount: 800, date: "2024-06-14", method: "Efectivo" },
    { id: "3", memberName: "Luis García", membershipType: "Premium", amount: 1500, date: "2024-06-13", method: "Transferencia" },
    { id: "4", memberName: "María López", membershipType: "Mensual", amount: 1200, date: "2024-06-12", method: "Tarjeta" },
];

// const memberships: Membership[] = [
//     { id: "basica", name: "Básica", price: 800 },
//     { id: "mensual", name: "Mensual", price: 1200 },
//     { id: "premium", name: "Premium", price: 1500 },
//     { id: "anual", name: "Anual", price: 12000 },
// ];

export const PaymentForm = ({
    memberships,
    discounts
}: {
    memberships: Membership[];
    discounts: Discount[];
}
) => {
    const { payments, addPayment } = usePayments();
    const [currentStep, setCurrentStep] = useState(1);

    const form = useForm<z.infer<typeof paymentFormSchema>>({
        resolver: zodResolver(paymentFormSchema),
        defaultValues: {
            memberName: "",
            membershipType: "",
            discount: "",
            method: "",
        },
    });

    const onSubmit = (data: z.infer<typeof paymentFormSchema>) => {
        const newPayment: Payment = {
            id: (payments.length + 1).toString(),
            memberName: data.memberName,
            membershipType: memberships.find(m => m.id === data.membershipType)?.nombre || "",
            amount: calculatedAmount,
            date: new Date().toISOString().split('T')[0],
            method: data.method,
            discount: discountValue,
        };

        addPayment(newPayment);

        // Generar ticket PDF
        generatePaymentTicket(newPayment);

        form.reset();
        setCurrentStep(1);
    };


    const selectedMembership = memberships.find(m => m.id === form.watch("membershipType"));
    const discountValue = parseFloat(form.watch("discount")) || 0;
    const calculatedAmount = selectedMembership
        ? selectedMembership.costo * (1 - discountValue / 100)
        : 0;


    const nextStep = async () => {
        let fieldsToValidate: (keyof z.infer<typeof paymentFormSchema>)[] = [];

        if (currentStep === 1) {
            fieldsToValidate = ["memberName"];
        } else if (currentStep === 2) {
            fieldsToValidate = ["membershipType", "discount"];
        }

        const isValid = await form.trigger(fieldsToValidate);
        if (isValid && currentStep < 3) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    return (
        <Card className="overflow-hidden">
            <CardHeader className="">
                <CardTitle className="text-2xl">Registrar Nuevo Pago</CardTitle>

                {/* Step Indicators */}
                <div className="flex items-center justify-between mt-6 relative z-0">
                    {/* Step 1 */}
                    <div className="flex flex-col items-center gap-2 relative z-10">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${currentStep >= 1
                            ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                            : 'bg-muted text-muted-foreground'
                            }`}>
                            {currentStep > 1 ? <Check className="w-5 h-5" /> : <User className="w-5 h-5" />}
                        </div>
                        <span className={`text-xs font-medium transition-colors ${currentStep >= 1 ? 'text-primary' : 'text-muted-foreground'
                            }`}>
                            Miembro
                        </span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col items-center gap-2 relative z-10">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${currentStep >= 2
                            ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                            : 'bg-muted text-muted-foreground'
                            }`}>
                            {currentStep > 2 ? <Check className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                        </div>
                        <span className={`text-xs font-medium transition-colors ${currentStep >= 2 ? 'text-primary' : 'text-muted-foreground'
                            }`}>
                            Membresía
                        </span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex flex-col items-center gap-2 relative z-10">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${currentStep >= 3
                            ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                            : 'bg-muted text-muted-foreground'
                            }`}>
                            <Wallet className="w-5 h-5" />
                        </div>
                        <span className={`text-xs font-medium transition-colors ${currentStep >= 3 ? 'text-primary' : 'text-muted-foreground'
                            }`}>
                            Pago
                        </span>
                    </div>

                    {/* Connecting Lines */}
                    <div className="absolute top-6 left-0 right-0 h-0.5 bg-muted -z-0">
                        <div
                            className="h-full bg-primary transition-all duration-500 ease-out"
                            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-8">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Paso 1: Información del Miembro */}
                        {currentStep === 1 && (
                            <div className="space-y-6 animate-in fade-in-50 duration-500">
                                <div className="text-center space-y-2 pb-4">
                                    <h3 className="text-2xl font-bold">Información del Miembro</h3>
                                    <p className="text-muted-foreground">Ingresa los datos del miembro que realizará el pago</p>
                                </div>
                                <FormField
                                    control={form.control}
                                    name="memberName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre Completo del Miembro</FormLabel>
                                            <FormControl>
                                                <SearchMember setSearchTerm={field.onChange} searchTerm={field.value} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        )}

                        {/* Paso 2: Membresía y Descuento */}
                        {currentStep === 2 && (
                            <div className="space-y-6 animate-in fade-in-50 duration-500">
                                <div className="text-center space-y-2 pb-4">
                                    <h3 className="text-2xl font-bold">Membresía y Descuento</h3>
                                    <p className="text-muted-foreground">Selecciona el tipo de membresía y aplica descuentos si corresponde</p>
                                </div>

                                <div className="max-w-2xl mx-auto flex justify-between gap-4">
                                    <FormField
                                        control={form.control}
                                        name="membershipType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Tipo de Membresía</FormLabel>
                                                <SelectMembership field={field} memberships={memberships} />
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="discount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Descuento (%)</FormLabel>
                                                <SelectDiscount field={field} discounts={discounts} />
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {selectedMembership && (
                                    <div className="p-4 rounded-lg bg-muted space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Precio original:</span>
                                            <span className="font-semibold">${selectedMembership.costo.toLocaleString()}</span>
                                        </div>
                                        {discountValue > 0 && (
                                            <div className="flex justify-between text-sm text-muted-foreground">
                                                <span>Descuento ({discountValue}%):</span>
                                                <span>-${((selectedMembership.costo * discountValue) / 100).toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-lg font-bold pt-2 border-t">
                                            <span>Total a pagar:</span>
                                            <span className="text-primary">${calculatedAmount.toFixed(2)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Paso 3: Método de Pago y Confirmación */}
                        {currentStep === 3 && (
                            <div className="space-y-6 animate-in fade-in-50 duration-500">
                                <div className="text-center space-y-2 pb-4">
                                    <h3 className="text-2xl font-bold">Confirmar Pago</h3>
                                    <p className="text-muted-foreground">Selecciona el método de pago y confirma los datos</p>
                                </div>

                                <FormField
                                    control={form.control}
                                    name="method"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Método de Pago</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona un método" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                                                    <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                                                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="p-6 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-primary/20 space-y-4">
                                    <h4 className="font-bold text-lg flex items-center gap-2">
                                        <Check className="w-5 h-5 text-primary" />
                                        Resumen del Pago
                                    </h4>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between p-3 bg-background/50 rounded">
                                            <span className="text-muted-foreground">Miembro:</span>
                                            <span className="font-semibold">{form.watch("memberName")}</span>
                                        </div>
                                        <div className="flex justify-between p-3 bg-background/50 rounded">
                                            <span className="text-muted-foreground">Membresía:</span>
                                            <span className="font-semibold">{selectedMembership?.nombre}</span>
                                        </div>
                                        {discountValue > 0 && (
                                            <div className="flex justify-between p-3 bg-background/50 rounded">
                                                <span className="text-muted-foreground">Descuento:</span>
                                                <Badge variant="secondary" className="font-semibold">
                                                    {discountValue}% OFF
                                                </Badge>
                                            </div>
                                        )}
                                        <div className="flex justify-between p-4 bg-primary/10 rounded-lg border-2 border-primary/30 mt-4">
                                            <span className="font-bold text-lg">Total a pagar:</span>
                                            <span className="text-2xl font-bold text-primary">${calculatedAmount.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Botones de Navegación */}
                        <div className="flex justify-between gap-4 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={prevStep}
                                disabled={currentStep === 1}
                            >
                                <ChevronLeft className="mr-2 h-4 w-4" />
                                Anterior
                            </Button>

                            {currentStep < 3 ? (
                                <Button type="button" onClick={nextStep}>
                                    Siguiente
                                    <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                            ) : (
                                <Button type="submit">
                                    <Check className="mr-2 h-4 w-4" />
                                    Registrar Pago
                                </Button>
                            )}
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
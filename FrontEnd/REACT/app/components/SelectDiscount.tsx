"use client";

import { FormControl } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Discount } from "@/interfaces";



export const SelectDiscount = ({
    field,
    discounts,
}: {
    field: {
        onChange: (value: string) => void;
        value: string;
    };
    discounts: Discount[];
}) => {

    return (
        <Select onValueChange={field.onChange} value={field.value}>
            <FormControl>
                <SelectTrigger>
                    <SelectValue placeholder="Selecciona una membresía" />
                </SelectTrigger>
            </FormControl>
            <SelectContent>
                {discounts.map((discount) => (
                    <SelectItem key={discount.id} value={discount.id}>
                        {discount.nombre} - {discount.porcentaje*100}%
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
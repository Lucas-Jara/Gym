"use client";

import { FormControl } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Membership } from "@/interfaces";



export const SelectMembership = ({
    field,
    memberships
}: {
    field: {
        onChange: (value: string) => void;
        value: string;
    };
    memberships: Membership[];
}) => {

    return (
        <Select onValueChange={field.onChange} value={field.value}>
            <FormControl>
                <SelectTrigger>
                    <SelectValue placeholder="Selecciona una membresía" />
                </SelectTrigger>
            </FormControl>
            <SelectContent>
                {memberships.map((membership) => (
                    <SelectItem key={membership.id} value={membership.id}>
                        {membership.nombre} - ${membership.costo.toLocaleString()}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
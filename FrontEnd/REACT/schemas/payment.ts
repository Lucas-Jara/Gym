import z from "zod";

export const paymentFormSchema = z.object({
  memberName: z.string().min(1, "El nombre del miembro es requerido").max(100, "El nombre es muy largo"),
  membershipType: z.string().min(1, "El tipo de membresía es requerido"),
  discount: z.string().refine((val) => val === "" || (!isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100), {
    message: "El descuento debe ser entre 0 y 100",
  }),
  method: z.string().min(1, "El método de pago es requerido"),
});
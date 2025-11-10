export interface Discount {
  id: string;
  nombre: string;
  porcentaje: number;
}

export interface Membership {
  id: string;
  nombre: string;
  costo: number;
  duracion: number
}

export interface MembershipIncomeData {
  name: string;
  value: number;
  ingresos: number;
}


export interface Payment {
  id: string;
  memberName: string;
  membershipType: string;
  amount: number;
  date: string;
  method: string;
  discount?: number;
}


export type Period = "week" | "month" | "year" | "custom"; 
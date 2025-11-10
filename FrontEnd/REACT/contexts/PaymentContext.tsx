"use client";
import { getMembersPaymentReport, getPaymentByMembership, getPaymentDataStatCard, getReportPaymentMethod } from "@/actions";
import { getMembersPaymentHistory, PaymentHistoryItem } from "@/actions/getMembersPaymentHistory";
import { Payment } from "@/interfaces";
import { getRangeByPeriod } from "@/lib/utils";
import { isWithinInterval } from "date-fns";
import { createContext, useContext, useState, ReactNode, useMemo, useEffect, use } from "react";
import { DateRange } from "react-day-picker";


interface PaymentsContextType {
  period: 'week' | 'month' | 'year' | 'custom';
  dateRange: { from: Date; to: Date };
  payments: Payment[];
  paymentDataStatsCard: { dailyData: number, monthlyData: number, yearlyData: number };
  addPayment: (payment: Payment) => void;
  updatedPeriod: (period: 'week' | 'month' | 'year' | 'custom') => void;
  updatedDateRange: (range: DateRange | undefined) => void;
  getFilteredPayments: () => Payment[]
  paymentMethodData: { name: string; value: number }[];
  membershipData: { name: string; value: number; ingresos: number }[];
  paymentReport: any[];
  membersPaymentHistory: PaymentHistoryItem[];
}

const PaymentsContext = createContext<PaymentsContextType | undefined>(undefined);

const initialPayments: Payment[] = [
  { id: "1", memberName: "Carlos Rodríguez", membershipType: "Premium", amount: 1500, date: "2025-1-09", method: "Tarjeta" },
  { id: "2", memberName: "Ana Martínez", membershipType: "Básica", amount: 800, date: "2025-11-05", method: "Efectivo" },
  { id: "3", memberName: "Luis García", membershipType: "Premium", amount: 1500, date: "2025-11-10", method: "Transferencia" },
  { id: "4", memberName: "María López", membershipType: "Mensual", amount: 1200, date: "2025-11-11", method: "Tarjeta" },
];

export function PaymentsProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [membershipData, setMembershipData] = useState<{ name: string; value: number; ingresos: number }[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<{ name: string; value: number }[]>([]);
  const [paymentDataStatsCard, setPaymentDataStatsCard] = useState<{ dailyData: number, monthlyData: number, yearlyData: number }>({ dailyData: 0, monthlyData: 0, yearlyData: 0 });
  const [paymentReport, setPaymentReport] = useState<any[]>([]);
  const [period, setPeriod] = useState<'week' | 'month' | 'year' | 'custom'>('month');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [membersPaymentHistory, setMembersPaymentHistory] = useState<PaymentHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true);

  const defaultDateRange = {
    from: dateRange?.from || new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
    to: dateRange?.to || new Date(),
  };

  useEffect(() => {
    const loadPayments = async () => {
      setIsLoading(true);
      try {
        const paymentData = await getMembersPaymentHistory();
        setMembersPaymentHistory(paymentData);
      } catch (error) {
        console.error("Error loading payments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPayments();
  }, []);

  useEffect(() => {
    let from: Date;
    let to: Date;

    if (period === "custom" && dateRange?.from && dateRange?.to) {
      from = dateRange.from;
      to = dateRange.to;
    } else if (period !== "custom") {
      const range = getRangeByPeriod(period);
      from = range.from;
      to = range.to;
    } else {
      // No hay rango válido todavía (en custom)
      return;
    }

    getMembersPaymentReport(
      from.toISOString().split("T")[0],
      to.toISOString().split("T")[0]
    ).then((data) => {
      setPaymentReport(data)
    })

  }, [])



  useEffect(() => {
    let from: Date;
    let to: Date;

    if (period === "custom" && dateRange?.from && dateRange?.to) {
      from = dateRange.from;
      to = dateRange.to;
    } else if (period !== "custom") {
      const range = getRangeByPeriod(period);
      from = range.from;
      to = range.to;
    } else {
      // No hay rango válido todavía (en custom)
      return;
    }

    getPaymentDataStatCard(
      from.toISOString().split("T")[0],
      to.toISOString().split("T")[0]
    ).then((data) => {
      setPaymentDataStatsCard({
        dailyData: data.daily,
        monthlyData: data.monthly,
        yearlyData: data.yearly,
      });
    });
  }, [period, dateRange]);


  useEffect(() => {
    getPaymentByMembership(defaultDateRange.from.toISOString().split('T')[0], defaultDateRange.to.toISOString().split('T')[0]).then((data) => {
      setMembershipData(data);
    })
  }, [dateRange]);

  useEffect(() => {
    getReportPaymentMethod(defaultDateRange.from.toISOString().split('T')[0], defaultDateRange.to.toISOString().split('T')[0]).then((data) => {
      setPaymentMethodData(data);
    })
  }, [dateRange]);

  const addPayment = (payment: Payment) => {
    setPayments([payment, ...payments]);
  };

  const getFilteredPayments = () => {
    return payments.filter(payment => {
      const paymentDate = new Date(payment.date);
      return isWithinInterval(paymentDate, { start: defaultDateRange.from, end: defaultDateRange.to });
    });
  };


  const filteredPayments = getFilteredPayments();



  const updatedPeriod = (period: 'week' | 'month' | 'year' | 'custom') => {
    setPeriod(period);
  }

  const updatedDateRange = (range: DateRange | undefined) => {
    setDateRange(range);
  }

  return (
    <PaymentsContext.Provider value={{ payments, addPayment, period, dateRange: defaultDateRange, updatedPeriod, updatedDateRange, membershipData, getFilteredPayments, paymentMethodData, paymentDataStatsCard, paymentReport, membersPaymentHistory }}>
      {children}
    </PaymentsContext.Provider>
  );
}

export function usePayments() {
  const context = useContext(PaymentsContext);
  if (context === undefined) {
    throw new Error("usePayments must be used within a PaymentsProvider");
  }
  return context;
}

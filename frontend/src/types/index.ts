export type Gender = "MALE" | "FEMALE";
export type CustomerType = "CLIENT" | "VENDOR";
export type OrderStatus = "PENDING" | "IN_PROGRESS" | "READY" | "DELIVERED" | "CANCELLED";
export type PaymentMode = "CASH" | "UPI" | "BANK_TRANSFER";
export type ExpenseCategory = "MATERIAL" | "RENT" | "TAILOR_WAGES" | "THREAD" | "UTILITIES" | "STAFF_PAYMENT" | "OTHER";
export type ExpenseType = "ORDER_EXPENSE" | "SHOP_EXPENSE";
export type PayType = "MONTHLY_SALARY" | "PIECE_RATE";
export type PayoutStatus = "PENDING" | "PAID";
export type ProductionStatus = "UNCONFIRMED" | "CONFIRMED";

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  gender?: Gender | null;
  customerType: CustomerType;
  address?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  itemName: string;
  description?: string | null;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Payment {
  id: string;
  orderId: string;
  paymentDate: string;
  amount: number;
  mode: PaymentMode;
  reference?: string | null;
  notes?: string | null;
}

export interface OrderListItem {
  id: string;
  orderNumber: string;
  orderDate: string;
  customer: { id: string; name: string };
  gender?: Gender | null;
  billAmount: number;
  totalPaid: number;
  balance: number;
  trialDate?: string | null;
  deliveryDate?: string | null;
  status: OrderStatus;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  billNumber?: string | null;
  orderDate: string;
  customer: Customer;
  gender?: Gender | null;
  handworkNotes?: string | null;
  trialDate?: string | null;
  deliveryDate?: string | null;
  status: OrderStatus;
  billAmount: number;
  items: OrderItem[];
  payments: Payment[];
  expenses: { id: string; expense: { id: string; amount: number; category: ExpenseCategory; description?: string | null; expenseDate: string } }[];
  financialSummary: {
    billAmount: number;
    totalPaid: number;
    balance: number;
    orderExpenses: number;
    estimatedProfit: number;
  };
}

export interface Staff {
  id: string;
  staffCode: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  joiningDate: string;
  payType: PayType;
  monthlySalary?: number | null;
  status: "ACTIVE" | "INACTIVE";
  rates?: { id: string; itemName: string; rate: number }[];
}

export interface ProductionEntry {
  id: string;
  entryDate: string;
  staffId: string;
  staff: Staff;
  itemName: string;
  pieceRate: number;
  quantity: number;
  earning: number;
  status: ProductionStatus;
  signatureData?: string | null;
}

export interface StaffAdvance {
  id: string;
  staffId: string;
  staff?: Staff;
  advanceDate: string;
  amount: number;
  mode: PaymentMode;
  notes?: string | null;
}

export interface PayrollItem {
  id: string;
  staffId: string;
  staff: Staff;
  payType: PayType;
  baseRateOrSalary: number;
  workingDays?: number | null;
  attendanceDays?: number | null;
  grossEarnings: number;
  advanceTotal: number;
  finalPayable: number;
  finalPayoutDate?: string | null;
  paymentMode?: PaymentMode | null;
  paymentReference?: string | null;
  status: PayoutStatus;
}

export interface Payroll {
  id: string;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  items: PayrollItem[];
}

export interface Expense {
  id: string;
  expenseDate: string;
  expenseType: ExpenseType;
  category: ExpenseCategory;
  description?: string | null;
  amount: number;
  mode: PaymentMode;
  notes?: string | null;
  orderExpense?: { order: { orderNumber: string } } | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

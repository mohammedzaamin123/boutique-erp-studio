import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(n)) return "₹0";
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

export function formatDate(date: string | Date | null | undefined, pattern = "dd MMM yyyy"): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return format(d, pattern);
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}%`;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

export const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  READY: "Ready",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  UNCONFIRMED: "Unconfirmed",
  CONFIRMED: "Confirmed",
  PAID: "Paid",
  CLIENT: "Client",
  VENDOR: "Vendor",
  CASH: "Cash",
  UPI: "GPay / UPI",
  BANK_TRANSFER: "Bank Transfer",
  MATERIAL: "Material",
  RENT: "Rent",
  TAILOR_WAGES: "Tailor Wages",
  THREAD: "Thread",
  UTILITIES: "Utilities",
  STAFF_PAYMENT: "Staff Payment",
  OTHER: "Other",
  MONTHLY_SALARY: "Monthly Salary",
  PIECE_RATE: "Piece Rate",
};

export function label(key: string | null | undefined): string {
  if (!key) return "—";
  return STATUS_LABELS[key] ?? key;
}

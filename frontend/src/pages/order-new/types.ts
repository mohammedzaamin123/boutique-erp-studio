// ============================================================
// Wizard state types for the Design Studio order flow
// ============================================================

export type MeasurementUnit = "cm" | "inch";

export type GarmentCategory = "WOMEN" | "MEN";

export interface WizardState {
  // ── Step 1: Customer ──────────────────────────────────────
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerGender: "MALE" | "FEMALE" | "";

  // ── Step 2: Garment ───────────────────────────────────────
  garmentType: string;       // e.g. "BLOUSE", "GOWN", "KURTA", "LEHENGA", etc.
  garmentLabel: string;      // free-text label e.g. "Bridal Raw Silk Blouse"
  gender: "MALE" | "FEMALE" | "";
  occasion: string;          // Wedding, Sangeet, Reception, Casual, etc.
  orderDate: string;
  priority: "NORMAL" | "EXPRESS" | "BRIDAL";

  // ── Step 3: Design Architecture ───────────────────────────
  neck: string;
  sleeve: string;
  sleeveLength: string;      // SHORT | ELBOW | THREE_QUARTER | FULL
  back: string;
  closure: string;
  lining: string;
  liningColor: string;
  padding: string;
  canCan: string;
  fit: string;
  collar: string;            // for shirts/kurtas

  // ── Step 4: Fabric & Color ────────────────────────────────
  fabric: string;
  fabricSource: "BOUTIQUE" | "CUSTOMER";
  primaryColor: string;      // hex color
  borderColor: string;
  threadColor: string;
  pattern: string;

  // ── Step 5: Handwork & Embellishments ─────────────────────
  handwork: string[];
  embroidery: string[];
  embellishmentPlacement: string;
  handworkNotes: string;

  // ── Step 6: Measurements ──────────────────────────────────
  measurements: Record<string, string>;
  measurementUnit: MeasurementUnit;
  measurementProfileId: string;  // if re-using a saved profile
  saveMeasurementProfile: boolean;
  measurementProfileLabel: string;

  // ── Step 7: Sketch & References ───────────────────────────
  sketchData: string;             // dataURL
  referenceImages: string[];      // dataURLs or image URLs

  // ── Step 8: Pricing ───────────────────────────────────────
  basePrice: number;
  fabricPrice: number;
  handworkPrice: number;
  embroideryPrice: number;
  liningPrice: number;
  paddingPrice: number;
  canCanPrice: number;
  additionalCharges: { label: string; amount: number }[];
  discount: number;

  // ── Step 8 (cont): Trial & Delivery ───────────────────────
  trialDate: string;
  trialTime: string;
  deliveryDate: string;
  deliveryStatus: string;
  deliveryNotes: string;

  // ── Step 9: Review / Payment ──────────────────────────────
  initialPaymentAmount: number;
  initialPaymentMode: "CASH" | "UPI" | "BANK_TRANSFER" | "CARD";
  specialInstructions: string;

  // ── Meta ──────────────────────────────────────────────────
  draftSavedAt: number;   // timestamp
}

export const INITIAL_WIZARD_STATE: WizardState = {
  customerId: "",
  customerName: "",
  customerPhone: "",
  customerGender: "",

  garmentType: "BLOUSE",
  garmentLabel: "",
  gender: "FEMALE",
  occasion: "Bridal / Wedding",
  orderDate: new Date().toISOString().slice(0, 10),
  priority: "NORMAL",

  neck: "SWEETHEART",
  sleeve: "ELBOW_LENGTH",
  sleeveLength: "ELBOW",
  back: "DEEP_U_DORI",
  closure: "BACK_HOOK",
  lining: "COTTON",
  liningColor: "#F5F5DC",
  padding: "STANDARD_CUPS",
  canCan: "NONE",
  fit: "REGULAR",
  collar: "NONE",

  fabric: "RAW_SILK",
  fabricSource: "BOUTIQUE",
  primaryColor: "#8B0000",
  borderColor: "#DAA520",
  threadColor: "#FFD700",
  pattern: "SOLID",

  handwork: ["ZARDOSI", "MAGGAM_WORK"],
  embroidery: ["THREAD_WORK"],
  embellishmentPlacement: "NECK_AND_SLEEVES",
  handworkNotes: "",

  measurements: {},
  measurementUnit: "inch",
  measurementProfileId: "",
  saveMeasurementProfile: true,
  measurementProfileLabel: "",

  sketchData: "",
  referenceImages: [],

  basePrice: 2500,
  fabricPrice: 1500,
  handworkPrice: 3000,
  embroideryPrice: 0,
  liningPrice: 350,
  paddingPrice: 250,
  canCanPrice: 0,
  additionalCharges: [],
  discount: 0,

  trialDate: "",
  trialTime: "16:00",
  deliveryDate: "",
  deliveryStatus: "PENDING",
  deliveryNotes: "",

  initialPaymentAmount: 3000,
  initialPaymentMode: "UPI",
  specialInstructions: "",

  draftSavedAt: 0,
};

export function computeTotalPrice(s: WizardState): number {
  const charges = s.additionalCharges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  return (
    (Number(s.basePrice) || 0) +
    (Number(s.fabricPrice) || 0) +
    (Number(s.handworkPrice) || 0) +
    (Number(s.embroideryPrice) || 0) +
    (Number(s.liningPrice) || 0) +
    (Number(s.paddingPrice) || 0) +
    (Number(s.canCanPrice) || 0) +
    charges -
    (Number(s.discount) || 0)
  );
}

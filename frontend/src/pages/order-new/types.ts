// ============================================================
// Wizard state types for the Design Studio order flow
// ============================================================

export type MeasurementUnit = "cm" | "inch";

export type GarmentCategory = "WOMEN" | "MEN" | "KIDS";

export interface WizardState {
  // ── Step 1: Customer ──────────────────────────────────────
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerGender: "MALE" | "FEMALE" | "";

  // ── Step 2: Garment ───────────────────────────────────────
  garmentType: string;       // e.g. "BLOUSE", "PANT", "SHIRT", "LEHENGA", or custom typed value
  garmentLabel: string;      // free-text label updated as user types
  gender: "MALE" | "FEMALE" | "";
  occasion: string;          // preset or custom typed value
  orderDate: string;
  priority: string;          // "NORMAL" | "EXPRESS" | "BRIDAL" | custom

  // ── Step 3: Design Architecture ───────────────────────────
  neck: string;
  sleeve: string;
  sleeveLength: string;
  back: string;
  closure: string;
  lining: string;
  liningColor: string;
  padding: string;
  canCan: string;
  fit: string;
  collar: string;

  // ── Step 4: Fabric, Color & Photos ────────────────────────
  fabric: string;
  fabricSource: "BOUTIQUE" | "CUSTOMER";
  fabricQty: number;         // meters
  fabricRate: number;        // ₹ per meter
  primaryColor: string;      // hex color
  borderColor: string;
  threadColor: string;
  pattern: string;
  clothImage: string;        // Customer-brought cloth / fabric photo (dataURL)
  laceImage: string;         // Lace / border / trim photo (dataURL)
  laceQty: number;           // meters / pcs
  laceRate: number;          // ₹ per meter / pc
  lacePrice: number;         // auto-computed laceQty * laceRate
  buttonImage: string;       // Button / tassel / accessory photo (dataURL)
  buttonQty: number;         // pcs / sets
  buttonRate: number;        // ₹ per pc / set
  buttonPrice: number;       // auto-computed buttonQty * buttonRate

  // ── Step 5: Handwork & Embellishments ─────────────────────
  handwork: string[];
  embroidery: string[];
  embellishmentPlacement: string;
  handworkNotes: string;

  // ── Step 6: Measurements ──────────────────────────────────
  measurements: Record<string, string>;
  measurementUnit: MeasurementUnit;
  measurementProfileId: string;
  saveMeasurementProfile: boolean;
  measurementProfileLabel: string;

  // ── Step 7: Sketch, 3D Render & References ────────────────
  sketchData: string;             // dataURL
  renderImage3D: string;          // 3D studio PNG render (dataURL)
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
  paymentTiming: "ON_DELIVERY" | "ADVANCE";
  initialPaymentAmount: number;
  initialPaymentMode: "CASH" | "UPI" | "BANK_TRANSFER" | "CARD";
  specialInstructions: string;

  // ── Meta ──────────────────────────────────────────────────
  draftSavedAt: number;
}

export const INITIAL_WIZARD_STATE: WizardState = {
  customerId: "",
  customerName: "",
  customerPhone: "",
  customerGender: "",

  garmentType: "",
  garmentLabel: "",
  gender: "",
  occasion: "",
  orderDate: new Date().toISOString().slice(0, 10),
  priority: "NORMAL",

  neck: "",
  sleeve: "",
  sleeveLength: "",
  back: "",
  closure: "",
  lining: "",
  liningColor: "#F5F5DC",
  padding: "",
  canCan: "",
  fit: "",
  collar: "",

  fabric: "",
  fabricSource: "CUSTOMER",
  fabricQty: 0,
  fabricRate: 0,
  primaryColor: "#8B0000",
  borderColor: "#DAA520",
  threadColor: "",
  pattern: "",
  clothImage: "",
  laceImage: "",
  laceQty: 0,
  laceRate: 0,
  lacePrice: 0,
  buttonImage: "",
  buttonQty: 0,
  buttonRate: 0,
  buttonPrice: 0,

  handwork: [],
  embroidery: [],
  embellishmentPlacement: "",
  handworkNotes: "",

  measurements: {},
  measurementUnit: "inch",
  measurementProfileId: "",
  saveMeasurementProfile: true,
  measurementProfileLabel: "",

  sketchData: "",
  renderImage3D: "",
  referenceImages: [],

  basePrice: 0,
  fabricPrice: 0,
  handworkPrice: 0,
  embroideryPrice: 0,
  liningPrice: 0,
  paddingPrice: 0,
  canCanPrice: 0,
  additionalCharges: [],
  discount: 0,

  trialDate: "",
  trialTime: "16:00",
  deliveryDate: "",
  deliveryStatus: "PENDING",
  deliveryNotes: "",

  paymentTiming: "ON_DELIVERY",
  initialPaymentAmount: 0,
  initialPaymentMode: "UPI",
  specialInstructions: "",

  draftSavedAt: 0,
};

export function computeTotalPrice(s: WizardState): number {
  const charges = s.additionalCharges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  return Math.max(
    0,
    (Number(s.basePrice) || 0) +
      (Number(s.fabricPrice) || 0) +
      (Number(s.lacePrice) || 0) +
      (Number(s.buttonPrice) || 0) +
      (Number(s.handworkPrice) || 0) +
      (Number(s.embroideryPrice) || 0) +
      (Number(s.liningPrice) || 0) +
      (Number(s.paddingPrice) || 0) +
      (Number(s.canCanPrice) || 0) +
      charges -
      (Number(s.discount) || 0)
  );
}

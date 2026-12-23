import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, RotateCcw, ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { api, apiErrorMessage } from "@/lib/api";
import { StudioStepper, STUDIO_STEPS } from "./order-new/StudioStepper";
import { LiveStudioSummary } from "./order-new/LiveStudioSummary";
import { WizardState, INITIAL_WIZARD_STATE, computeTotalPrice } from "./order-new/types";
import { Step1Customer } from "./order-new/steps/Step1Customer";
import { Step2Garment } from "./order-new/steps/Step2Garment";
import { Step3Architecture } from "./order-new/steps/Step3Architecture";
import { Step4FabricColor } from "./order-new/steps/Step4FabricColor";
import { Step5Embellishments } from "./order-new/steps/Step5Embellishments";
import { Step6Measurements } from "./order-new/steps/Step6Measurements";
import { Step7SketchMedia } from "./order-new/steps/Step7SketchMedia";
import { Step8PricingTimeline } from "./order-new/steps/Step8PricingTimeline";
import { Step9SpecSheet } from "./order-new/steps/Step9SpecSheet";

const DRAFT_STORAGE_KEY = "boutique_studio_order_draft";

export default function OrderNewPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [completedSteps, setCompletedSteps] = React.useState<number[]>([]);
  const [state, setState] = React.useState<WizardState>(INITIAL_WIZARD_STATE);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [submitError, setSubmitError] = React.useState<string>("");
  const [hasRestoredDraft, setHasRestoredDraft] = React.useState<boolean>(false);

  // Check and restore draft from localStorage on initial mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.customerId) {
          setState((prev) => ({ ...prev, ...parsed }));
          setHasRestoredDraft(true);
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Auto-save draft when state updates
  React.useEffect(() => {
    if (state.customerId) {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        // ignore quota errors
      }
    }
  }, [state]);

  const updateState = (patch: Partial<WizardState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const markStepDone = (step: number) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps((prev) => [...prev, step]);
    }
  };

  const goToStep = (step: number) => {
    if (step >= 1 && step <= STUDIO_STEPS.length) {
      markStepDone(currentStep);
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const nextStep = () => {
    goToStep(currentStep + 1);
  };

  const prevStep = () => {
    goToStep(currentStep - 1);
  };

  const resetDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setState(INITIAL_WIZARD_STATE);
    setCurrentStep(1);
    setCompletedSteps([]);
    setHasRestoredDraft(false);
  };

  // Final Order Creation Handler
  const handleSubmitOrder = async () => {
    if (!state.customerId) {
      setSubmitError("Please select a patron client before creating this order.");
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const totalPrice = computeTotalPrice(state);
      const advanceAmount =
        state.paymentTiming === "ADVANCE" ? Number(state.initialPaymentAmount) || 0 : 0;

      // Build itemized bill lines so Stitching, Fabric, Lace, Buttons, Handwork, etc. ALL show on the Main Bill
      const billItems: { itemName: string; description?: string; quantity: number; rate: number }[] = [];
      const garmentName = state.garmentLabel || state.garmentType || "Custom Garment";
      if ((Number(state.basePrice) || 0) > 0) {
        billItems.push({
          itemName: `${garmentName} (Stitching)`,
          description: [state.neck, state.sleeve, state.occasion].filter(Boolean).join(" · ") || undefined,
          quantity: 1,
          rate: Number(state.basePrice),
        });
      }
      if ((Number(state.fabricPrice) || 0) > 0) {
        const qty = Number(state.fabricQty) > 0 ? Number(state.fabricQty) : 1;
        const rate = Number(state.fabricRate) > 0 ? Number(state.fabricRate) : Number(state.fabricPrice);
        billItems.push({
          itemName: `Fabric${state.fabric ? ` (${state.fabric})` : ""}`,
          description: `${qty}m × ₹${rate}/m`,
          quantity: qty,
          rate,
        });
      }
      if ((Number(state.lacePrice) || 0) > 0) {
        const qty = Number(state.laceQty) > 0 ? Number(state.laceQty) : 1;
        const rate = Number(state.laceRate) > 0 ? Number(state.laceRate) : Number(state.lacePrice);
        billItems.push({
          itemName: "Lace / Border",
          description: `${qty} × ₹${rate}`,
          quantity: qty,
          rate,
        });
      }
      if ((Number(state.buttonPrice) || 0) > 0) {
        const qty = Number(state.buttonQty) > 0 ? Number(state.buttonQty) : 1;
        const rate = Number(state.buttonRate) > 0 ? Number(state.buttonRate) : Number(state.buttonPrice);
        billItems.push({
          itemName: "Buttons / Tassels",
          description: `${qty} × ₹${rate}`,
          quantity: qty,
          rate,
        });
      }
      if ((Number(state.handworkPrice) || 0) > 0) {
        billItems.push({
          itemName: "Handwork / Embroidery",
          description: state.handwork.length ? state.handwork.join(", ") : undefined,
          quantity: 1,
          rate: Number(state.handworkPrice),
        });
      }
      if ((Number(state.liningPrice) || 0) > 0) {
        billItems.push({
          itemName: `Lining${state.lining ? ` (${state.lining})` : ""}`,
          quantity: 1,
          rate: Number(state.liningPrice),
        });
      }
      if ((Number(state.paddingPrice) || 0) > 0) {
        billItems.push({
          itemName: "Padding / Cups",
          quantity: 1,
          rate: Number(state.paddingPrice),
        });
      }
      if ((Number(state.canCanPrice) || 0) > 0) {
        billItems.push({
          itemName: "Can-Can / Flare",
          quantity: 1,
          rate: Number(state.canCanPrice),
        });
      }
      for (const extra of state.additionalCharges) {
        if (extra.label && Number(extra.amount) > 0) {
          billItems.push({
            itemName: extra.label,
            quantity: 1,
            rate: Number(extra.amount),
          });
        }
      }
      // If everything was 0, keep one placeholder line for the garment
      if (billItems.length === 0) {
        billItems.push({
          itemName: garmentName,
          description: [state.fabric, state.neck, state.sleeve, state.occasion].filter(Boolean).join(" · ") || undefined,
          quantity: 1,
          rate: totalPrice,
        });
      }

      // 1. Create Order with full itemized bill
      const orderPayload = {
        customerId: state.customerId,
        gender: state.gender || undefined,
        orderDate: state.orderDate,
        handworkNotes: state.handworkNotes || undefined,
        trialDate: state.trialDate || undefined,
        deliveryDate: state.deliveryDate || undefined,
        status: "PENDING",
        items: billItems,
        initialPayment:
          advanceAmount > 0
            ? {
                amount: advanceAmount,
                mode: state.initialPaymentMode || "UPI",
              }
            : undefined,
      };

      const orderRes = await api.post("/orders", orderPayload);
      const newOrder = orderRes.data;

      // 2. Attach Full Design Studio Configuration (including cloth, lace, button & 3D render photos)
      try {
        await api.post(`/orders/${newOrder.id}/design`, {
          garmentType: state.garmentType || state.garmentLabel || "CUSTOM",
          garmentLabel: state.garmentLabel || undefined,
          config: {
            neck: state.neck,
            sleeve: state.sleeve,
            sleeveLength: state.sleeveLength,
            back: state.back,
            closure: state.closure,
            lining: state.lining,
            liningColor: state.liningColor,
            padding: state.padding,
            canCan: state.canCan,
            fit: state.fit,
            collar: state.collar,
            fabric: state.fabric,
            fabricSource: state.fabricSource,
            primaryColor: state.primaryColor,
            borderColor: state.borderColor,
            threadColor: state.threadColor,
            pattern: state.pattern,
            occasion: state.occasion,
            priority: state.priority,
            paymentTiming: state.paymentTiming,
            clothImage: state.clothImage || undefined,
            laceImage: state.laceImage || undefined,
            buttonImage: state.buttonImage || undefined,
            renderImage3D: state.renderImage3D || undefined,
          },
          measurements: state.measurements,
          measurementUnit: state.measurementUnit,
          handwork: state.handwork,
          embroidery: state.embroidery,
          sketchData: state.sketchData || undefined,
          referenceImages: state.referenceImages,
          specialNotes: state.specialInstructions || undefined,
          isFinal: true,
          customerApproved: true,
        });
      } catch (designErr) {
        console.error("Failed to save order design:", designErr);
      }

      // 3. Save as reusable Customer Measurement Profile if requested
      if (state.saveMeasurementProfile && Object.keys(state.measurements).length > 0) {
        try {
          await api.post(`/customers/${state.customerId}/measurements`, {
            garmentType: state.garmentType,
            label: state.measurementProfileLabel || `${state.garmentLabel || state.garmentType} (${new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })})`,
            values: state.measurements,
            unit: state.measurementUnit,
            notes: `Recorded during order #${newOrder.orderNumber}`,
          });
        } catch (profileErr) {
          console.error("Failed to save measurement profile:", profileErr);
        }
      }

      // 4. Mark Production Stage DESIGN_CONFIRMED as DONE
      try {
        await api.patch(`/orders/${newOrder.id}/production/DESIGN_CONFIRMED`, {
          status: "DONE",
          notes: "Consultation finalized and design confirmed with patron.",
        });
      } catch (prodErr) {
        console.error("Failed to update production stage:", prodErr);
      }

      // 5. Schedule Trial if trialDate is provided
      if (state.trialDate) {
        try {
          await api.post(`/orders/${newOrder.id}/trials`, {
            scheduledDate: state.trialDate,
            alterationNotes: state.specialInstructions || undefined,
          });
        } catch (trialErr) {
          console.error("Failed to schedule trial:", trialErr);
        }
      }

      // Clear local storage draft
      localStorage.removeItem(DRAFT_STORAGE_KEY);

      // Redirect to Order Detail Page
      navigate(`/orders/${newOrder.id}`);
    } catch (err) {
      setSubmitError(apiErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl animate-fade-in space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <PageHeader
          title={
            <span className="flex items-center gap-2.5">
              <Sparkles className="h-6 w-6 text-primary" />
              Digital Boutique Design Studio
            </span>
          }
          subtitle="Haute couture garment architecture, bespoke measurement blueprints & order management"
        />

        <div className="flex items-center gap-2 self-start sm:self-center">
          {hasRestoredDraft && (
            <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
              Restored active consultation draft
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetDraft}
            className="text-xs text-muted-foreground hover:text-foreground gap-1"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Start Fresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate("/orders")}
            className="text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Exit
          </Button>
        </div>
      </div>

      {/* Luxury Multi-Step Stepper Header */}
      <StudioStepper
        currentStep={currentStep}
        onStepClick={goToStep}
        completedSteps={completedSteps}
      />

      {/* Main Studio Work Area + Live Sticky Summary Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step Content Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {currentStep === 1 && (
            <Step1Customer state={state} onChange={updateState} onNext={nextStep} />
          )}

          {currentStep === 2 && (
            <Step2Garment
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 3 && (
            <Step3Architecture
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 4 && (
            <Step4FabricColor
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 5 && (
            <Step5Embellishments
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 6 && (
            <Step6Measurements
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 7 && (
            <Step7SketchMedia
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 8 && (
            <Step8PricingTimeline
              state={state}
              onChange={updateState}
              onNext={nextStep}
              onPrev={prevStep}
            />
          )}

          {currentStep === 9 && (
            <Step9SpecSheet
              state={state}
              onSubmit={handleSubmitOrder}
              onPrev={prevStep}
              isSubmitting={isSubmitting}
              error={submitError}
            />
          )}
        </div>

        {/* Live Studio Summary Sidebar (4 cols) */}
        <div className="lg:col-span-4">
          <LiveStudioSummary state={state} onJumpToStep={goToStep} />
        </div>
      </div>
    </div>
  );
}

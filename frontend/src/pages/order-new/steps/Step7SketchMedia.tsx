import * as React from "react";
import {
  PenTool,
  ArrowLeft,
  ArrowRight,
  Eraser,
  RotateCcw,
  Trash2,
  Image,
  Upload,
  Plus,
  X,
  Box,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import DressStudio3D, { type DressConfig3D } from "@/components/DressStudio3D";

interface Step7SketchMediaProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

function mapNeckTo3D(neck: string): DressConfig3D["neckline"] {
  const n = (neck || "").toLowerCase();
  if (n.includes("sweet")) return "sweetheart";
  if (n.includes("v")) return "v-neck";
  if (n.includes("square")) return "square";
  if (n.includes("boat")) return "boat";
  if (n.includes("halter")) return "halter";
  return "round";
}

function mapSleeveTo3D(sleeve: string): DressConfig3D["sleeve"] {
  const s = (sleeve || "").toLowerCase();
  if (s.includes("sleeveless")) return "sleeveless";
  if (s.includes("puff")) return "puff";
  if (s.includes("full") || s.includes("bishop")) return "full";
  if (s.includes("three") || s.includes("3/4") || s.includes("elbow")) return "three-quarter";
  return "short";
}

export function Step7SketchMedia({ state, onChange, onNext, onPrev }: Step7SketchMediaProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [color, setColor] = React.useState("#1A1A1A");
  const [lineWidth, setLineWidth] = React.useState(3);
  const [isEraser, setIsEraser] = React.useState(false);
  const [history, setHistory] = React.useState<ImageData[]>([]);
  const [imageUrlInput, setImageUrlInput] = React.useState("");

  const [dress3D, setDress3D] = React.useState<DressConfig3D>({
    neckline: mapNeckTo3D(state.neck),
    sleeve: mapSleeveTo3D(state.sleeve),
    skirtShape: state.garmentType === "LEHENGA" ? "ballgown" : state.garmentType === "GOWN" ? "mermaid" : "a-line",
    primaryColor: /^#[0-9a-f]{6}$/i.test(state.primaryColor) ? state.primaryColor : "#8B0000",
    secondaryColor: /^#[0-9a-f]{6}$/i.test(state.borderColor) ? state.borderColor : "#DAA520",
    embellishment: state.handwork.length > 0 ? "embroidery" : "none",
    length: state.garmentType === "BLOUSE" ? "mini" : "maxi",
  });

  // Sync colors & embellishment live if user updates them earlier
  React.useEffect(() => {
    setDress3D((prev) => ({
      ...prev,
      primaryColor: /^#[0-9a-f]{6}$/i.test(state.primaryColor) ? state.primaryColor : prev.primaryColor,
      secondaryColor: /^#[0-9a-f]{6}$/i.test(state.borderColor) ? state.borderColor : prev.secondaryColor,
    }));
  }, [state.primaryColor, state.borderColor]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!state.sketchData) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const img = new window.Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = state.sketchData;
    }
  }, []);

  const saveCanvasState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    setHistory((prev) => [...prev.slice(-10), ctx.getImageData(0, 0, canvas.width, canvas.height)]);
    onChange({ sketchData: canvas.toDataURL("image/png") });
  };

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = isEraser ? "#FFFFFF" : color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveCanvasState();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveCanvasState();
  };

  const undo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || history.length === 0) return;
    const nextHistory = [...history];
    const last = nextHistory.pop();
    if (last) {
      ctx.putImageData(last, 0, 0);
      setHistory(nextHistory);
      onChange({ sketchData: canvas.toDataURL("image/png") });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onChange({
            referenceImages: [...state.referenceImages, event.target.result as string],
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    onChange({
      referenceImages: [...state.referenceImages, imageUrlInput.trim()],
    });
    setImageUrlInput("");
  };

  const removeImage = (idx: number) => {
    onChange({
      referenceImages: state.referenceImages.filter((_, i) => i !== idx),
    });
  };

  const shareSummary = [
    `Boutique Order Design Preview`,
    state.customerName ? `Customer: ${state.customerName}` : "",
    `Garment: ${state.garmentLabel || state.garmentType || "Custom"}`,
    state.occasion ? `Occasion: ${state.occasion}` : "",
    state.fabric ? `Fabric: ${state.fabric}` : "",
    `3D Style: ${dress3D.neckline} neck, ${dress3D.sleeve} sleeve, ${dress3D.skirtShape} (${dress3D.length})`,
    `Colors: ${dress3D.primaryColor} / Border ${dress3D.secondaryColor}`,
    state.trialDate ? `Trial: ${state.trialDate}` : "",
    state.deliveryDate ? `Delivery: ${state.deliveryDate}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Box className="h-5 w-5 text-primary" /> 3D Design Preview, Sketch & Reference Photos
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Preview your garment in 3D, capture a high-res render to save with the order, share via WhatsApp, or sketch extra details.
        </p>
      </div>

      {/* Live 3D Couture Studio during Order Creation */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Box className="h-4 w-4 text-primary" /> Interactive 3D Design Studio
          </CardTitle>
          <CardDescription>
            Rotate, customize neck/sleeves/work, save the render to this order, or share directly on WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <DressStudio3D
            config={dress3D}
            onChange={(cfg) => {
              setDress3D(cfg);
              onChange({ primaryColor: cfg.primaryColor, borderColor: cfg.secondaryColor });
            }}
            onSaveRender={(dataUrl) => {
              onChange({
                renderImage3D: dataUrl,
                referenceImages: [dataUrl, ...state.referenceImages.filter((x) => x !== state.renderImage3D)],
              });
            }}
            shareSummary={shareSummary}
            garmentType={state.garmentType}
            garmentLabel={state.garmentLabel || state.garmentType}
            fabricLabel={state.fabric}
            occasionLabel={state.occasion}
            gender={state.gender}
            backStyle={state.back}
            closureStyle={state.closure}
            handworkList={state.handwork}
          />
          {state.renderImage3D && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
              <img
                src={state.renderImage3D}
                alt="Saved 3D Render"
                className="h-12 w-12 rounded-lg object-cover border border-emerald-500/40 bg-white"
              />
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                  3D render saved to this order assembly
                </p>
                <p className="text-[11px] text-muted-foreground">
                  It will be attached to the order sheet and visible to your tailor.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sketchpad Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <PenTool className="h-4 w-4 text-primary" /> Freehand Sketchpad
              </CardTitle>
              <CardDescription>
                Quickly draw neckline cuts, embroidery placement, or custom notes
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-muted rounded-lg border">
                {["#1A1A1A", "#8B0000", "#DAA520", "#001F3F", "#046307"].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      setColor(hex);
                      setIsEraser(false);
                    }}
                    className={cn(
                      "h-5 w-5 rounded-full border border-white/50",
                      color === hex && !isEraser ? "ring-2 ring-primary scale-110" : ""
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1 p-1 bg-muted rounded-lg border">
                {[2, 4, 8].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setLineWidth(w)}
                    className={cn(
                      "h-6 px-2 text-xs font-bold rounded",
                      lineWidth === w ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    )}
                  >
                    {w}px
                  </button>
                ))}
              </div>
              <Button
                type="button"
                variant={isEraser ? "primary" : "outline"}
                size="sm"
                onClick={() => setIsEraser(!isEraser)}
                className="h-8 gap-1 text-xs"
              >
                <Eraser className="h-3.5 w-3.5" /> Eraser
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={undo}
                disabled={history.length === 0}
                className="h-8 gap-1 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Undo
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearCanvas}
                className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border overflow-hidden bg-white">
            <canvas
              ref={canvasRef}
              width={800}
              height={320}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-[260px] touch-none cursor-crosshair block"
            />
          </div>
        </CardContent>
      </Card>

      {/* Reference Images */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Image className="h-4 w-4 text-primary" /> Inspiration & Reference Photos
          </CardTitle>
          <CardDescription>Upload customer reference pictures or paste image URLs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">
              <Upload className="h-3.5 w-3.5" /> Upload Photos
              <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
            </Label>

            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <Input
                type="url"
                placeholder="Paste image URL..."
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="text-xs h-9"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleAddImageUrl} className="h-9 gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>
          </div>

          {state.referenceImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {state.referenceImages.map((img, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden border border-border bg-muted/20 group">
                  <img src={img} alt={`Reference ${i + 1}`} className="w-full h-32 object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Measurements
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Next: Dates, Price & Payment <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

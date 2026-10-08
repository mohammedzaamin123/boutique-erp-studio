import * as React from "react";
import { PenTool, ArrowLeft, ArrowRight, Eraser, RotateCcw, Trash2, Image, Upload, Plus, X, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";

interface Step7SketchMediaProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step7SketchMedia({ state, onChange, onNext, onPrev }: Step7SketchMediaProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [color, setColor] = React.useState("#1A1A1A");
  const [lineWidth, setLineWidth] = React.useState(3);
  const [isEraser, setIsEraser] = React.useState(false);
  const [history, setHistory] = React.useState<ImageData[]>([]);
  const [imageUrlInput, setImageUrlInput] = React.useState("");

  // Initialize canvas
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fill white background if new
    if (!state.sketchData) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      // Load existing sketch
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

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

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
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveCanvasState();
  };

  const undo = () => {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nextHistory = [...history];
    const last = nextHistory.pop();
    if (last) {
      ctx.putImageData(last, 0, 0);
      setHistory(nextHistory);
      onChange({ sketchData: canvas.toDataURL("image/png") });
    }
  };

  // Image Upload Handler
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <PenTool className="h-5 w-5 text-primary" /> Digital Fashion Sketchpad & Media References
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Draw live garment cut schematics and attach patron inspiration reference photos.
        </p>
      </div>

      {/* Sketchpad Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Interactive Atelier Canvas</CardTitle>
              <CardDescription>
                Draw custom neckline variations, embroidery placements, or silhouette adjustments
              </CardDescription>
            </div>

            {/* Canvas Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Color swatches */}
              <div className="flex items-center gap-1 p-1 bg-muted rounded-lg border">
                {[
                  { hex: "#1A1A1A", label: "Black" },
                  { hex: "#8B0000", label: "Crimson" },
                  { hex: "#DAA520", label: "Gold" },
                  { hex: "#001F3F", label: "Navy" },
                  { hex: "#046307", label: "Emerald" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      setColor(c.hex);
                      setIsEraser(false);
                    }}
                    className={cn(
                      "h-5 w-5 rounded-full border border-white/50 transition-transform",
                      color === c.hex && !isEraser ? "ring-2 ring-primary scale-110" : ""
                    )}
                    style={{ backgroundColor: c.hex }}
                    title={c.label}
                  />
                ))}
              </div>

              {/* Stroke width */}
              <div className="flex items-center gap-1 p-1 bg-muted rounded-lg border">
                {[2, 4, 8].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setLineWidth(w)}
                    className={cn(
                      "h-6 px-2 text-xs font-bold rounded flex items-center justify-center",
                      lineWidth === w ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    )}
                  >
                    {w}px
                  </button>
                ))}
              </div>

              {/* Eraser */}
              <Button
                type="button"
                variant={isEraser ? "primary" : "outline"}
                size="sm"
                onClick={() => setIsEraser(!isEraser)}
                className="h-8 gap-1 text-xs"
              >
                <Eraser className="h-3.5 w-3.5" /> Eraser
              </Button>

              {/* Undo */}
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

              {/* Clear */}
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
          <div className="overflow-hidden rounded-xl border-2 border-border shadow-inner bg-white flex justify-center">
            <canvas
              ref={canvasRef}
              width={700}
              height={380}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="cursor-crosshair max-w-full touch-none"
            />
          </div>
          <p className="text-[11px] text-muted-foreground text-center mt-2">
            Tip: Use mouse or stylus/touch to sketch. The artwork is permanently attached to this order's job sheet.
          </p>
        </CardContent>
      </Card>

      {/* Reference Images Gallery & Uploader */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Image className="h-4 w-4 text-primary" /> Patron Inspiration & Reference Gallery
          </CardTitle>
          <CardDescription>
            Attach client reference photos, embroidery swatches, or sample photos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Input & URL paste */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-border hover:border-primary/60 cursor-pointer bg-muted/20 hover:bg-muted/40 transition-colors">
              <Upload className="h-5 w-5 text-muted-foreground mb-1" />
              <span className="text-xs font-semibold text-foreground">Upload Reference Photos</span>
              <span className="text-[10px] text-muted-foreground">PNG, JPG, WebP up to 10MB</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex flex-col justify-center p-4 rounded-xl border border-border bg-muted/20">
              <Label className="text-xs mb-1">Or Paste Image URL</Label>
              <div className="flex gap-2">
                <Input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="text-xs h-8"
                />
                <Button type="button" size="sm" onClick={handleAddImageUrl} className="h-8 text-xs shrink-0">
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
              </div>
            </div>
          </div>

          {/* Reference Images List */}
          {state.referenceImages.length > 0 && (
            <div className="pt-2">
              <span className="text-xs font-semibold text-muted-foreground mb-2 block">
                Attached References ({state.referenceImages.length}):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {state.referenceImages.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-xl overflow-hidden border border-border shadow-sm aspect-square bg-muted"
                  >
                    <img
                      src={src}
                      alt={`Reference ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                      title="Remove image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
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
          Proceed to Pricing & Schedule <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

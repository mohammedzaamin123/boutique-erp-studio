import * as React from "react";
import { Download, BookmarkPlus, Share2, Check, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FlatSketchProps {
  garmentType?: string;
  garmentLabel?: string;
  neckline: string;
  sleeve: string;
  backStyle?: string;
  primaryColor: string;
  borderColor: string;
  embellishment?: string;
  pattern?: string;
  closure?: string;
  fit?: string;
  onSaveRender?: (dataUrl: string) => void;
  shareSummary?: string;
}

type GarmentFamily = "BLOUSE" | "LEHENGA" | "GOWN" | "KURTA" | "SHIRT" | "PANT";

function detectFamily(garmentType?: string): GarmentFamily {
  const g = (garmentType || "").toUpperCase();
  if (g.includes("PANT") || g.includes("TROUSER")) return "PANT";
  if (g.includes("SHIRT") || g.includes("BLAZER") || g.includes("COAT") || g.includes("JACKET")) return "SHIRT";
  if (g.includes("LEHENGA") || g.includes("SKIRT") || g.includes("SHARARA")) return "LEHENGA";
  if (g.includes("GOWN") || g.includes("ANARKALI")) return "GOWN";
  if (g.includes("KURT") || g.includes("SALWAR") || g.includes("SHERWANI")) return "KURTA";
  return "BLOUSE";
}

function norm(v?: string): string {
  return (v || "").toLowerCase();
}

function FrontNeckCut(neckRaw: string): string {
  const n = norm(neckRaw);
  if (n.includes("v")) return "M 130 58 L 160 124 L 190 58 Z";
  if (n.includes("sweet")) return "M 122 58 Q 134 114 160 96 Q 186 114 198 58 Z";
  if (n.includes("square")) return "M 124 58 L 124 106 L 196 106 L 196 58 Z";
  if (n.includes("boat")) return "M 106 58 Q 160 88 214 58 Z";
  if (n.includes("halter")) return "M 138 52 Q 160 82 182 52 L 204 72 L 190 100 L 130 100 L 116 72 Z";
  if (n.includes("plung")) return "M 126 58 L 160 142 L 194 58 Z";
  if (n.includes("deep")) return "M 122 58 Q 122 126 160 126 Q 198 126 198 58 Z";
  if (n.includes("mandarin") || n.includes("collar") || n.includes("shirt")) {
    return "M 136 58 Q 160 76 184 58 Z";
  }
  // Classic round
  return "M 126 58 Q 126 108 160 108 Q 194 108 194 58 Z";
}

function BackNeckCut(backRaw: string): string {
  const b = norm(backRaw);
  if (b.includes("backless")) return "M 118 58 L 118 166 Q 160 176 202 166 L 202 58 Z";
  if (b.includes("deep") || b.includes("u")) return "M 120 58 Q 120 148 160 148 Q 200 148 200 58 Z";
  if (b.includes("diamond")) return "M 140 58 Q 160 72 180 58 Z";
  if (b.includes("keyhole") || b.includes("circle") || b.includes("oval") || b.includes("teardrop")) {
    return "M 138 58 Q 160 70 182 58 Z";
  }
  if (b.includes("full") || b.includes("covered")) return "M 132 58 Q 160 74 188 58 Z";
  return "M 126 58 Q 160 94 194 58 Z";
}

function SleevePaths(sleeveRaw: string): { left: string; right: string; leftCuff?: string; rightCuff?: string } | null {
  const s = norm(sleeveRaw);
  if (s.includes("sleeveless")) return null;
  if (s.includes("cap")) {
    return {
      left: "M 92 68 Q 62 76 58 104 L 84 114 L 92 86 Z",
      right: "M 228 68 Q 258 76 262 104 L 236 114 L 228 86 Z",
    };
  }
  if (s.includes("puff")) {
    return {
      left: "M 92 68 Q 42 52 38 112 Q 40 132 56 138 L 86 134 L 92 98 Z",
      right: "M 228 68 Q 278 52 282 112 Q 280 132 264 138 L 234 134 L 228 98 Z",
      leftCuff: "M 54 132 L 86 128 L 86 138 L 56 142 Z",
      rightCuff: "M 266 132 L 234 128 L 234 138 L 264 142 Z",
    };
  }
  if (s.includes("elbow")) {
    return {
      left: "M 92 68 Q 64 78 46 172 L 78 178 L 94 122 Z",
      right: "M 228 68 Q 256 78 274 172 L 242 178 L 226 122 Z",
      leftCuff: "M 46 164 L 78 170 L 77 180 L 45 174 Z",
      rightCuff: "M 274 164 L 242 170 L 243 180 L 275 174 Z",
    };
  }
  if (s.includes("three") || s.includes("3/4")) {
    return {
      left: "M 92 68 Q 62 78 36 226 L 68 232 L 94 128 Z",
      right: "M 228 68 Q 258 78 284 226 L 252 232 L 226 128 Z",
      leftCuff: "M 37 218 L 69 224 L 67 234 L 35 228 Z",
      rightCuff: "M 283 218 L 251 224 L 253 234 L 285 228 Z",
    };
  }
  if (s.includes("bell")) {
    return {
      left: "M 92 68 Q 64 78 44 178 L 16 266 Q 48 278 82 266 L 78 178 L 94 122 Z",
      right: "M 228 68 Q 256 78 276 178 L 304 266 Q 272 278 238 266 L 242 178 L 226 122 Z",
      leftCuff: "M 18 258 Q 49 270 81 258 L 82 268 Q 49 280 16 268 Z",
      rightCuff: "M 302 258 Q 271 270 239 258 L 238 268 Q 271 280 304 268 Z",
    };
  }
  if (s.includes("bishop")) {
    return {
      left: "M 92 68 Q 52 84 28 228 Q 26 268 42 276 L 68 276 L 76 220 L 94 126 Z",
      right: "M 228 68 Q 268 84 292 228 Q 294 268 278 276 L 252 276 L 244 220 L 226 126 Z",
      leftCuff: "M 42 268 L 68 268 L 68 280 L 42 280 Z",
      rightCuff: "M 278 268 L 252 268 L 252 280 L 278 280 Z",
    };
  }
  if (s.includes("full")) {
    return {
      left: "M 92 68 Q 62 78 30 286 L 58 290 L 94 128 Z",
      right: "M 228 68 Q 258 78 290 286 L 262 290 L 226 128 Z",
      leftCuff: "M 30 278 L 58 282 L 57 292 L 29 288 Z",
      rightCuff: "M 290 278 L 262 282 L 263 292 L 291 288 Z",
    };
  }
  // Short sleeve
  return {
    left: "M 92 68 Q 66 78 52 138 L 82 146 L 94 114 Z",
    right: "M 228 68 Q 254 78 268 138 L 238 146 L 226 114 Z",
    leftCuff: "M 53 131 L 83 139 L 81 147 L 51 139 Z",
    rightCuff: "M 267 131 L 237 139 L 239 147 L 269 139 Z",
  };
}

export function BoutiqueFlatSketch({
  garmentType,
  garmentLabel,
  neckline,
  sleeve,
  backStyle,
  primaryColor,
  borderColor,
  embellishment,
  closure,
  onSaveRender,
  shareSummary,
}: FlatSketchProps) {
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const family = detectFamily(garmentType);
  const fill = /^#[0-9a-f]{6}$/i.test(primaryColor) ? primaryColor : "#8B0000";
  const accent = /^#[0-9a-f]{6}$/i.test(borderColor) ? borderColor : "#DAA520";
  const stroke = "#1e1e22";
  const sleeves = SleevePaths(sleeve);
  const frontNeck = FrontNeckCut(neckline);
  const backNeck = BackNeckCut(backStyle || "");
  const showWork = embellishment && embellishment !== "none";
  const isMandarin = norm(neckline).includes("mandarin") || norm(neckline).includes("collar") || norm(neckline).includes("shirt");
  const isFrontButtons = norm(closure).includes("front") || norm(closure).includes("button") || family === "SHIRT";

  const renderSvgToPng = (cb: (dataUrl: string) => void) => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1400;
      canvas.height = 820;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#faf8f5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      cb(canvas.toDataURL("image/png"));
    };
    img.src = url;
  };

  const handleSave = () => {
    if (!onSaveRender) return;
    renderSvgToPng((dataUrl) => {
      onSaveRender(dataUrl);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    });
  };

  const handleDownload = () => {
    renderSvgToPng((dataUrl) => {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `flat-sketch-${(garmentLabel || family).toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
    });
  };

  const handleShareWhatsApp = () => {
    renderSvgToPng(async (dataUrl) => {
      const text =
        shareSummary ||
        `Boutique Technical Flat Sketch\nGarment: ${garmentLabel || garmentType || family}\nNeck: ${neckline} | Sleeve: ${sleeve}${backStyle ? ` | Back: ${backStyle}` : ""}\nColor: ${fill} / Border: ${accent}`;
      if (navigator.share && navigator.canShare) {
        try {
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const file = new File([blob], "boutique-flat-sketch.png", { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ title: "Boutique Flat Sketch", text, files: [file] });
            return;
          }
        } catch {
          // fallback below
        }
      }
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "boutique-flat-sketch.png";
      a.click();
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    });
  };

  const renderGarmentView = (view: "FRONT" | "BACK", offsetX: number) => {
    const isBack = view === "BACK";

    if (family === "PANT") {
      return (
        <g transform={`translate(${offsetX}, 20)`}>
          <text x="160" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#52525b" letterSpacing="2">
            {view} VIEW
          </text>
          {/* Waistband */}
          <rect x="92" y="62" width="136" height="24" rx="2" fill={accent} stroke={stroke} strokeWidth="2.2" />
          {/* Pant legs */}
          <path
            d="M 92 86 L 228 86 L 242 406 L 178 406 L 160 198 L 142 406 L 78 406 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Fly or back darts */}
          {!isBack ? (
            <>
              <path d="M 160 86 L 160 156 Q 158 170 144 176" fill="none" stroke={stroke} strokeWidth="1.6" />
              <path d="M 94 114 Q 112 128 118 158" fill="none" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 2" />
              <path d="M 226 114 Q 208 128 202 158" fill="none" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 2" />
              <circle cx="160" cy="74" r="3.5" fill={fill} stroke={stroke} strokeWidth="1.2" />
            </>
          ) : (
            <>
              <line x1="160" y1="86" x2="160" y2="198" stroke={stroke} strokeWidth="1.6" />
              <rect x="108" y="114" width="38" height="4" fill="none" stroke={stroke} strokeWidth="1.5" />
              <rect x="174" y="114" width="38" height="4" fill="none" stroke={stroke} strokeWidth="1.5" />
              <line x1="126" y1="86" x2="126" y2="108" stroke={stroke} strokeWidth="1.2" />
              <line x1="194" y1="86" x2="194" y2="108" stroke={stroke} strokeWidth="1.2" />
            </>
          )}
          {/* Hem borders */}
          <rect x="78" y="394" width="64" height="10" fill={accent} stroke={stroke} strokeWidth="1.5" />
          <rect x="178" y="394" width="64" height="10" fill={accent} stroke={stroke} strokeWidth="1.5" />
          {/* Center crease lines */}
          <line x1="118" y1="110" x2="110" y2="394" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 4" />
          <line x1="202" y1="110" x2="210" y2="394" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 4" />
        </g>
      );
    }

    const bodyBottom =
      family === "BLOUSE" ? 210 : family === "SHIRT" ? 310 : family === "KURTA" ? 360 : 210;
    const isLongSkirt = family === "LEHENGA" || family === "GOWN";

    return (
      <g transform={`translate(${offsetX}, 20)`}>
        <text x="160" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#52525b" letterSpacing="2">
          {view} VIEW
        </text>

        {/* Sleeves */}
        {sleeves && (
          <>
            <path d={sleeves.left} fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <path d={sleeves.right} fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            {sleeves.leftCuff && (
              <path d={sleeves.leftCuff} fill={accent} stroke={stroke} strokeWidth="1.5" />
            )}
            {sleeves.rightCuff && (
              <path d={sleeves.rightCuff} fill={accent} stroke={stroke} strokeWidth="1.5" />
            )}
          </>
        )}

        {/* Main Bodice / Kurta / Shirt Body */}
        <path
          d={
            family === "KURTA"
              ? `M 92 68 L 122 58 L 198 58 L 228 68 L 226 126 Q 214 166 218 206 L 236 ${bodyBottom} L 84 ${bodyBottom} L 102 206 Q 106 166 94 126 Z`
              : `M 92 68 L 122 58 L 198 58 L 228 68 L 226 124 L 210 ${bodyBottom} L 110 ${bodyBottom} L 94 124 Z`
          }
          fill={fill}
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Long Flared Skirt (Lehenga / Gown) */}
        {isLongSkirt && (
          <g>
            <path
              d="M 108 210 L 212 210 L 288 410 Q 160 432 32 410 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Skirt pleat / kali lines */}
            {[-2, -1, 0, 1, 2].map((k) => (
              <line
                key={k}
                x1={160 + k * 20}
                y1={212}
                x2={160 + k * 48}
                y2={416}
                stroke={stroke}
                strokeOpacity="0.28"
                strokeWidth="1.4"
              />
            ))}
            {/* Rich zari hem border */}
            <path
              d="M 40 388 Q 160 408 280 388 L 288 410 Q 160 432 32 410 Z"
              fill={accent}
              stroke={stroke}
              strokeWidth="1.5"
            />
            {/* Waist belt */}
            <rect x="108" y="202" width="104" height="16" rx="2" fill={accent} stroke={stroke} strokeWidth="1.6" />
          </g>
        )}

        {/* Hem border for Blouse / Kurta / Shirt */}
        {!isLongSkirt && (
          <path
            d={
              family === "KURTA"
                ? `M 86 ${bodyBottom - 16} L 234 ${bodyBottom - 16} L 236 ${bodyBottom} L 84 ${bodyBottom} Z`
                : `M 111 ${bodyBottom - 12} L 209 ${bodyBottom - 12} L 210 ${bodyBottom} L 110 ${bodyBottom} Z`
            }
            fill={accent}
            stroke={stroke}
            strokeWidth="1.4"
          />
        )}

        {/* Neckline Cutout (Front vs Back) */}
        <path
          d={isBack ? backNeck : frontNeck}
          fill="#faf8f5"
          stroke={accent}
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <path
          d={isBack ? backNeck : frontNeck}
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Collar stand if shirt / mandarin collar */}
        {isMandarin && !isBack && (
          <path
            d="M 128 58 L 132 42 Q 160 50 188 42 L 192 58 Q 160 66 128 58 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
          />
        )}

        {/* Back Cutout Specials (Diamond / Keyhole / Dori Tassels) */}
        {isBack && (
          <>
            {norm(backStyle).includes("diamond") && (
              <polygon
                points="160,84 188,124 160,164 132,124"
                fill="#faf8f5"
                stroke={accent}
                strokeWidth="3.5"
              />
            )}
            {(norm(backStyle).includes("circle") || norm(backStyle).includes("oval")) && (
              <ellipse cx="160" cy="122" rx="26" ry="30" fill="#faf8f5" stroke={accent} strokeWidth="3.5" />
            )}
            {norm(backStyle).includes("teardrop") && (
              <path
                d="M 160 80 Q 190 128 160 158 Q 130 128 160 80 Z"
                fill="#faf8f5"
                stroke={accent}
                strokeWidth="3.5"
              />
            )}
            {(norm(backStyle).includes("dori") || norm(backStyle).includes("tie") || norm(backStyle).includes("backless")) && (
              <g stroke={accent} strokeWidth="2.2" fill={accent}>
                <line x1="122" y1="86" x2="198" y2="86" strokeDasharray="0" />
                <line x1="160" y1="86" x2="146" y2="118" />
                <line x1="160" y1="86" x2="174" y2="118" />
                <polygon points="146,116 141,128 151,128" />
                <polygon points="174,116 169,128 179,128" />
              </g>
            )}
            {norm(backStyle).includes("strappy") && (
              <g stroke={accent} strokeWidth="2.5">
                <line x1="122" y1="86" x2="198" y2="132" />
                <line x1="198" y1="86" x2="122" y2="132" />
              </g>
            )}
          </>
        )}

        {/* Princess Seams / Darts */}
        {!isBack && (family === "BLOUSE" || family === "GOWN" || family === "LEHENGA") && (
          <g stroke={stroke} strokeOpacity="0.45" strokeWidth="1.2" fill="none">
            <path d="M 122 108 Q 132 152 126 200" strokeDasharray="4 3" />
            <path d="M 198 108 Q 188 152 194 200" strokeDasharray="4 3" />
          </g>
        )}

        {/* Front Placket & Buttons */}
        {!isBack && isFrontButtons && (
          <g>
            <line x1="160" y1={isMandarin ? 66 : 108} x2="160" y2={bodyBottom - 12} stroke={stroke} strokeWidth="1.5" />
            {[118, 140, 162, 184, 206].filter((y) => y < bodyBottom - 14).map((y) => (
              <circle key={y} cx="160" cy={y} r="3.2" fill={accent} stroke={stroke} strokeWidth="1" />
            ))}
          </g>
        )}

        {/* Back Hook / Potli Row */}
        {isBack && norm(backStyle).includes("button") && (
          <g>
            {[86, 108, 130, 152, 174].filter((y) => y < bodyBottom - 12).map((y) => (
              <circle key={y} cx="160" cy={y} r="3.5" fill={accent} stroke={stroke} strokeWidth="1" />
            ))}
          </g>
        )}

        {/* Handwork / Embroidery Motifs */}
        {showWork && (
          <g fill={accent} opacity="0.85">
            {[
              [136, 140], [184, 140], [160, 162], [124, 174], [196, 174],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="3" />
                <circle cx={cx} cy={cy} r="6.5" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="2 2" />
              </g>
            ))}
            {isLongSkirt &&
              [
                [112, 270], [160, 290], [208, 270], [92, 340], [140, 355], [182, 355], [228, 340],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="3.2" />
              ))}
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border/80 bg-[#faf8f5] overflow-hidden shadow-sm">
        <svg
          ref={svgRef}
          viewBox="0 0 700 470"
          className="w-full h-auto block"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle grid backdrop */}
          <defs>
            <pattern id="tailorGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e5dfd5" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="700" height="470" fill="url(#tailorGrid)" />

          {/* Header title */}
          <text x="350" y="26" textAnchor="middle" fontSize="14" fontWeight="800" fill="#27272a" letterSpacing="1.5">
            {(garmentLabel || garmentType || "CUSTOM GARMENT").toUpperCase()} — TECHNICAL FLAT SKETCH
          </text>

          {/* Center divider */}
          <line x1="350" y1="42" x2="350" y2="430" stroke="#d4cdc2" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* Front & Back Views */}
          {renderGarmentView("FRONT", 15)}
          {renderGarmentView("BACK", 365)}

          {/* Footer spec legend */}
          <rect x="20" y="434" width="660" height="26" rx="6" fill="#f0ebe2" />
          <circle cx="38" cy="447" r="6" fill={fill} stroke="#1e1e22" strokeWidth="1" />
          <text x="50" y="451" fontSize="11" fontWeight="600" fill="#3f3f46">
            Main: {fill.toUpperCase()}
          </text>
          <circle cx="160" cy="447" r="6" fill={accent} stroke="#1e1e22" strokeWidth="1" />
          <text x="172" y="451" fontSize="11" fontWeight="600" fill="#3f3f46">
            Border: {accent.toUpperCase()}
          </text>
          <text x="290" y="451" fontSize="11" fontWeight="600" fill="#3f3f46">
            Neck: {neckline || "—"}  ·  Sleeve: {sleeve || "—"}  ·  Back: {backStyle || "—"}
          </text>
        </svg>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {onSaveRender && (
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            className={cn("gap-1.5 text-xs", savedNotice && "bg-emerald-600 hover:bg-emerald-700")}
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" /> Saved to Order!
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" /> Save Sketch to Order
              </>
            )}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={handleDownload} className="gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" /> Download PNG
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleShareWhatsApp}
          className="gap-1.5 text-xs text-emerald-700 border-emerald-500/40 hover:bg-emerald-500/10"
        >
          <Share2 className="h-3.5 w-3.5" /> Share via WhatsApp
        </Button>
        <span className="text-[11px] text-muted-foreground ml-auto flex items-center gap-1">
          <Layers className="h-3.5 w-3.5" /> Exact front & back tailor spec sheet
        </span>
      </div>
    </div>
  );
}

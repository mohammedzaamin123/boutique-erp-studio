import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Camera,
  Download,
  RotateCw,
  Share2,
  Check,
  Sparkles,
  BookmarkPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface DressConfig3D {
  neckline: "round" | "v-neck" | "square" | "boat" | "halter" | "sweetheart";
  sleeve: "sleeveless" | "short" | "three-quarter" | "full" | "puff";
  skirtShape: "a-line" | "mermaid" | "ballgown" | "pencil" | "high-low";
  primaryColor: string;
  secondaryColor: string;
  embellishment: "none" | "lace" | "beaded" | "embroidery" | "sequin";
  length: "mini" | "midi" | "maxi" | "floor";
}

interface DressStudio3DProps {
  config: DressConfig3D;
  onChange: (cfg: DressConfig3D) => void;
  readOnly?: boolean;
  onSaveRender?: (dataUrl: string) => void;
  shareSummary?: string;
}

// ─── Procedural Fabric Texture Generators ──────────────────────────────────

function createFabricTextures(
  baseHex: string,
  accentHex: string,
  embellishment: DressConfig3D["embellishment"]
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Base fill
  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Fine woven silk/cotton cross-hatch
  cCtx.globalAlpha = 0.06;
  bCtx.globalAlpha = 0.18;
  for (let y = 0; y < size; y += 4) {
    cCtx.fillStyle = y % 8 === 0 ? "#ffffff" : "#000000";
    cCtx.fillRect(0, y, size, 1);
    bCtx.fillStyle = y % 8 === 0 ? "#a0a0a0" : "#606060";
    bCtx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    cCtx.fillStyle = x % 8 === 0 ? "#ffffff" : "#000000";
    cCtx.fillRect(x, 0, 1, size);
    bCtx.fillStyle = x % 8 === 0 ? "#969696" : "#6a6a6a";
    bCtx.fillRect(x, 0, 1, size);
  }

  // Embellishment patterns
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;
  if (embellishment === "lace" || embellishment === "embroidery") {
    cCtx.strokeStyle = accentHex;
    bCtx.strokeStyle = "#dcdcdc";
    cCtx.lineWidth = embellishment === "lace" ? 2.2 : 1.8;
    bCtx.lineWidth = 2.5;
    for (let y = 32; y < size; y += 64) {
      for (let x = 32; x < size; x += 64) {
        cCtx.globalAlpha = 0.55;
        cCtx.beginPath();
        cCtx.arc(x, y, 12, 0, Math.PI * 2);
        cCtx.stroke();
        cCtx.beginPath();
        cCtx.arc(x, y, 4, 0, Math.PI * 2);
        cCtx.fillStyle = accentHex;
        cCtx.fill();

        bCtx.beginPath();
        bCtx.arc(x, y, 12, 0, Math.PI * 2);
        bCtx.stroke();
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          cCtx.beginPath();
          cCtx.ellipse(
            x + Math.cos(ang) * 16,
            y + Math.sin(ang) * 16,
            5,
            2.5,
            ang,
            0,
            Math.PI * 2
          );
          cCtx.stroke();
        }
      }
    }
  } else if (embellishment === "beaded" || embellishment === "sequin") {
    for (let y = 16; y < size; y += 28) {
      for (let x = (y % 56 === 16 ? 16 : 30); x < size; x += 28) {
        const r = embellishment === "sequin" ? 3.5 : 2.5;
        cCtx.globalAlpha = embellishment === "sequin" ? 0.85 : 0.7;
        cCtx.fillStyle = accentHex;
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();

        cCtx.fillStyle = "#ffffff";
        cCtx.globalAlpha = 0.45;
        cCtx.beginPath();
        cCtx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
        cCtx.fill();

        bCtx.fillStyle = "#f0f0f0";
        bCtx.beginPath();
        bCtx.arc(x, y, r + 0.5, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Bottom horizontal border band hint
  cCtx.globalAlpha = 0.9;
  cCtx.fillStyle = accentHex;
  cCtx.fillRect(0, size - 14, size, 6);
  cCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

// ─── Sculpted Couture Mannequin + Draped Garment ───────────────────────────

function buildCoutureScene(cfg: DressConfig3D): THREE.Group {
  const root = new THREE.Group();
  const { map, bumpMap } = createFabricTextures(
    cfg.primaryColor,
    cfg.secondaryColor,
    cfg.embellishment
  );

  const fabricMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.018,
    roughness: cfg.embellishment === "sequin" ? 0.32 : 0.52,
    metalness: cfg.embellishment === "sequin" ? 0.35 : 0.06,
    sheen: 0.75,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(cfg.primaryColor).lerp(new THREE.Color("#ffffff"), 0.3),
    side: THREE.DoubleSide,
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(cfg.secondaryColor),
    roughness: 0.28,
    metalness: 0.72,
    clearcoat: 0.3,
    side: THREE.DoubleSide,
  });

  const mannequinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#e8ddd0"),
    roughness: 0.78,
    metalness: 0.02,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#c5a255"),
    roughness: 0.26,
    metalness: 0.88,
  });

  // ── Dressmaker Mannequin Stand (neck + shoulders + brass pole + base) ──
  const neckProfile = [
    new THREE.Vector2(0.0, 0.72),
    new THREE.Vector2(0.11, 0.69),
    new THREE.Vector2(0.13, 0.56),
    new THREE.Vector2(0.145, 0.35),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.38, 0.02),
    new THREE.Vector2(0.42, -0.05),
  ];
  const mannequinTop = new THREE.Mesh(
    new THREE.LatheGeometry(neckProfile, 48),
    mannequinMat
  );
  mannequinTop.castShadow = true;
  root.add(mannequinTop);

  // Brass finial cap on top of neck
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 24, 16),
    brassMat
  );
  finial.scale.set(1, 0.72, 1);
  finial.position.y = 0.74;
  root.add(finial);

  // ── Sculpted Anatomical Bodice ──
  const bodiceProfile = [
    new THREE.Vector2(0.33, 0.02),   // shoulder edge
    new THREE.Vector2(0.41, -0.16),  // upper chest
    new THREE.Vector2(0.46, -0.44),  // bust
    new THREE.Vector2(0.41, -0.72),  // under bust
    new THREE.Vector2(0.34, -1.04),  // fitted waist
    new THREE.Vector2(0.37, -1.24),  // high hip
  ];
  const bodiceGeo = new THREE.LatheGeometry(bodiceProfile, 64);
  // Subtle natural front/back depth flattening (oval cross-section, not rigid cylinder)
  const bPos = bodiceGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const bustBoost = Math.exp(-Math.pow((y + 0.44) / 0.24, 2)) * (z > 0 ? 0.09 : -0.02);
    bPos.setXYZ(i, x * 1.12, y, z * 0.78 + bustBoost);
  }
  bodiceGeo.computeVertexNormals();

  const bodice = new THREE.Mesh(bodiceGeo, fabricMat);
  bodice.castShadow = true;
  bodice.receiveShadow = true;
  root.add(bodice);

  // ── Neckline Trim ──
  const neckTrimCurve = (() => {
    const pts: THREE.Vector3[] = [];
    const segs = 40;
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const rx = cfg.neckline === "boat" ? 0.34 : cfg.neckline === "halter" ? 0.16 : 0.26;
      const rz = rx * 0.72;
      let y = 0.02;
      if (Math.sin(t) > 0) {
        const front = Math.sin(t);
        if (cfg.neckline === "v-neck") y -= front * 0.26;
        else if (cfg.neckline === "sweetheart") y -= Math.sin(front * Math.PI) * 0.14 + front * 0.08;
        else if (cfg.neckline === "square") y -= Math.min(1, front * 1.8) * 0.14;
        else if (cfg.neckline === "round") y -= front * 0.12;
      }
      pts.push(new THREE.Vector3(Math.cos(t) * rx, y, Math.sin(t) * rz));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  })();
  const neckTrim = new THREE.Mesh(
    new THREE.TubeGeometry(neckTrimCurve, 64, 0.014, 10, true),
    accentMat
  );
  root.add(neckTrim);

  // ── Metallic Embroidered Waist Belt ──
  const beltPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    beltPts.push(new THREE.Vector3(Math.cos(t) * 0.39, -1.04, Math.sin(t) * 0.275));
  }
  const belt = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beltPts, true), 64, 0.026, 12, true),
    accentMat
  );
  root.add(belt);

  // ── Draped Natural Sleeves ──
  if (cfg.sleeve !== "sleeveless") {
    const lenMap = {
      short: 0.42,
      puff: 0.38,
      "three-quarter": 0.92,
      full: 1.38,
    };
    const sLen = lenMap[cfg.sleeve];
    [-1, 1].forEach((side) => {
      const pts: THREE.Vector3[] = [
        new THREE.Vector3(side * 0.39, -0.05, 0),
        new THREE.Vector3(side * (0.48 + sLen * 0.12), -0.05 - sLen * 0.45, 0.02),
        new THREE.Vector3(side * (0.50 + sLen * 0.22), -0.05 - sLen, 0.04),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const r = cfg.sleeve === "puff" ? 0.145 : 0.095;
      const sleeveGeo = new THREE.TubeGeometry(curve, 24, r, 24, false);
      const sPos = sleeveGeo.attributes.position;
      for (let i = 0; i < sPos.count; i++) {
        const py = sPos.getY(i);
        const frac = Math.min(1, Math.max(0, (-0.05 - py) / sLen));
        if (cfg.sleeve === "puff") {
          const puff = 1 + Math.sin(frac * Math.PI) * 0.45;
          const cx = side * (0.42 + frac * 0.12);
          sPos.setX(i, cx + (sPos.getX(i) - cx) * puff);
          sPos.setZ(i, sPos.getZ(i) * puff);
        }
      }
      sleeveGeo.computeVertexNormals();
      const sleeve = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeve.castShadow = true;
      root.add(sleeve);

      // Sleeve cuff border
      const endPt = curve.getPoint(1);
      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(r * 0.95, 0.013, 10, 28),
        accentMat
      );
      cuff.position.copy(endPt);
      cuff.rotation.x = Math.PI / 2;
      cuff.rotation.y = side * 0.2;
      root.add(cuff);
    });
  }

  // ── Pleated Flowing Skirt (with realistic vertical drape waves) ──
  const lenScale =
    cfg.length === "mini" ? 0.65 : cfg.length === "midi" ? 1.0 : cfg.length === "maxi" ? 1.32 : 1.55;
  const skirtHeight = 2.0 * lenScale;
  const skirtTopY = -1.06;

  const radialSegs = 96;
  const heightSegs = 36;
  const skirtGeo = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 = waist, 1 = hem
    const y = skirtTopY - v * skirtHeight;

    let baseRadius = 0.35;
    if (cfg.skirtShape === "a-line") {
      baseRadius = 0.35 + Math.pow(v, 0.95) * 0.92;
    } else if (cfg.skirtShape === "ballgown") {
      baseRadius = 0.35 + Math.sin(v * Math.PI * 0.55) * 1.28;
    } else if (cfg.skirtShape === "mermaid") {
      baseRadius = v < 0.58 ? 0.35 + Math.sin((v / 0.58) * Math.PI) * 0.09 : 0.35 + Math.pow((v - 0.58) / 0.42, 0.85) * 0.88;
    } else if (cfg.skirtShape === "pencil") {
      baseRadius = 0.35 + Math.sin(v * Math.PI) * 0.11 - v * 0.05;
    } else if (cfg.skirtShape === "high-low") {
      baseRadius = 0.35 + Math.pow(v, 0.9) * 1.05;
    }

    const foldAmp =
      cfg.skirtShape === "ballgown" ? 0.085 : cfg.skirtShape === "pencil" ? 0.01 : 0.05;
    const foldCount = cfg.skirtShape === "ballgown" ? 14 : 10;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      const fold = Math.sin(theta * foldCount) * foldAmp * Math.pow(v, 0.75);
      const r = baseRadius + fold;

      let py = y;
      if (cfg.skirtShape === "high-low") {
        const frontLift = Math.max(0, Math.sin(theta)) * 0.65 * v;
        py += frontLift;
      }

      const x = Math.cos(theta) * r * 1.05;
      const z = Math.sin(theta) * r * 0.88;
      vertices.push(x, py, z);
      uvs.push(u * 2, v * 2);
    }
  }

  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * (radialSegs + 1) + ix;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  skirtGeo.setIndex(indices);
  skirtGeo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  skirtGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  skirtGeo.computeVertexNormals();

  const skirt = new THREE.Mesh(skirtGeo, fabricMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  root.add(skirt);

  // Brass pole & weighted pedestal base
  const bottomY = skirtTopY - skirtHeight - 0.15;
  const poleH = Math.max(0.4, -bottomY + 0.5);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, poleH, 16),
    brassMat
  );
  pole.position.y = bottomY + poleH / 2;
  root.add(pole);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.72, 0.09, 48),
    new THREE.MeshStandardMaterial({ color: "#2b2b2e", roughness: 0.45, metalness: 0.4 })
  );
  base.position.y = bottomY - 0.05;
  base.receiveShadow = true;
  root.add(base);

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.015, 12, 48),
    brassMat
  );
  baseRing.position.y = bottomY - 0.01;
  baseRing.rotation.x = Math.PI / 2;
  root.add(baseRing);

  return root;
}

// ─── Component ─────────────────────────────────────────────────────────────

export default function DressStudio3D({
  config,
  onChange,
  readOnly = false,
  onSaveRender,
  shareSummary,
}: DressStudio3DProps) {
  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = React.useRef<THREE.Scene | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const dressGroupRef = React.useRef<THREE.Group | null>(null);
  const controlsRef = React.useRef<OrbitControls | null>(null);

  const [autoRotate, setAutoRotate] = React.useState(true);
  const [savedNotice, setSavedNotice] = React.useState(false);

  // Initialize Three.js Studio
  React.useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f4f1ec");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, -0.7, 6.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true, // Required for PNG render capture
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3-Point Boutique Studio Lighting
    const hemi = new THREE.HemisphereLight("#fff9f0", "#d5cfc6", 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#fff5e6", 1.7);
    keyLight.position.set(4, 5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#dbeafe", 0.75);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight("#fde68a", 0.9);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // Subtle studio floor shadow plane
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 64),
      new THREE.MeshStandardMaterial({ color: "#ece7df", roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -4.25;
    floor.receiveShadow = true;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, -1.45, 0);
    controls.minDistance = 2.8;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.4;
    controlsRef.current = controls;

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Toggle auto-rotate
  React.useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  // Rebuild dress whenever config changes
  React.useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (dressGroupRef.current) {
      scene.remove(dressGroupRef.current);
    }
    const group = buildCoutureScene(config);
    dressGroupRef.current = group;
    scene.add(group);
  }, [config]);

  const capturePng = (): string | null => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return null;
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/png");
  };

  const handleSaveToOrder = () => {
    const dataUrl = capturePng();
    if (!dataUrl || !onSaveRender) return;
    onSaveRender(dataUrl);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDownload = () => {
    const dataUrl = capturePng();
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `boutique-design-render-${Date.now()}.png`;
    a.click();
  };

  const handleShareWhatsApp = async () => {
    const dataUrl = capturePng();
    const message =
      shareSummary ||
      `Custom Boutique Design Preview\nNeck: ${config.neckline} | Sleeve: ${config.sleeve}\nSilhouette: ${config.skirtShape} | Length: ${config.length}\nColor: ${config.primaryColor} / Border: ${config.secondaryColor}\nWork: ${config.embellishment}`;

    // Try native Web Share API with PNG file (works on phones & modern browsers)
    if (dataUrl && navigator.share && navigator.canShare) {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], "boutique-design-render.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "Boutique Design Render",
            text: message,
            files: [file],
          });
          return;
        }
      } catch {
        // Fallback to download + WhatsApp web link
      }
    }

    // Fallback: download render + open WhatsApp Web
    if (dataUrl) handleDownload();
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 3D Viewport */}
      <div className="lg:col-span-2 flex flex-col gap-2.5">
        <div className="relative rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-[#f4f1ec]">
          <div ref={mountRef} className="w-full h-[420px] sm:h-[480px] cursor-grab active:cursor-grabbing" />

          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur px-3 py-1 text-[11px] font-semibold text-neutral-700 shadow-sm border border-black/5">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Couture 3D Studio · Drag to rotate
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="absolute top-3 right-3 h-8 px-3 rounded-full bg-white/85 backdrop-blur text-[11px] font-semibold text-neutral-700 shadow-sm border border-black/5 flex items-center gap-1.5 hover:bg-white"
          >
            <RotateCw className={cn("h-3.5 w-3.5", autoRotate && "animate-spin")} />
            {autoRotate ? "Pause" : "Spin"}
          </button>
        </div>

        {/* Render / Save / Share Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {onSaveRender && (
            <Button
              type="button"
              size="sm"
              onClick={handleSaveToOrder}
              className={cn("gap-1.5 text-xs", savedNotice && "bg-emerald-600 hover:bg-emerald-700")}
            >
              {savedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved to Order!
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" /> Save Render to Order
                </>
              )}
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={handleDownload} className="gap-1.5 text-xs">
            <Download className="h-3.5 w-3.5" /> Download Render PNG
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
            <Camera className="h-3 w-3" /> Real-time high-res snapshot
          </span>
        </div>
      </div>

      {/* Controls */}
      {!readOnly && (
        <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Neckline
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(["sweetheart", "round", "v-neck", "square", "boat", "halter"] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChange({ ...config, neckline: n })}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg border text-xs font-medium capitalize transition-all",
                    config.neckline === n
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Sleeves
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(["sleeveless", "short", "puff", "three-quarter", "full"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ ...config, sleeve: s })}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg border text-xs font-medium capitalize transition-all",
                    config.sleeve === s
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  {s.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Silhouette / Skirt
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(["a-line", "ballgown", "mermaid", "pencil", "high-low"] as const).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => onChange({ ...config, skirtShape: sk })}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg border text-xs font-medium capitalize transition-all",
                    config.skirtShape === sk
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  {sk.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Length & Work
            </p>
            <div className="grid grid-cols-4 gap-1 mb-2">
              {(["mini", "midi", "maxi", "floor"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onChange({ ...config, length: l })}
                  className={cn(
                    "py-1.5 rounded-lg border text-[11px] font-medium capitalize",
                    config.length === l
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(["none", "lace", "embroidery", "beaded", "sequin"] as const).map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => onChange({ ...config, embellishment: e })}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg border text-xs font-medium capitalize",
                    config.embellishment === e
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/50">
            <label className="text-xs font-medium space-y-1">
              <span>Main Color</span>
              <input
                type="color"
                value={config.primaryColor}
                onChange={(e) => onChange({ ...config, primaryColor: e.target.value })}
                className="w-full h-9 rounded cursor-pointer border border-border"
              />
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Border / Trim</span>
              <input
                type="color"
                value={config.secondaryColor}
                onChange={(e) => onChange({ ...config, secondaryColor: e.target.value })}
                className="w-full h-9 rounded cursor-pointer border border-border"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  Camera,
  Download,
  RotateCw,
  Share2,
  Check,
  Sparkles,
  BookmarkPlus,
  Copy,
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
  garmentLabel?: string;
  fabricLabel?: string;
  occasionLabel?: string;
  gender?: string;
  backStyle?: string;
  handworkList?: string[];
}

// ─── Procedural PBR Fabric Texture Generator ───────────────────────────────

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

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Subtle woven silk cross-hatch
  cCtx.globalAlpha = 0.08;
  bCtx.globalAlpha = 0.2;
  for (let y = 0; y < size; y += 4) {
    cCtx.fillStyle = y % 8 === 0 ? "#ffffff" : "#000000";
    cCtx.fillRect(0, y, size, 1);
    bCtx.fillStyle = y % 8 === 0 ? "#a5a5a5" : "#5e5e5e";
    bCtx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    cCtx.fillStyle = x % 8 === 0 ? "#ffffff" : "#000000";
    cCtx.fillRect(x, 0, 1, size);
    bCtx.fillStyle = x % 8 === 0 ? "#9a9a9a" : "#666666";
    bCtx.fillRect(x, 0, 1, size);
  }

  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  if (embellishment === "lace" || embellishment === "embroidery") {
    cCtx.strokeStyle = accentHex;
    cCtx.fillStyle = accentHex;
    bCtx.strokeStyle = "#e0e0e0";
    cCtx.lineWidth = embellishment === "lace" ? 2.4 : 1.8;
    bCtx.lineWidth = 2.5;
    for (let y = 32; y < size; y += 64) {
      for (let x = 32; x < size; x += 64) {
        cCtx.globalAlpha = 0.65;
        cCtx.beginPath();
        cCtx.arc(x, y, 11, 0, Math.PI * 2);
        cCtx.stroke();
        cCtx.beginPath();
        cCtx.arc(x, y, 3.5, 0, Math.PI * 2);
        cCtx.fill();

        bCtx.beginPath();
        bCtx.arc(x, y, 11, 0, Math.PI * 2);
        bCtx.stroke();

        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          cCtx.beginPath();
          cCtx.ellipse(
            x + Math.cos(ang) * 15,
            y + Math.sin(ang) * 15,
            4.5,
            2.2,
            ang,
            0,
            Math.PI * 2
          );
          cCtx.stroke();
        }
      }
    }
  } else if (embellishment === "beaded" || embellishment === "sequin") {
    for (let y = 16; y < size; y += 26) {
      for (let x = (y % 52 === 16 ? 14 : 27); x < size; x += 26) {
        const r = embellishment === "sequin" ? 3.5 : 2.3;
        cCtx.globalAlpha = embellishment === "sequin" ? 0.9 : 0.72;
        cCtx.fillStyle = accentHex;
        cCtx.beginPath();
        cCtx.arc(x, y, r, 0, Math.PI * 2);
        cCtx.fill();

        cCtx.fillStyle = "#ffffff";
        cCtx.globalAlpha = 0.5;
        cCtx.beginPath();
        cCtx.arc(x - r * 0.25, y - r * 0.25, r * 0.35, 0, Math.PI * 2);
        cCtx.fill();

        bCtx.fillStyle = "#f2f2f2";
        bCtx.beginPath();
        bCtx.arc(x, y, r + 0.5, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Subtle gold/border edge stripe
  cCtx.globalAlpha = 0.9;
  cCtx.fillStyle = accentHex;
  cCtx.fillRect(0, size - 14, size, 6);
  cCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

// ─── Component ─────────────────────────────────────────────────────────────

export default function DressStudio3D({
  config,
  onChange,
  readOnly = false,
  onSaveRender,
  shareSummary,
  garmentLabel,
  fabricLabel,
  occasionLabel,
  gender,
  backStyle,
  handworkList,
}: DressStudio3DProps) {
  const [studioMode, setStudioMode] = React.useState<"AI_MODEL" | "3D_VIEW">("AI_MODEL");
  const [aiAngle, setAiAngle] = React.useState<"front full body" | "back view" | "upper body close-up">("front full body");
  const [aiSeed, setAiSeed] = React.useState<number>(() => Math.floor(Math.random() * 999999));
  const [aiImageUrl, setAiImageUrl] = React.useState<string>("");
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState("");
  const [customAiNote, setCustomAiNote] = React.useState("");
  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = React.useRef<THREE.Scene | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = React.useRef<OrbitControls | null>(null);
  const mixerRef = React.useRef<THREE.AnimationMixer | null>(null);
  const modelRef = React.useRef<THREE.Group | null>(null);
  const originalMatsRef = React.useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map());
  const overlayGroupRef = React.useRef<THREE.Group | null>(null);

  const [autoRotate, setAutoRotate] = React.useState(true);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [savedNotice, setSavedNotice] = React.useState(false);
  const [copiedPrompt, setCopiedPrompt] = React.useState(false);

  // Build detailed photorealistic fashion photography prompt
  const aiFashionPrompt = React.useMemo(() => {
    const modelDesc = gender === "MALE" ? "real Indian male fashion model" : "real Indian female fashion model";
    const garmentDesc = garmentLabel || "custom-tailored boutique outfit";
    const fabricDesc = fabricLabel ? `made of ${fabricLabel}` : "made of luxury silk fabric";
    const workDesc =
      handworkList && handworkList.length > 0
        ? `with intricate ${handworkList.join(", ")} handwork`
        : config.embellishment === "none"
        ? "with clean tailored finish"
        : `with detailed ${config.embellishment} work`;
    const backDesc = backStyle ? `, ${backStyle} back design` : "";
    const occasionDesc = occasionLabel ? `, styled for ${occasionLabel}` : "";
    const extraDesc = customAiNote.trim() ? `, ${customAiNote.trim()}` : "";

    return `Editorial studio fashion photograph, ${aiAngle}, of a ${modelDesc} wearing a real ${garmentDesc} ${fabricDesc}, featuring a ${config.neckline} neckline, ${config.sleeve.replace("-", " ")} sleeves${backDesc}, ${config.skirtShape.replace("-", " ")} silhouette, ${config.length} length. Main color ${config.primaryColor} with ${config.secondaryColor} border trim, ${workDesc}${occasionDesc}${extraDesc}. Realistic natural fabric folds and texture, soft warm boutique studio lighting, clean minimal cream background, sharp focus, photorealistic, high resolution.`;
  }, [config, aiAngle, gender, garmentLabel, fabricLabel, occasionLabel, backStyle, handworkList, customAiNote]);

  const handleGenerateAiModel = () => {
    const nextSeed = Math.floor(Math.random() * 999999);
    setAiSeed(nextSeed);
    setAiLoading(true);
    setAiError("");
    const encoded = encodeURIComponent(aiFashionPrompt);
    const url = `https://image.pollinations.ai/prompt/${encoded}?width=768&height=1024&seed=${nextSeed}&nologo=true&model=flux`;
    setAiImageUrl(url);
  };

  const handleSaveAiImage = async () => {
    if (!aiImageUrl || !onSaveRender) return;
    try {
      const res = await fetch(aiImageUrl);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onSaveRender(reader.result);
          setSavedNotice(true);
          setTimeout(() => setSavedNotice(false), 2500);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      // Fallback: save URL directly
      onSaveRender(aiImageUrl);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    }
  };

  // Apply custom fabric color/texture to clothing meshes on Michelle.glb
  const applyGarmentStyling = React.useCallback((cfg: DressConfig3D) => {
    const model = modelRef.current;
    const scene = sceneRef.current;
    if (!model || !scene) return;

    const { map, bumpMap } = createFabricTextures(
      cfg.primaryColor,
      cfg.secondaryColor,
      cfg.embellishment
    );

    const tintedFabricMat = new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.015,
      color: new THREE.Color(cfg.primaryColor).lerp(new THREE.Color("#ffffff"), 0.2),
      roughness: cfg.embellishment === "sequin" ? 0.3 : 0.56,
      metalness: cfg.embellishment === "sequin" ? 0.32 : 0.05,
      sheen: 0.65,
      sheenColor: new THREE.Color(cfg.secondaryColor),
    });

    const meshes: THREE.Mesh[] = [];
    model.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
    });

    meshes.forEach((mesh) => {
      const matName = (
        Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.name).join(" ")
          : mesh.material?.name || ""
      ).toLowerCase();
      const meshName = (mesh.name || "").toLowerCase();

      // Keep hair/eyes/skin untouched when identifiable; tint clothing/body fabric mesh
      const isSkinOrHair =
        matName.includes("skin") ||
        matName.includes("hair") ||
        matName.includes("eye") ||
        meshName.includes("hair") ||
        meshName.includes("eye") ||
        meshName.includes("teeth");

      if (!isSkinOrHair) {
        const orig = originalMatsRef.current.get(mesh);
        if (orig && !Array.isArray(orig) && (orig as THREE.MeshStandardMaterial).map) {
          // Clone original material so skin/face UV regions stay natural while clothes take the custom hue
          const cloned = (orig as THREE.MeshStandardMaterial).clone();
          cloned.color.set(cfg.primaryColor).lerp(new THREE.Color("#ffffff"), 0.35);
          cloned.roughness = cfg.embellishment === "sequin" ? 0.32 : 0.6;
          cloned.metalness = cfg.embellishment === "sequin" ? 0.28 : 0.05;
          mesh.material = cloned;
        } else {
          mesh.material = tintedFabricMat;
        }
      }
    });

    // Update neckline & waist trim accessories on the real model
    if (overlayGroupRef.current) {
      scene.remove(overlayGroupRef.current);
    }
    const overlay = new THREE.Group();
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(cfg.secondaryColor),
      roughness: 0.26,
      metalness: 0.78,
      clearcoat: 0.4,
    });

    // Position accent collar/neck trim around Michelle's neck/shoulders (~y=1.42 in normalized meters)
    const neckPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const rx = cfg.neckline === "boat" ? 0.14 : cfg.neckline === "halter" ? 0.08 : 0.11;
      const rz = rx * 0.85;
      let y = 1.43;
      const front = Math.sin(t);
      if (front > 0) {
        if (cfg.neckline === "v-neck") y -= front * 0.13;
        else if (cfg.neckline === "sweetheart") y -= Math.sin(front * Math.PI) * 0.07 + front * 0.05;
        else if (cfg.neckline === "square") y -= Math.min(1, front * 1.8) * 0.08;
        else if (cfg.neckline === "round") y -= front * 0.06;
      }
      neckPts.push(new THREE.Vector3(Math.cos(t) * rx, y, Math.sin(t) * rz + 0.01));
    }
    const neckTrim = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts, true), 48, 0.008, 8, true),
      accentMat
    );
    overlay.add(neckTrim);

    // Waist belt/zari sash (~y=1.02)
    const beltPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      beltPts.push(new THREE.Vector3(Math.cos(t) * 0.135, 1.04, Math.sin(t) * 0.105));
    }
    const belt = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beltPts, true), 48, 0.013, 10, true),
      accentMat
    );
    overlay.add(belt);

    overlayGroupRef.current = overlay;
    scene.add(overlay);
  }, []);

  // Initialize Three.js Studio & Load real Michelle.glb
  React.useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f3efe9");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 3.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Warm editorial fashion studio lighting
    scene.add(new THREE.HemisphereLight("#fffaf2", "#d8d0c4", 1.25));

    const keyLight = new THREE.DirectionalLight("#fff5e6", 1.85);
    keyLight.position.set(3, 5, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#dbeafe", 0.75);
    fillLight.position.set(-4, 2.5, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight("#fde68a", 0.95);
    rimLight.position.set(0, 3, -4);
    scene.add(rimLight);

    // Runway podium base
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.08, 64),
      new THREE.MeshStandardMaterial({ color: "#e5ded3", roughness: 0.65, metalness: 0.08 })
    );
    podium.position.y = -0.04;
    podium.receiveShadow = true;
    scene.add(podium);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(6, 64),
      new THREE.MeshStandardMaterial({ color: "#ece6dc", roughness: 0.96 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.08;
    floor.receiveShadow = true;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.92, 0);
    controls.minDistance = 1.6;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controlsRef.current = controls;

    // Load real rigged human model GLB
    const loader = new GLTFLoader();
    setLoading(true);
    setLoadError("");
    loader.load(
      "/models/Michelle.glb",
      (gltf) => {
        const model = gltf.scene;
        // Normalize height to ~1.72m
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 1.72 / (size.y || 1);
        model.scale.setScalar(scale);

        // Center horizontally & stand cleanly on podium (y = 0)
        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = scaledBox.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y;

        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
            originalMatsRef.current.set(m, m.material);
          }
        });

        modelRef.current = model;
        scene.add(model);

        // Subtle idle pose from GLTF animation (pause after first frame if preferred, or gentle loop)
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          const action = mixer.clipAction(gltf.animations[0]);
          action.timeScale = 0.25;
          action.play();
          mixerRef.current = mixer;
        }

        setLoading(false);
        applyGarmentStyling(config);
      },
      undefined,
      () => {
        setLoading(false);
        setLoadError("Could not load 3D model (/models/Michelle.glb).");
      }
    );

    const clock = new THREE.Clock();
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      if (mixerRef.current) mixerRef.current.update(delta);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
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

  React.useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  React.useEffect(() => {
    if (!loading) applyGarmentStyling(config);
  }, [config, loading, applyGarmentStyling]);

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
    a.download = `boutique-model-render-${Date.now()}.png`;
    a.click();
  };

  const handleShareWhatsApp = async () => {
    const dataUrl = capturePng();
    const message =
      shareSummary ||
      `Custom Boutique Design Preview\nNeck: ${config.neckline} | Sleeve: ${config.sleeve}\nSilhouette: ${config.skirtShape} | Length: ${config.length}\nColor: ${config.primaryColor} / Border: ${config.secondaryColor}\nWork: ${config.embellishment}`;

    if (dataUrl && navigator.share && navigator.canShare) {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], "boutique-model-render.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: "Boutique Design Render", text: message, files: [file] });
          return;
        }
      } catch {
        // fallback below
      }
    }
    if (dataUrl) handleDownload();
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleCopyAiPrompt = () => {
    navigator.clipboard.writeText(aiFashionPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Dual-Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1 bg-muted/60 rounded-xl w-fit border border-border/70">
        <button
          type="button"
          onClick={() => setStudioMode("AI_MODEL")}
          className={cn(
            "px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
            studioMode === "AI_MODEL"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" /> Real-Life AI Model Photo (Best)
        </button>
        <button
          type="button"
          onClick={() => setStudioMode("3D_VIEW")}
          className={cn(
            "px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
            studioMode === "3D_VIEW"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <RotateCw className="h-3.5 w-3.5" /> Interactive 3D Model
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Left Viewport: AI Model Photo OR 3D GLB View */}
      <div className="lg:col-span-2 flex flex-col gap-2.5">
        {studioMode === "AI_MODEL" ? (
          <div className="space-y-2.5">
            <div className="relative rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-[#f3efe9] min-h-[440px] sm:min-h-[500px] flex items-center justify-center">
              {aiImageUrl ? (
                <>
                  <img
                    key={aiSeed}
                    src={aiImageUrl}
                    alt="AI Real Model Design Preview"
                    onLoad={() => setAiLoading(false)}
                    onError={() => {
                      setAiLoading(false);
                      setAiError("Image service is busy right now. Click Generate again.");
                    }}
                    className={cn(
                      "w-full h-[460px] sm:h-[520px] object-contain bg-[#f3efe9] transition-opacity",
                      aiLoading ? "opacity-30" : "opacity-100"
                    )}
                  />
                  {aiLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold text-neutral-800 bg-[#f3efe9]/70 backdrop-blur-sm">
                      <RotateCw className="h-6 w-6 animate-spin text-primary" />
                      Generating real-life model photo…
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center px-6 py-10 space-y-3 max-w-md">
                  <Sparkles className="h-10 w-10 text-primary mx-auto opacity-80" />
                  <h4 className="text-base font-bold text-foreground">
                    Generate a Real-Life Model Photo
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Creates a realistic studio photo of a real model wearing your exact custom outfit — with your chosen neckline, sleeve, back, fabric, color, border & handwork.
                  </p>
                  <Button type="button" onClick={handleGenerateAiModel} className="gap-2">
                    <Sparkles className="h-4 w-4" /> Generate Real Model Photo
                  </Button>
                </div>
              )}

              {aiError && (
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-destructive/90 text-white text-xs px-3 py-2 text-center">
                  {aiError}
                </div>
              )}
            </div>

            {/* Angle + Custom detail + Generate bar */}
            <div className="flex flex-wrap items-center gap-2">
              {(["front full body", "back view", "upper body close-up"] as const).map((ang) => (
                <button
                  key={ang}
                  type="button"
                  onClick={() => setAiAngle(ang)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg border text-[11px] font-semibold capitalize",
                    aiAngle === ang
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/70 bg-background hover:bg-muted"
                  )}
                >
                  {ang}
                </button>
              ))}
              <input
                type="text"
                placeholder="Extra detail (e.g. gold potli buttons, floral lace border)..."
                value={customAiNote}
                onChange={(e) => setCustomAiNote(e.target.value)}
                className="flex-1 min-w-[200px] h-8 px-3 rounded-lg border border-border bg-background text-xs"
              />
              <Button type="button" size="sm" onClick={handleGenerateAiModel} className="gap-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5" /> {aiImageUrl ? "Regenerate" : "Generate"}
              </Button>
            </div>
          </div>
        ) : (
        <div className="relative rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-[#f3efe9]">
          <div ref={mountRef} className="w-full h-[440px] sm:h-[500px] cursor-grab active:cursor-grabbing" />

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f3efe9]/90 backdrop-blur-sm text-sm font-medium text-neutral-700 gap-2">
              <RotateCw className="h-5 w-5 animate-spin text-primary" />
              Loading real 3D model…
            </div>
          )}

          {loadError && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#f3efe9] text-sm text-destructive px-6 text-center">
              {loadError}
            </div>
          )}

          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur px-3 py-1 text-[11px] font-semibold text-neutral-700 shadow-sm border border-black/5">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Real 3D Human Model · Drag to rotate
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
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {onSaveRender && (
            <Button
              type="button"
              size="sm"
              onClick={studioMode === "AI_MODEL" ? handleSaveAiImage : handleSaveToOrder}
              disabled={studioMode === "AI_MODEL" && !aiImageUrl}
              className={cn("gap-1.5 text-xs", savedNotice && "bg-emerald-600 hover:bg-emerald-700")}
            >
              {savedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved to Order!
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" /> Save to Order
                </>
              )}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={
              studioMode === "AI_MODEL"
                ? () => {
                    if (!aiImageUrl) return;
                    const a = document.createElement("a");
                    a.href = aiImageUrl;
                    a.download = `boutique-real-model-${Date.now()}.png`;
                    a.target = "_blank";
                    a.click();
                  }
                : handleDownload
            }
            className="gap-1.5 text-xs"
          >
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
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopyAiPrompt}
            className="gap-1.5 text-xs ml-auto"
          >
            {copiedPrompt ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedPrompt ? "Prompt Copied!" : "Copy AI Prompt"}
          </Button>
        </div>
      </div>

      {/* Controls */}
      {!readOnly && (
        <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Neckline Trim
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
              Sleeves (Spec & Render)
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
              Fabric Work / Texture
            </p>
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
              <span>Dress Color</span>
              <input
                type="color"
                value={config.primaryColor}
                onChange={(e) => onChange({ ...config, primaryColor: e.target.value })}
                className="w-full h-9 rounded cursor-pointer border border-border"
              />
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Border / Belt</span>
              <input
                type="color"
                value={config.secondaryColor}
                onChange={(e) => onChange({ ...config, secondaryColor: e.target.value })}
                className="w-full h-9 rounded cursor-pointer border border-border"
              />
            </label>
          </div>

          <div className="rounded-xl bg-muted/40 border border-border/60 p-2.5 text-[11px] text-muted-foreground flex items-start gap-2">
            <Camera className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary" />
            <span>
              Powered by real rigged 3D model <code>Michelle.glb</code> (Three.js). Click <strong>Save Render</strong> to attach to the order or <strong>Share via WhatsApp</strong>.
            </span>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

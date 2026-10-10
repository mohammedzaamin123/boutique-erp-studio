import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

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
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function hexToThree(hex: string): THREE.Color {
  return new THREE.Color(hex);
}

function buildDress(cfg: DressConfig3D): THREE.Group {
  const group = new THREE.Group();
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: hexToThree(cfg.primaryColor),
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: false,
    sheen: 0.4,
    sheenColor: hexToThree(cfg.primaryColor),
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: hexToThree(cfg.secondaryColor),
    roughness: 0.4,
    metalness: 0.1,
    side: THREE.DoubleSide,
    sheen: 0.6,
    sheenColor: hexToThree(cfg.secondaryColor),
  });

  // ── BODICE ──────────────────────────────────────────────────────────────
  const bodiceTop = 0;
  const bodiceBot = -1.6;
  const bodiceH = Math.abs(bodiceBot - bodiceTop);
  const bodicePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, bodiceTop, 0),
    new THREE.Vector3(0.45, bodiceTop - 0.2, 0),
    new THREE.Vector3(0.48, bodiceTop - 0.6, 0),
    new THREE.Vector3(0.42, bodiceTop - 1.0, 0),
    new THREE.Vector3(0.38, bodiceTop - bodiceH, 0),
  ]);

  const bodiceShape = new THREE.Shape();
  bodiceShape.moveTo(0, 0);
  bodiceShape.lineTo(0.5, 0);
  bodiceShape.lineTo(0.5, -0.05);
  bodiceShape.lineTo(0, -0.05);
  bodiceShape.lineTo(0, 0);

  const bodiceGeo = new THREE.LatheGeometry(
    bodicePath.getPoints(30).map((p) => new THREE.Vector2(p.x, p.y)),
    48
  );
  const bodice = new THREE.Mesh(bodiceGeo, primaryMat);
  group.add(bodice);

  // ── NECKLINE CUT ─────────────────────────────────────────────────────────
  const neckY = 0.02;
  let neckGeo: THREE.BufferGeometry;

  switch (cfg.neckline) {
    case "v-neck": {
      const neckShape = new THREE.Shape();
      neckShape.moveTo(-0.22, 0);
      neckShape.lineTo(0, -0.35);
      neckShape.lineTo(0.22, 0);
      const neckCurve = new THREE.ShapeGeometry(neckShape);
      const neckMesh = new THREE.Mesh(
        neckCurve,
        new THREE.MeshPhysicalMaterial({ color: 0x111111, side: THREE.DoubleSide })
      );
      neckMesh.position.set(0, neckY, 0.46);
      neckMesh.rotation.x = -Math.PI / 2 + 0.3;
      group.add(neckMesh);
      break;
    }
    case "square": {
      const sq = new THREE.PlaneGeometry(0.38, 0.22);
      const sqMesh = new THREE.Mesh(
        sq,
        new THREE.MeshPhysicalMaterial({ color: 0x111111, side: THREE.DoubleSide })
      );
      sqMesh.position.set(0, neckY - 0.05, 0.46);
      sqMesh.rotation.x = -Math.PI / 2 + 0.3;
      group.add(sqMesh);
      break;
    }
    case "sweetheart": {
      const swShape = new THREE.Shape();
      swShape.moveTo(-0.28, 0);
      swShape.quadraticCurveTo(-0.28, 0.18, -0.1, 0.18);
      swShape.quadraticCurveTo(0, 0.18, 0, 0.06);
      swShape.quadraticCurveTo(0, 0.18, 0.1, 0.18);
      swShape.quadraticCurveTo(0.28, 0.18, 0.28, 0);
      swShape.lineTo(-0.28, 0);
      const swGeo = new THREE.ShapeGeometry(swShape);
      const swMesh = new THREE.Mesh(
        swGeo,
        new THREE.MeshPhysicalMaterial({ color: 0x111111, side: THREE.DoubleSide })
      );
      swMesh.position.set(0, neckY - 0.15, 0.44);
      swMesh.rotation.x = -Math.PI / 2 + 0.2;
      group.add(swMesh);
      break;
    }
    default:
      break;
  }

  // ── NECKLINE TRIM RING ────────────────────────────────────────────────────
  const neckRadius = cfg.neckline === "halter" ? 0.12 : cfg.neckline === "boat" ? 0.35 : 0.2;
  const neckTrimGeo = new THREE.TorusGeometry(neckRadius, 0.015, 12, 60);
  const neckTrim = new THREE.Mesh(neckTrimGeo, accentMat);
  neckTrim.position.set(0, 0.01, 0);
  neckTrim.rotation.x = Math.PI / 2;
  group.add(neckTrim);

  // ── WAIST BELT ────────────────────────────────────────────────────────────
  const beltGeo = new THREE.TorusGeometry(0.41, 0.04, 8, 64);
  const belt = new THREE.Mesh(beltGeo, accentMat);
  belt.position.y = bodiceBot + 0.05;
  belt.rotation.x = Math.PI / 2;
  group.add(belt);

  // ── SLEEVES ───────────────────────────────────────────────────────────────
  if (cfg.sleeve !== "sleeveless") {
    const sleeveLen =
      cfg.sleeve === "short"
        ? 0.3
        : cfg.sleeve === "three-quarter"
        ? 0.65
        : cfg.sleeve === "full"
        ? 1.0
        : cfg.sleeve === "puff"
        ? 0.28
        : 0.3;

    const sleeveRadius = cfg.sleeve === "puff" ? 0.22 : 0.12;

    [-1, 1].forEach((side) => {
      const sleeveGeo = new THREE.CylinderGeometry(
        sleeveRadius * 0.85,
        sleeveRadius,
        sleeveLen,
        24
      );
      const sleeve = new THREE.Mesh(sleeveGeo, primaryMat);
      sleeve.position.set(side * 0.58, -0.25, 0);
      sleeve.rotation.z = side * (Math.PI / 9);
      group.add(sleeve);

      if (cfg.sleeve === "puff") {
        const puffGeo = new THREE.SphereGeometry(0.22, 16, 16);
        const puff = new THREE.Mesh(puffGeo, primaryMat);
        puff.position.set(side * 0.55, -0.05, 0);
        puff.scale.set(1, 0.7, 1);
        group.add(puff);
      }

      // Cuff ring
      const cuffGeo = new THREE.TorusGeometry(sleeveRadius * 0.88, 0.015, 8, 32);
      const cuff = new THREE.Mesh(cuffGeo, accentMat);
      cuff.position.set(
        side * (0.58 + (Math.sin(side * Math.PI / 9) * sleeveLen) / 2),
        -0.25 - (Math.cos(Math.PI / 9) * sleeveLen) / 2,
        0
      );
      cuff.rotation.z = side * (Math.PI / 9);
      cuff.rotation.x = Math.PI / 2;
      group.add(cuff);
    });
  }

  // ── SKIRT ─────────────────────────────────────────────────────────────────
  const skirtTopY = bodiceBot;
  const lengthMultiplier =
    cfg.length === "mini" ? 0.9 : cfg.length === "midi" ? 1.5 : cfg.length === "maxi" ? 2.0 : 2.4;

  let skirtPoints: THREE.Vector2[] = [];

  switch (cfg.skirtShape) {
    case "a-line":
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.55, -0.4 * lengthMultiplier),
        new THREE.Vector2(0.75, -0.8 * lengthMultiplier),
        new THREE.Vector2(1.1, -1.1 * lengthMultiplier),
        new THREE.Vector2(1.3, -1.3 * lengthMultiplier),
      ];
      break;
    case "ballgown":
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.7, -0.2 * lengthMultiplier),
        new THREE.Vector2(1.1, -0.5 * lengthMultiplier),
        new THREE.Vector2(1.5, -0.8 * lengthMultiplier),
        new THREE.Vector2(1.7, -1.0 * lengthMultiplier),
        new THREE.Vector2(1.8, -1.3 * lengthMultiplier),
      ];
      break;
    case "mermaid":
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.36, -0.4 * lengthMultiplier),
        new THREE.Vector2(0.32, -0.7 * lengthMultiplier),
        new THREE.Vector2(0.28, -0.9 * lengthMultiplier),
        new THREE.Vector2(0.55, -1.1 * lengthMultiplier),
        new THREE.Vector2(0.8, -1.3 * lengthMultiplier),
      ];
      break;
    case "pencil":
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.36, -0.4 * lengthMultiplier),
        new THREE.Vector2(0.34, -0.8 * lengthMultiplier),
        new THREE.Vector2(0.32, -1.3 * lengthMultiplier),
      ];
      break;
    case "high-low":
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.6, -0.4 * lengthMultiplier * 0.6),
        new THREE.Vector2(0.9, -0.8 * lengthMultiplier * 0.7),
        new THREE.Vector2(1.2, -1.0 * lengthMultiplier),
        new THREE.Vector2(1.5, -1.3 * lengthMultiplier),
      ];
      break;
    default:
      skirtPoints = [
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.7, -0.5 * lengthMultiplier),
        new THREE.Vector2(1.0, -1.2 * lengthMultiplier),
      ];
  }

  const skirtGeo = new THREE.LatheGeometry(skirtPoints, 64);
  const skirt = new THREE.Mesh(skirtGeo, primaryMat);
  skirt.position.y = skirtTopY;
  group.add(skirt);

  // ── HEM TRIM ──────────────────────────────────────────────────────────────
  const hemRadius = skirtPoints[skirtPoints.length - 1].x;
  const hemY = skirtTopY + skirtPoints[skirtPoints.length - 1].y;
  const hemGeo = new THREE.TorusGeometry(hemRadius * 0.98, 0.02, 8, 128);
  const hem = new THREE.Mesh(hemGeo, accentMat);
  hem.position.y = hemY;
  hem.rotation.x = Math.PI / 2;
  group.add(hem);

  // ── EMBELLISHMENT LAYER ───────────────────────────────────────────────────
  if (cfg.embellishment !== "none") {
    const beadCount =
      cfg.embellishment === "beaded" || cfg.embellishment === "sequin" ? 80 : 50;
    const beadColor =
      cfg.embellishment === "beaded"
        ? 0xffd700
        : cfg.embellishment === "sequin"
        ? 0xe8e8e8
        : cfg.embellishment === "lace"
        ? 0xffffff
        : 0xffd580;

    const beadMat = new THREE.MeshStandardMaterial({
      color: beadColor,
      metalness: cfg.embellishment === "sequin" ? 0.9 : 0.4,
      roughness: 0.2,
      emissive: beadColor,
      emissiveIntensity: 0.15,
    });

    for (let i = 0; i < beadCount; i++) {
      const angle = (i / beadCount) * Math.PI * 2;
      const row = Math.floor(i / 20);
      const r = 0.42 + row * 0.02;
      const y = bodiceTop - 0.3 - row * 0.25;
      const beadGeo = new THREE.SphereGeometry(0.018, 6, 6);
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      group.add(bead);
    }
  }

  // ── BODY MANNEQUIN (subtle) ───────────────────────────────────────────────
  const mannequinMat = new THREE.MeshStandardMaterial({
    color: 0xf0d5b0,
    roughness: 0.8,
    transparent: true,
    opacity: 0.15,
  });

  // Neck
  const neckGeo2 = new THREE.CylinderGeometry(0.08, 0.1, 0.3, 16);
  const neck = new THREE.Mesh(neckGeo2, mannequinMat);
  neck.position.y = 0.25;
  group.add(neck);

  // Head
  const headGeo = new THREE.SphereGeometry(0.18, 20, 20);
  const head = new THREE.Mesh(headGeo, mannequinMat);
  head.position.y = 0.55;
  group.add(head);

  group.position.y = 0.8;
  return group;
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function DressStudio3D({ config, onChange, readOnly = false }: DressStudio3DProps) {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = React.useRef<THREE.Scene | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = React.useRef<OrbitControls | null>(null);
  const dressGroupRef = React.useRef<THREE.Group | null>(null);
  const frameRef = React.useRef<number>(0);
  const autoRotateRef = React.useRef(true);

  // ── Scene Init ─────────────────────────────────────────────────────────
  React.useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth;
    const h = mount.clientHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 5.5);
    cameraRef.current = camera;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.5;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;
    controlsRef.current = controls;

    controls.addEventListener("start", () => {
      autoRotateRef.current = false;
      controls.autoRotate = false;
    });

    // Lighting
    const ambient = new THREE.AmbientLight(0xffeedd, 0.8);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff4e0, 2.0);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xd0e8ff, 0.9);
    fill.position.set(-4, 3, -2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffeccc, 1.1);
    rim.position.set(0, 5, -5);
    scene.add(rim);

    const bottom = new THREE.PointLight(0xffd0b0, 0.4, 8);
    bottom.position.set(0, -4, 0);
    scene.add(bottom);

    // Floor reflection ring
    const floorGeo = new THREE.CircleGeometry(2.5, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf8f2ef,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3.2;
    scene.add(floor);

    // Dress
    const dress = buildDress(config);
    scene.add(dress);
    dressGroupRef.current = dress;

    // Animate
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize
    const onResize = () => {
      if (!mount) return;
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(frameRef.current);
      ro.disconnect();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Update dress when config changes ──────────────────────────────────
  React.useEffect(() => {
    const scene = sceneRef.current;
    const old = dressGroupRef.current;
    if (!scene || !old) return;
    scene.remove(old);
    old.traverse((c) => {
      if (c instanceof THREE.Mesh) {
        c.geometry.dispose();
        (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => m.dispose());
      }
    });
    const fresh = buildDress(config);
    scene.add(fresh);
    dressGroupRef.current = fresh;
  }, [config]);

  const update = (key: keyof DressConfig3D, value: string) =>
    onChange({ ...config, [key]: value });

  const colors = [
    { label: "Ruby Red", hex: "#8B0000" },
    { label: "Midnight Navy", hex: "#1a1f5c" },
    { label: "Blush Rose", hex: "#f4a7b9" },
    { label: "Forest Green", hex: "#2d5a27" },
    { label: "Royal Purple", hex: "#4b0082" },
    { label: "Ivory Cream", hex: "#f5f0e8" },
    { label: "Champagne Gold", hex: "#c9a84c" },
    { label: "Dusty Mauve", hex: "#8e7070" },
    { label: "Cobalt Blue", hex: "#1034a6" },
    { label: "Burnt Orange", hex: "#cc5500" },
    { label: "Teal Jade", hex: "#008080" },
    { label: "Charcoal", hex: "#2f2f2f" },
  ];

  const accentColors = [
    { label: "Gold", hex: "#c9a84c" },
    { label: "Silver", hex: "#a8a9ad" },
    { label: "Ivory", hex: "#fffff0" },
    { label: "Black", hex: "#111111" },
    { label: "Rose Gold", hex: "#b76e79" },
    { label: "Pearl White", hex: "#f8f4f0" },
  ];

  const OptionRow = ({
    label: lbl,
    field,
    options,
  }: {
    label: string;
    field: keyof DressConfig3D;
    options: { value: string; label: string }[];
  }) => (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {lbl}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            disabled={readOnly}
            onClick={() => update(field, o.value)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
              config[field] === o.value
                ? "bg-primary text-primary-foreground border-primary shadow-sm scale-105"
                : "bg-muted/50 text-muted-foreground border-border/60 hover:border-primary/50 hover:text-foreground"
            } ${readOnly ? "cursor-default opacity-60" : "cursor-pointer"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col xl:flex-row gap-4 rounded-2xl border border-border/60 bg-card overflow-hidden shadow-lg">
      {/* 3D Viewport */}
      <div className="relative flex-1 min-h-[420px] xl:min-h-[580px] bg-gradient-to-b from-[#1a1230] via-[#241b38] to-[#12101e] rounded-xl overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />

        {/* Floating Labels */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur px-3 py-1.5 text-[11px] font-bold text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            3D Live Preview
          </div>
        </div>

        <div className="absolute bottom-3 left-3 right-3 text-center">
          <span className="text-[10px] text-white/40 font-medium">
            Drag to rotate · Scroll to zoom · Right-click to pan
          </span>
        </div>

        {/* Color swatches floating panel */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {colors.slice(0, 6).map((c) => (
            <button
              key={c.hex}
              type="button"
              disabled={readOnly}
              title={c.label}
              onClick={() => update("primaryColor", c.hex)}
              className={`h-6 w-6 rounded-full border-2 transition-transform shadow-md hover:scale-110 ${
                config.primaryColor === c.hex
                  ? "border-white scale-110 ring-2 ring-white/50"
                  : "border-white/30"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      {/* Controls Panel */}
      <div className="xl:w-[320px] p-5 space-y-5 overflow-y-auto max-h-[640px] scrollbar-thin scrollbar-thumb-border">
        <div>
          <h3 className="text-sm font-black text-foreground tracking-tight">🪡 3D Dress Designer</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Configure the dress live — the 3D model updates in real-time.
          </p>
        </div>

        {/* Silhouette */}
        <OptionRow
          label="Neckline"
          field="neckline"
          options={[
            { value: "round", label: "Round" },
            { value: "v-neck", label: "V-Neck" },
            { value: "square", label: "Square" },
            { value: "boat", label: "Boat" },
            { value: "halter", label: "Halter" },
            { value: "sweetheart", label: "Sweetheart" },
          ]}
        />

        <OptionRow
          label="Sleeves"
          field="sleeve"
          options={[
            { value: "sleeveless", label: "Sleeveless" },
            { value: "short", label: "Short" },
            { value: "three-quarter", label: "3/4" },
            { value: "full", label: "Full" },
            { value: "puff", label: "Puff" },
          ]}
        />

        <OptionRow
          label="Skirt Shape"
          field="skirtShape"
          options={[
            { value: "a-line", label: "A-Line" },
            { value: "ballgown", label: "Ball Gown" },
            { value: "mermaid", label: "Mermaid" },
            { value: "pencil", label: "Pencil" },
            { value: "high-low", label: "Hi-Lo" },
          ]}
        />

        <OptionRow
          label="Length"
          field="length"
          options={[
            { value: "mini", label: "Mini" },
            { value: "midi", label: "Midi" },
            { value: "maxi", label: "Maxi" },
            { value: "floor", label: "Floor" },
          ]}
        />

        {/* Primary Color */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Fabric Color
          </label>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.hex}
                type="button"
                disabled={readOnly}
                title={c.label}
                onClick={() => update("primaryColor", c.hex)}
                className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 shadow-sm ${
                  config.primaryColor === c.hex
                    ? "border-primary scale-110 ring-2 ring-primary/40"
                    : "border-border/50"
                } ${readOnly ? "cursor-default" : "cursor-pointer"}`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            {!readOnly && (
              <label className="h-7 w-7 rounded-full border-2 border-dashed border-border/60 flex items-center justify-center cursor-pointer hover:border-primary/50 text-muted-foreground text-[10px]">
                <input
                  type="color"
                  value={config.primaryColor}
                  onChange={(e) => update("primaryColor", e.target.value)}
                  className="sr-only"
                />
                +
              </label>
            )}
          </div>
        </div>

        {/* Accent / Secondary Color */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Trim & Accent Color
          </label>
          <div className="flex flex-wrap gap-2">
            {accentColors.map((c) => (
              <button
                key={c.hex}
                type="button"
                disabled={readOnly}
                title={c.label}
                onClick={() => update("secondaryColor", c.hex)}
                className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 shadow-sm ${
                  config.secondaryColor === c.hex
                    ? "border-primary scale-110 ring-2 ring-primary/40"
                    : "border-border/50"
                } ${readOnly ? "cursor-default" : "cursor-pointer"}`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Embellishments */}
        <OptionRow
          label="Embellishment"
          field="embellishment"
          options={[
            { value: "none", label: "None" },
            { value: "lace", label: "Lace" },
            { value: "beaded", label: "Beaded" },
            { value: "embroidery", label: "Embroidery" },
            { value: "sequin", label: "Sequin" },
          ]}
        />

        {/* Live config preview */}
        <div className="rounded-xl bg-muted/30 border border-border/40 p-3 text-[11px] space-y-1 font-mono">
          <p className="font-bold text-foreground text-xs mb-2 non-mono font-sans">Summary</p>
          {(
            [
              ["Neckline", config.neckline],
              ["Sleeve", config.sleeve],
              ["Skirt", config.skirtShape],
              ["Length", config.length],
              ["Embellishment", config.embellishment],
            ] as [string, string][]
          ).map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-muted-foreground">{k}:</span>
              <span className="text-foreground font-semibold capitalize">{v.replace(/-/g, " ")}</span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-1 border-t border-border/40">
            <span className="text-muted-foreground">Fabric:</span>
            <div className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border border-border/60 inline-block"
                style={{ backgroundColor: config.primaryColor }}
              />
              <span className="text-foreground font-semibold">{config.primaryColor}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

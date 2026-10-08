// ============================================================
// Comprehensive Garment Presets, Silhouettes & Tailoring Options
// ============================================================

export interface PresetOption {
  id: string;
  name: string;
  description?: string;
  category?: string;
  icon?: string;
  defaultPrice?: number;
}

export interface GarmentConfig {
  id: string;
  name: string;
  category: "WOMEN" | "MEN";
  gender: "FEMALE" | "MALE";
  defaultBasePrice: number;
  description: string;
  measurements: {
    key: string;
    label: string;
    helper?: string;
    defaultValue?: string;
  }[];
}

export const GARMENTS: GarmentConfig[] = [
  // ── Women's Garments ──────────────────────────────────────
  {
    id: "BLOUSE",
    name: "Designer Saree Blouse",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1800,
    description: "Couture custom-fitted blouse with bespoke cuts, padding, and embellishments.",
    measurements: [
      { key: "length", label: "Blouse Length", helper: "Shoulder to waist hem", defaultValue: "14.5" },
      { key: "upperChest", label: "Upper Chest", helper: "Across underarms", defaultValue: "35" },
      { key: "bust", label: "Full Bust", helper: "Around fullest part", defaultValue: "36" },
      { key: "underBust", label: "Under Bust", helper: "Directly under bust line", defaultValue: "31" },
      { key: "waist", label: "Waist (Hem)", helper: "Where blouse sits", defaultValue: "30" },
      { key: "shoulder", label: "Shoulder Width", helper: "Bone to bone", defaultValue: "14" },
      { key: "frontNeckDepth", label: "Front Neck Depth", helper: "Shoulder point to neckline dip", defaultValue: "7.5" },
      { key: "backNeckDepth", label: "Back Neck Depth", helper: "Shoulder point to back dip", defaultValue: "10.5" },
      { key: "armhole", label: "Armhole Round", helper: "Full circle around socket", defaultValue: "16" },
      { key: "sleeveLength", label: "Sleeve Length", helper: "Shoulder tip to desired end", defaultValue: "11" },
      { key: "sleeveRound", label: "Sleeve Round (Mori)", helper: "Circumference at sleeve hem", defaultValue: "11.5" },
      { key: "apexPoint", label: "Apex / Bust Point", helper: "Shoulder to bust apex", defaultValue: "9.5" },
      { key: "crossBack", label: "Cross Back", helper: "Across shoulder blades", defaultValue: "13.5" },
    ],
  },
  {
    id: "LEHENGA",
    name: "Bridal / Party Lehenga",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 6500,
    description: "Multi-kalidar lehenga flare with can-can, latkans, waistbelt, and matching choli.",
    measurements: [
      { key: "skirtLength", label: "Lehenga Length", helper: "Waist to floor with heels", defaultValue: "42" },
      { key: "skirtWaist", label: "Lehenga Waist", helper: "Where skirt is tied", defaultValue: "32" },
      { key: "skirtHip", label: "Hip Round", helper: "Around fullest part of hips", defaultValue: "38" },
      { key: "flareKalies", label: "Number of Kalies / Flare", helper: "E.g. 16 Kali / 24 Kali", defaultValue: "16" },
      { key: "choliLength", label: "Choli Length", helper: "Top to hem", defaultValue: "15" },
      { key: "choliBust", label: "Choli Bust", helper: "Full bust", defaultValue: "36" },
      { key: "choliWaist", label: "Choli Waist", helper: "Ribcage hem", defaultValue: "30" },
      { key: "dupattaLength", label: "Dupatta Length (m)", helper: "Standard 2.5m", defaultValue: "2.5" },
    ],
  },
  {
    id: "ANARKALI",
    name: "Anarkali / Floor Length Suit",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 4200,
    description: "Flared silhouette with royal yoke cut, churidar or pants, and ornate neckline.",
    measurements: [
      { key: "totalLength", label: "Full Length", helper: "Shoulder to hemline", defaultValue: "54" },
      { key: "yokeLength", label: "Yoke / Waist Length", helper: "Shoulder to empire waist", defaultValue: "14.5" },
      { key: "shoulder", label: "Shoulder", defaultValue: "14.5" },
      { key: "bust", label: "Bust", defaultValue: "36" },
      { key: "waist", label: "Empire Waist", defaultValue: "30" },
      { key: "hip", label: "Hip", defaultValue: "38" },
      { key: "armhole", label: "Armhole", defaultValue: "16" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "20" },
      { key: "bottomLength", label: "Pants / Churidar Length", defaultValue: "39" },
      { key: "bottomWaist", label: "Bottom Waist", defaultValue: "32" },
    ],
  },
  {
    id: "KURTI",
    name: "Straight / A-Line Kurti",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1200,
    description: "Tailored daily or festive kurta with slits, custom plackets, and sleeve cuffs.",
    measurements: [
      { key: "length", label: "Kurti Length", defaultValue: "44" },
      { key: "shoulder", label: "Shoulder", defaultValue: "14" },
      { key: "bust", label: "Bust", defaultValue: "36" },
      { key: "waist", label: "Waist", defaultValue: "31" },
      { key: "hip", label: "Hip", defaultValue: "39" },
      { key: "slitOpening", label: "Side Slit Opening From Shoulder", defaultValue: "21" },
      { key: "armhole", label: "Armhole", defaultValue: "16" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "17" },
    ],
  },
  {
    id: "GOWN",
    name: "Red Carpet / Cocktail Gown",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 5500,
    description: "Western or Indo-Western evening gown with internal boning and draped train.",
    measurements: [
      { key: "fullLength", label: "Full Length (with heels)", defaultValue: "58" },
      { key: "shoulderToWaist", label: "Shoulder to Natural Waist", defaultValue: "15" },
      { key: "bust", label: "Bust", defaultValue: "35" },
      { key: "underBust", label: "Under Bust", defaultValue: "30" },
      { key: "waist", label: "Waist", defaultValue: "28" },
      { key: "highHip", label: "High Hip", defaultValue: "35" },
      { key: "lowHip", label: "Full Hip", defaultValue: "38" },
      { key: "trainLength", label: "Back Train Length (inches)", defaultValue: "12" },
    ],
  },
  {
    id: "SALWAR_SUIT",
    name: "Classic Salwar Kameez",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1800,
    description: "Traditional 3-piece suit with custom pleated Patiala or cigarette trousers.",
    measurements: [
      { key: "topLength", label: "Kameez Length", defaultValue: "40" },
      { key: "bust", label: "Bust", defaultValue: "36" },
      { key: "waist", label: "Waist", defaultValue: "30" },
      { key: "hip", label: "Hip", defaultValue: "38" },
      { key: "salwarLength", label: "Salwar / Pants Length", defaultValue: "38" },
      { key: "mori", label: "Pants Ankle Round", defaultValue: "13" },
    ],
  },

  // ── Men's Garments ────────────────────────────────────────
  {
    id: "KURTA_PAJAMA",
    name: "Men's Designer Kurta Set",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 2200,
    description: "Bespoke tailored kurta with churidar, mandarin collar, and hidden pockets.",
    measurements: [
      { key: "length", label: "Kurta Length", defaultValue: "42" },
      { key: "chest", label: "Chest (Round)", defaultValue: "40" },
      { key: "waist", label: "Waist / Stomach", defaultValue: "36" },
      { key: "hip", label: "Hip", defaultValue: "41" },
      { key: "shoulder", label: "Shoulder Width", defaultValue: "18" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "25" },
      { key: "collar", label: "Collar Round", defaultValue: "16" },
      { key: "pajamaLength", label: "Pajama / Trouser Length", defaultValue: "40" },
      { key: "pajamaWaist", label: "Trouser Waist", defaultValue: "34" },
    ],
  },
  {
    id: "SHERWANI",
    name: "Royal Groom Sherwani",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 9500,
    description: "Couture wedding sherwani with structural interlining, royal buttons, and stole.",
    measurements: [
      { key: "length", label: "Sherwani Length", defaultValue: "44" },
      { key: "chest", label: "Chest", defaultValue: "40" },
      { key: "waist", label: "Stomach / Waist", defaultValue: "35" },
      { key: "hip", label: "Seat / Hip", defaultValue: "41" },
      { key: "shoulder", label: "Cross Shoulder", defaultValue: "18.5" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "25.5" },
      { key: "neckCollar", label: "Mandarin Collar", defaultValue: "16.5" },
      { key: "bicep", label: "Bicep Round", defaultValue: "14" },
      { key: "churidarLength", label: "Churidar Length", defaultValue: "46" },
    ],
  },
  {
    id: "BANDHGALA",
    name: "Jodhpuri / Bandhgala Jacket",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 5800,
    description: "Aristocratic high-collar closed jacket with shoulder pads and pick stitching.",
    measurements: [
      { key: "jacketLength", label: "Jacket Length", defaultValue: "29" },
      { key: "chest", label: "Chest", defaultValue: "40" },
      { key: "waist", label: "Waist", defaultValue: "35" },
      { key: "shoulder", label: "Shoulder", defaultValue: "18" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "25" },
      { key: "collar", label: "Bandhgala Collar", defaultValue: "16" },
    ],
  },
  {
    id: "NEHRU_JACKET",
    name: "Modi / Nehru Waistcoat",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 2000,
    description: "Sleeveless textured waistcoat layered over kurta or shirt.",
    measurements: [
      { key: "length", label: "Jacket Length", defaultValue: "28" },
      { key: "chest", label: "Chest", defaultValue: "40" },
      { key: "waist", label: "Waist", defaultValue: "36" },
      { key: "shoulder", label: "Shoulder Width", defaultValue: "17" },
      { key: "collar", label: "Collar", defaultValue: "16" },
    ],
  },
  {
    id: "FORMAL_SHIRT",
    name: "Custom Tailored Shirt",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 1200,
    description: "Precision collar and cuff construction with monogramming option.",
    measurements: [
      { key: "length", label: "Shirt Length", defaultValue: "30" },
      { key: "chest", label: "Chest", defaultValue: "40" },
      { key: "waist", label: "Waist", defaultValue: "35" },
      { key: "shoulder", label: "Shoulder", defaultValue: "18" },
      { key: "sleeveLength", label: "Sleeve Length", defaultValue: "25" },
      { key: "collar", label: "Collar Size", defaultValue: "16" },
      { key: "cuffRound", label: "Cuff Round", defaultValue: "9.5" },
    ],
  },
];

// ── Neckline Options ─────────────────────────────────────────
export const NECK_OPTIONS: PresetOption[] = [
  { id: "SWEETHEART", name: "Sweetheart Neck", description: "Romantic curved dips resembling a heart shape" },
  { id: "ROUND", name: "Classic Round", description: "Timeless versatile circular neckline" },
  { id: "DEEP_U", name: "Deep U-Neck", description: "Wide scooping curve for statement necklaces" },
  { id: "V_NECK", name: "Elongated V-Neck", description: "Sleek angular neckline that creates an elongated neck line" },
  { id: "SQUARE", name: "Royal Square Cut", description: "Clean right-angle lines framing collarbones" },
  { id: "BOAT_NECK", name: "Boat Neck / Bateau", description: "High horizontal neckline hugging collarbones" },
  { id: "MANDARIN_COLLAR", name: "High Mandarin Collar", description: "Regal stand-up collar with delicate slit" },
  { id: "QUEEN_ANNE", name: "Queen Anne Collar", description: "High back with sweetheart front dip" },
  { id: "HALTER", name: "Halter Neck", description: "Straps wrap around neck with exposed shoulders" },
  { id: "ILLUSION", name: "Sheer Net Illusion", description: "Translucent skin-tone net with floating motifs" },
  { id: "ASYMMETRIC", name: "One-Shoulder / Asymmetric", description: "Contemporary architectural drape" },
  { id: "PLUNGING", name: "Plunging Glamour Dip", description: "Sensational deep plunge for evening wear" },
];

// ── Sleeve Options ───────────────────────────────────────────
export const SLEEVE_OPTIONS: PresetOption[] = [
  { id: "SLEEVELESS", name: "Sleeveless", description: "Clean armhole finish with piping" },
  { id: "CAP_SLEEVE", name: "Cap Sleeve", description: "Short delicate shoulder cap" },
  { id: "SHORT_SLEEVE", name: "Short Sleeve (5–6\")", description: "Classic mid-upper arm length" },
  { id: "ELBOW_LENGTH", name: "Elbow Length (10–11\")", description: "Most popular for bridal blouses with borders" },
  { id: "THREE_QUARTER", name: "3/4th Sleeve", description: "Elegant forearm length (16–17\")" },
  { id: "FULL_SLEEVE", name: "Full Length Sleeve", description: "Wrist-length sheer or embroidered sleeve" },
  { id: "BELL_SLEEVE", name: "Flared Bell Sleeve", description: "Bohemian flare cascading from elbow" },
  { id: "BISHOP_SLEEVE", name: "Bishop / Cuffed Balloon", description: "Gathered volume flowing into structured cuff" },
  { id: "PUFF_SLEEVE", name: "Vintage Puff Sleeve", description: "Pleated volume at shoulder with fitted hem" },
  { id: "COLD_SHOULDER", name: "Cold Shoulder Cutout", description: "Cut-out shoulder window" },
];

// ── Back Styles ──────────────────────────────────────────────
export const BACK_OPTIONS: PresetOption[] = [
  { id: "DEEP_U_DORI", name: "Deep U with Latkan Dori", description: "All-time favorite with handcrafted tassel ties" },
  { id: "BACKLESS", name: "Backless with Dual Ties", description: "Ultra-low scooped back held by ties" },
  { id: "DIAMOND_CUT", name: "Geometric Diamond Cutout", description: "Striking diamond window framed in zari" },
  { id: "CIRCLE_KEYHOLE", name: "Round Keyhole / Window", description: "Symmetrical circular center cutout" },
  { id: "TEARDROP", name: "Teardrop Keyhole", description: "Graceful droplet silhouette" },
  { id: "SHEER_NET", name: "Sheer Net with Embroidery", description: "See-through mesh with scattered buttis" },
  { id: "STRAPPY", name: "Criss-Cross Strappy Back", description: "Modern caged criss-cross cord arrangement" },
  { id: "FULL_COVERED", name: "Fully Covered with Buttons", description: "High modest coverage with fabric potli buttons" },
  { id: "OVAL_CUTOUT", name: "Oval Cutout Yoke", description: "Soft oval framing shoulder blades" },
];

// ── Closure Options ──────────────────────────────────────────
export const CLOSURE_OPTIONS: PresetOption[] = [
  { id: "BACK_HOOK", name: "Back Hook & Eye", description: "Concealed placket at center back" },
  { id: "FRONT_HOOK", name: "Front Hook & Eye", description: "Traditional easy front opening" },
  { id: "SIDE_ZIPPER", name: "Side Concealed Zipper", description: "Invisible zip on left seam for clean front & back" },
  { id: "BACK_ZIPPER", name: "Back Invisible Zipper", description: "Full back zipper for modern gowns & tops" },
  { id: "TIE_UP_DORI", name: "Tie-Up Dori Corset", description: "Adjustable laced back for flexible fitting" },
  { id: "BUTTON_PLACKET", name: "Potli Fabric Buttons", description: "Handmade silk potli buttons down the placket" },
];

// ── Linings & Structural Details ─────────────────────────────
export const LINING_OPTIONS: PresetOption[] = [
  { id: "COTTON", name: "Pure Cotton / Mulmul", description: "Breathable & sweat-absorbing, ideal for daily wear" },
  { id: "SATIN", name: "Glossy Silk Satin", description: "Lustrous & smooth against skin, gives weighted drape" },
  { id: "SHANTOON", name: "Premium Shantoon", description: "Crisp boutique lining for lehengas & anarkalis" },
  { id: "CREPE", name: "Butter Crepe", description: "Soft fluid drape without bulkiness" },
  { id: "NONE", name: "No Lining", description: "Single-layer fabric" },
];

export const PADDING_OPTIONS: PresetOption[] = [
  { id: "STANDARD_CUPS", name: "Standard Padded Cups", description: "Smooth molded cups for structure" },
  { id: "PUSH_UP_CUPS", name: "Push-Up / Contoured Cups", description: "Enhanced shaping & lift" },
  { id: "HEAVY_PADDING", name: "Heavy Rigid Padding", description: "Structured corsetry feel" },
  { id: "NONE", name: "No Cups / Non-Padded", description: "Natural fit with dart shaping" },
];

export const CAN_CAN_OPTIONS: PresetOption[] = [
  { id: "NONE", name: "No Can-Can", description: "Natural flowing drape" },
  { id: "SINGLE_LAYER", name: "Single Layer Can-Can", description: "Subtle flare & lift" },
  { id: "DOUBLE_LAYER", name: "Double Layer Stiff Net", description: "Generous bridal volume" },
  { id: "HEAVY_FLARE", name: "Triple Flare Ballroom", description: "Dramatic high-volume royal silhouette" },
];

export const FIT_OPTIONS: PresetOption[] = [
  { id: "SNUG", name: "Snug Bodycon / Tailored", description: "Zero ease, hugs body contours" },
  { id: "REGULAR", name: "Regular Comfort", description: "1/2 inch ease for effortless movement" },
  { id: "RELAXED", name: "Relaxed Fit", description: "1 to 1.5 inches ease" },
  { id: "LOOSE", name: "Oversized / Fluid", description: "Draped and breezy" },
];

// ── Fabric Catalog ───────────────────────────────────────────
export const FABRIC_CATALOG: PresetOption[] = [
  { id: "RAW_SILK", name: "Pure Raw Silk / Matka", description: "Textured rich body with royal matte sheen" },
  { id: "PURE_SILK", name: "Kanjeevaram / Pure Silk", description: "High luster, heirloom traditional weight" },
  { id: "VELVET", name: "Micro Velvet 9000", description: "Deep plush pile, ideal for winter weddings & heavy zardosi" },
  { id: "ORGANZA", name: "Pure Organza", description: "Crisp translucent weave with dreamy ethereal flare" },
  { id: "GEORGETTE", name: "Pure Silk Georgette", description: "Pebbled crepe drape that flows like water" },
  { id: "CHIFFON", name: "Silk Chiffon", description: "Featherlight floaty fabric for dupattas and flares" },
  { id: "BROCADE_BANARASI", name: "Banarasi Katan Brocade", description: "Intricate metallic gold and silver zari weaves" },
  { id: "TISSUE_SILK", name: "Metallic Gold Tissue", description: "Glittering metallic sheen favored by royal brides" },
  { id: "NET", name: "Bridal Soft Net", description: "Delicate hexagonal mesh for embroidery bases" },
  { id: "CHANDERI", name: "Chanderi Silk Cotton", description: "Traditional sheer texture with subtle zari border" },
  { id: "LINEN", name: "Pure Belgian Linen", description: "Organic breezy weave for luxury men's shirts and kurtas" },
  { id: "COTTON", name: "Handloom Cotton", description: "Comfortable breathable natural fiber" },
];

// ── Luxury Color Palettes ─────────────────────────────────────
export interface ColorSwatch {
  hex: string;
  name: string;
  category: "ROYAL" | "BRIDAL" | "PASTEL" | "EARTHY";
}

export const LUXURY_PALETTE: ColorSwatch[] = [
  { hex: "#8B0000", name: "Royal Crimson", category: "BRIDAL" },
  { hex: "#9B111E", name: "Ruby Scarlet", category: "BRIDAL" },
  { hex: "#DAA520", name: "Champagne Gold", category: "ROYAL" },
  { hex: "#D4AF37", name: "Antique Zari Gold", category: "ROYAL" },
  { hex: "#046307", name: "Emerald Royale", category: "ROYAL" },
  { hex: "#001F3F", name: "Midnight Navy", category: "ROYAL" },
  { hex: "#005F73", name: "Peacock Teal", category: "ROYAL" },
  { hex: "#581845", name: "Plum Royale", category: "ROYAL" },
  { hex: "#DCAE96", name: "Dusty Rose", category: "PASTEL" },
  { hex: "#C3B1E1", name: "Lilac Whisper", category: "PASTEL" },
  { hex: "#98D8AA", name: "Mint Sage", category: "PASTEL" },
  { hex: "#FFF8DC", name: "Ivory Pearl", category: "PASTEL" },
  { hex: "#E5A93B", name: "Haldi Ochre", category: "EARTHY" },
  { hex: "#C85A32", name: "Terracotta Rust", category: "EARTHY" },
  { hex: "#2B2D42", name: "Charcoal Slate", category: "EARTHY" },
  { hex: "#1A1A1A", name: "Jet Black", category: "EARTHY" },
];

// ── Handwork & Artisan Embellishments ────────────────────────
export const HANDWORK_TYPES: PresetOption[] = [
  { id: "ZARDOSI", name: "Hand Zardosi Work", description: "Metallic coiled wire embroidery with French knots" },
  { id: "MAGGAM_WORK", name: "Maggam / Aari Hand Embroidery", description: "Intricate needlework done on wooden maggam frames" },
  { id: "CUTDANA", name: "Cutdana Glass Beads", description: "Faceted cylindrical bugle beads that catch the light" },
  { id: "SEQUINS_SITARA", name: "Sitara / Micro Sequins", description: "Subtle micro-shimmer stitched into patterns" },
  { id: "PEARL_MOTI", name: "Moti / Real Pearl Work", description: "Delicate seed pearls along borders and necklines" },
  { id: "RESHAM_THREADWORK", name: "Resham Silk Threadwork", description: "Vibrant multicolored botanical and paisley needlework" },
  { id: "MIRROR_SHISHA", name: "Traditional Shisha Mirror", description: "Folkloric circular mirrors secured with threadwork" },
  { id: "GOTA_PATTI", name: "Jaipuri Gota Patti", description: "Embossed golden ribbon appliqué from Rajasthan" },
  { id: "SWAROVSKI_STONE", name: "Swarovski Stonework", description: "Hand-set crystals and rhinestones" },
  { id: "PITA_WORK", name: "Pita / Dabka Work", description: "Hammered metallic dabka thread for flat antique sheen" },
];

export const PLACEMENT_ZONES: PresetOption[] = [
  { id: "ALL_OVER", name: "Heavy All-Over Work", description: "Complete dense artisan coverage across entire garment" },
  { id: "NECK_AND_SLEEVES", name: "Neckline & Sleeve Borders", description: "Focused framing on prominent edges" },
  { id: "SLEEVES_ONLY", name: "Statement Sleeves Only", description: "Intricate heavy sleeve cuffs with clean bodice" },
  { id: "BACK_YOKE", name: "Grand Back Yoke Focus", description: "Ornate motif or medallion on the back" },
  { id: "SCATTER_BUTTIS", name: "Scattered Chhan / Buttis", description: "Delicate spaced motifs across the canvas" },
  { id: "BORDER_ONLY", name: "Hem & Border Outlining", description: "Clean structural edge accent" },
];

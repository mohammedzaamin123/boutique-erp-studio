// ============================================================
// Comprehensive Garment Presets & Tailoring Options
// Every category supports custom typed values.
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
  category: "WOMEN" | "MEN" | "KIDS";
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
    name: "Saree Blouse",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1800,
    description: "Fitted blouse with custom neck, sleeve, padding & work.",
    measurements: [
      { key: "length", label: "Blouse Length", helper: "Shoulder to hem" },
      { key: "upperChest", label: "Upper Chest", helper: "Above bust" },
      { key: "bust", label: "Full Bust", helper: "Fullest part" },
      { key: "underBust", label: "Under Bust" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "frontNeckDepth", label: "Front Neck Depth" },
      { key: "backNeckDepth", label: "Back Neck Depth" },
      { key: "armhole", label: "Armhole" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "sleeveRound", label: "Sleeve Round" },
      { key: "apexPoint", label: "Apex / Bust Point" },
    ],
  },
  {
    id: "LEHENGA",
    name: "Lehenga Choli",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 6500,
    description: "Flared skirt with choli, can-can & dupatta.",
    measurements: [
      { key: "skirtLength", label: "Lehenga Length" },
      { key: "skirtWaist", label: "Lehenga Waist" },
      { key: "skirtHip", label: "Hip" },
      { key: "flareKalies", label: "Flare / Kalies" },
      { key: "choliLength", label: "Choli Length" },
      { key: "choliBust", label: "Choli Bust" },
      { key: "choliWaist", label: "Choli Waist" },
      { key: "dupattaLength", label: "Dupatta Length" },
    ],
  },
  {
    id: "GOWN",
    name: "Gown / Dress",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 5500,
    description: "Evening, bridal, cocktail or party gown.",
    measurements: [
      { key: "fullLength", label: "Full Length" },
      { key: "shoulderToWaist", label: "Shoulder to Waist" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
    ],
  },
  {
    id: "ANARKALI",
    name: "Anarkali Suit",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 4200,
    description: "Flared floor-length suit with bottom & dupatta.",
    measurements: [
      { key: "totalLength", label: "Full Length" },
      { key: "yokeLength", label: "Yoke Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "bottomLength", label: "Bottom Length" },
    ],
  },
  {
    id: "KURTI",
    name: "Kurti / Top",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1200,
    description: "Straight, A-line, or designer casual/festive top.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "slitOpening", label: "Side Slit" },
      { key: "armhole", label: "Armhole" },
      { key: "sleeveLength", label: "Sleeve Length" },
    ],
  },
  {
    id: "SALWAR_SUIT",
    name: "Salwar Kameez",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1800,
    description: "3-piece suit with churidar, Patiala or straight pant.",
    measurements: [
      { key: "topLength", label: "Kameez Length" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "salwarLength", label: "Salwar Length" },
      { key: "mori", label: "Ankle Round" },
    ],
  },
  {
    id: "PALAZZO_SET",
    name: "Palazzo / Co-ord Set",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 2200,
    description: "Wide-leg palazzo with matching top or kurta.",
    measurements: [
      { key: "topLength", label: "Top Length" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "palazzoLength", label: "Palazzo Length" },
      { key: "thigh", label: "Thigh Round" },
      { key: "hem", label: "Bottom Flare" },
    ],
  },
  {
    id: "SHARARA",
    name: "Sharara / Gharara",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 3800,
    description: "Flared knee-joint festive trousers with short kurta.",
    measurements: [
      { key: "topLength", label: "Kurta Length" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "bottomLength", label: "Sharara Length" },
      { key: "kneeRound", label: "Knee Round" },
    ],
  },
  {
    id: "SKIRT",
    name: "Skirt / Long Skirt",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1500,
    description: "Pleated, A-line, wrap or circular skirt.",
    measurements: [
      { key: "length", label: "Skirt Length" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "hem", label: "Flare / Hem" },
    ],
  },
  {
    id: "WOMEN_PANT",
    name: "Pant / Trouser",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1000,
    description: "Straight, cigarette, wide-leg or formal pant.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "thigh", label: "Thigh" },
      { key: "knee", label: "Knee" },
      { key: "ankle", label: "Ankle / Mori" },
      { key: "inseam", label: "Inseam" },
    ],
  },
  {
    id: "WOMEN_SHIRT",
    name: "Shirt / Tunic",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 1100,
    description: "Button-down shirt, blouse top or tunic.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "cuff", label: "Cuff Round" },
    ],
  },
  {
    id: "JUMPSUIT",
    name: "Jumpsuit / Playsuit",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 2800,
    description: "One-piece tailored top and pant silhouette.",
    measurements: [
      { key: "totalLength", label: "Total Length" },
      { key: "torsoLength", label: "Shoulder to Crotch" },
      { key: "bust", label: "Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "inseam", label: "Inseam" },
    ],
  },
  {
    id: "DUPATTA",
    name: "Dupatta / Veil / Cape",
    category: "WOMEN",
    gender: "FEMALE",
    defaultBasePrice: 800,
    description: "Border finishing, lace, edging or sheer cape.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "width", label: "Width" },
    ],
  },

  // ── Men's Garments ────────────────────────────────────────
  {
    id: "FORMAL_SHIRT",
    name: "Shirt (Formal / Casual)",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 1000,
    description: "Custom collar, cuff, pocket & fit shirt.",
    measurements: [
      { key: "length", label: "Shirt Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "collar", label: "Collar" },
      { key: "cuffRound", label: "Cuff" },
    ],
  },
  {
    id: "MEN_PANT",
    name: "Pant / Trouser",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 1200,
    description: "Formal, chino, pleated or slim-fit trouser.",
    measurements: [
      { key: "length", label: "Outseam Length" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Seat / Hip" },
      { key: "thigh", label: "Thigh" },
      { key: "knee", label: "Knee" },
      { key: "bottom", label: "Bottom Opening" },
      { key: "rise", label: "Front Rise" },
    ],
  },
  {
    id: "KURTA_PAJAMA",
    name: "Kurta Pajama",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 2200,
    description: "Ethnic kurta with churidar, pajama or aligarhi.",
    measurements: [
      { key: "length", label: "Kurta Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "collar", label: "Collar" },
      { key: "pajamaLength", label: "Pajama Length" },
      { key: "pajamaWaist", label: "Pajama Waist" },
    ],
  },
  {
    id: "SHERWANI",
    name: "Sherwani",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 9500,
    description: "Wedding sherwani with buttons, lining & stole.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "neckCollar", label: "Collar" },
      { key: "bicep", label: "Bicep" },
    ],
  },
  {
    id: "BLAZER_SUIT",
    name: "Blazer / Suit",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 6500,
    description: "2-piece or 3-piece tailored jacket & trouser.",
    measurements: [
      { key: "jacketLength", label: "Jacket Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "pantLength", label: "Pant Length" },
      { key: "pantWaist", label: "Pant Waist" },
    ],
  },
  {
    id: "BANDHGALA",
    name: "Bandhgala / Jodhpuri",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 5800,
    description: "Closed high-collar royal jacket.",
    measurements: [
      { key: "jacketLength", label: "Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "collar", label: "Collar" },
    ],
  },
  {
    id: "NEHRU_JACKET",
    name: "Nehru Jacket / Waistcoat",
    category: "MEN",
    gender: "MALE",
    defaultBasePrice: 2000,
    description: "Sleeveless jacket layered over kurta or shirt.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "collar", label: "Collar" },
    ],
  },

  // ── Kids / Unisex ─────────────────────────────────────────
  {
    id: "KIDS_ETHNIC",
    name: "Kids Ethnic / Party Wear",
    category: "KIDS",
    gender: "FEMALE",
    defaultBasePrice: 1200,
    description: "Frock, lehenga, kurta, sherwani or shirt-pant.",
    measurements: [
      { key: "length", label: "Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "bottomLength", label: "Bottom Length" },
    ],
  },
  {
    id: "KIDS_UNIFORM",
    name: "School / Casual Uniform",
    category: "KIDS",
    gender: "MALE",
    defaultBasePrice: 700,
    description: "Shirt, pant, skirt or tunic.",
    measurements: [
      { key: "topLength", label: "Top Length" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "shoulder", label: "Shoulder" },
      { key: "bottomLength", label: "Bottom Length" },
    ],
  },
];

// ── Occasions ────────────────────────────────────────────────
export const OCCASION_OPTIONS: PresetOption[] = [
  { id: "WEDDING", name: "Bridal / Wedding" },
  { id: "RECEPTION", name: "Reception" },
  { id: "SANGEET", name: "Sangeet / Cocktail" },
  { id: "MEHENDI", name: "Mehendi / Haldi" },
  { id: "FESTIVE", name: "Festive / Pooja" },
  { id: "PARTY", name: "Party Wear" },
  { id: "FORMAL", name: "Office / Formal" },
  { id: "CASUAL", name: "Daily / Casual" },
  { id: "ENGAGEMENT", name: "Engagement" },
];

export const PRIORITY_OPTIONS: PresetOption[] = [
  { id: "NORMAL", name: "Normal" },
  { id: "EXPRESS", name: "Express / Urgent" },
  { id: "BRIDAL", name: "Bridal Priority" },
];

// ── Neckline Options ─────────────────────────────────────────
export const NECK_OPTIONS: PresetOption[] = [
  { id: "SWEETHEART", name: "Sweetheart" },
  { id: "ROUND", name: "Classic Round" },
  { id: "DEEP_U", name: "Deep U-Neck" },
  { id: "V_NECK", name: "V-Neck" },
  { id: "SQUARE", name: "Square" },
  { id: "BOAT_NECK", name: "Boat Neck" },
  { id: "MANDARIN_COLLAR", name: "Mandarin Collar" },
  { id: "QUEEN_ANNE", name: "Queen Anne" },
  { id: "HALTER", name: "Halter Neck" },
  { id: "ILLUSION", name: "Sheer Net / Illusion" },
  { id: "ASYMMETRIC", name: "One-Shoulder" },
  { id: "PLUNGING", name: "Deep Plunge" },
  { id: "SHIRT_COLLAR", name: "Shirt Collar" },
];

// ── Sleeve Options ───────────────────────────────────────────
export const SLEEVE_OPTIONS: PresetOption[] = [
  { id: "SLEEVELESS", name: "Sleeveless" },
  { id: "CAP_SLEEVE", name: "Cap Sleeve" },
  { id: "SHORT_SLEEVE", name: "Short (5–6\")" },
  { id: "ELBOW_LENGTH", name: "Elbow (10–11\")" },
  { id: "THREE_QUARTER", name: "3/4th Sleeve" },
  { id: "FULL_SLEEVE", name: "Full Length" },
  { id: "BELL_SLEEVE", name: "Bell Sleeve" },
  { id: "BISHOP_SLEEVE", name: "Bishop / Balloon" },
  { id: "PUFF_SLEEVE", name: "Puff Sleeve" },
  { id: "COLD_SHOULDER", name: "Cold Shoulder" },
];

// ── Back Styles ──────────────────────────────────────────────
export const BACK_OPTIONS: PresetOption[] = [
  { id: "DEEP_U_DORI", name: "Deep U + Dori" },
  { id: "BACKLESS", name: "Backless + Ties" },
  { id: "DIAMOND_CUT", name: "Diamond Cutout" },
  { id: "CIRCLE_KEYHOLE", name: "Round Keyhole" },
  { id: "TEARDROP", name: "Teardrop Keyhole" },
  { id: "SHEER_NET", name: "Sheer Net Back" },
  { id: "STRAPPY", name: "Criss-Cross Strappy" },
  { id: "FULL_COVERED", name: "Covered + Buttons" },
  { id: "OVAL_CUTOUT", name: "Oval Cutout" },
];

// ── Closure Options ──────────────────────────────────────────
export const CLOSURE_OPTIONS: PresetOption[] = [
  { id: "BACK_HOOK", name: "Back Hook" },
  { id: "FRONT_HOOK", name: "Front Hook" },
  { id: "SIDE_ZIPPER", name: "Side Zipper" },
  { id: "BACK_ZIPPER", name: "Back Zipper" },
  { id: "TIE_UP_DORI", name: "Dori / Corset" },
  { id: "BUTTON_PLACKET", name: "Buttons / Potli" },
  { id: "ELASTIC", name: "Elastic Waist" },
  { id: "DRAWSTRING", name: "Drawstring / Nada" },
];

// ── Linings & Structural Details ─────────────────────────────
export const LINING_OPTIONS: PresetOption[] = [
  { id: "COTTON", name: "Cotton / Mulmul" },
  { id: "SATIN", name: "Silk Satin" },
  { id: "SHANTOON", name: "Shantoon" },
  { id: "CREPE", name: "Butter Crepe" },
  { id: "NONE", name: "No Lining" },
];

export const PADDING_OPTIONS: PresetOption[] = [
  { id: "STANDARD_CUPS", name: "Standard Cups" },
  { id: "PUSH_UP_CUPS", name: "Push-Up Cups" },
  { id: "HEAVY_PADDING", name: "Heavy Padding" },
  { id: "NONE", name: "No Padding" },
];

export const CAN_CAN_OPTIONS: PresetOption[] = [
  { id: "NONE", name: "No Can-Can" },
  { id: "SINGLE_LAYER", name: "Single Layer" },
  { id: "DOUBLE_LAYER", name: "Double Layer" },
  { id: "HEAVY_FLARE", name: "Triple / Heavy Flare" },
];

export const FIT_OPTIONS: PresetOption[] = [
  { id: "SNUG", name: "Slim / Fitted" },
  { id: "REGULAR", name: "Regular Fit" },
  { id: "RELAXED", name: "Relaxed Fit" },
  { id: "LOOSE", name: "Loose / Oversized" },
];

export const COLLAR_OPTIONS: PresetOption[] = [
  { id: "NONE", name: "No Collar" },
  { id: "MANDARIN", name: "Mandarin / Nehru" },
  { id: "SPREAD", name: "Spread Collar" },
  { id: "BUTTON_DOWN", name: "Button-Down" },
  { id: "SHAWL", name: "Shawl Lapel" },
  { id: "NOTCH", name: "Notch Lapel" },
  { id: "PEAK", name: "Peak Lapel" },
];

// ── Fabric Catalog ───────────────────────────────────────────
export const FABRIC_CATALOG: PresetOption[] = [
  { id: "RAW_SILK", name: "Raw Silk / Matka" },
  { id: "PURE_SILK", name: "Pure / Kanjeevaram Silk" },
  { id: "VELVET", name: "Velvet" },
  { id: "ORGANZA", name: "Organza" },
  { id: "GEORGETTE", name: "Georgette" },
  { id: "CHIFFON", name: "Chiffon" },
  { id: "BROCADE_BANARASI", name: "Banarasi Brocade" },
  { id: "TISSUE_SILK", name: "Tissue Silk" },
  { id: "NET", name: "Soft Net" },
  { id: "CHANDERI", name: "Chanderi" },
  { id: "LINEN", name: "Linen" },
  { id: "COTTON", name: "Cotton" },
  { id: "DENIM", name: "Denim / Twill" },
  { id: "SUITING", name: "Suiting / Wool Blend" },
  { id: "RAYON", name: "Rayon / Viscose" },
  { id: "SATIN", name: "Satin / Charmeuse" },
];

export const THREAD_COLOR_OPTIONS: PresetOption[] = [
  { id: "ANTIQUE_GOLD", name: "Antique Gold Zari" },
  { id: "BRIGHT_GOLD", name: "Bright Gold Zari" },
  { id: "SILVER_ZARI", name: "Silver Zari" },
  { id: "ROSE_GOLD", name: "Rose Gold" },
  { id: "COPPER", name: "Copper" },
  { id: "SELF_THREAD", name: "Matching / Self Thread" },
  { id: "CONTRAST_MULTI", name: "Multi-Color Resham" },
];

export const PATTERN_OPTIONS: PresetOption[] = [
  { id: "SOLID", name: "Solid Plain" },
  { id: "ZARI_BUTTAS", name: "Zari Buttis" },
  { id: "FLORAL_JAAL", name: "Floral / Jaal" },
  { id: "BANDHANI_TIE_DYE", name: "Bandhani / Tie-Dye" },
  { id: "STRIPES_ZARI", name: "Stripes" },
  { id: "CHECKS", name: "Checks / Plaid" },
  { id: "FOIL_PRINT", name: "Printed / Foil" },
];

// ── Luxury Color Palettes ─────────────────────────────────────
export interface ColorSwatch {
  hex: string;
  name: string;
  category: "ROYAL" | "BRIDAL" | "PASTEL" | "EARTHY";
}

export const LUXURY_PALETTE: ColorSwatch[] = [
  { hex: "#8B0000", name: "Royal Crimson", category: "BRIDAL" },
  { hex: "#9B111E", name: "Ruby Red", category: "BRIDAL" },
  { hex: "#DAA520", name: "Gold", category: "ROYAL" },
  { hex: "#D4AF37", name: "Antique Gold", category: "ROYAL" },
  { hex: "#046307", name: "Emerald", category: "ROYAL" },
  { hex: "#001F3F", name: "Navy", category: "ROYAL" },
  { hex: "#005F73", name: "Teal", category: "ROYAL" },
  { hex: "#581845", name: "Plum", category: "ROYAL" },
  { hex: "#DCAE96", name: "Dusty Rose", category: "PASTEL" },
  { hex: "#C3B1E1", name: "Lilac", category: "PASTEL" },
  { hex: "#98D8AA", name: "Mint", category: "PASTEL" },
  { hex: "#FFF8DC", name: "Ivory", category: "PASTEL" },
  { hex: "#E5A93B", name: "Mustard", category: "EARTHY" },
  { hex: "#C85A32", name: "Rust", category: "EARTHY" },
  { hex: "#2B2D42", name: "Charcoal", category: "EARTHY" },
  { hex: "#1A1A1A", name: "Black", category: "EARTHY" },
];

// ── Handwork & Artisan Embellishments ────────────────────────
export const HANDWORK_TYPES: PresetOption[] = [
  { id: "ZARDOSI", name: "Zardosi Work" },
  { id: "MAGGAM_WORK", name: "Maggam / Aari Work" },
  { id: "CUTDANA", name: "Cutdana Beads" },
  { id: "SEQUINS_SITARA", name: "Sequins / Sitara" },
  { id: "PEARL_MOTI", name: "Pearl / Moti Work" },
  { id: "RESHAM_THREADWORK", name: "Resham Threadwork" },
  { id: "MIRROR_SHISHA", name: "Mirror / Shisha" },
  { id: "GOTA_PATTI", name: "Gota Patti" },
  { id: "SWAROVSKI_STONE", name: "Stone / Crystal" },
  { id: "PITA_WORK", name: "Dabka / Pita Work" },
  { id: "LACE_BORDER", name: "Lace / Piping Work" },
  { id: "TASSELS_LATKAN", name: "Latkans / Tassels" },
];

export const PLACEMENT_ZONES: PresetOption[] = [
  { id: "ALL_OVER", name: "All Over" },
  { id: "NECK_AND_SLEEVES", name: "Neck & Sleeves" },
  { id: "SLEEVES_ONLY", name: "Sleeves Only" },
  { id: "BACK_YOKE", name: "Back Only" },
  { id: "SCATTER_BUTTIS", name: "Scattered Buttis" },
  { id: "BORDER_ONLY", name: "Border / Hem" },
];

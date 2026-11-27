/*
  Every piece in the store, for all three departments. Garments only: no people anywhere.

  Pictures are transparent WebP files in /public/garments, cut from the owner's chosen garment
  sheets. A picture whose piece is `hung` includes its own hanger and starts at the tip of the hook;
  any other picture is drawn on a wire hanger by the site.

  `height` is how tall the piece hangs, in centimetres, including its hanger when the picture has one.
  Pictures are scaled from it, so a gown hangs twice as long as a tee and a child's dress is small.
*/

export type Department = "women" | "men" | "children";

export type Picture = { src: string; width: number; height: number };

/** One colour of a piece. `filter` is set when the colour is made by tinting the first picture. */
export type Colourway = { name: string; swatch: string; front: Picture; filter?: string };

export type Piece = {
  id: string;
  department: Department;
  name: string;
  /** Price in US dollars. */
  price: number;
  /** How tall the piece hangs, in centimetres. */
  height: number;
  /** True when the picture includes its own hanger. */
  hung: boolean;
  /** Shoes stand on the floor: no hanger, and they stay off the rails. */
  shoes?: boolean;
  /** Sizes for this piece when they differ from its department's (shoes). */
  sizes?: string[];
  /** Trousers and skirts use the waist, hip and inside-leg chart instead of the department's. */
  bottoms?: boolean;
  /** One line for the product page. */
  story: string;
  /** What it is made of, for the product page. */
  notes: { cloth: string; lining: string; hardware: string; care: string };
  /** Real colours, each with its own picture. The first is the default. */
  colours: Colourway[];
  /** The back of the piece, when there is a picture of it. */
  back?: Picture;
  /** Offer tinted colours as well. Off for pieces that are very dark or very light, which do not tint. */
  tints: boolean;
};

export const pieces: Piece[] = [
  {
    id: "gathered-satin-gown",
    department: "women",
    name: "Gathered Satin Gown",
    price: 860,
    height: 134,
    hung: true,
    story: "Heavy satin gathered at the bodice, then let fall. It holds its shape and pools a little at the floor.",
    notes: { cloth: "Duchess satin", lining: "Lined bodice", hardware: "Concealed zip, crossed straps", care: "Dry clean only" },
    colours: [
      { name: "Oxblood", swatch: "#461816", front: { src: "/garments/women/gathered-satin-gown.webp", width: 312, height: 938 } },
    ],
    back: { src: "/garments/women/gathered-satin-gown-back.webp", width: 294, height: 926 },
    tints: false,
  },
  {
    id: "evening-blazer",
    department: "women",
    name: "Evening Blazer",
    price: 480,
    height: 62,
    hung: true,
    story: "Wool and mohair with a dry, matte hand. Long in the body, soft at the shoulder.",
    notes: { cloth: "Wool and mohair twill", lining: "Cupro, fully lined", hardware: "Two horn buttons", care: "Dry clean only" },
    colours: [
      { name: "Ink", swatch: "#1c1a17", front: { src: "/garments/women/evening-blazer.webp", width: 313, height: 553 } },
    ],
    back: { src: "/garments/women/evening-blazer-back.webp", width: 304, height: 515 },
    tints: false,
  },
  {
    id: "sage-pleated-gown",
    department: "women",
    name: "Pleated Chiffon Gown",
    price: 1160,
    height: 140,
    hung: false,
    story: "Sunray pleats in silk chiffon, light enough to lift as you walk. A gold buckle sets the waist.",
    notes: { cloth: "Silk chiffon, sunray pleated", lining: "Silk crepe slip", hardware: "Gold buckle belt", care: "Specialist clean" },
    colours: [
      { name: "Sage", swatch: "#9da292", front: { src: "/garments/women/sage-pleated-gown.webp", width: 329, height: 566 } },
    ],
    tints: true,
  },
  {
    id: "long-trench",
    department: "women",
    name: "Long Belted Trench",
    price: 690,
    height: 128,
    hung: true,
    story: "Close-woven gabardine that sheds the rain. Calf length, with a storm flap and a buckled belt.",
    notes: { cloth: "Dense cotton gabardine", lining: "Half-lined in cupro", hardware: "Horn buttons, buckled belt and cuffs", care: "Dry clean only" },
    colours: [
      { name: "Bone", swatch: "#d8c7b5", front: { src: "/garments/women/long-trench.webp", width: 295, height: 900 } },
    ],
    back: { src: "/garments/women/long-trench-back.webp", width: 299, height: 890 },
    tints: true,
  },
  {
    id: "feather-jacket",
    department: "women",
    name: "Feather Jacket",
    price: 980,
    height: 58,
    hung: false,
    story: "Ostrich feather on a silk organza base. It weighs almost nothing and moves with the air.",
    notes: { cloth: "Ostrich feather on silk organza", lining: "Silk habotai", hardware: "Hook and eye front", care: "Specialist clean" },
    colours: [
      { name: "Blush", swatch: "#dbc1b6", front: { src: "/garments/women/feather-jacket.webp", width: 484, height: 452 } },
    ],
    tints: true,
  },
  {
    id: "bias-slip-gown",
    department: "women",
    name: "Bias Slip Gown",
    price: 420,
    height: 134,
    hung: true,
    story: "Silk cut on the bias, so it follows the body and falls clean to the ankle.",
    notes: { cloth: "Washed silk satin, 22 momme", lining: "Unlined", hardware: "Adjustable silk straps", care: "Hand wash cold, dry flat" },
    colours: [
      { name: "Merlot", swatch: "#441716", front: { src: "/garments/women/bias-slip-gown.webp", width: 278, height: 913 } },
    ],
    back: { src: "/garments/women/bias-slip-gown-back.webp", width: 266, height: 901 },
    tints: false,
  },
  {
    id: "billow-blouse",
    department: "women",
    name: "Billow Sleeve Blouse",
    price: 360,
    height: 52,
    hung: false,
    story: "Silk satin with a soft gathered neck. The sleeves fill with air and close at a narrow cuff.",
    notes: { cloth: "Silk satin", lining: "Unlined", hardware: "Covered buttons at the cuffs", care: "Hand wash cold" },
    colours: [
      { name: "Shell pink", swatch: "#e5d1c9", front: { src: "/garments/women/billow-blouse.webp", width: 433, height: 435 } },
    ],
    tints: false,
  },
  {
    id: "liquid-slip-gown",
    department: "women",
    name: "Liquid Slip Gown",
    price: 420,
    height: 134,
    hung: true,
    story: "The same bias cut in a warm gold satin. It catches the light at every fold.",
    notes: { cloth: "Silk satin, 22 momme", lining: "Unlined", hardware: "Adjustable silk straps", care: "Hand wash cold, dry flat" },
    colours: [
      { name: "Champagne", swatch: "#d0b293", front: { src: "/garments/women/liquid-slip-gown.webp", width: 269, height: 935 } },
    ],
    back: { src: "/garments/women/liquid-slip-gown-back.webp", width: 258, height: 924 },
    tints: true,
  },
  {
    id: "powder-long-coat",
    department: "women",
    name: "Powder Long Coat",
    price: 740,
    height: 112,
    hung: false,
    story: "Double-faced wool, so it needs no lining. Clean edges, hidden buttons, one long straight line.",
    notes: { cloth: "Double-faced wool", lining: "Unlined, bound seams", hardware: "Concealed buttons", care: "Dry clean only" },
    colours: [
      { name: "Powder blue", swatch: "#bac6d1", front: { src: "/garments/women/powder-long-coat.webp", width: 272, height: 516 } },
    ],
    tints: true,
  },
  {
    id: "satin-wrap-dress",
    department: "women",
    name: "Satin Wrap Coat-Dress",
    price: 780,
    height: 118,
    hung: false,
    story: "Cut like a trench, made in fluid satin. It wraps, ties at the waist and moves like a dress.",
    notes: { cloth: "Silk satin", lining: "Silk habotai", hardware: "Self-tie belt, tabbed cuffs", care: "Dry clean only" },
    colours: [
      { name: "Champagne", swatch: "#ddccbe", front: { src: "/garments/women/satin-wrap-dress.webp", width: 250, height: 537 } },
    ],
    tints: false,
  },
  {
    id: "soft-wool-blazer",
    department: "women",
    name: "Soft Wool Blazer",
    price: 460,
    height: 60,
    hung: true,
    story: "Brushed flannel, soft to the touch and warm without the weight. Easy over a slip or a knit.",
    notes: { cloth: "Brushed wool flannel", lining: "Half-lined in cupro", hardware: "Two corozo buttons", care: "Dry clean only" },
    colours: [
      { name: "Taupe", swatch: "#7d6857", front: { src: "/garments/women/soft-wool-blazer.webp", width: 322, height: 550 } },
    ],
    back: { src: "/garments/women/soft-wool-blazer-back.webp", width: 308, height: 520 },
    tints: true,
  },
  {
    id: "moon-slip-gown",
    department: "women",
    name: "Moon Slip Gown",
    price: 440,
    height: 134,
    hung: true,
    story: "Pale silk charmeuse with a low, crossed back. Cool on the skin and quiet in the light.",
    notes: { cloth: "Silk charmeuse", lining: "Unlined", hardware: "Crossed straps at the back", care: "Hand wash cold, dry flat" },
    colours: [
      { name: "Pearl", swatch: "#e0d1c0", front: { src: "/garments/women/moon-slip-gown.webp", width: 276, height: 938 } },
    ],
    back: { src: "/garments/women/moon-slip-gown-back.webp", width: 263, height: 922 },
    tints: false,
  },
  {
    id: "sculpted-ruffle-top",
    department: "women",
    name: "Sculpted Ruffle Top",
    price: 540,
    height: 52,
    hung: false,
    story: "Silk organza folded into a single bloom at the shoulder. Crisp, with a little give.",
    notes: { cloth: "Silk organza", lining: "Silk crepe lining", hardware: "Invisible side zip", care: "Specialist clean" },
    colours: [
      { name: "Ivory", swatch: "#e9e1d9", front: { src: "/garments/women/sculpted-ruffle-top.webp", width: 340, height: 419 } },
    ],
    tints: false,
  },
  {
    id: "pleated-maxi-skirt",
    department: "women",
    name: "Pleated Maxi Skirt",
    price: 460,
    height: 96,
    bottoms: true,
    hung: false,
    story: "Knife pleats from waist to floor. Still when you stand, swinging when you turn.",
    notes: { cloth: "Pleated crepe", lining: "Half slip", hardware: "Side zip", care: "Hand wash cold, hang to dry" },
    colours: [
      { name: "Ivory", swatch: "#eae3da", front: { src: "/garments/women/pleated-maxi-skirt.webp", width: 395, height: 526 } },
    ],
    tints: false,
  },
  {
    id: "field-trench",
    department: "women",
    name: "Field Trench",
    price: 720,
    height: 126,
    hung: true,
    story: "Brushed wool gabardine, warmer than cotton. Fully lined for the colder months.",
    notes: { cloth: "Brushed wool gabardine", lining: "Fully lined in cupro", hardware: "Horn buttons, buckled belt and cuffs", care: "Dry clean only" },
    colours: [
      { name: "Fawn", swatch: "#8e7560", front: { src: "/garments/women/field-trench.webp", width: 324, height: 893 } },
    ],
    back: { src: "/garments/women/field-trench-back.webp", width: 326, height: 894 },
    tints: true,
  },
  {
    id: "satin-wide-trouser",
    department: "women",
    name: "Satin Wide Trouser",
    price: 420,
    height: 104,
    bottoms: true,
    hung: false,
    story: "Silk satin with deep front pleats. Wide and fluid, it moves a beat after you do.",
    notes: { cloth: "Silk satin, 22 momme", lining: "Unlined", hardware: "Hook and bar, side zip", care: "Dry clean only" },
    colours: [
      { name: "Blush", swatch: "#dabeb3", front: { src: "/garments/women/satin-wide-trouser.webp", width: 256, height: 521 } },
    ],
    tints: true,
  },
  {
    id: "leather-mary-jane",
    department: "women",
    name: "Leather Mary Jane",
    price: 260,
    height: 13,
    hung: false,
    shoes: true,
    sizes: ["36", "37", "38", "39", "40", "41"],
    story: "Polished calf with a square toe and a low block heel. One buckled strap, a soft leather lining.",
    notes: { cloth: "Polished calf leather", lining: "Leather lining", hardware: "Buckled strap", care: "Wipe clean, use a cream" },
    colours: [
      { name: "Black", swatch: "#574d45", front: { src: "/garments/women/leather-mary-jane.webp", width: 505, height: 366 } },
    ],
    tints: false,
  },
  {
    id: "poplin-stripe-shirt",
    department: "men",
    name: "Poplin Stripe Shirt",
    price: 128,
    height: 74,
    hung: false,
    story: "Fine cotton poplin, cool and crisp against the skin. Cut loose enough to roll the sleeves.",
    notes: { cloth: "Cotton poplin, 120s", lining: "Unlined", hardware: "Mother-of-pearl buttons", care: "Wash at 30°, hang to dry" },
    colours: [
      { name: "Sky stripe", swatch: "#9babd0", front: { src: "/garments/men/poplin-stripe-shirt.webp", width: 581, height: 602 } },
    ],
    tints: true,
  },
  {
    id: "linen-camp-shirt",
    department: "men",
    name: "Linen Camp Shirt",
    price: 118,
    height: 66,
    hung: false,
    story: "Washed linen with an open collar. It creases softly and breathes on warm nights.",
    notes: { cloth: "Washed linen", lining: "Unlined", hardware: "Coconut shell buttons", care: "Wash at 30°, hang to dry" },
    colours: [
      { name: "Sage", swatch: "#888d73", front: { src: "/garments/men/linen-camp-shirt.webp", width: 560, height: 572 } },
    ],
    tints: true,
  },
  {
    id: "hoop-rugby-shirt",
    department: "men",
    name: "Hoop Rugby Shirt",
    price: 142,
    height: 72,
    hung: false,
    story: "Heavy jersey in wide hoops with a white twill collar. It softens with every wash.",
    notes: { cloth: "Heavyweight cotton jersey", lining: "Unlined", hardware: "Twill collar, rubber buttons", care: "Wash at 40°" },
    colours: [
      { name: "Navy and red", swatch: "#5b2c3a", front: { src: "/garments/men/hoop-rugby-shirt.webp", width: 520, height: 561 } },
    ],
    tints: true,
  },
  {
    id: "rollneck-knit",
    department: "men",
    name: "Rollneck Knit",
    price: 168,
    height: 66,
    hung: false,
    story: "Lambswool on a seven-gauge knit, thick and springy. The deep neck folds down twice.",
    notes: { cloth: "Lambswool, 7 gauge", lining: "Unlined", hardware: "Ribbed neck, cuffs and hem", care: "Hand wash cold, dry flat" },
    colours: [
      { name: "Navy", swatch: "#1f212e", front: { src: "/garments/men/rollneck-knit.webp", width: 528, height: 583 } },
    ],
    tints: false,
  },
  {
    id: "cord-sport-coat",
    department: "men",
    name: "Cord Sport Coat",
    price: 420,
    height: 76,
    hung: false,
    story: "Wide-wale cord with a soft shoulder and a half lining. It softens and shines a little where you wear it most.",
    notes: { cloth: "Cotton wide-wale corduroy", lining: "Half-lined in cupro", hardware: "Horn buttons, flap pockets", care: "Dry clean only" },
    colours: [
      { name: "Tobacco", swatch: "#493524", front: { src: "/garments/men/cord-sport-coat.webp", width: 533, height: 561 } },
    ],
    tints: true,
  },
  {
    id: "cord-trucker",
    department: "men",
    name: "Cord Trucker",
    price: 210,
    height: 62,
    hung: false,
    story: "Corduroy in a trucker cut, with brass shanks that dull with time. Unlined, easy to throw on.",
    notes: { cloth: "Cotton corduroy", lining: "Unlined", hardware: "Antique brass shanks", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Camel", swatch: "#8c704e", front: { src: "/garments/men/cord-trucker.webp", width: 582, height: 564 } },
    ],
    tints: true,
  },
  {
    id: "varsity-jacket",
    department: "men",
    name: "Varsity Jacket",
    price: 440,
    height: 68,
    hung: true,
    story: "A boiled wool body, supple leather sleeves and a chenille letter. Quilted satin inside.",
    notes: { cloth: "Boiled wool, leather sleeves", lining: "Quilted satin", hardware: "Snap front, striped rib trims", care: "Specialist clean" },
    colours: [
      { name: "Crimson", swatch: "#8f544f", front: { src: "/garments/men/varsity-jacket.webp", width: 402, height: 516 } },
    ],
    tints: true,
  },
  {
    id: "zip-hoodie",
    department: "men",
    name: "Zip Hoodie",
    price: 140,
    height: 72,
    hung: true,
    story: "Dense loopback cotton that keeps its shape. A two-way zip and red cross-stitch at the seams.",
    notes: { cloth: "Loopback cotton, 480 g/m²", lining: "Unlined hood", hardware: "Two-way metal zip", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Black", swatch: "#1d1c1b", front: { src: "/garments/men/zip-hoodie.webp", width: 406, height: 517 } },
    ],
    tints: false,
  },
  {
    id: "heavy-tee",
    department: "men",
    name: "Heavy Tee",
    price: 48,
    height: 66,
    hung: true,
    story: "Thick cotton jersey, cut square. The taped neck holds its line wash after wash.",
    notes: { cloth: "Heavyweight cotton, 280 g/m²", lining: "Unlined", hardware: "Taped neck", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Black", swatch: "#201e1d", front: { src: "/garments/men/heavy-tee.webp", width: 399, height: 503 } },
      { name: "White", swatch: "#e8e7ea", front: { src: "/garments/men/heavy-tee-white.webp", width: 399, height: 503 } },
    ],
    tints: false,
  },
  {
    id: "winged-tee",
    department: "men",
    name: "Winged Tee",
    price: 64,
    height: 66,
    hung: true,
    story: "Garment-washed grey with a winged print, cracked a little, as if it was always yours.",
    notes: { cloth: "Heavyweight cotton, garment washed", lining: "Unlined", hardware: "Taped neck", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Washed grey", swatch: "#686565", front: { src: "/garments/men/winged-tee.webp", width: 411, height: 503 } },
    ],
    tints: true,
  },
  {
    id: "chain-heart-tee",
    department: "men",
    name: "Chain Heart Tee",
    price: 64,
    height: 66,
    hung: true,
    story: "Washed heavy cotton with a heart bound in wire, printed to look worn in.",
    notes: { cloth: "Heavyweight cotton, garment washed", lining: "Unlined", hardware: "Taped neck", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Washed grey", swatch: "#5a595a", front: { src: "/garments/men/chain-heart-tee.webp", width: 410, height: 521 } },
    ],
    tints: true,
  },
  {
    id: "pleated-wool-trouser",
    department: "men",
    name: "Pleated Wool Trouser",
    price: 220,
    height: 104,
    bottoms: true,
    hung: false,
    story: "Grey flannel with double pleats and a wide leg. Soft, warm, and it falls straight.",
    notes: { cloth: "Wool flannel", lining: "Pocketing in cotton", hardware: "Hook and bar, zip fly", care: "Dry clean only" },
    colours: [
      { name: "Flannel", swatch: "#525152", front: { src: "/garments/men/pleated-wool-trouser.webp", width: 352, height: 628 } },
    ],
    tints: true,
  },
  {
    id: "tapered-khaki",
    department: "men",
    name: "Tapered Chino",
    price: 140,
    height: 100,
    bottoms: true,
    hung: false,
    story: "Garment-dyed twill, soft from the first wear. Tapered to stop just above the shoe.",
    notes: { cloth: "Cotton twill, garment dyed", lining: "Pocketing in cotton", hardware: "Zip fly, horn button", care: "Wash at 30°" },
    colours: [
      { name: "Khaki", swatch: "#a79981", front: { src: "/garments/men/tapered-khaki.webp", width: 295, height: 605 } },
    ],
    tints: false,
  },
  {
    id: "suede-low-top",
    department: "men",
    name: "Suede Court Trainer",
    price: 220,
    height: 12,
    hung: false,
    shoes: true,
    sizes: ["40", "41", "42", "43", "44", "45"],
    story: "Soft calf suede on a natural rubber cupsole. Quiet underfoot.",
    notes: { cloth: "Calf suede", lining: "Leather lining", hardware: "Waxed cotton laces", care: "Brush clean" },
    colours: [
      { name: "Tobacco", swatch: "#7b6151", front: { src: "/garments/men/suede-low-top.webp", width: 569, height: 312 } },
    ],
    tints: false,
  },
  {
    id: "desert-boot",
    department: "men",
    name: "Desert Boot",
    price: 240,
    height: 15,
    hung: false,
    shoes: true,
    sizes: ["40", "41", "42", "43", "44", "45"],
    story: "Calf suede, two eyelets and a crepe sole that gives with every step.",
    notes: { cloth: "Calf suede", lining: "Unlined", hardware: "Crepe sole", care: "Brush clean" },
    colours: [
      { name: "Sand", swatch: "#a28b71", front: { src: "/garments/men/desert-boot.webp", width: 521, height: 378 } },
    ],
    tints: false,
  },
  {
    id: "smocked-dress",
    department: "children",
    name: "Smocked Dress",
    price: 68,
    height: 58,
    hung: true,
    story: "Hand smocking across the chest and a small round collar, in cotton that gets softer with every wash.",
    notes: { cloth: "Organic cotton lawn", lining: "Unlined", hardware: "Two wooden buttons at the back", care: "Wash at 30°, reshape while damp" },
    colours: [
      { name: "Periwinkle", swatch: "#9a9dc1", front: { src: "/garments/children/smocked-dress.webp", width: 568, height: 743 } },
    ],
    tints: true,
  },
  {
    id: "gauze-flutter-dress",
    department: "children",
    name: "Gauze Flutter Dress",
    price: 58,
    height: 56,
    hung: true,
    story: "Two light layers of cotton gauze, crinkled and airy. Flutter sleeves for warm days.",
    notes: { cloth: "Organic cotton double gauze", lining: "Unlined", hardware: "Wooden buttons at the back", care: "Wash at 30°, no need to iron" },
    colours: [
      { name: "Cloud", swatch: "#ede7e4", front: { src: "/garments/children/gauze-flutter-dress.webp", width: 527, height: 710 } },
    ],
    tints: false,
  },
  {
    id: "pointelle-cardigan",
    department: "children",
    name: "Pointelle Cardigan",
    price: 52,
    height: 46,
    hung: true,
    story: "A fine open knit, light as a breath, with wooden buttons small enough for small hands.",
    notes: { cloth: "Organic cotton pointelle", lining: "Unlined", hardware: "Wooden buttons", care: "Wash at 30°, dry flat" },
    colours: [
      { name: "Blush", swatch: "#e0b9b2", front: { src: "/garments/children/pointelle-cardigan.webp", width: 568, height: 590 } },
    ],
    tints: true,
  },
  {
    id: "chambray-pinafore",
    department: "children",
    name: "Chambray Pinafore",
    price: 56,
    height: 57,
    hung: true,
    story: "Soft chambray with a full skirt. The straps button longer as they grow.",
    notes: { cloth: "Organic cotton chambray", lining: "Unlined", hardware: "Two-position wooden buttons on the straps", care: "Wash at 30°" },
    colours: [
      { name: "Washed blue", swatch: "#9798b9", front: { src: "/garments/children/chambray-pinafore.webp", width: 519, height: 728 } },
    ],
    tints: true,
  },
  {
    id: "ruffle-collar-blouse",
    department: "children",
    name: "Ruffle Collar Blouse",
    price: 48,
    height: 51,
    hung: true,
    story: "Crisp cotton with a wide ruffled collar and puffed sleeves that stay puffed.",
    notes: { cloth: "Organic cotton poplin", lining: "Unlined", hardware: "Wooden buttons at the back", care: "Wash at 30°, warm iron" },
    colours: [
      { name: "Lilac", swatch: "#b1a8c0", front: { src: "/garments/children/ruffle-collar-blouse.webp", width: 602, height: 653 } },
    ],
    tints: true,
  },
  {
    id: "broderie-top",
    department: "children",
    name: "Broderie Top",
    price: 48,
    height: 51,
    hung: true,
    story: "Light cotton full of tiny stitched eyelets, with frills at the shoulder.",
    notes: { cloth: "Organic cotton broderie", lining: "Cotton lawn lining", hardware: "Wooden buttons at the back", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Cloud", swatch: "#eae4e0", front: { src: "/garments/children/broderie-top.webp", width: 630, height: 653 } },
    ],
    tints: false,
  },
  {
    id: "linen-pinafore",
    department: "children",
    name: "Linen Pinafore",
    price: 54,
    height: 56,
    hung: true,
    story: "Washed linen that creases softly, with button straps and two deep pockets.",
    notes: { cloth: "Washed linen", lining: "Unlined", hardware: "Wooden buttons on the straps", care: "Wash at 30°, hang to dry" },
    colours: [
      { name: "Blush", swatch: "#e0b9b3", front: { src: "/garments/children/linen-pinafore.webp", width: 471, height: 720 } },
    ],
    tints: true,
  },
  {
    id: "pointelle-jumper",
    department: "children",
    name: "Pointelle Jumper",
    price: 52,
    height: 49,
    hung: true,
    story: "Open-stitch cotton knit with an easy round neck. Light enough for spring.",
    notes: { cloth: "Organic cotton pointelle", lining: "Unlined", hardware: "Ribbed neck, cuffs and hem", care: "Wash at 30°, dry flat" },
    colours: [
      { name: "Periwinkle", swatch: "#a9aacc", front: { src: "/garments/children/pointelle-jumper.webp", width: 581, height: 632 } },
    ],
    tints: true,
  },
  {
    id: "frill-shoulder-dress",
    department: "children",
    name: "Frill Shoulder Dress",
    price: 62,
    height: 56,
    hung: true,
    story: "Fine pintucks across the chest and frills at the shoulder, in a light cotton that moves.",
    notes: { cloth: "Organic cotton voile", lining: "Cotton lawn lining", hardware: "Wooden buttons at the back", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Cloud", swatch: "#e9e3e0", front: { src: "/garments/children/frill-shoulder-dress.webp", width: 597, height: 714 } },
    ],
    tints: false,
  },
  {
    id: "pocket-pinafore",
    department: "children",
    name: "Pocket Pinafore",
    price: 54,
    height: 56,
    hung: true,
    story: "Soft twill with frilled straps and two pockets for small treasures.",
    notes: { cloth: "Organic cotton twill", lining: "Unlined", hardware: "Wooden buttons on the straps", care: "Wash at 30°" },
    colours: [
      { name: "Lilac", swatch: "#afa7bc", front: { src: "/garments/children/pocket-pinafore.webp", width: 508, height: 718 } },
    ],
    tints: true,
  },
  {
    id: "gingham-smock-dress",
    department: "children",
    name: "Gingham Smock Dress",
    price: 60,
    height: 56,
    hung: true,
    story: "Gingham smocked at the chest, with short puffed sleeves. Simple, bright and easy to wash.",
    notes: { cloth: "Organic cotton gingham", lining: "Unlined", hardware: "Wooden buttons at the back", care: "Wash at 30°" },
    colours: [
      { name: "Blush check", swatch: "#debfb8", front: { src: "/garments/children/gingham-smock-dress.webp", width: 492, height: 715 } },
    ],
    tints: true,
  },
  {
    id: "quilted-vest",
    department: "children",
    name: "Quilted Vest",
    price: 58,
    height: 49,
    hung: true,
    story: "Lightly quilted cotton, warm without bulk, with wooden buttons down the front.",
    notes: { cloth: "Organic cotton, light wadding", lining: "Cotton lining", hardware: "Wooden buttons", care: "Wash at 30°, tumble dry low" },
    colours: [
      { name: "Pale periwinkle", swatch: "#b3b1d0", front: { src: "/garments/children/quilted-vest.webp", width: 446, height: 632 } },
    ],
    tints: true,
  },
  {
    id: "dungarees",
    department: "children",
    name: "Twill Dungarees",
    price: 54,
    height: 44,
    hung: false,
    story: "Washed twill with a bib pocket and turn-up cuffs, made for climbing and kneeling.",
    notes: { cloth: "Organic cotton twill", lining: "Unlined", hardware: "Wooden buttons on the straps", care: "Wash at 30°" },
    colours: [
      { name: "Peach", swatch: "#e1b6a5", front: { src: "/garments/children/dungarees-peach.webp", width: 418, height: 583 } },
      { name: "Rose", swatch: "#e09da0", front: { src: "/garments/children/dungarees-rose.webp", width: 418, height: 584 } },
      { name: "Sage", swatch: "#9a9c87", front: { src: "/garments/children/dungarees-sage.webp", width: 418, height: 586 } },
      { name: "Butter", swatch: "#dba14e", front: { src: "/garments/children/dungarees-butter.webp", width: 418, height: 584 } },
    ],
    tints: false,
  },
  {
    id: "knit-romper",
    department: "children",
    name: "Knit Romper",
    price: 48,
    height: 42,
    hung: false,
    story: "Soft cotton knit with wooden buttons at the shoulder and snaps for quick changes.",
    notes: { cloth: "Organic cotton jersey knit", lining: "Unlined", hardware: "Wooden shoulder buttons, snaps at the leg", care: "Wash at 30°" },
    colours: [
      { name: "Peach", swatch: "#e8b8a6", front: { src: "/garments/children/knit-romper-peach.webp", width: 406, height: 567 } },
      { name: "Rose", swatch: "#e7aba6", front: { src: "/garments/children/knit-romper-rose.webp", width: 406, height: 566 } },
      { name: "Sage", swatch: "#9d9f89", front: { src: "/garments/children/knit-romper-sage.webp", width: 406, height: 573 } },
      { name: "Butter", swatch: "#e4ac5e", front: { src: "/garments/children/knit-romper-butter.webp", width: 405, height: 567 } },
    ],
    tints: false,
  },
  {
    id: "pocket-tee",
    department: "children",
    name: "Pocket Tee",
    price: 28,
    height: 38,
    hung: false,
    story: "Heavy jersey with a small chest pocket and ribbed cuffs. It holds its shape wash after wash.",
    notes: { cloth: "Organic cotton jersey", lining: "Unlined", hardware: "Ribbed neck and cuffs", care: "Wash at 30°, inside out" },
    colours: [
      { name: "Peach", swatch: "#e6b6a8", front: { src: "/garments/children/pocket-tee-peach.webp", width: 597, height: 461 } },
      { name: "Rose", swatch: "#e6a5a7", front: { src: "/garments/children/pocket-tee-rose.webp", width: 598, height: 462 } },
      { name: "Sage", swatch: "#999b87", front: { src: "/garments/children/pocket-tee-sage.webp", width: 598, height: 462 } },
      { name: "Butter", swatch: "#e2a756", front: { src: "/garments/children/pocket-tee-butter.webp", width: 597, height: 460 } },
    ],
    tints: false,
  },
  {
    id: "button-cardigan",
    department: "children",
    name: "Button Cardigan",
    price: 46,
    height: 38,
    hung: false,
    story: "A chunky cotton knit with big wooden buttons, for cool mornings.",
    notes: { cloth: "Organic cotton, chunky knit", lining: "Unlined", hardware: "Wooden buttons", care: "Wash at 30°, dry flat" },
    colours: [
      { name: "Peach", swatch: "#e2b19f", front: { src: "/garments/children/button-cardigan-peach.webp", width: 569, height: 465 } },
      { name: "Rose", swatch: "#e09f9d", front: { src: "/garments/children/button-cardigan-rose.webp", width: 569, height: 468 } },
      { name: "Sage", swatch: "#93947f", front: { src: "/garments/children/button-cardigan-sage.webp", width: 569, height: 470 } },
      { name: "Butter", swatch: "#dca152", front: { src: "/garments/children/button-cardigan-butter.webp", width: 569, height: 469 } },
    ],
    tints: false,
  },
  {
    id: "bucket-hat",
    department: "children",
    name: "Bucket Hat",
    price: 24,
    height: 20,
    hung: false,
    story: "Garment-dyed canvas with a soft brim. It folds flat into any pocket.",
    notes: { cloth: "Organic cotton canvas, garment dyed", lining: "Unlined", hardware: "Stitched brim", care: "Wash at 30°" },
    colours: [
      { name: "Peach", swatch: "#dfaf9d", front: { src: "/garments/children/bucket-hat-peach.webp", width: 459, height: 296 } },
      { name: "Rose", swatch: "#de9a9a", front: { src: "/garments/children/bucket-hat-rose.webp", width: 458, height: 296 } },
      { name: "Sage", swatch: "#949781", front: { src: "/garments/children/bucket-hat-sage.webp", width: 459, height: 296 } },
      { name: "Butter", swatch: "#d89c42", front: { src: "/garments/children/bucket-hat-butter.webp", width: 459, height: 295 } },
    ],
    tints: false,
  },
];

/** Colours made in the browser by tinting the first picture of a piece. */
const tintOptions: { name: string; swatch: string; filter: string }[] = [
  { name: "Moss", swatch: "#6f7d4f", filter: "grayscale(1) sepia(1) hue-rotate(45deg) saturate(1.1) brightness(0.74) contrast(1.1)" },
  { name: "Clay", swatch: "#b0694a", filter: "grayscale(1) sepia(1) hue-rotate(-18deg) saturate(1.9) brightness(0.72) contrast(1.1)" },
  { name: "Plum", swatch: "#7a5a78", filter: "grayscale(1) sepia(1) hue-rotate(255deg) saturate(1) brightness(0.72) contrast(1.1)" },
];

/** Every colour a piece can be chosen in: its real colours, then tinted ones if it takes them. */
export function colourways(piece: Piece): Colourway[] {
  if (!piece.tints) return piece.colours;
  const base = piece.colours[0];
  return [...piece.colours, ...tintOptions.map((tint) => ({ ...tint, front: base.front }))];
}

export function piecesIn(department: Department): Piece[] {
  return pieces.filter((piece) => piece.department === department);
}

/** The pieces that hang on a department's stage: everything except shoes. */
export function railPieces(department: Department): Piece[] {
  return piecesIn(department).filter((piece) => !piece.shoes);
}

/** The sizes a piece comes in. */
export function sizesFor(piece: Piece): string[] {
  return piece.sizes ?? sizing[piece.department].sizes;
}

export function findPiece(id: string): Piece | undefined {
  return pieces.find((piece) => piece.id === id);
}

/** Sizes and body measurements (centimetres) for each department. */
export const sizing: Record<Department, { sizes: string[]; columns: string[]; rows: Record<string, number[]>; note: string }> = {
  women: {
    sizes: ["XS", "S", "M", "L", "XL"],
    columns: ["Bust", "Waist", "Hip"],
    rows: { XS: [80, 62, 88], S: [84, 66, 92], M: [88, 70, 96], L: [94, 76, 102], XL: [100, 82, 108] },
    note: "Gowns are cut on the bias and give a little. Between sizes, take the smaller one.",
  },
  men: {
    sizes: ["S", "M", "L", "XL"],
    columns: ["Chest", "Waist", "Sleeve"],
    rows: { S: [92, 78, 62], M: [100, 86, 64], L: [108, 94, 66], XL: [116, 102, 68] },
    note: "A relaxed cut with room to layer. Between sizes, take the smaller one.",
  },
  children: {
    sizes: ["2Y", "4Y", "6Y", "8Y"],
    columns: ["Height", "Chest", "Waist"],
    rows: { "2Y": [92, 53, 50], "4Y": [104, 56, 52], "6Y": [116, 60, 54], "8Y": [128, 64, 57] },
    note: "Cut with room to grow. If they are between sizes, go up.",
  },
};

/** One column of a size chart. `cm` values are body measurements; others are size labels. */
export type ChartColumn = { name: string; unit?: "cm" | "in" };

/** A size chart: one row per size, values in the order of `columns`. */
export type FitChart = { columns: ChartColumn[]; rows: [size: string, values: number[]][]; note: string };

const BODY = "These are body measurements: measure yourself, not a garment you own.";

const fitCharts = {
  women: {
    columns: [{ name: "UK" }, { name: "US" }, { name: "Bust", unit: "cm" }, { name: "Waist", unit: "cm" }, { name: "Hip", unit: "cm" }],
    rows: [["XS", [6, 2, 80, 62, 88]], ["S", [8, 4, 84, 66, 92]], ["M", [10, 6, 88, 70, 96]], ["L", [12, 8, 94, 76, 102]], ["XL", [14, 10, 100, 82, 108]]],
    note: `Gowns are cut on the bias and give a little. Between sizes, take the smaller one. ${BODY}`,
  },
  womenBottoms: {
    columns: [{ name: "UK" }, { name: "US" }, { name: "Waist", unit: "cm" }, { name: "Hip", unit: "cm" }, { name: "Inside leg", unit: "cm" }],
    rows: [["XS", [6, 2, 62, 88, 80]], ["S", [8, 4, 66, 92, 81]], ["M", [10, 6, 70, 96, 82]], ["L", [12, 8, 76, 102, 83]], ["XL", [14, 10, 82, 108, 84]]],
    note: `Measure your inside leg from the top of the thigh to the floor, without shoes. ${BODY}`,
  },
  men: {
    columns: [{ name: "Chest", unit: "cm" }, { name: "Neck", unit: "cm" }, { name: "Waist", unit: "cm" }, { name: "Sleeve", unit: "cm" }],
    rows: [["S", [92, 37, 78, 62]], ["M", [100, 39, 86, 64]], ["L", [108, 41, 94, 66]], ["XL", [116, 43, 102, 68]]],
    note: `A relaxed cut with room to layer. Between sizes, take the smaller one. ${BODY}`,
  },
  menBottoms: {
    columns: [{ name: "Waist", unit: "in" }, { name: "Waist", unit: "cm" }, { name: "Hip", unit: "cm" }, { name: "Inside leg", unit: "cm" }],
    rows: [["S", [30, 78, 96, 81]], ["M", [32, 86, 102, 82]], ["L", [34, 94, 108, 83]], ["XL", [36, 102, 114, 84]]],
    note: `Measure your inside leg from the top of the thigh to the floor, without shoes. ${BODY}`,
  },
  children: {
    columns: [{ name: "Height", unit: "cm" }, { name: "Chest", unit: "cm" }, { name: "Waist", unit: "cm" }],
    rows: [["2Y", [92, 53, 50]], ["4Y", [104, 56, 52]], ["6Y", [116, 60, 54]], ["8Y", [128, 64, 57]]],
    note: `Cut with room to grow. If they are between sizes, go up. ${BODY}`,
  },
  womenShoes: {
    columns: [{ name: "UK" }, { name: "US" }, { name: "Foot length", unit: "cm" }],
    rows: [["36", [3.5, 6, 22.5]], ["37", [4, 6.5, 23.2]], ["38", [5, 7.5, 23.8]], ["39", [6, 8.5, 24.5]], ["40", [6.5, 9, 25.2]], ["41", [7.5, 10, 25.8]]],
    note: "Sizes are European. Stand on paper, mark your heel and longest toe, and measure between them.",
  },
  menShoes: {
    columns: [{ name: "UK" }, { name: "US" }, { name: "Foot length", unit: "cm" }],
    rows: [["40", [6.5, 7.5, 25.2]], ["41", [7, 8, 25.8]], ["42", [8, 9, 26.5]], ["43", [9, 10, 27.2]], ["44", [9.5, 10.5, 27.8]], ["45", [10.5, 11.5, 28.5]]],
    note: "Sizes are European. Stand on paper, mark your heel and longest toe, and measure between them.",
  },
} satisfies Record<string, FitChart>;

/** The size chart for a piece: shoes, trousers and skirts have their own. */
export function chartFor(piece: Piece): FitChart {
  if (piece.department === "children") return fitCharts.children;
  const women = piece.department === "women";
  if (piece.shoes) return women ? fitCharts.womenShoes : fitCharts.menShoes;
  if (piece.bottoms) return women ? fitCharts.womenBottoms : fitCharts.menBottoms;
  return women ? fitCharts.women : fitCharts.men;
}

export const departmentPath: Record<Department, string> = { women: "/", men: "/men", children: "/children" };

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(value: number): string {
  return money.format(value);
}

export type FinishId = 'sage' | 'basalt' | 'glacier';
export type SizeLabel = '750 ml' | '950 ml' | '1.2 L' | 'Universal';
export type ProductCategory = 'All' | 'Flasks' | 'Editions' | 'Accessories';

export interface FinishMeta {
  id: FinishId;
  name: string;
  shortName: string;
  dot: string;
}

export interface SizeOption {
  size: Exclude<SizeLabel, 'Universal'>;
  price: number;
  scale: number;
  weight: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: Exclude<ProductCategory, 'All'>;
  badge?: string;
  basePrice: number;
  compareAtPrice?: number;
  primaryImage: string;
  secondaryImage: string;
  primaryIsCutout: boolean;
  defaultFinish: FinishId;
  finishes: FinishId[];
  defaultSize: SizeLabel;
  sizes: { size: SizeLabel; price: number; scale: number }[];
  stockCount: number;
  stockStatus: 'in-stock' | 'low-stock';
  specs: { label: string; value: string }[];
  keywords: string[];
}

export interface ShowcaseStage {
  src: string;
  alt: string;
  title: string;
  sub: string;
}

export interface StoryChapter {
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  metric: string;
  metricLabel: string;
  side: 'left' | 'right';
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  spec: string;
  description: string;
  xPct: number;
  yPct: number;
  align: 'left' | 'right';
}

export interface SocialMetric {
  id: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  label: string;
  sublabel: string;
}

export const CDN_IMAGES = {
  cutout: 'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-cutout.webp',
  orderCutout:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-order-cutout.webp',
  showcaseStudio:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-studio.webp',
  showcaseRiver:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-river.webp',
  showcaseTrail:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-trail.webp',
  showcaseLake:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-lake.webp',
  thermalHot:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-thermal-hot.webp',
  thermalCold:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-thermal-cold.webp',
  bentoLid:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-bento-lid.webp',
  bentoSunny:
    'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-bento-sunny.webp',
} as const;

export const FINISH_META: Record<FinishId, FinishMeta> = {
  sage: {
    id: 'sage',
    name: 'Alpine Sage',
    shortName: 'Sage',
    dot: '#48634B',
  },
  basalt: {
    id: 'basalt',
    name: 'Basalt Black',
    shortName: 'Basalt',
    dot: '#222624',
  },
  glacier: {
    id: 'glacier',
    name: 'Glacier Silver',
    shortName: 'Glacier',
    dot: '#B4BDB8',
  },
};

export const SIZE_OPTIONS: SizeOption[] = [
  { size: '750 ml', price: 42, scale: 0.94, weight: '440 g' },
  { size: '950 ml', price: 48, scale: 1.0, weight: '520 g' },
  { size: '1.2 L', price: 54, scale: 1.06, weight: '610 g' },
];

export const SHOWCASE_STAGES: ShowcaseStage[] = [
  {
    src: CDN_IMAGES.showcaseStudio,
    alt: 'Material Flask standing on honed dark basalt slate in an architectural studio',
    title: 'Alpine Sage Matte',
    sub: 'Powder-coated 18/8 stainless steel',
  },
  {
    src: CDN_IMAGES.showcaseRiver,
    alt: 'Material Flask on a sunlit cedar picnic table beside a clear mountain river',
    title: 'Made for the Outside',
    sub: 'Zero condensation from morning trails to sunny riverbanks',
  },
  {
    src: CDN_IMAGES.showcaseTrail,
    alt: 'Material Flask resting on a sunlit granite boulder overlooking golden alpine meadows',
    title: 'Machined Steel Collar',
    sub: 'Leakproof chug lid built to take a knock',
  },
  {
    src: CDN_IMAGES.showcaseLake,
    alt: 'Material Flask on a stone lakeside dock at dusk overlooking calm alpine water',
    title: 'All-Day Carry',
    sub: 'Built to go from sunny ridge hikes to quiet evening camp',
  },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'All',
  'Flasks',
  'Editions',
  'Accessories',
];

export const PRODUCTS: Product[] = [
  {
    id: 'material-flask-950',
    name: 'Material Flask',
    subtitle: '950 ml Flagship Insulated Bottle',
    description:
      'Our benchmark double-wall 18/8 stainless steel vessel. Engineered with a radiant copper thermal shield for 24-hour cold retention and a tactile powder coat that stays completely dry in your pack.',
    category: 'Flasks',
    badge: 'Flagship',
    basePrice: 48,
    primaryImage: CDN_IMAGES.cutout,
    secondaryImage: CDN_IMAGES.showcaseStudio,
    primaryIsCutout: true,
    defaultFinish: 'sage',
    finishes: ['sage', 'basalt', 'glacier'],
    defaultSize: '950 ml',
    sizes: SIZE_OPTIONS.map(({ size, price, scale }) => ({ size, price, scale })),
    stockCount: 28,
    stockStatus: 'in-stock',
    specs: [
      { label: 'Thermal', value: '24h cold · 12h hot' },
      { label: 'Steel', value: '18/8 pro-grade double wall' },
      { label: 'Weight', value: '520 g empty' },
    ],
    keywords: ['flagship', 'bottle', 'flask', 'insulated', 'sage', '950ml', 'trail'],
  },
  {
    id: 'material-flask-750-trail',
    name: 'Trail Flask 750',
    subtitle: 'Ultralight Summit & Commute Profile',
    description:
      'Slimmer 750 ml silhouette calibrated for backpack side pockets and standard bike cages, delivering full vacuum insulation with reduced pack weight.',
    category: 'Flasks',
    badge: 'Ultralight',
    basePrice: 42,
    primaryImage: CDN_IMAGES.orderCutout,
    secondaryImage: CDN_IMAGES.showcaseTrail,
    primaryIsCutout: true,
    defaultFinish: 'basalt',
    finishes: ['basalt', 'sage', 'glacier'],
    defaultSize: '750 ml',
    sizes: SIZE_OPTIONS.map(({ size, price, scale }) => ({ size, price, scale })),
    stockCount: 14,
    stockStatus: 'in-stock',
    specs: [
      { label: 'Thermal', value: '24h cold · 12h hot' },
      { label: 'Diameter', value: '76 mm cage-ready' },
      { label: 'Weight', value: '440 g empty' },
    ],
    keywords: ['trail', '750ml', 'basalt', 'black', 'commute', 'ultralight'],
  },
  {
    id: 'material-flask-1200-basecamp',
    name: 'Basecamp Flask 1.2 L',
    subtitle: 'All-Day High-Volume Expedition Vessel',
    description:
      'Built for long ridge traverses and overnight bivouacs. Carries 1.2 liters of glacial water or backcountry pour-over without transferring metallic taste.',
    category: 'Flasks',
    badge: 'Expedition',
    basePrice: 54,
    primaryImage: CDN_IMAGES.cutout,
    secondaryImage: CDN_IMAGES.showcaseLake,
    primaryIsCutout: true,
    defaultFinish: 'glacier',
    finishes: ['glacier', 'sage', 'basalt'],
    defaultSize: '1.2 L',
    sizes: SIZE_OPTIONS.map(({ size, price, scale }) => ({ size, price, scale })),
    stockCount: 5,
    stockStatus: 'low-stock',
    specs: [
      { label: 'Thermal', value: '28h cold · 14h hot' },
      { label: 'Capacity', value: '1.2 L / 40 oz' },
      { label: 'Weight', value: '610 g empty' },
    ],
    keywords: ['basecamp', '1.2l', 'large', 'glacier', 'silver', 'expedition', 'camp'],
  },
  {
    id: 'alpine-sunrise-edition',
    name: 'Alpine Sunrise Edition',
    subtitle: 'Thermal-Tuned Camp Coffee Vessel',
    description:
      'Small-batch finish calibrated for dawn starts. Pairs our signature Alpine Sage matte body with a heat-retaining silicone gasket rated to 85°C over 12 hours.',
    category: 'Editions',
    badge: 'Limited Batch',
    basePrice: 52,
    compareAtPrice: 58,
    primaryImage: CDN_IMAGES.orderCutout,
    secondaryImage: CDN_IMAGES.thermalHot,
    primaryIsCutout: true,
    defaultFinish: 'sage',
    finishes: ['sage', 'basalt'],
    defaultSize: '950 ml',
    sizes: [
      { size: '750 ml', price: 46, scale: 0.94 },
      { size: '950 ml', price: 52, scale: 1.0 },
      { size: '1.2 L', price: 58, scale: 1.06 },
    ],
    stockCount: 3,
    stockStatus: 'low-stock',
    specs: [
      { label: 'Heat Lock', value: '85°C after 12 hours' },
      { label: 'Finish', value: 'Micro-grit Alpine Sage' },
      { label: 'Batch', value: 'Numbered 2026 run' },
    ],
    keywords: ['limited', 'sunrise', 'coffee', 'hot', 'edition', 'sage'],
  },
  {
    id: 'subzero-glacier-edition',
    name: 'Sub-Zero Glacier Edition',
    subtitle: 'Zero-Frost Alpine Winter Vessel',
    description:
      'Tested on sub-zero granite ledges to maintain 4°C crisp hydration while preventing rim freeze-lock during cold-weather ascents.',
    category: 'Editions',
    badge: 'Thermal Lab',
    basePrice: 52,
    primaryImage: CDN_IMAGES.cutout,
    secondaryImage: CDN_IMAGES.thermalCold,
    primaryIsCutout: true,
    defaultFinish: 'glacier',
    finishes: ['glacier', 'basalt', 'sage'],
    defaultSize: '950 ml',
    sizes: [
      { size: '750 ml', price: 46, scale: 0.94 },
      { size: '950 ml', price: 52, scale: 1.0 },
      { size: '1.2 L', price: 58, scale: 1.06 },
    ],
    stockCount: 9,
    stockStatus: 'in-stock',
    specs: [
      { label: 'Cold Lock', value: '4°C after 24 hours' },
      { label: 'Condensation', value: '0% exterior sweat' },
      { label: 'Warranty', value: 'Lifetime replacement' },
    ],
    keywords: ['glacier', 'winter', 'cold', 'subzero', 'edition', 'frost'],
  },
  {
    id: 'chug-lid-kit',
    name: 'Machined Chug Lid Kit',
    subtitle: 'Dual-Thread Cap + Reinforced Carry Loop',
    description:
      'Spare or upgrade leakproof chug cap featuring wide-mouth ice access, narrow-flow sip collar, and a carabiner-ready pivot carry loop. Fits every Material Flask size.',
    category: 'Accessories',
    badge: 'Bestseller',
    basePrice: 16,
    primaryImage: CDN_IMAGES.bentoLid,
    secondaryImage: CDN_IMAGES.bentoSunny,
    primaryIsCutout: false,
    defaultFinish: 'basalt',
    finishes: ['basalt', 'sage'],
    defaultSize: 'Universal',
    sizes: [{ size: 'Universal', price: 16, scale: 1.0 }],
    stockCount: 42,
    stockStatus: 'in-stock',
    specs: [
      { label: 'Compatibility', value: '750 ml, 950 ml, 1.2 L' },
      { label: 'Seal', value: 'Medical-grade silicone' },
      { label: 'Care', value: 'Top-rack dishwasher safe' },
    ],
    keywords: ['lid', 'cap', 'accessory', 'chug', 'loop', 'spare', 'leakproof'],
  },
];

export const FREE_SHIPPING_THRESHOLD = 75;
export const FLAT_SHIPPING_COST = 8;

export const PROMO_CODES: Record<string, { rate: number; label: string }> = {
  ALTITUDE15: { rate: 0.15, label: '15% Alpine Member Discount' },
  TRAIL10: { rate: 0.1, label: '10% Trail Discount' },
  FIRST20: { rate: 0.2, label: '20% First Expedition Offer' },
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    eyebrow: 'Thermal Architecture',
    title: 'Copper-lined vacuum core.',
    body: 'A microscopic interior copper foil reflects radiant heat back into the chamber, holding ice water at 4°C for 24 hours and camp coffee steaming for 12.',
    metric: '24h / 12h',
    metricLabel: 'Cold / hot thermal retention',
    side: 'left',
  },
  {
    index: '02',
    eyebrow: 'Surface Engineering',
    title: 'Zero-slip matte powder coat.',
    body: 'Baked onto 18/8 pro-grade stainless steel for a dry, mineral texture that shrugs off granite scrapes and never slips in rain or gloved hands.',
    metric: '0% Sweat',
    metricLabel: 'Dry exterior in any humidity',
    side: 'right',
  },
  {
    index: '03',
    eyebrow: 'Precision Machining',
    title: 'Dual-thread chug collar.',
    body: 'Unscrew the wide collar for glacier ice cubes and effortless cleaning, or twist the narrow chug cap for controlled, drip-free hydration on the move.',
    metric: '100%',
    metricLabel: 'Pressure-tested leakproof seal',
    side: 'left',
  },
  {
    index: '04',
    eyebrow: 'Built to Outlast',
    title: 'Backed for every summit.',
    body: 'Electropolished interior walls keep flavors crisp across years of daily carry, backed by our no-questions lifetime alpine replacement promise.',
    metric: 'Lifetime',
    metricLabel: 'Replacement warranty included',
    side: 'right',
  },
];

export const ANATOMY_HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'carry-loop',
    label: 'Reinforced Carry Loop',
    spec: 'Carabiner Rated',
    description:
      'Ergonomic pivot loop clips cleanly to alpine packs or loops over two fingers for effortless trail carry.',
    xPct: 50,
    yPct: 11,
    align: 'right',
  },
  {
    id: 'chug-cap',
    label: 'Leakproof Chug Cap',
    spec: 'Dual Silicone Gasket',
    description:
      'Precision-molded BPA-free cap with a recessed compression seal that stays dry upside down in your bag.',
    xPct: 57,
    yPct: 21,
    align: 'right',
  },
  {
    id: 'steel-collar',
    label: 'Machined 18/8 Collar',
    spec: 'Brushed Stainless',
    description:
      'CNC-finished stainless neck with rolled lip comfort and zero plastic contact against hot drinks.',
    xPct: 43,
    yPct: 29,
    align: 'left',
  },
  {
    id: 'vacuum-wall',
    label: 'Double-Wall Vacuum Core',
    spec: 'Copper Thermal Shield',
    description:
      'Evacuated dual stainless walls eliminate thermal transfer, locking in 4°C cold or 85°C heat all day.',
    xPct: 56,
    yPct: 54,
    align: 'right',
  },
  {
    id: 'powder-base',
    label: 'Tactile Powder Coat & Base',
    spec: 'Micro-Grit Matte',
    description:
      'Abrasion-resistant alpine coat paired with a quietly chamfered base engineered to resist rock dents.',
    xPct: 44,
    yPct: 82,
    align: 'left',
  },
];

export const SOCIAL_METRICS: SocialMetric[] = [
  {
    id: 'explorers',
    value: 48500,
    suffix: '+',
    label: 'Trail-Tested Explorers',
    sublabel: 'Carried across 60+ countries',
  },
  {
    id: 'rating',
    value: 4.9,
    decimals: 1,
    suffix: ' ★',
    label: 'Verified Rating',
    sublabel: 'From 3,400+ field reviews',
  },
  {
    id: 'dispatch',
    value: 24,
    suffix: 'h',
    label: 'Express Dispatch',
    sublabel: 'Free shipping over $75',
  },
  {
    id: 'reliability',
    value: 99.4,
    decimals: 1,
    suffix: '%',
    label: 'Leakproof Reliability',
    sublabel: 'Backed by lifetime warranty',
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

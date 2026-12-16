export type PaintCategory = 'oem' | 'pts' | 'wrap';

export type FinishType =
  | 'solid'
  | 'metallic'
  | 'pearl'
  | 'satin'
  | 'matte'
  | 'gloss-wrap'
  | 'chameleon'
  | 'carbon';

export interface PaintOption {
  id: string;
  name: string;
  code: string;
  category: PaintCategory;
  finish: FinishType;
  finishLabel: string;
  hex: string;
  highlightHex: string;
  deepHex: string;
  secondaryShiftHex?: string;
  priceMyr: number;
  isNew?: boolean;
  story: string;
}

export type RimCategory = 'all' | 'downloads-rim' | 'raxer' | 'jdm' | 'oem';

export type RimArchType =
  | 'axia-oem'
  | 'raxer-hr5'
  | 'raxer-nex10'
  | 'kuracing-vmesh'
  | 'bbs-561065'
  | 'rx-297'
  | 'rx-114'
  | 'rx-vs01-hb'
  | 'rx-vs01-mbur'
  | 'raxer-rp10x'
  | 'raxer-sr55x'
  | 'raxer-gp1k'
  | 'raxer-sf1'
  | 'raxer-neo05'
  | 'volk-te37-sonic'
  | 'volk-te37-sl'
  | 'volk-ce28n'
  | 'enkei-rpf1'
  | 'work-meister-s1'
  | 'spoon-sw388';

export type PcdPattern = '4x100' | '4x114.3' | '8H100/114.3' | '5x100' | '5x114.3';

export interface RimModel {
  id: string;
  name: string;
  brand: string;
  series: string;
  categories: RimCategory[];
  archType: RimArchType;
  photoSlug?: string; // local image from C:\Users\MY ACER\Downloads\RIM
  defaultInch: 14 | 15 | 16 | 17;
  defaultWidthJ: number;
  defaultEt: number;
  defaultPcd: PcdPattern;
  availableInches: (14 | 15 | 16 | 17)[];
  spokeColor: string;
  spokeHighlight: string;
  spokeShadow: string;
  lipColor: string;
  undercutColor?: string;
  machinedFace?: boolean;
  capText: string;
  capAccent: string;
  lipText?: string;
  spokeDecalColor?: string;
  spokeDecalText?: string;
  weightKg: number;
  priceMyr: number;
  specBadge: string;
}

export type CaliperArchType =
  | 'oem-sliding'
  | 'brembo-4pot'
  | 'brembo-6pot'
  | 'ap-radical'
  | 'endless-6pot'
  | 'porsche-pccb';

export interface BrakeCaliperOption {
  id: string;
  name: string;
  brand: string;
  pistons: string;
  archType: CaliperArchType;
  defaultColor: string;
  logoText: string;
  logoColor: string;
  rearDiscConversion: boolean;
  minRecommendedInch: number;
  priceMyr: number;
  description: string;
}

export type RotorPatternType =
  | 'oem-smooth'
  | 'cross-drilled'
  | 'slotted'
  | 'drilled-slotted'
  | 'ap-jhook'
  | 'carbon-ceramic';

export interface BrakeRotorOption {
  id: string;
  name: string;
  pattern: RotorPatternType;
  hatColor: string;
  floatingBobbins: boolean;
  priceMyr: number;
  description: string;
}

export interface CaliperColorSwatch {
  id: string;
  name: string;
  hex: string; // 'default' uses caliper's signature finish
  textHex: string;
}

/**
 * Official Perodua Malaysia Axia 2025 AV (D74A / DNGA Platform) Specifications
 * Source: perodua.com.my official brochure
 */
export const AXIA_OFFICIAL_SPECS = {
  modelName: 'Perodua Axia 2025 1.0L AV (D74A)',
  platform: 'DNGA (Daihatsu New Global Architecture)',
  engine: '1KR-VE 1.0L DOHC 12V VVT-i (67 hp / 91 Nm)',
  transmission: 'D-CVT (Dual Mode CVT)',
  lengthMm: 3760,
  widthMm: 1665,
  heightMm: 1505,
  wheelbaseMm: 2525,
  frontTrackMm: 1465,
  rearTrackMm: 1460,
  groundClearanceMm: 150,
  frontAxleX: 670, // 670 mm front overhang
  rearAxleX: 3195, // 670 + 2525 = 3195 mm (565 mm rear overhang)
  oemTyreSpec: '175/65 R14',
  oemRimSpec: '14" × 5.0J ET40 4×100',
  oemTyreOuterDiameterMm: 583.1,
} as const;

export const PAINT_OPTIONS: PaintOption[] = [
  // === PERODUA OEM FACTORY COLOURS ===
  {
    id: 'oem-ivory-white',
    name: 'Ivory White',
    code: 'W09 · Video Spec',
    category: 'oem',
    finish: 'solid',
    finishLabel: 'OEM Solid Gloss Paint',
    hex: '#F2EFE8',
    highlightHex: '#FFFFFF',
    deepHex: '#C6C1B5',
    priceMyr: 0,
    story: 'Reference walkaround video specification (DFD 8398) — warm ceramic Perodua Ivory White solid clearcoat paired with contrasting carbon & gloss-black aero accents.',
  },
  {
    id: 'oem-coral-blue',
    name: 'Coral Blue',
    code: 'B87 · AV Hero',
    category: 'oem',
    finish: 'metallic',
    finishLabel: 'OEM Metallic Clearcoat',
    hex: '#3689D9',
    highlightHex: '#7CC6FF',
    deepHex: '#16467A',
    priceMyr: 0,
    story: 'Official Perodua Axia 2025 AV brochure launch hero metallic blue, formulated to highlight the sculpted DNGA shoulder crease and flared arches.',
  },
  {
    id: 'oem-granite-grey',
    name: 'Granite Grey',
    code: 'S43 · OEM',
    category: 'oem',
    finish: 'metallic',
    finishLabel: 'OEM Metallic Clearcoat',
    hex: '#4C5259',
    highlightHex: '#8A939E',
    deepHex: '#23272C',
    priceMyr: 0,
    story: 'Deep liquid gunmetal metallic from Perodua Malaysia, giving the 2025 Axia AV an understated European hot-hatch presence.',
  },
  {
    id: 'oem-lava-red',
    name: 'Lava Red',
    code: 'R69 · OEM',
    category: 'oem',
    finish: 'metallic',
    finishLabel: 'OEM Metallic Clearcoat',
    hex: '#AC1A26',
    highlightHex: '#F55360',
    deepHex: '#52070D',
    priceMyr: 0,
    story: 'High-chroma ruby metallic flake clearcoat officially offered on the Perodua Axia AV flagship.',
  },
  {
    id: 'oem-glittering-silver',
    name: 'Glittering Silver',
    code: 'S28 · OEM',
    category: 'oem',
    finish: 'metallic',
    finishLabel: 'OEM Metallic Clearcoat',
    hex: '#B8BEC5',
    highlightHex: '#F3F6FA',
    deepHex: '#697078',
    priceMyr: 0,
    story: 'Crisp fine-grain aluminum metallic silver engineered to accentuate crisp panel shutlines and aero lip contrasts.',
  },

  // === PORSCHE PAINT TO SAMPLE (PTS) INSPIRED SPRAY PAINTS ===
  {
    id: 'pts-mintgruen',
    name: 'Mintgruen',
    code: '22R · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Paint to Sample Gloss',
    hex: '#5ADBA6',
    highlightHex: '#A6F9D5',
    deepHex: '#1F8059',
    priceMyr: 4800,
    isNew: true,
    story: 'Iconic early-1990s Porsche 964/992 Paint-to-Sample Mint Green (22R) — vivid pastel turquoise-mint gloss with razor-sharp studio specular reflections.',
  },
  {
    id: 'pts-rubystar-neo',
    name: 'Rubystar Neo',
    code: 'N2 · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Paint to Sample Gloss',
    hex: '#BD1E68',
    highlightHex: '#FA6EAF',
    deepHex: '#5E0830',
    priceMyr: 4800,
    isNew: true,
    story: 'Modern reinterpretation of the legendary 964 Carrera RS Rubystone Red — electrifying magenta-berry high-solid clearcoat.',
  },
  {
    id: 'pts-shark-blue',
    name: 'Shark Blue',
    code: 'D7 · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche GT Motorsport Gloss',
    hex: '#0E76BD',
    highlightHex: '#59B8F7',
    deepHex: '#053B63',
    priceMyr: 4600,
    story: 'Made famous by the 992 GT3 — pure high-saturation azure blue delivering maximum contrast with red or yellow monoblock brake calipers.',
  },
  {
    id: 'pts-shade-green',
    name: 'Shade Green',
    code: 'G0 · PTS',
    category: 'pts',
    finish: 'metallic',
    finishLabel: 'Porsche PTS Metallic',
    hex: '#6B827B',
    highlightHex: '#ABC2BB',
    deepHex: '#33423E',
    priceMyr: 5200,
    isNew: true,
    story: 'Contemporary 992 S/T & Dakar metallic sage-silver green with subtle silver-teal flake shift under studio softboxes.',
  },
  {
    id: 'pts-oak-green-neo',
    name: 'Oak Green Neo',
    code: 'N4 · PTS',
    category: 'pts',
    finish: 'metallic',
    finishLabel: 'Porsche PTS Metallic',
    hex: '#1D4A36',
    highlightHex: '#529476',
    deepHex: '#0A2116',
    priceMyr: 5200,
    isNew: true,
    story: 'Heritage Porsche emerald metallic loaded with warm gold-green metallic mica over a deep forest base.',
  },
  {
    id: 'pts-crayon',
    name: 'Crayon / Chalk',
    code: '3H · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Special Solid Paint',
    hex: '#C8C6C0',
    highlightHex: '#F0EFEA',
    deepHex: '#7E7D78',
    priceMyr: 4500,
    story: 'Warm architectural stone-grey non-metallic clearcoat that pairs effortlessly with Matte Gunmetal Raxer & forged bronze JDM rims.',
  },
  {
    id: 'pts-racing-yellow',
    name: 'Racing Yellow',
    code: '1S · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Motorsport Gloss',
    hex: '#F2C411',
    highlightHex: '#FFF17A',
    deepHex: '#997700',
    priceMyr: 4500,
    story: 'High-visibility Weissach motorsport yellow clearcoat built to showcase carbon aero canards, GT wing, and PCCB brakes.',
  },
  {
    id: 'pts-guards-red',
    name: 'Guards Red',
    code: '84A · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Heritage Solid',
    hex: '#D4191B',
    highlightHex: '#FF6363',
    deepHex: '#6E0607',
    priceMyr: 4500,
    story: 'Classic Porsche Indischrot — timeless warm scarlet motorsport gloss.',
  },
  {
    id: 'pts-viola-metallic',
    name: 'Viola Metallic',
    code: '3AE · PTS',
    category: 'pts',
    finish: 'pearl',
    finishLabel: 'Porsche PTS Pearl Metallic',
    hex: '#4D295E',
    highlightHex: '#935FAD',
    deepHex: '#200D2B',
    priceMyr: 5400,
    story: 'Rare 30th Anniversary 964 Jubilee deep royal amethyst pearl metallic.',
  },
  {
    id: 'pts-gulf-blue',
    name: 'Gulf Blue',
    code: '328 · PTS',
    category: 'pts',
    finish: 'solid',
    finishLabel: 'Porsche Heritage Solid',
    hex: '#7AB4E3',
    highlightHex: '#BCE2FF',
    deepHex: '#396991',
    priceMyr: 4800,
    story: 'Le Mans 917 livery powder-sky blue solid gloss.',
  },
  {
    id: 'pts-gt-silver',
    name: 'GT Silver',
    code: 'M7Z · PTS',
    category: 'pts',
    finish: 'metallic',
    finishLabel: 'Porsche Liquid Metallic',
    hex: '#A6ACB2',
    highlightHex: '#E9EEF2',
    deepHex: '#585E64',
    priceMyr: 4900,
    story: 'Introduced on the Carrera GT supercar — liquid mercury silver with deep gunmetal contour falloff.',
  },

  // === FULL BODY VINYL WRAPPING (贴膜) ===
  {
    id: 'wrap-satin-dark-grey',
    name: 'Satin Dark Grey',
    code: '3M · S261',
    category: 'wrap',
    finish: 'satin',
    finishLabel: '3M 2080 Satin Vinyl Wrap',
    hex: '#4A4F56',
    highlightHex: '#7A818B',
    deepHex: '#25282C',
    priceMyr: 2800,
    story: 'Silky low-sheen 3M 2080 cast vinyl wrap that diffuses harsh reflections into smooth sculpted sheet-metal gradients.',
  },
  {
    id: 'wrap-matte-stealth-black',
    name: 'Stealth Matte Black',
    code: 'AVERY · SW900',
    category: 'wrap',
    finish: 'matte',
    finishLabel: 'Avery Supreme Matte Wrap',
    hex: '#23262A',
    highlightHex: '#464B53',
    deepHex: '#101215',
    priceMyr: 2900,
    story: 'Ultra-flat stealth fighter matte black vinyl wrap creating dramatic contrast with bright red Brembo calipers and machined rims.',
  },
  {
    id: 'wrap-nardo-grey',
    name: 'Super Gloss Nardo',
    code: 'INOZETEK · SG715',
    category: 'wrap',
    finish: 'gloss-wrap',
    finishLabel: 'Inozetek Super Gloss Wrap',
    hex: '#7C8288',
    highlightHex: '#B6BDC4',
    deepHex: '#45494E',
    priceMyr: 3400,
    story: 'PET-liner mirror-flat Inozetek Super Gloss Nardo Grey wrap with zero orange-peel distortion.',
  },
  {
    id: 'wrap-satin-emerald',
    name: 'Frozen Emerald',
    code: 'TECKWRAP · VCH410',
    category: 'wrap',
    finish: 'satin',
    finishLabel: 'TeckWrap Satin Chrome Wrap',
    hex: '#1B6E53',
    highlightHex: '#50B392',
    deepHex: '#0B3627',
    priceMyr: 3200,
    isNew: true,
    story: 'Anodized satin-metallic emerald green wrap that glows across wheel arch blisters and door creases.',
  },
  {
    id: 'wrap-psychedelic-flip',
    name: 'Satin Flip Psychedelic',
    code: '3M · SP281',
    category: 'wrap',
    finish: 'chameleon',
    finishLabel: '3M Color-Shift Chameleon Wrap',
    hex: '#2F799E',
    highlightHex: '#79F2D4',
    deepHex: '#241B4B',
    secondaryShiftHex: '#B8398E',
    priceMyr: 3900,
    isNew: true,
    story: 'Multi-layer optical prism vinyl wrap transitioning dynamically across teal, electric cyan, violet, and magenta.',
  },
  {
    id: 'wrap-midnight-purple',
    name: 'Midnight Purple III',
    code: 'INOZETEK · MP3',
    category: 'wrap',
    finish: 'chameleon',
    finishLabel: 'Iridescent Color-Shift Wrap',
    hex: '#381C5C',
    highlightHex: '#8A5CF0',
    deepHex: '#150826',
    secondaryShiftHex: '#9C411E',
    priceMyr: 4100,
    story: 'JDM icon R34 GT-R inspired deep purple-to-copper-gold iridescent shift wrap.',
  },
  {
    id: 'wrap-satin-rose-gold',
    name: 'Satin Champagne Rose',
    code: 'AVERY · SP942',
    category: 'wrap',
    finish: 'satin',
    finishLabel: 'Avery Satin Pearl Wrap',
    hex: '#B87C84',
    highlightHex: '#EBB6BD',
    deepHex: '#663D43',
    priceMyr: 3100,
    story: 'Refined satin metallic rose-champagne wrap popular in Malaysian show-stance Axia builds.',
  },
  {
    id: 'wrap-full-carbon',
    name: '3K Twill Carbon Wrap',
    code: '3M · CFS12',
    category: 'wrap',
    finish: 'carbon',
    finishLabel: 'Textured Carbon Fiber Wrap',
    hex: '#282B30',
    highlightHex: '#5C626B',
    deepHex: '#121417',
    priceMyr: 3600,
    story: 'Full-body directional 2×2 twill weave carbon fiber wrap for an extreme time-attack aesthetic.',
  },
];

/**
 * Complete Rim Catalog:
 * Includes ALL 8 local photos from C:\Users\MY ACER\Downloads\RIM,
 * Official Raxer Malaysia lineup (raxerwheel.com), JDM Legends (TE37, CE28N, RPF1, Meister, SW388), and Perodua 2025 AV OEM.
 */
export const RIM_CATALOG: RimModel[] = [
  // === ALL 8 RIMS FROM C:\Users\MY ACER\Downloads\RIM ===
  {
    id: 'raxer-hr5-mgm',
    name: 'Raxer HR5 (MGM)',
    brand: 'Raxer Wheels',
    series: 'Performance Cast · RIM Folder',
    categories: ['downloads-rim', 'raxer'],
    archType: 'raxer-hr5',
    photoSlug: 'rims/raxer-hr5-mgm.jpg',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#5B6066',
    spokeHighlight: '#969EA8',
    spokeShadow: '#26292D',
    lipColor: '#696F76',
    capText: 'R',
    capAccent: '#E5E7EB',
    lipText: 'RAXER',
    weightKg: 5.4,
    priceMyr: 1680,
    specBadge: '15×7.0JJ ET35 4H100 · Matt Gun Metal',
  },
  {
    id: 'raxer-nex10-mgm',
    name: 'Raxer NEX10 (MGM)',
    brand: 'Raxer Wheels',
    series: 'Step-Spoke · RIM Folder',
    categories: ['downloads-rim', 'raxer'],
    archType: 'raxer-nex10',
    photoSlug: 'rims/raxer-nex10-mgm.jpg',
    defaultInch: 17,
    defaultWidthJ: 7.5,
    defaultEt: 38,
    defaultPcd: '8H100/114.3',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#5E6268',
    spokeHighlight: '#9BA0A8',
    spokeShadow: '#282A2E',
    lipColor: '#E5E9EF',
    capText: 'R',
    capAccent: '#FFFFFF',
    lipText: 'RAXER',
    weightKg: 7.1,
    priceMyr: 2380,
    specBadge: '17×7.5JJ ET38 8H100/114.3 · Machined Lip',
  },
  {
    id: 'bbs-561065-hgm',
    name: 'BBS 561065 Flow Form',
    brand: 'BBS Style',
    series: 'Flow Form · RIM Folder',
    categories: ['downloads-rim', 'jdm'],
    archType: 'bbs-561065',
    photoSlug: 'rims/bbs-561065-hgm.jpg',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 40,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#585D63',
    spokeHighlight: '#AEB6C0',
    spokeShadow: '#212428',
    lipColor: '#6D737B',
    capText: 'BBS',
    capAccent: '#D4AF37',
    lipText: 'FLOW FORM',
    weightKg: 5.3,
    priceMyr: 1750,
    specBadge: '15×6.5J ET40 4H100 · Hyper Gunmetal',
  },
  {
    id: 'rx-297-gbm',
    name: 'RX Racing RX-297 (GB+M)',
    brand: 'RX Racing',
    series: 'Gear Forged · RIM Folder',
    categories: ['downloads-rim'],
    archType: 'rx-297',
    photoSlug: 'rims/rx-297-gbm.jpg',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#1B1D21',
    spokeHighlight: '#E6ECF2',
    spokeShadow: '#0A0B0D',
    lipColor: '#17191C',
    machinedFace: true,
    capText: 'GEAR',
    capAccent: '#D4AF37',
    lipText: 'GEAR · RACING · FORGED · SERIES',
    weightKg: 5.2,
    priceMyr: 1690,
    specBadge: '15×7.0J ET35 4H100 CB73.1 · Flow Formed',
  },
  {
    id: 'rx-114-dgm',
    name: 'RX Racing RX-114 (DGM)',
    brand: 'RX Racing',
    series: 'Pocket Mesh · RIM Folder',
    categories: ['downloads-rim'],
    archType: 'rx-114',
    photoSlug: 'rims/rx-114-dgm.jpg',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 38,
    defaultPcd: '8H100/114.3',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#63686E',
    spokeHighlight: '#A7B0BA',
    spokeShadow: '#2A2E33',
    lipColor: '#757B82',
    capText: 'RX',
    capAccent: '#EF4444',
    weightKg: 5.6,
    priceMyr: 1580,
    specBadge: '15×6.5 / 16×7 ET38 8H100-114.3 · Dark Gunmetal',
  },
  {
    id: 'rx-vs01-hb',
    name: 'RX Racing RX-VS01 (HB)',
    brand: 'RX Racing',
    series: 'Braced Y-Mesh · RIM Folder',
    categories: ['downloads-rim'],
    archType: 'rx-vs01-hb',
    photoSlug: 'rims/rx-vs01-hb.jpg',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 40,
    defaultPcd: '8H100/114.3',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#565957',
    spokeHighlight: '#B8BEB9',
    spokeShadow: '#1F2120',
    lipColor: '#6A6E6B',
    capText: 'RX',
    capAccent: '#EF4444',
    weightKg: 5.5,
    priceMyr: 1620,
    specBadge: '15×6.5J ET40 8H100/114.3 · Hyper Black',
  },
  {
    id: 'rx-vs01-mbur',
    name: 'RX Racing RX-VS01 (MB+U+R)',
    brand: 'RX Racing',
    series: 'Red Undercut · RIM Folder',
    categories: ['downloads-rim'],
    archType: 'rx-vs01-mbur',
    photoSlug: 'rims/rx-vs01-mbur.jpg',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 40,
    defaultPcd: '8H100/114.3',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#17191C',
    spokeHighlight: '#EBF0F5',
    spokeShadow: '#090A0C',
    lipColor: '#1B1E22',
    undercutColor: '#C81922',
    machinedFace: true,
    capText: 'RX',
    capAccent: '#EF4444',
    weightKg: 5.5,
    priceMyr: 1720,
    specBadge: '15×6.5J ET40 8H100/114.3 · Machined + Red Undercut',
  },
  {
    id: 'kuracing-vmesh-hs',
    name: 'KU Racing V-Mesh (HS)',
    brand: 'KU Racing',
    series: 'Diamond Mesh · RIM Folder',
    categories: ['downloads-rim'],
    archType: 'kuracing-vmesh',
    photoSlug: 'rims/kuracing-vmesh-hs.jpg',
    defaultInch: 16,
    defaultWidthJ: 7.0,
    defaultEt: 38,
    defaultPcd: '8H100/114.3',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#AFB6BF',
    spokeHighlight: '#F7FAFC',
    spokeShadow: '#4F565E',
    lipColor: '#CFD6DF',
    capText: 'V',
    capAccent: '#E2E8F0',
    lipText: 'KURACING',
    weightKg: 6.4,
    priceMyr: 1950,
    specBadge: '16×7.0J ET38 8H100/114.3 · Hyper Silver',
  },

  // === RAXER WHEELS OFFICIAL CATALOG (raxerwheel.com) ===
  {
    id: 'raxer-rp10x',
    name: 'Raxer RP10X Flow Form',
    brand: 'Raxer Wheels',
    series: 'Flow Forming Flagship',
    categories: ['raxer'],
    archType: 'raxer-rp10x',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [15, 16, 17],
    spokeColor: '#43484F',
    spokeHighlight: '#858E99',
    spokeShadow: '#1D2024',
    lipColor: '#525860',
    undercutColor: '#2E77D0',
    capText: 'R',
    capAccent: '#38BDF8',
    lipText: 'RAXER · FLOW FORMING',
    weightKg: 5.1,
    priceMyr: 2150,
    specBadge: 'Tengku Djan × Mcclubz · Knurled Bead 5.1kg',
  },
  {
    id: 'raxer-sr55x',
    name: 'Raxer SR55X Flow Form',
    brand: 'Raxer Wheels',
    series: 'Flow Forming Series',
    categories: ['raxer'],
    archType: 'raxer-sr55x',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 38,
    defaultPcd: '4x100',
    availableInches: [15, 16, 17],
    spokeColor: '#2B2E33',
    spokeHighlight: '#686F7A',
    spokeShadow: '#121417',
    lipColor: '#3A3E45',
    capText: 'R',
    capAccent: '#F59E0B',
    lipText: 'RAXER · SR55X',
    weightKg: 5.2,
    priceMyr: 2080,
    specBadge: '15×7.0J ET38 4×100 · Satin Track Black',
  },
  {
    id: 'raxer-gp1k',
    name: 'Raxer GP1K G-Spec',
    brand: 'Raxer Wheels',
    series: 'G-Spec Flow Forming',
    categories: ['raxer'],
    archType: 'raxer-gp1k',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [15, 16, 17],
    spokeColor: '#7A6248',
    spokeHighlight: '#B89874',
    spokeShadow: '#3A2C1E',
    lipColor: '#8C7154',
    capText: 'R',
    capAccent: '#FDE68A',
    lipText: 'RAXER · G-SPEC',
    weightKg: 5.0,
    priceMyr: 2100,
    specBadge: '15×7.0J ET35 4×100 · Satin Bronze',
  },
  {
    id: 'raxer-sf1',
    name: 'Raxer SF1 Tarmac',
    brand: 'Raxer Wheels',
    series: 'Performance Cast',
    categories: ['raxer'],
    archType: 'raxer-sf1',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 38,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16],
    spokeColor: '#E5E8EC',
    spokeHighlight: '#FFFFFF',
    spokeShadow: '#949CA6',
    lipColor: '#F1F5F9',
    capText: 'R',
    capAccent: '#EF4444',
    lipText: 'RAXER',
    weightKg: 5.7,
    priceMyr: 1550,
    specBadge: '15×6.5J ET38 4×100 · Pearl Rally White',
  },
  {
    id: 'raxer-neo05',
    name: 'Raxer NEO05 Deep Star',
    brand: 'Raxer Wheels',
    series: 'Performance Cast',
    categories: ['raxer'],
    archType: 'raxer-neo05',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16],
    spokeColor: '#25282C',
    spokeHighlight: '#676E78',
    spokeShadow: '#0F1114',
    lipColor: '#D8DFE8',
    capText: 'R',
    capAccent: '#FFFFFF',
    weightKg: 5.8,
    priceMyr: 1590,
    specBadge: '15×7.0J ET35 4×100 · Gloss Black + Polished Lip',
  },

  // === JDM LEGENDS (TE37, CE28N, RPF1, MEISTER S1, SPOON) ===
  {
    id: 'volk-te37-sonic',
    name: 'Volk Racing TE37 Sonic',
    brand: 'RAYS Engineering',
    series: 'Forged 1-Piece JDM Icon',
    categories: ['jdm'],
    archType: 'volk-te37-sonic',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#7B5E3F',
    spokeHighlight: '#BA9368',
    spokeShadow: '#3D2C1A',
    lipColor: '#8B6B49',
    capText: 'RAYS',
    capAccent: '#1D4ED8',
    spokeDecalColor: '#1D4ED8',
    spokeDecalText: 'VOLK',
    weightKg: 4.6,
    priceMyr: 8400,
    specBadge: 'Forged Monoblock · Rays Blast Bronze',
  },
  {
    id: 'volk-te37-sl',
    name: 'Volk Racing TE37 Saga SL',
    brand: 'RAYS Engineering',
    series: 'Super Lap Forged',
    categories: ['jdm'],
    archType: 'volk-te37-sl',
    defaultInch: 16,
    defaultWidthJ: 7.5,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [15, 16, 17],
    spokeColor: '#484C52',
    spokeHighlight: '#88909B',
    spokeShadow: '#1E2024',
    lipColor: '#DCE2EA',
    capText: 'RAYS',
    capAccent: '#DC2626',
    spokeDecalColor: '#DC2626',
    spokeDecalText: 'TE37 SL',
    weightKg: 5.1,
    priceMyr: 9200,
    specBadge: 'Super Lap Pressed Graphite · Red Spoke Decal',
  },
  {
    id: 'volk-ce28n',
    name: 'Volk Racing CE28N',
    brand: 'RAYS Engineering',
    series: 'Ultra-Light 10-Spoke Forged',
    categories: ['jdm'],
    archType: 'volk-ce28n',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 38,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#8A6C46',
    spokeHighlight: '#C9A474',
    spokeShadow: '#44321D',
    lipColor: '#B8976C',
    capText: 'RAYS',
    capAccent: '#F59E0B',
    weightKg: 4.4,
    priceMyr: 8600,
    specBadge: 'Forged 4.4kg · Championship Bronze',
  },
  {
    id: 'enkei-rpf1',
    name: 'Enkei RPF1 Racing',
    brand: 'Enkei Japan',
    series: 'MAT Technology F1 Twin-Spoke',
    categories: ['jdm'],
    archType: 'enkei-rpf1',
    defaultInch: 15,
    defaultWidthJ: 7.0,
    defaultEt: 35,
    defaultPcd: '4x100',
    availableInches: [14, 15, 16, 17],
    spokeColor: '#BCC3CC',
    spokeHighlight: '#F8FAFC',
    spokeShadow: '#5F6770',
    lipColor: '#D6DCE5',
    capText: 'ENKEI',
    capAccent: '#DC2626',
    lipText: 'ENKEI · RPF1',
    weightKg: 4.5,
    priceMyr: 3850,
    specBadge: 'MAT Spun · Formula Silver 4.5kg',
  },
  {
    id: 'work-meister-s1',
    name: 'Work Meister S1 2P',
    brand: 'WORK Wheels Japan',
    series: '2-Piece Step-Lip Stance',
    categories: ['jdm'],
    archType: 'work-meister-s1',
    defaultInch: 16,
    defaultWidthJ: 7.5,
    defaultEt: 28,
    defaultPcd: '4x100',
    availableInches: [15, 16, 17],
    spokeColor: '#2B2E34',
    spokeHighlight: '#747C87',
    spokeShadow: '#121417',
    lipColor: '#EDF2F7',
    capText: 'WORK',
    capAccent: '#F59E0B',
    weightKg: 6.8,
    priceMyr: 6800,
    specBadge: 'Deep Step-Lip · Pierced Gold Assembly Bolts',
  },
  {
    id: 'spoon-sw388',
    name: 'Spoon Sports SW388',
    brand: 'Spoon Sports',
    series: 'Desmond Regamaster Forged',
    categories: ['jdm'],
    archType: 'spoon-sw388',
    defaultInch: 15,
    defaultWidthJ: 6.5,
    defaultEt: 38,
    defaultPcd: '4x100',
    availableInches: [15, 16],
    spokeColor: '#22252A',
    spokeHighlight: '#505661',
    spokeShadow: '#0C0D10',
    lipColor: '#282C32',
    capText: 'SPOON',
    capAccent: '#2563EB',
    weightKg: 3.9,
    priceMyr: 7900,
    specBadge: 'Ultra-Light 3.9kg · Satin Anodized Black',
  },

  // === PERODUA FACTORY OEM (FROM VIDEO DFD 8398) ===
  {
    id: 'axia-av-oem',
    name: 'Perodua Axia 2025 AV OEM',
    brand: 'Perodua Genuine',
    series: 'Factory 14" Split-Spoke · Video Spec',
    categories: ['oem'],
    archType: 'axia-oem',
    defaultInch: 14,
    defaultWidthJ: 5.0,
    defaultEt: 40,
    defaultPcd: '4x100',
    availableInches: [14, 15],
    spokeColor: '#B8C0C9',
    spokeHighlight: '#F4F7FA',
    spokeShadow: '#5D6570',
    lipColor: '#CBD2DA',
    capText: 'P2',
    capAccent: '#94A3B8',
    weightKg: 6.1,
    priceMyr: 0,
    specBadge: '14×5.0J ET40 4×100 · Toyo Proxes CR1 175/65R14',
  },
];

export const WHEEL_FINISH_OVERRIDES = [
  { id: 'default', name: 'Original Finish', hex: null, highlight: null, shadow: null },
  { id: 'satin-black', name: 'Satin Black', hex: '#23262B', highlight: '#5A616C', shadow: '#0D0E11' },
  { id: 'matt-gunmetal', name: 'Matt Gun Metal', hex: '#575C63', highlight: '#99A1AC', shadow: '#24272B' },
  { id: 'hyper-silver', name: 'Hyper Liquid Silver', hex: '#B9C1CA', highlight: '#FFFFFF', shadow: '#5B626B' },
  { id: 'rays-bronze', name: 'Anodized Rays Bronze', hex: '#7D5F3F', highlight: '#BF976B', shadow: '#3B2B1A' },
  { id: 'weissach-gold', name: 'Porsche Neodyme Gold', hex: '#B89B5E', highlight: '#F4DCA2', shadow: '#614E27' },
  { id: 'pearl-white', name: 'Tarmac Pearl White', hex: '#EAECEF', highlight: '#FFFFFF', shadow: '#949BA4' },
  { id: 'mag-blue', name: 'Forged Mag Blue', hex: '#1E3F73', highlight: '#5785CC', shadow: '#0B1A33' },
] as const;

export const BRAKE_CALIPERS: BrakeCaliperOption[] = [
  {
    id: 'brembo-gt-4pot',
    name: 'Brembo GT 4-Pot Monoblock',
    brand: 'Brembo S.p.A.',
    pistons: 'Front 4-Piston / Rear 2-Piston Disc',
    archType: 'brembo-4pot',
    defaultColor: '#DC1A22',
    logoText: 'brembo',
    logoColor: '#FFFFFF',
    rearDiscConversion: true,
    minRecommendedInch: 15,
    priceMyr: 4850,
    description: 'Signature Brembo Rosso Red opposed 4-piston monoblock with external fluid crossover bridge, stainless pad pins, anti-rattle spring clip & rear disc conversion.',
  },
  {
    id: 'brembo-gts-6pot',
    name: 'Brembo GT-S 6-Pot Big Brake Kit',
    brand: 'Brembo Racing',
    pistons: 'Front 6-Piston / Rear 4-Piston BBK',
    archType: 'brembo-6pot',
    defaultColor: '#DC1A22',
    logoText: 'brembo',
    logoColor: '#FFFFFF',
    rearDiscConversion: true,
    minRecommendedInch: 16,
    priceMyr: 8200,
    description: 'Full-sweep 6-piston endurance monoblock filling the inner wheel barrel with triple structural bridges, visible piston caps, and high-contrast racing script.',
  },
  {
    id: 'ap-racing-radical',
    name: 'AP Racing Pro 5000R Radi-CAL',
    brand: 'AP Racing Coventry',
    pistons: 'Front 6-Piston Asymmetric Forged',
    archType: 'ap-radical',
    defaultColor: '#3D4249',
    logoText: 'AP RACING',
    logoColor: '#FACC15',
    rearDiscConversion: true,
    minRecommendedInch: 15,
    priceMyr: 7600,
    description: 'Iconic open-window asymmetric Radi-CAL forged motorsport webbing with exposed titanium bridge bolts and yellow AP Racing lettering.',
  },
  {
    id: 'endless-6pot',
    name: 'Endless Forged 6-Pot Compact',
    brand: 'Endless Advance Japan',
    pistons: 'Front 6-Piston / Rear 2-Piston',
    archType: 'endless-6pot',
    defaultColor: '#0068B7',
    logoText: 'ENDLESS',
    logoColor: '#F8FAFC',
    rearDiscConversion: true,
    minRecommendedInch: 15,
    priceMyr: 7900,
    description: 'CNC-machined Japanese forged aluminum monoblock in signature Anodized Endless Racing Blue with recessed lightening pockets.',
  },
  {
    id: 'porsche-pccb',
    name: 'Porsche Exclusive PCCB 6-Pot',
    brand: 'Porsche Exclusive',
    pistons: 'Front 6-Piston / Rear 4-Piston Ceramic',
    archType: 'porsche-pccb',
    defaultColor: '#F2C300',
    logoText: 'PORSCHE',
    logoColor: '#111317',
    rearDiscConversion: true,
    minRecommendedInch: 16,
    priceMyr: 11500,
    description: 'Porsche Configurator inspired Speed Yellow / Acid Green monoblock architecture spanning the rotor arc.',
  },
  {
    id: 'oem-sliding',
    name: 'Perodua Axia AV OEM Brakes',
    brand: 'Perodua Genuine',
    pistons: 'Front 1-Pot Sliding Disc / Rear Drum',
    archType: 'oem-sliding',
    defaultColor: '#AEB6C0',
    logoText: '',
    logoColor: '#334155',
    rearDiscConversion: false,
    minRecommendedInch: 14,
    priceMyr: 0,
    description: 'Factory Perodua Axia 2025 AV front cast-silver single-piston ventilated disc caliper paired with OEM matte-black rear brake drum.',
  },
];

export const CALIPER_COLORS: CaliperColorSwatch[] = [
  { id: 'signature', name: 'Brand Signature', hex: 'default', textHex: 'default' },
  { id: 'brembo-red', name: 'Brembo Rosso Red', hex: '#DC1A22', textHex: '#FFFFFF' },
  { id: 'speed-yellow', name: 'Porsche Speed Yellow', hex: '#F2C300', textHex: '#111317' },
  { id: 'acid-green', name: 'Porsche Acid Green', hex: '#A4DE02', textHex: '#111317' },
  { id: 'endless-blue', name: 'Endless Anodized Blue', hex: '#0068B7', textHex: '#FFFFFF' },
  { id: 'brembo-gold', name: 'GT3 Anodized Gold', hex: '#C6923A', textHex: '#111317' },
  { id: 'gloss-black', name: 'Porsche High-Gloss Black', hex: '#1B1E23', textHex: '#FFFFFF' },
  { id: 'hyper-silver', name: 'Machined Billet Silver', hex: '#9FA7B2', textHex: '#111317' },
];

export const BRAKE_ROTORS: BrakeRotorOption[] = [
  {
    id: 'drilled-slotted',
    name: 'Brembo 2-Piece Drilled & Slotted',
    pattern: 'drilled-slotted',
    hatColor: '#30343A',
    floatingBobbins: true,
    priceMyr: 2200,
    description: 'Alternating curved gas-evacuation slots + spiral chamfered cross-drilled cooling holes on a 10-bobbin CNC floating center bell.',
  },
  {
    id: 'cross-drilled',
    name: 'Porsche / Brembo Cross-Drilled',
    pattern: 'cross-drilled',
    hatColor: '#3B4048',
    floatingBobbins: true,
    priceMyr: 1850,
    description: 'Motorsport spiral-arrayed chamfered cross-drilled cooling perforations identical to Porsche Carrera S / GT rotors.',
  },
  {
    id: 'ap-jhook',
    name: 'AP Racing Radi-CAL J-Hook',
    pattern: 'ap-jhook',
    hatColor: '#25282E',
    floatingBobbins: true,
    priceMyr: 2650,
    description: 'Iconic GT3/BTCC staggered J-Hook fish-hook thermal grooves engineered for even pad bite and maximum crack resistance.',
  },
  {
    id: 'slotted',
    name: 'Endless 8-Groove Curved Slotted',
    pattern: 'slotted',
    hatColor: '#1E4E8C',
    floatingBobbins: true,
    priceMyr: 1950,
    description: 'Directional sweeping CNC wiper slots paired with an anodized racing bell hat and stainless bobbins.',
  },
  {
    id: 'carbon-ceramic',
    name: 'PCCB Carbon-Ceramic Matrix',
    pattern: 'carbon-ceramic',
    hatColor: '#484D54',
    floatingBobbins: true,
    priceMyr: 6500,
    description: 'Dark anthracite 3D woven carbon-silicon-carbide ceramic friction surface with cross-drilled cooling channels.',
  },
  {
    id: 'oem-smooth',
    name: 'OEM Brushed Vented Iron Disc',
    pattern: 'oem-smooth',
    hatColor: '#5D646E',
    floatingBobbins: false,
    priceMyr: 0,
    description: 'Factory Perodua 234mm smooth ventilated cast-iron disc with radial lathe-turned metallic brush grain.',
  },
];

export const ROTOR_SIZES_MM = [234, 282, 305, 330] as const;

export const LUG_NUT_OPTIONS = [
  { id: 'chrome', name: 'OEM Forged Chrome', hex: '#D8E0E8' },
  { id: 'black', name: 'Raxer Stealth Black', hex: '#1E2126' },
  { id: 'red', name: 'Rays Dura-Nut Red', hex: '#DC2626' },
  { id: 'blue', name: 'Endless Titanium Blue', hex: '#2563EB' },
  { id: 'neochrome', name: 'Project Kics Neo-Chrome', hex: '#8B5CF6' },
] as const;

/**
 * Calculates recommended tyre specification and physically accurate outer diameter (mm)
 * for Perodua Axia D74A across 14" to 17" rims and 5.0J to 8.5J widths.
 */
export function computeTyreAndFitment(
  rimInch: 14 | 15 | 16 | 17,
  widthJ: number,
  offsetEt: number
) {
  const rimBeadDiameterMm = rimInch * 25.4;
  // Visible outer rim flange lip adds ~26mm over bead seat diameter
  const rimOuterFlangeDiameterMm = rimBeadDiameterMm + 26;

  let widthMm = 175;
  let aspect = 65;
  let brandLabel = 'TOYO PROXES CR1';

  if (rimInch === 14) {
    widthMm = widthJ >= 6.5 ? 185 : 175;
    aspect = widthJ >= 6.5 ? 60 : 65;
    brandLabel = 'TOYO PROXES CR1';
  } else if (rimInch === 15) {
    widthMm = widthJ >= 7.5 ? 195 : widthJ >= 6.5 ? 195 : 185;
    aspect = widthMm === 195 ? 50 : 55;
    brandLabel = 'YOKOHAMA ADVAN AD09';
  } else if (rimInch === 16) {
    widthMm = widthJ >= 7.5 ? 205 : 195;
    aspect = widthMm === 205 ? 45 : 45;
    brandLabel = 'PIRELLI P ZERO';
  } else {
    widthMm = widthJ >= 7.5 ? 205 : 195;
    aspect = 40;
    brandLabel = 'MICHELIN PILOT SPORT 5';
  }

  const sidewallMm = (widthMm * aspect) / 100;
  const tyreOuterDiameterMm = rimBeadDiameterMm + 2 * sidewallMm;
  const tyreSpec = `${widthMm}/${aspect} R${rimInch}`;

  // Fitment Physics relative to Perodua Axia OEM 14x5.0J ET40 baseline
  // OEM 5.0J ET40 outer rim plane sits ~30mm tucked inside D74A outer fender arch lip, with ~34mm inner strut room
  const halfWidthDeltaMm = ((widthJ - 5.0) * 25.4) / 2;
  const etShiftOutwardMm = 40 - offsetEt;
  const outerPokeShiftMm = halfWidthDeltaMm + etShiftOutwardMm; // how much further outward than OEM
  const innerStrutDeltaMm = etShiftOutwardMm - halfWidthDeltaMm; // negative = closer to inner suspension strut
  const fenderGapFromFlushMm = outerPokeShiftMm - 30; // 0 = exact flush with fender outer lip, >0 = poke, <0 = tucked

  const rimWidthMm = widthJ * 25.4;
  // Stretch ratio: >1.05 means stretched JDM/stance sidewall
  const stretchRatio = rimWidthMm / widthMm;

  let stanceStatus: 'tucked' | 'oem-plus' | 'flush' | 'poke' | 'inner-rub' = 'oem-plus';
  let stanceLabel = 'OEM+ Daily Safe (安全舒适)';

  if (innerStrutDeltaMm < -31) {
    stanceStatus = 'inner-rub';
    stanceLabel = 'Inner Strut Warning (内侧贴近避震)';
  } else if (fenderGapFromFlushMm > 6) {
    stanceStatus = 'poke';
    stanceLabel = `Aggressive Poke +${fenderGapFromFlushMm.toFixed(0)}mm (突出叶子板/需倾角)`;
  } else if (fenderGapFromFlushMm >= -5) {
    stanceStatus = 'flush';
    stanceLabel = 'Hellaflush Fender-Line (完美齐平叶子板)';
  } else if (fenderGapFromFlushMm >= -16) {
    stanceStatus = 'oem-plus';
    stanceLabel = 'Sport Flush Daily (运动齐边不擦内衬)';
  } else {
    stanceStatus = 'tucked';
    stanceLabel = 'OEM Tucked Safe (原厂内缩安全)';
  }

  return {
    rimBeadDiameterMm,
    rimOuterFlangeDiameterMm,
    sidewallMm,
    tyreOuterDiameterMm,
    tyreSpec,
    brandLabel,
    widthMm,
    aspect,
    outerPokeShiftMm,
    innerStrutDeltaMm,
    fenderGapFromFlushMm,
    stretchRatio,
    stanceStatus,
    stanceLabel,
  };
}

/**
 * brief.ts — structure and copy from the client's "Website Development Brief" (HAZPREV Safety,
 * received 1 Dec 2026). Text in quotes in the brief is used word for word. Anything marked
 * DRAFT below was written by us to fill a gap the brief leaves (it gives no copy for it) and needs
 * HAZPREV's sign-off; the delivery note lists every DRAFT line.
 *
 * Item lists on the compliance-kit, workwear and category pages come from HAZPREV's own Kit Builder
 * (src/data/generated/kit-builder.json), referenced here by exact item name.
 */

export const utility = {
  // brief §3 "Top Utility Bar"
  left: 'Trusted safety compliance partners across Scotland & the UK',
};

export const regs: Record<string, { short: string; name: string }> = {
  CDM: { short: 'CDM', name: 'Construction (Design and Management) Regulations 2015' },
  PUWER: { short: 'PUWER', name: 'Provision and Use of Work Equipment Regulations 1998' },
  WAH: { short: 'WAH', name: 'Work at Height Regulations 2005' },
  COSHH: { short: 'COSHH', name: 'Control of Substances Hazardous to Health Regulations 2002' },
  ENV: { short: 'Environmental regs', name: 'Control of Pollution (Oil Storage) Regulations 2001' },
  ADR: { short: 'ADR 2023', name: 'European Agreement concerning the International Carriage of Dangerous Goods by Road, 2023 edition' },
  PPER: { short: 'PPE Regulations 2022', name: 'Personal Protective Equipment at Work (Amendment) Regulations 2022' },
  IEC61482: { short: 'IEC 61482', name: 'Protective clothing against the thermal hazards of an electric arc' },
  ISO11612: { short: 'EN ISO 11612', name: 'Protective clothing to protect against heat and flame' },
  LOTO: { short: 'LOTO', name: 'Lock-out / tag-out isolation procedures' },
  EN50110: { short: 'BS EN 50110', name: 'Operation of electrical installations' },
  EAWR: { short: 'EAWR 1989', name: 'Electricity at Work Regulations 1989' },
  BS8599: { short: 'BS 8599-1', name: 'Workplace first aid kits' },
  EN3: { short: 'BS EN3', name: 'Portable fire extinguishers' },
};

/* ------------------------------------------------------------------ home (§4) */
export const hero = {
  eyebrow: 'Scotland & UK’s Compliance Specialists',
  h1: 'Site-Specific Safety Compliance. Quoted In Two Hours.',
  sub: 'Compliance kits, technical workwear and safety equipment for energy, construction, data centre and industrial sectors across the UK.',
  primary: 'Build Your Compliance Kit',
  secondary: 'Request a Quote',
};

// §4 Section 2 — confirmed trade accounts only
export const brands = ['ProGARM', 'Portwest', 'Petzl', 'Skylotec', 'Ecospill', 'Aero Healthcare', 'Mascot', 'TG Products', 'Beeswift'];

// §4 Section 3
export const capabilities = [
  { icon: 'bolt', title: 'Kit Builder', body: 'Build your site-specific compliance kit online in minutes. Quoted within two hours.', href: '/kit-builder' },
  { icon: 'wrench', title: 'Engineering-Led Specification', body: 'Masters-qualified engineer with principal contractor experience in BESS and substation builds.', href: '/sectors/data-centres-electrical' },
  { icon: 'clipboard', title: 'Multi-Site Account Management', body: 'One account manager across all your sites. One supplier, one invoice.', href: '/request-a-quote' },
  { icon: 'lock', title: 'Trade Account Portal', body: 'Log in for project compliance kits, datasheets and negotiated account pricing.', href: '/trade-account' },
];

// §4 Section 5
export const proof = {
  client: 'Vestas',
  fallbackClient: 'A leading global wind energy operator',
  headline: 'Trusted as sole onshore UK safety supplier across multiple active wind farm sites',
  support:
    'Supplying site compliance kits, height safety equipment, spill containment and FR workwear across sites including Sanquhar, Stranoch, North Kyle and Pencloe.',
  sites: ['Sanquhar', 'Stranoch', 'North Kyle', 'Pencloe'],
};

// §4 Section 6 — Ross Safety format; card 6 is the launch replacement for the Phase 2 portal card
export const services = [
  { title: 'Compliance Kit Builder', body: 'Build your site-specific compliance kit online in minutes. Quoted within two hours.', href: '/kit-builder', image: '/media/first-aid-station-site-compound.jpg', pos: '50% 40%' },
  { title: 'Equipment Hire', body: 'Combisafe edge protection and working at height equipment available for hire across Scotland and the UK.', href: '/equipment-hire', image: '/media/offshore-harness.jpg', pos: '50% 40%' },
  { title: 'Technical Workwear', body: 'FR, ARC flash and hi-vis workwear specified correctly for your sector and workforce.', href: '/workwear-ppe', image: '/media/ind-construction.jpg', pos: '40% 30%' },
  { title: 'Multi-Site Account Management', body: 'One dedicated account manager across all your sites. One supplier, one invoice.', href: '/request-a-quote', image: '/media/turbine-maintenance.jpg', pos: '50% 50%' },
  { title: 'Engineering-Led Specification', body: 'Masters-qualified engineer and former principal contractor on BESS and substation builds.', href: '/sectors/data-centres-electrical', image: '/media/engineer-substation.jpg', pos: '35% 35%' },
  { title: 'BSIF Registered Supplier', body: 'All products meet appropriate safety standards and comply with UK PPE Regulations.', href: '/about', image: '/media/first-aid-station-turbine.jpg', pos: '50% 45%' },
];

// §4 Section 7
export const tradeCta = {
  text: 'Already a HAZPREV client? Log in to access your project compliance kits, datasheets and account pricing.',
  primary: 'Trade Login',
  secondary: 'New to HAZPREV? Apply for a trade account',
};

/* ---------------------------------------------------------- compliance kits (§6) */
export interface Kit {
  slug: string;
  title: string;
  icon: string;
  body: string;
  note?: string;
  regs: string[];
  image: string;
  /** Kit Builder kit type to preselect (site | employee | vehicle | rental) */
  kbType: string;
  /** Kit Builder sections whose items make up this kit */
  kbSections: string[];
  /** store collections whose products are featured */
  collections: string[];
  seoTitle?: string;
  seoDescription?: string;
}
export const kitsPage = {
  title: 'Compliance Kits',
  hero: 'Pre-built compliance kits for every sector and application — specified correctly, quoted within two hours, delivered to site',
};
export const kits: Kit[] = [
  {
    slug: 'site-compliance-kits',
    title: 'Site Compliance Kits',
    icon: 'kit-site',
    body: 'Complete packages for construction, energy and industrial sites.',
    note: 'As supplied to Vestas Wind UK.',
    regs: ['CDM', 'PUWER', 'WAH'],
    image: '/media/turbine-maintenance.jpg',
    kbType: 'site',
    kbSections: ['firstaid', 'fire', 'spill', 'workplace'],
    collections: ['first-aid-equipment', 'fire-safety-equipment', 'spill-containment-equipment'],
  },
  {
    slug: 'vehicle-adr-compliance-kits',
    title: 'Vehicle & ADR Compliance Kits',
    icon: 'vehicle-safety-adr-kits',
    body: 'Legally mandated by class. ADR 2023. Class 2, 3, 6, 8, 9.',
    note: 'Select your dangerous goods class',
    regs: ['ADR'],
    image: '/media/sector-haulage-adr.jpg',
    kbType: 'vehicle',
    kbSections: ['stdvehicle', 'adr', 'adrcon'],
    collections: ['vehicle-safety-adr-kits'],
    seoTitle: 'ADR Vehicle Safety Kits 2023 by Dangerous Goods Class UK – HAZPREV Safety',
    seoDescription: 'ADR vehicle safety kits by dangerous goods class, built to ADR 2023. Standard vehicle compliance kits, full LGV and HGV ADR kits and consumables, quoted within two hours.',
  },
  {
    slug: 'new-starter-ppe-packs',
    title: 'New Starter PPE Packs',
    icon: 'kit-employee',
    body: 'Complete onboarding packages. Sector-specific.',
    regs: ['PPER'],
    image: '/media/ind-construction.jpg',
    kbType: 'employee',
    kbSections: ['suggested', 'head', 'hand', 'resp', 'hivis', 'footwear', 'workwear'],
    collections: [],
  },
  {
    slug: 'arc-flash-fr-workwear-kits',
    title: 'ARC Flash & FR Workwear Kits',
    icon: 'bolt',
    body: 'Layered system packages CAT 1-4. ProGARM specified.',
    regs: ['IEC61482', 'ISO11612'],
    image: '/media/sector-substation.jpg',
    kbType: 'employee',
    kbSections: ['arc'],
    collections: [],
    seoTitle: 'ARC Flash Workwear PPE UK — ProGARM Supplier – HAZPREV Safety',
    seoDescription: 'ARC flash and FR workwear kits from a ProGARM supplier: layered CAT 1-4 systems, FR hi-vis and baselayers, specified to IEC 61482 and EN ISO 11612 and quoted within two hours.',
  },
  {
    slug: 'data-centre-electrical-safety-kits',
    title: 'Data Centre & Electrical Safety Kits',
    icon: 'sector-datacentres',
    body: 'ARC flash, LOTO, first aid, spill containment for electrical maintenance teams.',
    regs: ['LOTO', 'IEC61482'],
    image: '/media/sector-data-centres.jpg',
    kbType: 'employee',
    kbSections: ['arc', 'firstaid', 'spill'],
    collections: ['first-aid-equipment', 'spill-containment-equipment'],
  },
  {
    slug: 'spill-response-kits',
    title: 'Spill Response Kits',
    icon: 'spill-containment-equipment',
    body: 'Chemical, oil-only, universal. Site and vehicle configurations.',
    regs: ['COSHH', 'ENV'],
    image: '/media/sector-facilities.jpg',
    kbType: 'site',
    kbSections: ['spill'],
    collections: ['spill-containment-equipment'],
  },
];

/** ADR classes for the class-by-class structure (§6, §11 checklist). Class names are ADR's own. */
export const adrClasses = [
  { n: '1', name: 'Explosives', kb: 'ADR Kit — Class 1 Explosives' },
  { n: '2', name: 'Gases', kb: 'ADR Kit — Class 2 Gases', match: /class 2\b/i },
  { n: '3', name: 'Flammable liquids', kb: 'ADR Kit — Class 3 Flammable Liquids', match: /class 3\b/i },
  { n: '4', name: 'Flammable solids', kb: 'ADR Kit — Class 4 Flammable Solids' },
  { n: '5', name: 'Oxidising substances and organic peroxides', kb: 'ADR Kit — Class 5 Oxidising Substances' },
  { n: '6', name: 'Toxic and infectious substances', kb: 'ADR Kit — Class 6 Toxic Substances', match: /class 6/i },
  { n: '7', name: 'Radioactive material', match: /class 7\b/i },
  { n: '8', name: 'Corrosive substances', kb: 'ADR Kit — Class 8 Corrosives', match: /class 8\b/i },
  { n: '9', name: 'Miscellaneous dangerous substances and articles', match: /class 9\b/i },
];

/* ------------------------------------------------------------------- sectors (§7) */
export interface Sector {
  slug: string;
  name: string;
  /** Kit Builder sector name, for ?sector= */
  kb: string;
  image: string;
  h1: string;
  line: string;
  lineDraft?: boolean;
  regs: string[];
  regsFrom: 'brief' | 'kits';
  kits: string[];
  collections: string[];
  kbSections: string[];
  brands: string[];
  proof?: { label: string; text: string; href?: string };
  extra?: { title: string; points: string[]; body?: string };
  keyProducts?: string[];
  seoTitle: string;
  seoDescription: string;
  priority?: boolean;
}
export const sectors: Sector[] = [
  {
    slug: 'energy-renewables',
    name: 'Energy & Renewables',
    kb: 'Energy & Renewables',
    image: '/media/ind-renewables.jpg',
    h1: 'Energy & Renewables Safety Equipment',
    // HAZPREV's own words, from the Vestas case study
    line: 'Wind farms are often far from hospitals and emergency services.',
    regs: ['WAH', 'PUWER', 'COSHH', 'CDM'],
    regsFrom: 'brief',
    keyProducts: ['Height safety for wind turbine work at height', 'Spill containment', 'ARC flash workwear', 'Site compliance kits'],
    kits: ['site-compliance-kits', 'arc-flash-fr-workwear-kits', 'spill-response-kits'],
    collections: ['spill-containment-equipment', 'first-aid-equipment', 'emergency-response-equipment'],
    kbSections: ['wah'],
    brands: ['Petzl', 'Skylotec', 'Ecospill', 'ProGARM', 'Aero Healthcare'],
    proof: {
      label: 'Vestas',
      text: 'Sole onshore UK safety supplier across multiple active wind farm sites',
      href: '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites',
    },
    seoTitle: 'Wind Farm Safety Equipment Supplier UK – HAZPREV Safety',
    seoDescription:
      'Wind farm safety equipment supplier for UK onshore and offshore projects: height safety, spill containment, ARC flash workwear and site compliance kits, as supplied to Vestas.',
    priority: true,
  },
  {
    slug: 'data-centres-electrical',
    name: 'Data Centres & Electrical',
    kb: 'Datacentres & Electrical Contractors',
    image: '/media/sector-data-centres.jpg',
    h1: 'Data Centre & Electrical Safety Equipment',
    line: 'Led by a Masters-qualified engineer with principal contractor experience on substation and BESS builds',
    regs: ['IEC61482', 'EN50110', 'LOTO', 'EAWR'],
    regsFrom: 'brief',
    keyProducts: ['ARC flash PPE (ProGARM)', 'LOTO equipment', 'First aid', 'Spill containment for battery rooms', 'Height safety'],
    kits: ['data-centre-electrical-safety-kits', 'arc-flash-fr-workwear-kits', 'spill-response-kits'],
    collections: ['first-aid-equipment', 'spill-containment-equipment'],
    kbSections: ['arc'],
    brands: ['ProGARM', 'Aero Healthcare', 'Ecospill', 'Petzl', 'Skylotec'],
    extra: {
      title: 'Battery energy storage (BESS)',
      points: ['Thermal runaway PPE', 'High voltage DC ARC flash requirements'],
    },
    seoTitle: 'Data Centre Safety Equipment UK · ARC Flash PPE · BESS Safety – HAZPREV Safety',
    seoDescription:
      'Data centre and electrical safety equipment in the UK: ARC flash PPE, LOTO, first aid and battery-room spill containment, specified by an engineer with substation and BESS build experience.',
    priority: true,
  },
  {
    slug: 'construction-civil',
    name: 'Construction & Civil',
    kb: 'Construction & Civil',
    image: '/media/ind-construction.jpg',
    h1: 'Construction & Civil Safety Equipment',
    // HAZPREV's own words, from the spill containment case study
    line: 'Spill containment kits are essential on UK construction sites to manage accidental releases of oil, fuel, and chemicals.',
    regs: ['CDM', 'PUWER', 'WAH'],
    regsFrom: 'kits',
    kits: ['site-compliance-kits', 'new-starter-ppe-packs', 'spill-response-kits'],
    collections: ['barriers-and-storage', 'first-aid-equipment', 'fire-safety-equipment'],
    kbSections: ['workplace'],
    brands: ['Portwest', 'Petzl', 'Ecospill', 'Aero Healthcare', 'TG Products'],
    proof: {
      label: 'Vestas',
      text: 'First aid, fire safety and emergency response equipment for all UK onshore construction sites',
      href: '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites',
    },
    seoTitle: 'Construction Site Safety Equipment & Compliance Kits UK – HAZPREV Safety',
    seoDescription:
      'Construction and civil site safety: site compliance kits, new starter PPE packs, spill response, first aid, fire safety and site barriers, quoted within two hours.',
  },
  {
    slug: 'oil-gas',
    name: 'Oil & Gas',
    kb: 'Oil & Gas',
    image: '/media/ind-oil-gas.jpg',
    h1: 'Oil & Gas Safety Equipment',
    // DRAFT
    line: 'Flame-resistant workwear, spill response and emergency equipment for oil and gas operations.',
    lineDraft: true,
    regs: ['IEC61482', 'ISO11612', 'COSHH'],
    regsFrom: 'kits',
    kits: ['arc-flash-fr-workwear-kits', 'spill-response-kits', 'site-compliance-kits'],
    collections: ['spill-containment-equipment', 'fire-safety-equipment', 'emergency-response-equipment'],
    kbSections: ['arc'],
    brands: ['ProGARM', 'Ecospill', 'TG Products', 'Aero Healthcare'],
    seoTitle: 'Oil & Gas Safety Equipment, FR Workwear & Spill Kits – HAZPREV Safety',
    seoDescription: 'FR and ARC flash workwear, spill response kits, fire safety and emergency equipment for oil and gas operations across the UK, quoted within two hours.',
  },
  {
    slug: 'haulage-adr',
    name: 'Haulage & ADR',
    kb: 'Haulage, Transport & ADR',
    image: '/media/sector-haulage-adr.jpg',
    h1: 'Haulage & ADR Vehicle Safety Kits',
    // from the brief's ADR kit card
    line: 'ADR kits are legally mandated by dangerous goods class.',
    regs: ['ADR'],
    regsFrom: 'kits',
    kits: ['vehicle-adr-compliance-kits', 'spill-response-kits'],
    collections: ['vehicle-safety-adr-kits'],
    kbSections: ['adr'],
    brands: ['Ecospill', 'Aero Healthcare', 'TG Products', 'Beeswift'],
    seoTitle: 'Haulage & ADR Vehicle Safety Kits UK – HAZPREV Safety',
    seoDescription: 'ADR kits by dangerous goods class, standard vehicle compliance kits and vehicle spill kits for hauliers and fleet operators across the UK.',
  },
  {
    slug: 'facilities-fm',
    name: 'Facilities & FM',
    kb: 'Facilities & Operations',
    image: '/media/sector-facilities.jpg',
    h1: 'Facilities Management Safety Equipment',
    // DRAFT
    line: 'First aid, fire safety and spill equipment for buildings, plant rooms and maintenance teams.',
    lineDraft: true,
    regs: ['BS8599', 'EN3', 'COSHH'],
    regsFrom: 'kits',
    kits: ['site-compliance-kits', 'new-starter-ppe-packs', 'spill-response-kits'],
    collections: ['first-aid-equipment', 'fire-safety-equipment', 'spill-containment-equipment'],
    kbSections: ['fire'],
    brands: ['Aero Healthcare', 'TG Products', 'Ecospill', 'Portwest'],
    seoTitle: 'Facilities Management Safety Equipment & Compliance – HAZPREV Safety',
    seoDescription: 'First aid, fire safety, spill containment and PPE for facilities and FM teams, with one account manager across all your sites.',
  },
];

/* ----------------------------------------------------------- workwear & PPE (§3.2) */
export interface SubCat {
  id: string;
  title: string;
  items: string[]; // Kit Builder item names
  lead?: boolean;
}
export interface Column {
  id: string;
  title: string;
  subs: SubCat[];
}
export const workwear = {
  title: 'Workwear & PPE',
  // HAZPREV's own line from the Kit Builder
  branding: 'Embroidery and printing services available — branding discussed at quote.',
  brands: ['ProGARM', 'Portwest', 'Mascot', 'Bollé', 'Uvex', 'Ansell'],
  columns: [
    {
      id: 'clothing',
      title: 'Clothing',
      subs: [
        { id: 'fr-arc-flash', title: 'FR & ARC Flash Workwear', lead: true, items: ['ARC Flash Coverall', 'ARC Flash Jacket', 'ARC Flash Trousers', 'FR Hi-Vis Jacket', 'FR Hi-Vis Trousers', 'FR Baselayer'] },
        { id: 'hi-vis', title: 'Hi-Vis Jackets & Vests', items: ['Hi-Vis Vest', 'Hi-Vis Jacket', 'Hi-Vis T-Shirt', 'Hi-Vis Combat Trousers'] },
        { id: 'waterproof', title: 'Waterproof & Weatherproof', items: ['Waterproof Rain Suit', 'Softshell Jacket', 'Fleece Jacket'] },
        { id: 'coveralls', title: 'Coveralls & Suits', items: ['Navy Boiler Suit', 'ARC Flash Coverall'] },
        { id: 'tops-bottoms', title: 'Workwear Tops & Bottoms', items: ['Polo Shirt — Short Sleeve', 'Polo Shirt — Long Sleeve', 'Sweatshirt', 'Hoodie / Hooded Sweatshirt', 'Work Trousers / Cargo Trousers'] },
      ],
    },
    {
      id: 'footwear',
      title: 'Footwear',
      subs: [
        { id: 'safety-footwear', title: 'Safety Footwear', items: ['Safety Boots — Lightweight', 'Safety Boots — Standard', 'Safety Boots — Waterproof', 'Safety Wellingtons'] },
        { id: 'non-safety-footwear', title: 'Non-Safety Footwear', items: [] },
        { id: 'specialist-footwear', title: 'Specialist Footwear', items: [] },
      ],
    },
    {
      id: 'gloves',
      title: 'Gloves',
      subs: [
        { id: 'chemical-gloves', title: 'Chemical & Hazard Gloves', items: ['Chemical Resistant Gloves', 'Nitrile Gloves — Heavy Duty'] },
        { id: 'cut-gloves', title: 'Cut Resistant Gloves', items: ['Cut Resistant Gloves'] },
        { id: 'heat-gloves', title: 'Heat Resistant Gloves', items: ['Welding Gauntlets', 'TIG Gloves'] },
        { id: 'general-gloves', title: 'General Purpose & Disposable Gloves', items: ['Nitrile Gloves — Standard 100pk', 'General Work Gloves', 'PU Gloves', 'Latex Gloves', 'Thermal / Winter Work Gloves'] },
      ],
    },
    {
      id: 'ppe',
      title: 'PPE',
      subs: [
        { id: 'head', title: 'Head Protection', items: ['Safety Helmet — Standard', 'Safety Helmet — Wheel Adjust', 'Safety Helmet — Premium Kask', 'Helmet with Chin Strap (WAH Rated)'] },
        { id: 'eye-face', title: 'Eye & Face Protection', items: ['Safety Glasses — Standard', 'Safety Glasses — Mid Range', 'Safety Glasses — Premium', 'Safety Goggles — Standard', 'Face Shield'] },
        { id: 'ear', title: 'Ear Protection', items: ['Ear Plugs — Moldex', 'Ear Defenders — Standard', 'Ear Defenders — Premium Moldex M5'] },
        { id: 'respiratory', title: 'Respiratory Protection', items: ['FFP2 Disposable Respirator', 'FFP3 Disposable Respirator'] },
      ],
    },
  ] as Column[],
};

/* --------------------------------------------------------- safety products (§3.3, §9) */
export interface Category {
  id: string;
  title: string;
  brands: string[];
  href: string;
  icon: string;
  /** store collection backing the page, when there is one */
  collection?: string;
  /** Kit Builder items shown on the page (by section id) */
  kbSections?: string[];
  image: string;
  /** brief's note for the category ("Signage, barriers, LOTO") */
  note?: string;
}
export const categories: Category[] = [
  { id: 'height', title: 'Height & Fall Safety', brands: ['Petzl', 'Skylotec'], href: '/collections/fall-prevention-equipment', icon: 'fall-prevention-equipment', collection: 'fall-prevention-equipment', kbSections: ['wah'], image: '/media/offshore-harness.jpg' },
  { id: 'spill', title: 'Spill Containment', brands: ['Ecospill'], href: '/collections/spill-containment-equipment', icon: 'spill-containment-equipment', collection: 'spill-containment-equipment', kbSections: ['spill'], image: '/media/sector-facilities.jpg' },
  { id: 'fire', title: 'Fire Safety & Emergency', brands: ['TG Products'], href: '/collections/fire-safety-equipment', icon: 'fire-safety-equipment', collection: 'fire-safety-equipment', kbSections: ['fire'], image: '/media/sector-facilities.jpg' },
  { id: 'first-aid', title: 'First Aid', brands: ['Aero Healthcare'], href: '/collections/first-aid-equipment', icon: 'first-aid-equipment', collection: 'first-aid-equipment', kbSections: ['firstaid'], image: '/media/turbine-maintenance.jpg' },
  { id: 'site', title: 'Site Safety Equipment', brands: [], note: 'Signage, barriers, LOTO', href: '/collections/barriers-and-storage', icon: 'barriers-and-storage', collection: 'barriers-and-storage', kbSections: ['workplace'], image: '/media/ind-construction.jpg' },
  { id: 'head-face', title: 'Head & Face Protection', brands: ['Portwest', 'Bollé'], href: '/workwear-ppe#head', icon: 'ppe', image: '/media/ind-construction.jpg' },
  { id: 'hand', title: 'Hand Protection', brands: ['Portwest', 'Ansell'], href: '/workwear-ppe#gloves', icon: 'glove', image: '/media/ind-construction.jpg' },
  { id: 'eye-ear', title: 'Eye & Ear Protection', brands: ['Uvex', 'Bollé'], href: '/workwear-ppe#eye-face', icon: 'eye', image: '/media/ind-construction.jpg' },
];

/* ---------------------------------------------------------------- product page (§5) */
export const productPage = {
  ctaKit: 'Add to Kit Builder',
  ctaQuote: 'Request a Quote',
  ctaTrade: 'Trade login for account pricing',
  datasheet: 'Download product datasheet — required for your PPE register',
  related: 'Complete your compliance kit',
  consult:
    'Not sure if this product is right for your site? Our engineering team can specify the correct kit for your compliance requirements. Free consultation.',
  tabs: ['Description', 'Brand', 'Data Sheets & Downloads', 'Videos', 'Technical Specifications'],
};

/* ---------------------------------------------------------------- trade account (§8) */
export const trade = {
  title: 'Trade Account',
  loginLead: 'Logged-in trade account holders see their negotiated pricing tier on all product pages.',
  applyTitle: 'Apply for a trade account',
  // DRAFT
  applyLead: 'Tell us about your company and we’ll set up your account.',
  spend: ['Under £500', '£500 – £2,000', '£2,000 – £5,000', '£5,000 – £10,000', 'Over £10,000'],
};

/* --------------------------------------------------------------------- footer (§4 s8) */
export const footer = {
  companyLines: ['SC761470', 'VAT Registered', 'BSIF Registered Supplier'],
};

/* ----------------------------------------------------------------- SEO titles (§10) */
export const seo = {
  home: {
    title: 'Safety Compliance Kits Scotland & UK – HAZPREV Safety',
    description:
      'Compliance kits, technical workwear and safety equipment for energy, construction, data centre and industrial sectors across the UK. Build your compliance kit online and get it quoted within two hours.',
  },
};

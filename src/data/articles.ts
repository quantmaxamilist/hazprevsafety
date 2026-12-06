/**
 * The two case studies from the old site's "Projects and Case Studies" blog, word for word
 * (spelling corrections are listed at the bottom of site.ts). Titles, dates and meta descriptions
 * are the old pages' own.
 */
export type Block =
  | { t: 'p'; text: string }
  | { t: 'h2'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: { title: string; points: string[] }[] }
  | { t: 'callout'; title: string; text: string; cta: string; href: string }
  | { t: 'example'; text: string }
  | { t: 'figure'; src: string; w: number; h: number; alt: string; title: string; text: string }
  | { t: 'kit'; title: string; items: string[] };

export interface Article {
  slug: string;
  seoTitle: string;
  listTitle: string;
  description: string;
  excerpt: string;
  date: string;
  dateLabel: string;
  heading: string;
  client?: string;
  cover: { src: string; alt: string };
  range: string[];
  blocks: Block[];
}

export const articles: Article[] = [
  {
    slug: 'spill-containment-equipment-for-construction-and-energy-sites',
    seoTitle: 'Spill Containment Equipment for Construction and Energy Sites',
    listTitle: 'Spill Containment Equipment for Construction and Energy Sites',
    description:
      "Spill Containment Solutions for Construction & Energy Sites Explore expert advice and industry updates on managing spills safely and effectively in high-risk environments. Our blog covers everything from selecting the right absorbents and spill kits to meeting environmental compliance standards on construction and energy sites. Whether you're working with fuels, oils, or hazardous chemicals, stay informed with practical tips and product insights that help protect your workforce, site, and surrounding environment.",
    excerpt:
      'Spill Containment Solutions for Construction & Energy Sites Explore expert advice and industry updates on managing spills safely and effectively in high-risk environments.',
    date: '2025-05-21',
    dateLabel: 'May 21, 2025',
    heading: 'Providing Spill Containment Kits across a variety of industries in construction, renewables and more',
    cover: { src: '/media/turbine-maintenance.jpg', alt: 'A wind turbine under maintenance on open moorland, with service vehicles at its base' },
    range: ['spill-containment-equipment'],
    blocks: [
      {
        t: 'p',
        text: 'HAZPREV provides a range of spill containment kits for various different tasks in a wide range of different industries including: renewables, construction, oil and gas, marine, HGV re-fuelling and lots of others. We provide equipment such as: spill kits, plant nappies, spill trays and tailor to the needs of our client to ensure a safe working environment for the technicians to complete the job.',
      },
      {
        t: 'p',
        text: 'Spill containment kits are essential on UK construction sites to manage accidental releases of oil, fuel, and chemicals. Whether used at fixed plant locations or carried on construction vehicles, these kits help ensure environmental protection, site safety, and compliance with UK regulations such as the Control of Pollution (Oil Storage) Regulations 2001 and COSHH .',
      },
      {
        t: 'callout',
        title: 'HAZPREV Safety Spill Kits',
        text: 'Providing a range of spill containment kits across a range of industries. Contact us and view our range',
        cta: 'View spill containment',
        href: '/collections/spill-containment-equipment',
      },
      { t: 'h2', text: 'Oil and Fuel Spill Containment on Plant and Equipment' },
      {
        t: 'p',
        text: 'Construction plants often involve activities like refuelling, maintenance, or material handling—all of which pose a risk of spills. On-site spill kits, placed near fuel tanks, generators, and maintenance bays, enable immediate response.',
      },
      {
        t: 'example',
        text: 'On a scottish windfarm site in Scotland, a spill kit was used to contain a diesel leak from a site generator. Quick action by the team, using booms and absorbent pads, prevented contamination of nearby drainage channels and avoided an Environmental Agency report.',
      },
      { t: 'h3', text: 'Typical plant-based spill kits include:' },
      { t: 'ul', items: ['Absorbent socks, pads, and booms', 'Heavy-duty disposal bags', 'PPE (gloves, coveralls, goggles)', 'Drain covers and spill handling instructions'] },
      { t: 'h3', text: 'Suitable for:' },
      { t: 'ul', items: ['Oils', 'Fuels', 'Hydrocarbons', 'Petroleum', 'Petroleum based solvents'] },
      { t: 'h2', text: 'Spill Kits in Construction Vehicles' },
      {
        t: 'p',
        text: 'Vehicles such as tippers, excavators, and site vans are mobile risk sources. Carrying compact spill kits on each vehicle allows operatives to act quickly in the event of a hydraulic line burst or fuel leak.',
      },
      {
        t: 'example',
        text: 'A contractor in UK avoided fines when an operator used an onboard spill kit after a mini digger suffered a hydraulic hose failure near a public footpath. Quick deployment of absorbents ensured no fluid entered the soil or local watercourse.',
      },
      { t: 'h3', text: 'Vehicle kits are compact and typically include:' },
      { t: 'ul', items: ['Oil-selective absorbents', 'Waste bags and zip ties', 'Nitrile gloves', 'Basic instructions'] },
      { t: 'h2', text: 'Chemical Spill Kits for Plant and other tasks' },
      {
        t: 'p',
        text: 'Chemical spill kits should be placed near areas where chemicals are stored or handled—such as workshops, maintenance sheds, and material storage points.',
      },
      {
        t: 'example',
        text: 'On a large infrastructure project in Leeds, a leak from a drum of concrete cleaning acid was swiftly contained using a nearby chemical spill kit, preventing the spill from reaching the stormwater system and avoiding a reportable pollution incident.',
      },
      { t: 'h3', text: 'These kits typically contain:' },
      { t: 'ul', items: ['Chemical-resistant absorbent pads and socks', 'Hazmat disposal bags', 'PPE including gloves, goggles, and aprons', 'Instruction sheets for safe use'] },
      { t: 'h3', text: 'Suitable for:' },
      { t: 'ul', items: ['Acids', 'Alkalis', 'Coolants', 'Oils', 'Solvents'] },
      {
        t: 'callout',
        title: 'Explore our Product Range',
        text: 'If you wish to comply with UK Legislation and ensure your company is meeting the correct criteria in protecting their work force, as well as appearing as a more professional company by always having these vital safety products available whether it be in the office, or in a company vehicle - explore our range.',
        cta: 'Product Range',
        href: '/collections',
      },
    ],
  },
  {
    slug: 'providing-first-aid-and-emergency-equipment-for-construction-renewable-sites',
    seoTitle: 'Providing First Aid and Emergency Equipment for Construction Renewable',
    listTitle: 'Providing First Aid and Emergency Equipment for Construction Renewable Sites',
    description:
      "Your Essential Resource for First Aid, Emergency Response & Fire Safety on Construction Sites Stay ahead of site safety regulations with expert insights on first aid kits, emergency preparedness, and fire safety tailored specifically for construction environments. Our blog delivers practical tips, compliance updates, and product recommendations to help you keep your team protected and your site fully equipped. Whether you're managing a small crew or overseeing a major build, explore our posts for reliable advice that keeps your site safe and compliant.",
    excerpt:
      'Your Essential Resource for First Aid, Emergency Response & Fire Safety on Construction Sites Stay ahead of site safety regulations with expert insights on first aid kits, emergency preparedness, and fire safety tailored specifically for construction environments.',
    date: '2025-04-20',
    dateLabel: 'April 20, 2025',
    heading: 'HAZPREV providing renewable giants Vestas with their first aid, fire safety and emergency response equipment for all UK projects 2025',
    client: 'Vestas',
    cover: { src: '/media/turbine-dusk.jpg', alt: 'Wind turbines at dusk, seen from the air' },
    range: ['first-aid-equipment', 'fire-safety-equipment', 'emergency-response-equipment'],
    blocks: [
      {
        t: 'p',
        text: 'Over the past few years, HAZPREV have provided a range of equipment for renewable energy giants Vestas. The procurement team approached HAZPREV with an issue of supplying all of their first aid equipment, fire safety equipment and emergency response equipment for all of the UK onshore construction sites.',
      },
      {
        t: 'p',
        text: 'Together with the HAZPREV and Vestas team, we created a tailored list of all the essential equipment that would be required in both the site compound area during the installation phase of the project as well as complying with the UK regulations of which safety equipment should be stored permanently within the turbine once it had been erected and was fully functional.',
      },
      {
        t: 'p',
        text: 'This article explores the kind of equipment provided, explaining the function for each and how it was used in real life working environments to protect the workforce on the projects.',
      },
      {
        t: 'callout',
        title: 'First aid Kits, Emergency Response and Fire Safety for all construction sites',
        text: 'We can tailor each of our clients requests to ensure that each of the sites and businesses have top quality equipment and correct certification during construction and beyond.',
        cta: 'View first aid equipment',
        href: '/collections/first-aid-equipment',
      },
      { t: 'h2', text: 'The Importance of First Aid and Emergency Response Equipment on Wind Farm Construction Sites' },
      {
        t: 'p',
        text: 'As the renewable energy sector continues to expand, wind farm construction sites are becoming more common across remote and rugged landscapes. While these sites are pivotal for sustainable energy, they also present unique safety challenges. Ensuring the health and safety of workers in such environments is not just a legal obligation but a moral imperative. At the core of this commitment is the availability and proper use of first aid and emergency response equipment.',
      },
      { t: 'h2', text: 'Why First Aid and Emergency Equipment Matters' },
      { t: 'h3', text: 'Key Reasons First Aid is Essential:' },
      {
        t: 'ul',
        items: [
          'Remote Locations: Wind farms are often far from hospitals and emergency services.',
          'High-Risk Tasks: Workers are exposed to risks from heights, electrical equipment, and weather.',
          'Time-Critical Response: In emergencies like falls, electrocution, or cardiac arrest, immediate response is vital.',
        ],
      },
      { t: 'h2', text: 'Essential First Aid Equipment on Wind Farm Sites' },
      {
        t: 'p',
        text: "A well-equipped first aid kit on a wind farm construction site should include more than just bandages and antiseptics. Here's what’s typically required:",
      },
      {
        t: 'ol',
        items: [
          { title: 'Comprehensive First Aid Kits', points: ['Burn dressings, trauma pads, eye wash', 'Bandages, splints, antiseptics', 'CPR mask, gloves, scissors'] },
          { title: 'Automated External Defibrillators (AEDs)', points: ['Critical for cardiac emergencies', 'Easy to use with audio and visual guidance'] },
          { title: 'Eyewash Stations', points: ['Important in dusty and chemical-handling environments', 'Portable units for off-grid use'] },
          { title: 'Fire Extinguishers and Fire Blankets', points: ['Special attention to electrical and mechanical fire risks', 'Should be easily accessible across the site'] },
          { title: 'Rescue Kits for Working at Height', points: ['Harnesses, ropes, and rescue stretchers', 'Winch systems for confined space rescue'] },
          {
            title: 'Rescue Stretchers and Rigid Spine Boards',
            points: [
              'In case of emergency requiring helicopter rescue, we provide stretchers with slings attached',
              'Rigid Spineboard in case of serious spinal injuries requiring body to remain straight',
            ],
          },
        ],
      },
      { t: 'h2', text: 'Use of these on UK Wind Farms and within the Turbines' },
      {
        t: 'p',
        text: 'HAZPREV worked with our client to provide their safety requirements needed when in the construction phase, for the site compound where the manpower was over 100 at times we provided: first aid kits, eyewash kits and stations, fire extinguishers (powder, co2, wet), fire blankets, spill containment kits, spill bins, burns kits, defibrillators, stretchers, cervical collars.',
      },
      {
        t: 'p',
        text: 'Also, when the turbine had been fully erected there was a requirement of safety equipment to be included both in the base of the turbine and in the nacelle where most of the works took place. Within the turbine was:',
      },
      { t: 'kit', title: 'Within the turbine', items: ['2x CO2 Fire Extinguishers', '2x First Aid Kits', '2x Eyewash Stations', '2x Burns Kits', 'Rescue Kit'] },
      {
        t: 'figure',
        src: '/media/first-aid-station-site-compound.jpg',
        w: 708,
        h: 1291,
        alt: 'A first aid station set up in a site compound cabin: first aid kit, eyewash, trauma bag, defibrillator and burns kit',
        title: 'Site Compound',
        text: 'First Aid Kit set up at the site compound including all necessary equipment, the stretchers were kept in another location but should also be included.',
      },
      {
        t: 'figure',
        src: '/media/first-aid-station-turbine.jpg',
        w: 708,
        h: 1291,
        alt: 'First aid kit, eyewash kit, fire blanket and CO2 extinguisher mounted on the wall inside a wind turbine',
        title: 'Within the Turbines',
        text: 'To comply with their safety regulations, we provided high quality first aid kits, eyewash kits, fire blankets and co2 extinguishers in each of the turbines on the site.',
      },
      {
        t: 'callout',
        title: 'Explore our Product Range',
        text: 'If you wish to comply with UK Legislation and ensure your company is meeting the correct criteria in protecting their work force, as well as appearing as a more professional company by always having these vital safety products available whether it be in the office, or in a company vehicle - explore our range.',
        cta: 'Product Range',
        href: '/collections',
      },
    ],
  },
];

/** The Vestas case study's two kit lists, used by the home page's 3D drawing. */
export const turbineStory = {
  client: 'Vestas',
  headline: 'HAZPREV providing renewable giants Vestas with their first aid, fire safety and emergency response equipment for all UK projects 2025',
  intro:
    'Together with the HAZPREV and Vestas team, we created a tailored list of all the essential equipment that would be required in both the site compound area during the installation phase of the project as well as complying with the UK regulations of which safety equipment should be stored permanently within the turbine once it had been erected and was fully functional.',
  zones: [
    {
      id: 'nacelle',
      title: 'In the nacelle',
      note: 'where most of the works took place',
      items: ['CO2 Fire Extinguisher', 'First Aid Kit', 'Eyewash Station', 'Burns Kit'],
    },
    {
      id: 'base',
      title: 'In the base of the turbine',
      note: 'stored permanently once erected',
      items: ['CO2 Fire Extinguisher', 'First Aid Kit', 'Eyewash Station', 'Burns Kit', 'Rescue Kit'],
    },
    {
      id: 'compound',
      title: 'Site compound',
      note: 'where the manpower was over 100 at times',
      items: ['First aid kits', 'Eyewash kits and stations', 'Fire extinguishers (powder, co2, wet)', 'Fire blankets', 'Spill containment kits', 'Spill bins', 'Burns kits', 'Defibrillators', 'Stretchers', 'Cervical collars'],
    },
  ],
  href: '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites',
};

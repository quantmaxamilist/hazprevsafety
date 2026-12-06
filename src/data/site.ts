/**
 * site.ts — single source of truth for HAZPREV Safety's words.
 *
 * Every string in this file is taken from the old site (www.hazprevsafety.com, captured Nov 2026):
 * the Shopify pages, the two case-study articles, the kit builder and the rental-list PDF.
 * Nothing here is invented. The only edits are spelling corrections, each listed at the bottom of
 * this file so the client can approve or reverse them.
 *
 * Product copy and prices come straight from the Shopify catalogue (src/data/generated/products.json),
 * the kit builder's lists from src/data/generated/kit-builder.json and the policy pages from
 * src/data/generated/policies.json — all produced by scripts/build-data.mjs.
 */

export const company = {
  name: 'HAZPREV Safety',
  short: 'HAZPREV',
  // Contact details from the client's brief (Dec 2026), replacing the old mobile number.
  phoneDisplay: '01382 591400',
  phoneLocal: '01382 591400',
  phoneHref: 'tel:+441382591400',
  email: 'sales@hazprevsafety.com',
  emailHref: 'mailto:sales@hazprevsafety.com',
  address: 'DunEden Business Centre, 8 Harrison Road, Dundee DD2 3SN',
  addressLines: ['DunEden Business Centre', '8 Harrison Road', 'Dundee DD2 3SN'],
  companyNo: 'SC761470',
  hours: 'Mon - Sat (08:00 - 18:00)',
  hoursLabel: 'Opening Hours',
  location: 'Dundee, Scotland',
  // The live Shopify store. The cart hands over to its checkout with a cart permalink.
  shopOrigin: 'https://www.hazprevsafety.com',
};

/** Quote + contact forms. The kit builder on the old site posts to this Formspree form. */
export const forms = {
  kitBuilderAction: 'https://formspree.io/f/mwvykqew',
  kitBuilderSubject: 'HAZPREV Kit Builder — New Quote Request',
  // false = the forms show their success state without sending anything (safe for the pitch).
  // Set to true at go-live.
  live: false,
  quoteSubject: 'HAZPREV website — Quote request',
  tradeSubject: 'HAZPREV website — Trade account application',
};

/** GA4 (brief §10). Paste the Measurement ID (G-XXXXXXX) before launch; events are sent only when set. */
export const analytics = {
  ga4Id: '',
};

export const home = {
  title: 'HAZPREV Safety',
  slogan: 'Your safety is our priority',
  goal: 'HAZPREV Safety goal is to ensure safety in the workplace across all industries',
  heading: 'Safety Equipment, Technical Workwear and PPE',
  sub: 'Protecting people, work environments with a range of Safety Equipment and Technical Workwear',
  industriesHeading: 'Key Industries we Support',
  // "Marine Industry" removed: the brief says HAZPREV does not operate in that sector.
  industries: ['Renewable Energy', 'Construction', 'Oil and Gas', 'Transport and Rail'],
};

/** Range blurbs as written on the old home page and the Site Stationary Packages page. */
export const ranges: Record<string, { label: string; blurb: string }> = {
  'first-aid-equipment': {
    label: 'Site Safety and Emergency Equipment',
    blurb: 'First Aid Equipment is essential in most industries, we offer all of the equipment needed to keep your workforce safe.',
  },
  'fire-safety-equipment': {
    label: 'Fire Safety Equipment and Extinguishers',
    blurb: 'HAZPREV offers a range of fire fighting safety equipment, this includes a variety of extinguishers and other items all of which are CE certified',
  },
  'spill-containment-equipment': {
    label: 'Spill Containment Equipment',
    blurb: 'Appropriate Spill Containment is another essential need for industries dealing with chemicals and oils.',
  },
  'emergency-response-equipment': { label: 'Emergency Response Equipment', blurb: '' },
  'barriers-and-storage': { label: 'Workplace Safety', blurb: '' },
  'vehicle-safety-adr-kits': {
    label: 'Vehicle Safety (ADR) Kits',
    blurb: "Explore our range of Vehicle Safety (ADR) kits to ensure you're compliant. We have various specific kits as well as full ADR kits.",
  },
};

export const stationary = {
  title: 'Site Stationary Packages',
  body: [
    'Keep your site operations organised with HAZPREV’s tailored construction stationery packages – including whiteboards, clipboards, site diaries, pens, folders, and more. We customise each kit based on your site size and workforce to ensure you have exactly what you need. Built for daily site management and documentation.',
    'Contact us and arrange with the team and we can provide you with all of your items, to discuss the full range of the site stationary package. Contact us using information below:',
  ],
  cta: 'Contact Us',
};

export const about = {
  title: 'About us',
  heading: 'About us @ HAZPREV Safety',
  body: [
    'Here at HAZPREV Safety, we are a newly emerging company supplying PPE and safety equipment to a variety of different sectors, with focus on the ever expanding renewable energy and energy industry.',
    'We have a dedicated and experienced team behind us who have worked within the industry as project and site managers for 15+ years, so understand the emphasis on safety in the work-place across all these sectors.',
    'Our goal is to continue to thrive as a company and continue to supply to companies both global and local companies and we strive to develop relationships with our customers with the highest possible quality of customer service providing advice and aim to supply our clients with the correct equipment for discipline and task required.',
  ],
  goalsHeading: 'Our Goals',
  goals: [
    {
      title: 'Product Reliability and Quality',
      body: 'Safety Equipment reliability is critical as it could be the factor in saving someones life. We have a team ensuring quality and reliability on all of our products so our customers are confident their workforce are safe in all industries.',
    },
    {
      title: 'Correct Processes and Certification',
      body: 'In addition to reliability, our customers want to ensure the correct paperwork is provided so they feel assured that the equipment is functioning. We have dedicated personnel and software to provide correct certification on items.',
    },
    {
      title: 'Develop Strong Relationships',
      body: 'Over the past 15+ years in the industry we have made and developed great relationships with many strong clients. One of our main goals is to continue to improve these as well as gain clients in a variety of industries.',
    },
  ],
  location:
    'Situated in Dundee, Scotland. There are several off shore wind farms currently being constructed in the area including: Neart Na Gaoithe (NnG) Wind Farm and also Sea Green Wind Farm. HAZPREV Safety is ideally located near the port of Dundee on the East Coast of Scotland to aid these and many other off shore wind farms for the necessary safety PPE and equipment to complete their site specific tasks. Contact us below:',
  cta: 'Contact Us',
  years: '15+',
};

export const hire = {
  title: 'HIRE',
  heading: 'Rental and Servicing',
  body: [
    'We understand that sometimes you only need equipment for a short time or a specific project — that’s why we offer a range of products on a rental basis.',
    // The sentence pointing to the price PDF was dropped: the brief allows no public pricing.
    'We take pride in the quality and reliability of our products, a simple rental agreement will be put in place.',
    'If you’d like to know more or arrange a rental, just click the button below to get in touch with our team.',
  ],
  pdfLabel: 'HAZPREV Rental List',
  pdfHref: '/media/HAZPREV-Rental-List.pdf',
  rentHeading: 'Products available to Rent',
  rentGroups: [
    'Combisafe Loading System',
    'Emergency Response Equipment',
    'Harnesses and Lanyards',
    'Traffic Management Barriers',
    'Storage Options',
    'Fire Safety Equipment',
    'Rescue Kits',
    'Electrical Equipment',
  ],
  servicingHeading: 'Servicing',
  servicingIntro: 'HAZPREV also has members of the team who are qualified and competent to carry out full inspections and certification on the following:',
  inspections: ['PPE Inspection and Certifications', 'LOLER Equipment Inspections', 'Fire Safety Equipment Inspections', 'PAT Testing'],
  servicingOutro: 'Contact us below to arrange the above inspections. Travel to site is possible dependant on location.',
  cta: 'Contact Us',
};

/** The rental list PDF, as tables. Costs are per week, as printed in the PDF. */
export const rentalList = {
  intro: [
    'HAZPREV Safety offers the option to rent equipment, with some of these having minimum rental terms. The list below states all of the items we currently have with the option to rent.',
    'The rental terms and conditions will be stated at the time of purchase. If you are interested in renting this equipment, please select the contact us form or email us directly on: sales@hazprevsafety.com or call us on 01382 591400.',
  ],
  columns: ['Equipment', 'Minimum Rental (Weeks)', 'Cost (Weekly)'],
  equipment: [
    ['COMBISAFE Single Loading System', '4 weeks', 285],
    ['Rescue Stretcher w/ Slings', '4 weeks', 45],
    ['Adult Rigid Cervical Collar', '2 weeks', 8],
    ['Defibrillator (AED)', '4 weeks', 60],
    ['Rigid Spine Board', '4 weeks', 15],
    ['Fire Extinguisher (6kg Powder)', '4 weeks', 10],
    ['Fire Extinguisher (9kg Powder)', '4 weeks', 10],
    ['Fire Extinguisher (1kg Powder)', '4 weeks', 5],
    ['Fire Extinguisher (5kg CO2)', '4 weeks', 10],
    ['Traffic Safety Barriers (5 pcs)', '2 weeks', 15],
    ['Traffic Safety Cones (10 pcs)', '2 weeks', 15],
    ['2-way Radios', '2 weeks', 20],
    ['Rescue Kit w/ Bag and Pulley (5-15m)', '4 weeks', 45],
    ['Rescue Kit w/ Bag and Pulley (80-120m)', '4 weeks', 50],
    ['Retractable Inertia Reel (10m)', '4 weeks', 50],
    ['Retractable Inertia Reel (15m)', '4 weeks', 60],
  ] as [string, string, number][],
  ppeHeading: 'Personal Protective Equipment (PPE)',
  ppe: [
    ['Full Body Harness', '2 weeks', 50],
    ['Twin Hook Y-Lanyard', '2 weeks', 10],
    ['Work Positioning', '2 weeks', 10],
    ['Full Package including Helmet', '2 weeks', 70],
  ] as [string, string, number][],
};

export const servicing = {
  title: 'Servicing',
  heading: 'Servicing of Equipment',
  body: [
    'We have a dedicated team with experience managing projects within the renewable industry and understand how critical maintaining safety equipment to continue to progress on projects is. HAZPREV provide full servicing with the correct certification and documentation at competitive rates and turn around times to meet expectation. Email or call us for a quote on; sales@hazprevsafety.com - 01382 591400.',
    'We are qualified in certifying Working at Height Equipment (Harnesses, Lanyards, Sliders & Runners, Work Positioning and other forms WAH Equipment). Soon, we will be qualified to inspect a wide range of life jackets and transit suits as well as other forms of LSE.',
  ],
  processHeading: 'Process of getting PPE serviced',
  process: [
    {
      title: 'Contact Us',
      body: 'Get in touch with us with the items you require to be serviced. Contact us by either email on: sales@hazprevsafety.com or phone us on: 01382 591400.',
    },
    {
      title: 'Collection or Delivery',
      body: 'If satisfied with the quote we offered, the next stage would be to try and arrange for either a collection from one of our team or have it delivered to our offices.',
    },
    {
      title: 'Servicing and Inspection',
      body: 'We will then have our dedicated team service and fully inspect the equipment with the correct documentation.',
    },
  ],
};

export const contact = {
  title: 'Contact',
  heading: 'Our goal is develop personal relationships with customers',
  body: 'See details below and get in touch regarding information about the services we provide @ HAZPREV Safety. We want to develop strong relationships with all of our customers and aim to meet your safety needs ensuring constant communication. We look forward to hearing from you!',
  direct: 'Contact us directly on:',
  formHeading: 'Contact form',
  fields: { name: 'Name', email: 'Email', phone: 'Phone number', comment: 'Comment', send: 'Send' },
};

export const shipping = {
  title: 'Shipping and Returns',
  heading: 'Returns Policy',
  body: [
    'At HAZPREV Safety, we aim to provide a high-quality service and deliver products that are fault-free and undamaged.',
    'If you need to return an item, please contact our team on 01382 591400 to arrange this.',
  ],
  points: [
    'Within 14 days of delivery: You’re entitled to a full refund or a replacement.',
    'After 14 days: We’ll review the situation and may offer a replacement where appropriate.',
  ],
  outro: 'For more information or assistance, please get in touch with our team.',
  cta: 'Contact us',
};

export const projects = {
  title: 'Projects and Case Studies',
  body: [
    'Explore a range of case studies projects which highlight real-life examples of how some of the products available on the HAZPREV Safety website can be applied to your work environment.',
    'Discover how our high quality products provide adequate safety measures and protect your workforce in-line with UK Laws and Regulations, offering vital equipment to protect the workforce and surroundings.',
  ],
};

export const kitBuilder = {
  title: 'HAZPREV Kit Builder',
  heading: 'HAZPREV Safety — Compliance Kit Builder',
  step1: { title: 'Select your industry', sub: "We'll help you build the right compliance kit for your sector.", next: 'Continue' },
  step2: { title: 'What do you need?', sub: 'Select the type of compliance package you want to build.', next: 'Build My Kit' },
  step3: { title: 'Build your kit', sub: 'Tick what you need and set quantities', selected: 'Items selected', added: 'products added', next: 'View Quote' },
  step4: {
    title: 'Your quote',
    sub: 'Review and amend your selections before submitting.',
    total: 'Total items in quote',
    another: 'Add Another Kit',
    empty: 'No products in your quote yet. Go back and build a kit.',
    remove: 'Remove',
    next: 'Continue to Your Details',
  },
  step5: {
    title: 'Your details',
    sub: "We'll prepare your bespoke compliance quote — including shipping — and have it with you within 2 hours.",
    groups: ['Contact Information', 'Delivery Information', 'Additional Notes'],
    fields: {
      Name: { label: 'Full name', placeholder: 'John Smith' },
      Company: { label: 'Company', placeholder: 'Company name' },
      Email: { label: 'Email address', placeholder: 'john@company.com' },
      Phone: { label: 'Phone number', placeholder: '+44...' },
      'Delivery Address': { label: 'Delivery Address / Site Address', placeholder: 'Street address, site name, or delivery location...' },
      Postcode: { label: 'Postcode', placeholder: 'e.g. DD2 3SN' },
      Notes: { label: 'Additional Notes', placeholder: 'Any specific requirements, site details, or compliance questions...' },
    },
    submit: 'Submit Quote Request',
  },
  done: {
    title: 'Quote request received',
    lines: ['Your bespoke compliance kit quote is being prepared.', "You'll receive it within 2 hours."],
    nextHeading: 'What happens next:',
    next: 'Our team will review your selections and prepare a full quote including product costs and shipping to your site.',
    urgent: 'For urgent enquiries call us directly on',
    urgentPhone: '01382 591400',
  },
  promises: [
    'All HAZPREV compliance kits are delivered in branded HAZPREV bags, ready to deploy on site.',
    'Free annual replenishment check included with every ongoing supply agreement.',
  ],
  back: 'Back',
  rentalBadge: 'Also in Rental',
  quoteTime: 'within 2 hours',
};

/**
 * Spelling corrections made to the old site's copy (nothing else was reworded):
 *  about:      "oiur clients" -> "our clients"; "neccesery" -> "necessary"
 *  servicing:  "competitve" -> "competitive"
 *  contact:    "communcation" -> "communication"
 *  case study: "Extingusihers" -> "Extinguishers"; "proffesional" -> "professional"; "Incase" -> "In case"
 *  rental PDF: "Traffic Safety Barries" -> "Traffic Safety Barriers"
 *  slogan:     "YOUR SAFETY, IS OUR PRIORITY" -> "Your safety is our priority" (comma removed)
 * Brief-driven changes (Dec 2026): phone, email and address replaced by the brief's details;
 *  "marine" dropped from the About intro and the industries list; the hire page sentence that
 *  pointed to the rental price PDF removed (no public pricing).
 * Left exactly as written (client to decide): "Site Stationary Packages" (the body text spells it
 * "stationery"), "Our goal is develop personal relationships", "dependant on location".
 */

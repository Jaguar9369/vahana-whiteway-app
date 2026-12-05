export const LOCALITIES = [
  { id: 'tellapur', name: 'Tellapur', zone: 'West Hyderabad', slot: '5:30 AM – 6:45 AM' },
  { id: 'kokapet', name: 'Kokapet', zone: 'West Hyderabad', slot: '5:30 AM – 6:45 AM' },
  { id: 'kompally', name: 'Kompally', zone: 'North Hyderabad', slot: '5:45 AM – 7:00 AM' },
  { id: 'narsingi', name: 'Narsingi', zone: 'West Hyderabad', slot: '5:30 AM – 6:45 AM' },
  { id: 'gachibowli', name: 'Gachibowli', zone: 'IT Corridor', slot: '5:45 AM – 7:00 AM' },
  { id: 'jubilee-hills', name: 'Jubilee Hills', zone: 'Central Hyderabad', slot: '5:45 AM – 7:00 AM' },
];

export const CATEGORIES = [
  { id: 'all', label: 'All Essentials' },
  { id: 'milk', label: 'Cow & Buffalo Milk' },
  { id: 'a2', label: 'A2 Desi Gir' },
  { id: 'paneer', label: 'Fresh Paneer' },
  { id: 'ghee', label: 'Pure Ghee' },
];

export const SUBSCRIPTION_TERMS = {
  monthly: {
    id: 'monthly',
    name: 'Monthly Plan',
    badge: 'SAVE 10%',
    discountRate: 0.1,
    months: 1,
    deliveriesPerMonth: 30,
    tagline: 'Flexible 30-day cycle with free morning doorstep delivery',
    perks: [
      '10% off every scheduled delivery',
      'Free 7:00 AM doorstep cold-chain delivery',
      '1-tap pause, skip, or modify quantity before 10 PM',
      'Zero cancellation fee — pause for vacation anytime',
    ],
  },
  annual: {
    id: 'annual',
    name: 'Annual Harvest Plan',
    badge: 'SAVE 18% • BEST VALUE',
    discountRate: 0.18,
    months: 12,
    deliveriesPerMonth: 30,
    tagline: '12-month price lock + priority 6:30 AM slot & monthly artisan perks',
    perks: [
      '18% off every delivery all year long',
      'Guaranteed 12-month price lock against seasonal dairy hikes',
      'Free 200 g Fresh Malai Paneer delivered once every month',
      'Automatic rollover of paused/vacation days into extra validity',
      'Priority 5:30–6:30 AM slot + complimentary insulated door bag',
    ],
  },
};

export const PRODUCTS = [
  {
    id: 'cow-milk',
    name: 'Farm Fresh Cow Milk',
    category: 'milk',
    tag: 'Most Subscribed',
    origin: 'Mysireddypally Farms, Nalgonda',
    fatSnf: 'Fat 3.8% • SNF 8.5%',
    image: './images/cow-milk.jpg',
    description:
      'Light, naturally sweet daily cow milk chilled within 2 hours of milking. Zero preservatives, hormones, or antibiotics.',
    defaultFrequency: 'daily',
    variants: [
      { id: '500ml', label: '500 ml', price: 45 },
      { id: '1l', label: '1 L', price: 88 },
      { id: '1.5l', label: '1.5 L', price: 130 },
      { id: '2l', label: '2 L', price: 172 },
    ],
  },
  {
    id: 'buffalo-milk',
    name: 'Thick Farm Buffalo Milk',
    category: 'milk',
    tag: 'Rich Malai',
    origin: 'Bommalaramaram Collective',
    fatSnf: 'Fat 6.8% • SNF 9.2%',
    image: './images/buffalo-milk.jpg',
    description:
      'Creamy, dense farm buffalo milk prized for thick curd, morning filter coffee, and homemade paneer. 100% unadulterated.',
    defaultFrequency: 'daily',
    variants: [
      { id: '500ml', label: '500 ml', price: 60 },
      { id: '1l', label: '1 L', price: 118 },
      { id: '1.5l', label: '1.5 L', price: 175 },
      { id: '2l', label: '2 L', price: 230 },
    ],
  },
  {
    id: 'a2-gir-milk',
    name: 'A2 Desi Gir Cow Milk',
    category: 'a2',
    tag: 'Pure A2 Beta-Casein',
    origin: 'Free-Grazing Gir Herd, Telangana',
    fatSnf: 'Fat 4.4% • Pure A2 Protein',
    image: './images/a2-gir-milk.jpg',
    description:
      'Golden-hued milk from indigenous grass-fed Gir cows. Gentle on digestion, rich in omega-3s, and ideal for children and elders.',
    defaultFrequency: 'daily',
    variants: [
      { id: '500ml', label: '500 ml', price: 90 },
      { id: '1l', label: '1 L', price: 176 },
    ],
  },
  {
    id: 'malai-paneer',
    name: 'Fresh Malai Paneer',
    category: 'paneer',
    tag: 'Made Fresh Daily',
    origin: 'Small-Batch Morning Coagulation',
    fatSnf: 'High Protein • Soft & Spongy',
    image: './images/malai-paneer.jpg',
    description:
      'Melt-in-mouth artisan malai paneer crafted every morning from tested farm milk using natural lemon culture. Never frozen.',
    defaultFrequency: 'weekends',
    variants: [
      { id: '200g', label: '200 g', price: 130 },
      { id: '400g', label: '400 g', price: 250 },
      { id: '500g', label: '500 g', price: 310 },
    ],
  },
  {
    id: 'a2-bilona-ghee',
    name: 'A2 Bilona Desi Cow Ghee',
    category: 'ghee',
    tag: 'Hand-Churned Bilona',
    origin: 'Slow-Simmered Curd Method',
    fatSnf: 'Danedar • Rich Aroma',
    image: './images/a2-bilona-ghee.jpg',
    description:
      'Authentic cultured Gir cow ghee hand-churned from whole curd in clay pots and slow-clarified in small batches for pure golden aroma.',
    defaultFrequency: 'monthly-once',
    variants: [
      { id: '250ml', label: '250 ml', price: 510 },
      { id: '500ml', label: '500 ml', price: 950 },
      { id: '1l', label: '1 L', price: 1840 },
    ],
  },
  {
    id: 'buffalo-ghee',
    name: 'Traditional Buffalo Ghee',
    category: 'ghee',
    tag: 'Farmer Collective',
    origin: 'Slow-Clarified Cream Method',
    fatSnf: 'Velvety Granular Texture',
    image: './images/buffalo-ghee.jpg',
    description:
      'Rich, aromatic farm buffalo ghee with signature pale-gold granular danedar texture. Ideal for dals, rotis, and festive sweets.',
    defaultFrequency: 'monthly-once',
    variants: [
      { id: '250ml', label: '250 ml', price: 390 },
      { id: '500ml', label: '500 ml', price: 720 },
      { id: '1l', label: '1 L', price: 1390 },
    ],
  },
];

export const FREQUENCY_OPTIONS = [
  { id: 'daily', label: 'Daily', daysPerMonth: 30, days: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'alternate', label: 'Alternate Days', daysPerMonth: 15, days: [1, 3, 5, 0] },
  { id: 'weekdays', label: 'Weekdays (Mon–Fri)', daysPerMonth: 22, days: [1, 2, 3, 4, 5] },
  { id: 'weekends', label: 'Weekends (Sat–Sun)', daysPerMonth: 8, days: [0, 6] },
  { id: 'monthly-once', label: 'Once a Month (1st)', daysPerMonth: 1, days: [] },
  { id: 'custom', label: 'Custom Days', daysPerMonth: 12, days: [1, 3, 5] },
];

export const LAB_BATCH_REPORTS = {
  'cow-milk': {
    batchId: 'VWW-261205-CW',
    collectedAt: '3:40 AM • Mysireddypally Chilling Hub',
    chilledTemp: '3.7°C',
    testsPassed: '45 / 45 Passed',
    metrics: [
      { label: 'Fat Content', value: '3.9%', pass: true },
      { label: 'SNF Reading', value: '8.6%', pass: true },
      { label: 'Antibiotics', value: 'Absent', pass: true },
      { label: 'Synthetic Hormones', value: 'Absent', pass: true },
      { label: 'Urea & Neutralizers', value: '0.00%', pass: true },
      { label: 'Cold-Chain Temp', value: '3.7°C', pass: true },
    ],
  },
  'buffalo-milk': {
    batchId: 'VWW-261205-BF',
    collectedAt: '3:25 AM • Bommalaramaram Collective',
    chilledTemp: '3.6°C',
    testsPassed: '45 / 45 Passed',
    metrics: [
      { label: 'Fat Content', value: '6.9%', pass: true },
      { label: 'SNF Reading', value: '9.3%', pass: true },
      { label: 'Antibiotics', value: 'Absent', pass: true },
      { label: 'Synthetic Hormones', value: 'Absent', pass: true },
      { label: 'Added Water / Starch', value: '0.00%', pass: true },
      { label: 'Cold-Chain Temp', value: '3.6°C', pass: true },
    ],
  },
  'a2-gir-milk': {
    batchId: 'VWW-261205-A2',
    collectedAt: '3:50 AM • Nalgonda Gir Pasture',
    chilledTemp: '3.8°C',
    testsPassed: '48 / 48 Passed',
    metrics: [
      { label: 'Fat Content', value: '4.5%', pass: true },
      { label: 'A2 Beta-Casein', value: '100% Pure', pass: true },
      { label: 'Antibiotics', value: 'Absent', pass: true },
      { label: 'Preservatives', value: 'None', pass: true },
      { label: 'Bacterial Count (MBR)', value: 'Grade A+', pass: true },
      { label: 'Cold-Chain Temp', value: '3.8°C', pass: true },
    ],
  },
};

export const TESTIMONIALS = [
  {
    name: 'Ananya Reddy',
    locality: 'My Home Tridasa, Tellapur',
    plan: 'Annual Harvest Subscriber',
    quote:
      'We switched to Vahana Whiteway A2 Gir cow milk and Buffalo milk 8 months ago. The milk arrives quietly before 6:30 AM every morning, and pausing deliveries when we travel takes literally two taps.',
  },
  {
    name: 'Karthik & Swathi Rao',
    locality: 'Rajapushpa Provincia, Narsingi',
    plan: 'Monthly Care Subscriber',
    quote:
      'Their Fresh Malai Paneer stays genuinely soft without soaking in warm water, and the Bilona ghee smells like my grandmother’s kitchen. Knowing it comes directly from a farmer collective gives total peace of mind.',
  },
  {
    name: 'Dr. Ramesh Kulkarni',
    locality: 'Aparna Kanopy, Kompally',
    plan: 'Annual Harvest Subscriber',
    quote:
      'The daily lab report and 18% annual savings made it a no-brainer for our family of five. Adjusting milk quantity for weekend guests directly from the calendar is effortless on both phone and laptop.',
  },
];

export const INITIAL_SUBSCRIPTIONS = [
  {
    id: 'sub-demo-1',
    productId: 'cow-milk',
    variantId: '1l',
    qty: 1,
    frequency: 'daily',
    customDays: [0, 1, 2, 3, 4, 5, 6],
    term: 'annual',
    status: 'active',
    deliveryPref: 'Leave in Insulated Bag',
    startDate: '2026-12-01',
    unitPrice: 88,
    discountedPrice: Math.round(88 * 0.82),
  },
  {
    id: 'sub-demo-2',
    productId: 'malai-paneer',
    variantId: '200g',
    qty: 1,
    frequency: 'weekends',
    customDays: [0, 6],
    term: 'monthly',
    status: 'active',
    deliveryPref: 'Ring Bell',
    startDate: '2026-12-01',
    unitPrice: 130,
    discountedPrice: Math.round(130 * 0.9),
  },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-101',
    title: 'UPI Wallet Recharge (Bonus +₹150)',
    date: '02 Dec 2026, 8:14 AM',
    amount: 2150,
    type: 'credit',
  },
  {
    id: 'tx-102',
    title: 'Morning Delivery • Cow Milk (1 L)',
    date: '05 Dec 2026, 6:12 AM',
    amount: 72,
    type: 'debit',
  },
  {
    id: 'tx-103',
    title: 'Morning Delivery • Cow Milk (1 L) + Paneer',
    date: '04 Dec 2026, 6:18 AM',
    amount: 189,
    type: 'debit',
  },
  {
    id: 'tx-104',
    title: 'Skipped Day Rollover Credit',
    date: '03 Dec 2026, 9:40 PM',
    amount: 72,
    type: 'credit',
  },
];

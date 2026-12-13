export interface VoiceTalkTurn {
  who: 'trader' | 'customer' | 'machine';
  text: string;
  shows?: 'credit' | 'cash';
}

export interface VoiceBillItem {
  receiptLabel: string;
  receiptAmount: string;
  screenItem?: string;
  screenDetail?: string;
}

export interface VoiceBillPreset {
  id: string;
  chipLabel: string;
  langLabel: string;
  shopName: string;
  mandiName: string;
  customerName: string;
  receiptTo?: string;
  billNumber: string;
  timestamp: string;
  face: string;
  spokenHindi: string;
  talk: VoiceTalkTurn[];
  items: VoiceBillItem[];
  totalAmount: string;
  settled: string;
  credit?: {
    due: number;
    cash: number;
  };
}

export const VOICE_BILL_PRESETS: VoiceBillPreset[] = [
  {
    id: 'wheat',
    chipLabel: 'गेहूँ',
    langLabel: 'हिन्दी',
    shopName: 'Gupta Traders',
    mandiName: 'Vashi APMC, Navi Mumbai',
    customerName: 'राजू भाई',
    receiptTo: 'Raju Bhai',
    billNumber: '#3301',
    timestamp: '12 Nov 11:05',
    face: 'media/people/ramesh.svg',
    spokenHindi: 'राजू भाई, 10 क्विंटल गेहूँ एक नंबर दाना, 2,600 रुपये क्विंटल, बिल बना दे',
    talk: [
      { who: 'trader', text: 'राजू भाई का उधार कितना है?', shows: 'credit' },
      { who: 'machine', text: 'राजू भाई का ₹1,50,000 बाकी है' },
      { who: 'customer', text: 'अच्छा ठीक है, तो 25 हज़ार ये जमा कर लो' },
      { who: 'trader', text: 'ठीक है, 25 हज़ार कैश कर दे', shows: 'cash' },
      { who: 'machine', text: '₹25,000 जमा हो गया, अब ₹1,25,000 बाकी है' },
      { who: 'customer', text: 'और भैया, 10 क्विंटल गेहूँ भी दे दो, एक नंबर दाना' },
    ],
    items: [
      {
        receiptLabel: 'Wheat Dana 10qtl',
        receiptAmount: '26,000',
        screenItem: 'Wheat dana, No. 1',
        screenDetail: '10 qtl × ₹2,600',
      },
      {
        receiptLabel: 'Mandi fee',
        receiptAmount: '520',
        screenDetail: '2%',
      },
    ],
    totalAmount: '26,520',
    settled: 'On credit',
    credit: { due: 150000, cash: 25000 },
  },
  {
    id: 'grapes',
    chipLabel: 'अंगूर',
    langLabel: 'हिन्दी',
    shopName: 'Yadav Fruits',
    mandiName: 'Lasalgaon, Nashik',
    customerName: 'ग्राहक',
    billNumber: '#3302',
    timestamp: '12 Nov 11:08',
    face: 'media/people/bansal.svg',
    spokenHindi: '12 क्रेट अंगूर 550 रुपये, 8 क्रेट अनार 650 रुपये, लोडिंग 400 रुपये, पेमेंट UPI से',
    talk: [{ who: 'customer', text: '12 क्रेट अंगूर और 8 क्रेट अनार चाहिए, लोडिंग भी करवा देना' }],
    items: [
      {
        receiptLabel: 'Grapes 12cr',
        receiptAmount: '6,600',
        screenItem: 'Grapes',
        screenDetail: '12 crates × ₹550',
      },
      {
        receiptLabel: 'Pomegranate 8cr',
        receiptAmount: '5,200',
        screenItem: 'Pomegranate',
        screenDetail: '8 crates × ₹650',
      },
      { receiptLabel: 'Loading', receiptAmount: '400' },
      { receiptLabel: 'Mandi fee', receiptAmount: '236', screenDetail: '2%' },
    ],
    totalAmount: '12,436',
    settled: 'Paid by UPI',
  },
  {
    id: 'mango',
    chipLabel: 'आम',
    langLabel: 'हिन्दी',
    shopName: 'Ansari Fruits',
    mandiName: 'Azadpur Mandi, Delhi',
    customerName: 'ग्राहक',
    billNumber: '#3303',
    timestamp: '12 Nov 11:12',
    face: 'media/people/khan.svg',
    spokenHindi: '10 पेटी आम 1,200 रुपये, 20 दर्जन केला 60 रुपये, हमाली 200, 15 दिन उधार',
    talk: [{ who: 'customer', text: '10 पेटी आम और 20 दर्जन केला दे दो, पैसे 15 दिन में दूँगा' }],
    items: [
      {
        receiptLabel: 'Mango 10cr',
        receiptAmount: '12,000',
        screenItem: 'Mango',
        screenDetail: '10 crates × ₹1,200',
      },
      {
        receiptLabel: 'Banana 20dz',
        receiptAmount: '1,200',
        screenItem: 'Banana',
        screenDetail: '20 dozen × ₹60',
      },
      { receiptLabel: 'Hamali', receiptAmount: '200' },
      { receiptLabel: 'Mandi fee', receiptAmount: '264', screenDetail: '2%' },
    ],
    totalAmount: '13,664',
    settled: 'On credit for 15 days',
  },
];

export interface CommodityRiskProfile {
  key: string;
  label: string;
  baseHitPct: number;
  highRiskThreshold: number;
  primaryPeril: string;
  secondaryPeril: string;
  lossPerTruckMinLakh: number;
  lossPerTruckMaxLakh: number;
  settledForTraders: string;
  reportedNotes: [string, string];
}

export const COMMODITY_RISKS: CommodityRiskProfile[] = [
  {
    key: 'tender-coconut',
    label: 'Tender coconut',
    baseHitPct: 49,
    highRiskThreshold: 70,
    primaryPeril: 'Engine seizure · 10–15%',
    secondaryPeril: 'Highway breakdown · 8%',
    lossPerTruckMinLakh: 0.7,
    lossPerTruckMaxLakh: 2.26,
    settledForTraders: '₹87 lakh',
    reportedNotes: ['Monsoon & winter accidents', 'Theft & cargo loss'],
  },
  {
    key: 'tomato',
    label: 'Tomato',
    baseHitPct: 86,
    highRiskThreshold: 70,
    primaryPeril: 'Accident · 16–18%',
    secondaryPeril: 'Engine seizure · 20%',
    lossPerTruckMinLakh: 1.1,
    lossPerTruckMaxLakh: 2.8,
    settledForTraders: '₹2 crore+',
    reportedNotes: ['Vehicle & small cargo theft', 'High-speed routes'],
  },
  {
    key: 'pomegranate',
    label: 'Pomegranate',
    baseHitPct: 62,
    highRiskThreshold: 70,
    primaryPeril: 'Cargo pilferage · 12%',
    secondaryPeril: 'Crate crush / overturn · 9%',
    lossPerTruckMinLakh: 1.4,
    lossPerTruckMaxLakh: 3.2,
    settledForTraders: '₹94 lakh',
    reportedNotes: ['Long-haul transit delays', 'Loading & unloading loss'],
  },
  {
    key: 'mango',
    label: 'Mango',
    baseHitPct: 68,
    highRiskThreshold: 70,
    primaryPeril: 'Heat / transit spoilage · 14%',
    secondaryPeril: 'Road accident · 11%',
    lossPerTruckMinLakh: 1.2,
    lossPerTruckMaxLakh: 2.9,
    settledForTraders: '₹1.1 crore',
    reportedNotes: ['Summer highway delays', 'Rainwater & tarpaulin damage'],
  },
];

export const MANDI_CITIES = [
  { name: 'Lasalgaon', region: 'Maharashtra', x: 126, y: 262, focus: 'Onion & Grape APMC', traders: '1,420' },
  { name: 'Sopore', region: 'Jammu & Kashmir', x: 145, y: 52, focus: 'Apple & Walnut Mandi', traders: '680' },
  { name: 'Guntur', region: 'Andhra Pradesh', x: 204, y: 318, focus: 'Chilli & Cotton Yard', traders: '1,180' },
  { name: 'Unjha', region: 'Gujarat', x: 102, y: 194, focus: 'Jeera & Spice APMC', traders: '1,340' },
  { name: 'Kolar', region: 'Karnataka', x: 176, y: 356, focus: 'Tomato Wholesale Hub', traders: '1,510' },
  { name: 'Khanna', region: 'Punjab', x: 158, y: 92, focus: 'Wheat & Paddy Grain Market', traders: '980' },
  { name: 'Indore', region: 'Madhya Pradesh', x: 162, y: 202, focus: 'Soybean & Onion Mandi', traders: '1,290' },
  { name: 'Azadpur', region: 'Delhi', x: 170, y: 122, focus: 'Asia’s Largest Fruit & Veg Hub', traders: '3,120' },
  { name: 'Koyambedu', region: 'Chennai, Tamil Nadu', x: 206, y: 362, focus: 'Perishables & Coconut Hub', traders: '1,640' },
  { name: 'Nizamabad', region: 'Telangana', x: 178, y: 282, focus: 'Turmeric & Maize APMC', traders: '840' },
  { name: 'Kota', region: 'Rajasthan', x: 142, y: 162, focus: 'Coriander & Mustard Mandi', traders: '790' },
  { name: 'Siliguri', region: 'West Bengal', x: 292, y: 160, focus: 'Pineapple & Ginger Hub', traders: '710' },
  { name: 'Jalgaon', region: 'Maharashtra', x: 146, y: 242, focus: 'Banana & Pulse Market', traders: '920' },
  { name: 'Muzaffarpur', region: 'Bihar', x: 264, y: 162, focus: 'Lychee & Grain Yard', traders: '630' },
  { name: 'Kalamna', region: 'Nagpur, Maharashtra', x: 186, y: 234, focus: 'Orange & Grain APMC', traders: '1,090' },
  { name: 'Guwahati', region: 'Assam', x: 344, y: 146, focus: 'Northeast Produce Hub', traders: '540' },
];

export const FEATURED_MANDIS = [
  { name: 'Azadpur Mandi', city: 'Delhi' },
  { name: 'Vashi APMC', city: 'Navi Mumbai' },
  { name: 'Gultekdi Market Yard', city: 'Pune' },
  { name: 'Koyambedu Market', city: 'Chennai' },
  { name: 'Lasalgaon APMC', city: 'Nashik' },
];

export const PARTNER_BADGES = [
  'Licensed General Insurers',
  '21-Day Standard Claim Payout',
  '5-Day Urgent Claim Track',
  '110% Transit Coverage',
  'Hindi & Marathi Voice ASR',
  'Thermal Print on POS',
  'Automated Khata Sync',
  'Polite AI Recovery Calls',
];

export const FAQS: Record<'billing' | 'credit' | 'insurance', Array<{ q: string; a: string }>> = {
  billing: [
    {
      q: 'How does voice billing work in a noisy mandi?',
      a: 'Speak items, weights, and rates naturally in Hindi or Marathi. Preloaded shop dictionaries match your local produce names and customer accounts.',
    },
    {
      q: 'Which languages does it understand?',
      a: 'Hindi and Marathi spoken the way mandis speak them, with additional regional Indian languages rolling out.',
    },
    {
      q: 'What if it hears something wrong?',
      a: 'Every bill appears on screen before printing—re-speak the line or fix any field with a single tap.',
    },
    {
      q: 'Do my staff need training?',
      a: 'If they can say a bill out loud, they can run it. Field teams configure your catalog and train staff right at your stall.',
    },
  ],
  credit: [
    {
      q: 'Will my customers know reminders are from me?',
      a: 'Yes. Texts, voice notes, and AI calls go out in your shop name referencing your exact bill and balance.',
    },
    {
      q: 'Which languages does the AI caller speak?',
      a: 'Natural conversational Hindi out of the box, with regional language expansion.',
    },
    {
      q: 'Do I need the billing machine to use credit recovery?',
      a: 'It works best together—every credit bill lands in your khata automatically—or standalone via onboarding.',
    },
    {
      q: 'Will calls upset my customers?',
      a: 'Calls stay polite, stop automatically once paid, disputed, or a date is promised, and follow your chosen cadence.',
    },
  ],
  insurance: [
    {
      q: 'What does mandi cargo cover protect?',
      a: 'The produce on the truck from farm or godown to the mandi—accidents, overturning, fire, theft, rainwater, and loading damage.',
    },
    {
      q: 'Who issues the policy?',
      a: 'Licensed Indian general insurance partners issue the policy wording; we help you quote, issue, and file claims.',
    },
    {
      q: 'How fast are claims settled?',
      a: 'Approved claims are paid in 21 days, with an accelerated 5-day urgent payout track for eligible loads.',
    },
  ],
};

/**
 * Choice Mobile Unified Modern Product Catalog
 * Aggregates Phones, Earbuds, Wearables & Charging, Smart Home, TVs, and Air Conditioners
 * with complete specifications, highlights, variants, and an interactive detail modal.
 */

import { MOBILE_CATALOG } from './catalog.js';
import { audioCatalog, gear } from './gear.js';
import { collections } from './appliances.js';
import { responsiveImgAttrs } from './img-utils.js';

const VISIBLE_PRODUCT_LIMIT = 10;

const CATEGORY_META = [
  { id: 'all', label: 'All Products' },
  { id: 'phones', label: 'Phones' },
  { id: 'earbuds', label: 'Earbuds' },
  { id: 'accessories', label: 'Wearables & Gear' },
  { id: 'home', label: 'Smart Home' },
  { id: 'tvs', label: 'TVs' },
  { id: 'ac', label: 'Air Conditioners' },
];

const BUD_SWATCHES = {
  Porcelain: '#e5d9c7',
  Olive: '#6c704f',
  Peony: '#ff83a4',
  Hazel: '#414544',
  Fog: '#d3e0db',
  Berry: '#ed2944',
  Iris: '#b9bfee',
};

const PHONE_DETAILS = {
  'pixel-9-pro': {
    badge: 'AI Flagship',
    rating: 4.9,
    reviews: 1420,
    tagline: 'Pro triple-camera system powered by Google Tensor G4.',
    description:
      'Engineered with a bright 6.3-inch Super Actua LTPO OLED display, 5x optical telephoto lens, and seven years of OS and security updates. Factory unlocked for every major 5G carrier.',
    highlights: ['6.3" 120Hz OLED', 'Tensor G4', '48MP 5x Telephoto', '7-Yr Updates'],
    inTheBox: ['Google Pixel 9 Pro', '1m USB-C to USB-C cable (USB 2.0)', 'SIM ejector tool', 'Quick start & warranty guide'],
    warranty: '1-year Google & Choice Mobile warranty · 14-day returns',
    connectivity: '5G Sub-6/mmWave · Wi-Fi 7 · Bluetooth 5.3 · Dual eSIM/Nano-SIM',
  },
  'iphone-16-pro': {
    badge: 'Titanium Pro',
    rating: 4.9,
    reviews: 2180,
    tagline: 'Grade-5 titanium design with A18 Pro and 4K 120fps Dolby Vision.',
    description:
      'Built around the A18 Pro chip and a dedicated Camera Control button, iPhone 16 Pro pairs a 48MP Fusion camera with studio-quality mics and all-day battery life.',
    highlights: ['6.3" ProMotion', 'Apple A18 Pro', '48MP Fusion + 5x', 'MagSafe 25W'],
    inTheBox: ['Apple iPhone 16 Pro', 'USB-C Charge Cable (1m)', 'Documentation & warranty card'],
    warranty: '1-year Apple limited warranty · Choice Care+ eligible',
    connectivity: '5G Sub-6/mmWave · Wi-Fi 7 · Bluetooth 5.3 · Dual eSIM',
  },
  'xiaomi-15-ultra': {
    badge: 'Leica Optics',
    rating: 4.8,
    reviews: 860,
    tagline: '1-inch main sensor and 200MP Leica periscope telephoto.',
    description:
      'Co-engineered with Leica, the Xiaomi 15 Ultra combines a 1-inch Summilux main lens with a 200MP periscope zoom, WQHD+ 120Hz AMOLED panel, and 90W HyperCharge.',
    highlights: ['6.73" WQHD+ AMOLED', 'Snapdragon 8 Elite', '200MP Leica Zoom', '90W HyperCharge'],
    inTheBox: ['Xiaomi 15 Ultra', '90W HyperCharge adapter', 'USB-C cable', 'Protective clear case & SIM tool'],
    warranty: '1-year Choice Mobile global warranty · 14-day returns',
    connectivity: '5G Dual-SIM · Wi-Fi 7 · Bluetooth 5.4 · IR Blaster',
  },
  'vivo-x200-pro': {
    badge: 'ZEISS 200MP',
    rating: 4.8,
    reviews: 740,
    tagline: '200MP ZEISS APO telephoto with a 6,000 mAh silicon-anode battery.',
    description:
      'Designed for low-light telephoto portraits and marathon battery endurance, featuring Dimensity 9400 silicon, ZEISS T* lens coating, and IP68/IP69 protection.',
    highlights: ['6.78" LTPO AMOLED', 'Dimensity 9400', '200MP ZEISS APO', '6,000 mAh Battery'],
    inTheBox: ['Vivo X200 Pro', '90W FlashCharge adapter', 'USB-C cable', 'Protective case & SIM tool'],
    warranty: '1-year Choice Mobile global warranty · 14-day returns',
    connectivity: '5G Dual-SIM · Wi-Fi 7 · Bluetooth 5.4 · NFC',
  },
  'realme-gt7-pro': {
    badge: 'Value Flagship',
    rating: 4.7,
    reviews: 690,
    tagline: '6,500 mAh Titan battery and 120W SuperVOOC charging.',
    description:
      'Flagship Snapdragon 8 Elite performance paired with a vibrant Samsung Eco² OLED Plus screen, underwater photography mode, and 0–100% charging in under 35 minutes.',
    highlights: ['6.78" Eco² OLED', 'Snapdragon 8 Elite', '6,500 mAh', '120W SuperVOOC'],
    inTheBox: ['Realme GT 7 Pro', '120W SuperVOOC charger', 'USB-C cable', 'Matte case & SIM ejector'],
    warranty: '1-year Choice Mobile warranty · 14-day returns',
    connectivity: '5G Dual-SIM · Wi-Fi 7 · Bluetooth 5.4 · IP69 Rated',
  },
  'galaxy-s25-ultra': {
    badge: 'S Pen Ultra',
    rating: 4.9,
    reviews: 1940,
    tagline: '6.9-inch Dynamic AMOLED 2X with integrated S Pen and 200MP quad camera.',
    description:
      'Samsung’s flagship workstation in a titanium frame with Gorilla Armor 2 anti-reflective glass, Galaxy AI tools, 200MP main sensor, and built-in S Pen precision.',
    highlights: ['6.9" AMOLED 2X', 'SD 8 Elite Galaxy', '200MP Quad + S Pen', 'Titanium Frame'],
    inTheBox: ['Samsung Galaxy S25 Ultra', 'Integrated S Pen', 'USB-C data cable', 'SIM ejection pin'],
    warranty: '1-year Samsung & Choice Mobile warranty · Choice Care+ eligible',
    connectivity: '5G Sub-6/mmWave · Wi-Fi 7 · UWB · Bluetooth 5.4',
  },
};

const AUDIO_DETAILS = {
  apple: {
    badge: 'Spatial ANC',
    rating: 4.9,
    reviews: 3120,
    tagline: 'H2-powered Active Noise Cancellation and Adaptive Audio.',
    description:
      'Custom Apple H2 silicon delivers up to 2x stronger Active Noise Cancellation, Conversation Awareness, Personalized Spatial Audio, and a MagSafe USB-C charging case.',
    highlights: ['Apple H2 Chip', 'Adaptive Audio', 'Up to 30h Case', 'USB-C MagSafe'],
    specs: {
      'Noise Cancellation': 'Pro-level ANC + Adaptive Transparency',
      'Battery Life': 'Up to 6 hrs (30 hrs with MagSafe case)',
      'Audio Tech': 'Personalized Spatial Audio + Dynamic Head Tracking',
      'Durability': 'IP54 dust, sweat & water resistant',
    },
  },
  samsung: {
    badge: 'Hi-Fi 24-bit',
    rating: 4.8,
    reviews: 1290,
    tagline: 'Dual-amp blade design with 24-bit Hi-Fi sound and Galaxy AI.',
    description:
      'Features planar tweeters and dynamic woofers driven by dual amplifiers for crisp studio detail, real-time Interpreter translation, and adaptive noise control.',
    highlights: ['Dual Amplifier', '24-bit / 96kHz', 'Blade Lights', 'IP57 Rated'],
    specs: {
      'Noise Cancellation': 'Adaptive ANC + Siren & Voice Detect',
      'Battery Life': 'Up to 6 hrs ANC on (26 hrs with case)',
      'Audio Tech': '2-way speaker + 24-bit SSC Hi-Fi',
      'Durability': 'IP57 dust & water resistant',
    },
  },
  pro: {
    badge: 'Tensor A1',
    rating: 4.9,
    reviews: 1580,
    tagline: 'Twist-to-adjust fit with Silent Seal 2.0 ANC and Gemini Live.',
    description:
      'Built with the custom Tensor A1 audio chip that adapts to your environment 3 million times per second, delivering 30-hour battery life and wireless charging.',
    highlights: ['Silent Seal 2.0', 'Tensor A1 Chip', '30h w/ Case', 'Wireless Charge'],
    specs: {
      'Noise Cancellation': 'Silent Seal 2.0 ANC + Transparency',
      'Battery Life': 'Up to 8 hrs ANC on (30 hrs with case)',
      'Audio Tech': '11mm dynamic driver + Spatial Audio w/ head tracking',
      'Durability': 'IP54 earbuds · IPX4 wireless case',
    },
  },
  '2a': {
    badge: 'Everyday ANC',
    rating: 4.7,
    reviews: 910,
    tagline: 'Lightweight comfort with Silent Seal 1.5 noise cancellation.',
    description:
      'Powered by the Tensor A1 processor for clear calls in wind, hands-free Gemini assistance, and vibrant color options with up to 20 hours of listening.',
    highlights: ['Silent Seal 1.5', 'Tensor A1 Chip', '20h w/ Case', '4 Colorways'],
    specs: {
      'Noise Cancellation': 'Silent Seal 1.5 ANC',
      'Battery Life': 'Up to 7 hrs (20 hrs with USB-C case)',
      'Audio Tech': 'Custom 11mm driver + Clear Calling',
      'Durability': 'IP54 sweat & water resistant',
    },
  },
  oneplus: {
    badge: 'Dual Drivers',
    rating: 4.7,
    reviews: 640,
    tagline: 'Coaxial dual drivers with 49dB Adaptive ANC and LHDC 5.0.',
    description:
      'Pairs a 10.4mm woofer with a 6mm tweeter for punchy bass and sparkling highs, backed by 44 hours of total playback and fast 10-minute charging.',
    highlights: ['49dB ANC', 'Coaxial Dual Driver', '44h Total Battery', 'LHDC 5.0 Hi-Res'],
    specs: {
      'Noise Cancellation': '49dB Smart Adaptive ANC',
      'Battery Life': 'Up to 10 hrs (44 hrs with case)',
      'Audio Tech': '10.4mm woofer + 6mm tweeter · LHDC 5.0',
      'Durability': 'IP55 dust & water resistant',
    },
  },
  sony: {
    badge: 'Audiophile Pick',
    rating: 4.9,
    reviews: 1850,
    tagline: 'Industry-leading dual-processor ANC with LDAC Hi-Res Wireless.',
    description:
      'Sony’s flagship V2 and QN2e processors silence low-end rumble and city chatter while Dynamic Driver X reproduces rich vocals and studio-grade detail.',
    highlights: ['Dual Processor ANC', 'LDAC Hi-Res', '24h Battery', 'Multipoint BT'],
    specs: {
      'Noise Cancellation': 'Integrated V2 + HD Noise Cancelling QN2e',
      'Battery Life': 'Up to 8 hrs ANC on (24 hrs with Qi case)',
      'Audio Tech': '8.4mm Dynamic Driver X · DSEE Extreme · LDAC',
      'Durability': 'IPX4 splash resistant',
    },
  },
  realme: {
    badge: 'Best Value ANC',
    rating: 4.6,
    reviews: 520,
    tagline: '50dB Smart ANC with 12.4mm mega titanium driver.',
    description:
      'Delivers Hi-Res LHDC 5.0 audio, ultra-low 55ms gaming latency, and 40 hours of total battery life in a sleek pebble case.',
    highlights: ['50dB ANC', '12.4mm Driver', '40h Playback', '55ms Low Latency'],
    specs: {
      'Noise Cancellation': '50dB Active Noise Cancellation',
      'Battery Life': 'Up to 10 hrs (40 hrs with case)',
      'Audio Tech': '12.4mm titanium-coated driver · LHDC 5.0',
      'Durability': 'IP55 dust & water resistant',
    },
  },
  nothing: {
    badge: 'Design Icon',
    rating: 4.7,
    reviews: 780,
    tagline: 'Transparent case design with 45dB ANC and ChatGPT integration.',
    description:
      'Compact pocket-friendly transparent case housing 11mm PMI + TPU drivers, LDAC support, dual-device connection, and up to 42.5 hours of total listening.',
    highlights: ['45dB Smart ANC', '11mm Custom Driver', '42.5h Battery', 'LDAC Support'],
    specs: {
      'Noise Cancellation': '45dB Smart Adaptive ANC',
      'Battery Life': 'Up to 9.5 hrs (42.5 hrs with case)',
      'Audio Tech': '11mm dynamic driver · Bass Enhance · LDAC',
      'Durability': 'IP54 earbuds · IPX2 case',
    },
  },
  xiaomi: {
    badge: 'Budget Star',
    rating: 4.5,
    reviews: 490,
    tagline: '46dB wide-frequency ANC and 40-hour total battery.',
    description:
      'Everyday wireless earbuds with a 12.4mm titanium diaphragm, dual-mic AI wind-noise reduction, and 2 hours of playback from a 5-minute charge.',
    highlights: ['46dB ANC', '12.4mm Driver', '40h Battery', '5-Min Fast Charge'],
    specs: {
      'Noise Cancellation': '46dB 3-mode ANC + Transparency',
      'Battery Life': 'Up to 10 hrs (40 hrs with case)',
      'Audio Tech': '12.4mm titanium-plated dynamic driver',
      'Durability': 'IP54 dust & water resistant',
    },
  },
  bose: {
    badge: 'CustomTune ANC',
    rating: 4.8,
    reviews: 1410,
    tagline: 'World-class Bose quiet with CustomTune sound calibration.',
    description:
      'Automatically measures your ear canal shape each time you put them in to tailor both noise cancellation and Bose Immersive Audio specifically for you.',
    highlights: ['CustomTune ANC', 'Immersive Audio', '24h Total', 'Snapdragon Sound'],
    specs: {
      'Noise Cancellation': 'Quiet Mode + Aware Mode w/ ActiveSense',
      'Battery Life': 'Up to 6 hrs (24 hrs with case)',
      'Audio Tech': 'Bose Immersive Audio · aptX Adaptive',
      'Durability': 'IPX4 splash & sweat resistant',
    },
  },
  jbl: {
    badge: 'Pure Bass',
    rating: 4.6,
    reviews: 610,
    tagline: 'JBL Pure Bass sound with Smart Ambient and 48-hour battery.',
    description:
      'Stick-closed acoustic design with 6mm drivers tuned for JBL Pure Bass, VoiceAware 4-mic calling, and marathon 48-hour combined battery endurance.',
    highlights: ['JBL Pure Bass', '48h Total Battery', 'Active ANC', 'IP54 Rated'],
    specs: {
      'Noise Cancellation': 'Active Noise Cancelling + TalkThru',
      'Battery Life': 'Up to 12 hrs (48 hrs with case)',
      'Audio Tech': '6mm JBL Pure Bass drivers · App EQ',
      'Durability': 'IP54 dust & water resistant',
    },
  },
  vivo: {
    badge: '3D Spatial',
    rating: 4.6,
    reviews: 340,
    tagline: '30dB Intelligent ANC with 42-hour battery and 11mm driver.',
    description:
      'Featherlight 4.4g earbuds featuring Golden Ear acoustic tuning, 88ms low-latency gaming mode, and seamless dual-device switching.',
    highlights: ['30dB Smart ANC', '42h Battery', '11mm Driver', '88ms Gaming'],
    specs: {
      'Noise Cancellation': '30dB Intelligent ANC + AI Call Noise Reduction',
      'Battery Life': 'Up to 10.5 hrs (42 hrs with case)',
      'Audio Tech': '11mm dynamic driver · DeepX 3.0 Stereo',
      'Durability': 'IP54 dust & water resistant',
    },
  },
  boat: {
    badge: 'Under $30',
    rating: 4.5,
    reviews: 1920,
    tagline: '42-hour playback with ASAP Charge and ENx clear calls.',
    description:
      'Ultra-affordable daily driver delivering 8mm drivers, Insta Wake N’ Pair Bluetooth connectivity, and 75 minutes of playback from just 5 minutes on USB-C.',
    highlights: ['42h Playback', 'ASAP Fast Charge', 'ENx Voice Tech', 'IPX4 Resistant'],
    specs: {
      'Noise Cancellation': 'ENx Environmental Call Noise Cancellation',
      'Battery Life': 'Up to 6 hrs (42 hrs with case)',
      'Audio Tech': '8mm boAt Signature Sound drivers',
      'Durability': 'IPX4 sweat & splash resistant',
    },
  },
  oppo: {
    badge: 'Dolby Atmos',
    rating: 4.5,
    reviews: 410,
    tagline: '10mm titanium-plated driver with 28-hour total listening.',
    description:
      'Compact stem earbuds offering Enco Live stereo sound effects, AI deep call noise cancellation, and instant Bluetooth 5.2 pairing.',
    highlights: ['10mm Titan Driver', '28h Battery', 'AI Call Clarity', 'IPX4 Rated'],
    specs: {
      'Noise Cancellation': 'AI Deep Noise Cancellation for calls',
      'Battery Life': 'Up to 7 hrs (28 hrs with case)',
      'Audio Tech': '10mm composite titanium-plated driver',
      'Durability': 'IPX4 water resistant',
    },
  },
};

const GEAR_DETAILS = {
  watch: {
    brand: 'Google',
    category: 'accessories',
    badge: 'Wear OS 5',
    rating: 4.8,
    reviews: 760,
    tagline: 'Actua AMOLED smartwatch with Loss of Pulse Detection and ECG.',
    description:
      '45mm aerospace-grade aluminum case with a bright 2,000-nit Actua display, comprehensive heart-rate & Fitbit readiness tracking, and rapid USB-C fast charging.',
    highlights: ['45mm Actua OLED', 'ECG + Readiness', '24h+ Battery', 'Wear OS 5'],
    specs: {
      Display: '45mm Custom 3D Actua AMOLED (2,000 nits)',
      Sensors: 'ECG, cEDA, Skin Temp, Dual-Band GPS',
      Battery: 'Up to 36 hrs w/ Battery Saver · Fast Charge',
      Durability: '5 ATM / IP68 water & dust resistant',
    },
    inTheBox: ['Pixel Watch 5 (45mm)', 'Active Band (S & L)', 'USB-C Fast Charging Cable'],
  },
  charger: {
    brand: 'Google',
    category: 'accessories',
    badge: 'USB-C PD 3.0',
    rating: 4.8,
    reviews: 1120,
    tagline: 'Compact 45W GaN-ready USB-C charger with PPS fast charging.',
    description:
      'Designed to fast-charge Pixel phones, earbuds, tablets, and compact laptops safely with intelligent thermal regulation and recycled polycarbonate housing.',
    highlights: ['45W USB-C PD', 'PPS Fast Charge', 'Universal Phones', 'Compact Prongs'],
    specs: {
      Output: 'Up to 45W USB-C PD 3.0 + PPS',
      Compatibility: 'Phones, Earbuds, Tablets & USB-C Laptops',
      Finish: 'Porcelain matte recycled housing',
      Safety: 'Active thermal & over-voltage protection',
    },
    inTheBox: ['Google 45W USB-C Charger', 'Safety & warranty leaflet'],
  },
  bands: {
    brand: 'Choice Mobile',
    category: 'accessories',
    badge: 'Quick-Release',
    rating: 4.7,
    reviews: 430,
    tagline: 'Breathable woven nylon & stainless mesh straps for 20/22mm lugs.',
    description:
      'Upgrade your smartwatch comfort from gym workouts to evening wear with tool-free quick-release pins and micro-adjustable magnetic or hook-and-loop clasps.',
    highlights: ['Woven + Mesh', 'Tool-Free Pins', 'Breathable Fit', 'Universal Lug'],
    specs: {
      Materials: 'Recycled woven nylon & Milanese stainless mesh',
      Fit: 'Wrists 140mm–210mm · Universal quick-release lugs',
      Compatibility: 'Pixel Watch, Galaxy Watch & standard 20/22mm watches',
      Care: 'Washable & sweat-resistant weave',
    },
    inTheBox: ['Woven Sport Band', 'Champagne Mesh Strap', 'Quick-release spring bars'],
  },
  stand: {
    brand: 'Choice Mobile',
    category: 'accessories',
    badge: 'Qi2 15W',
    rating: 4.8,
    reviews: 540,
    tagline: 'Upright magnetic charging stand for nightstand or desk.',
    description:
      'Snap your phone onto an elevated magnetic dock in portrait or landscape mode for StandBy clocks, video calls, and certified 15W Qi2 wireless power.',
    highlights: ['15W Qi2 Fast', 'Portrait/Landscape', 'Weighted Base', 'Braided Cable'],
    imageClass: 'cm-crop-stand',
    specs: {
      Output: '15W Qi2 magnetic wireless charging',
      Orientation: '360° portrait & landscape tilt hinge',
      Compatibility: 'iPhone MagSafe & Qi2 magnetic cases',
      Included: 'Integrated 1.5m braided USB-C cable',
    },
    inTheBox: ['Magnetic Charging Stand', '1.5m braided USB-C cable', 'Quick start guide'],
  },
  puck: {
    brand: 'Choice Mobile',
    category: 'accessories',
    badge: 'Ultra-Slim Qi2',
    rating: 4.7,
    reviews: 610,
    tagline: 'Snap-on magnetic wireless charging puck in soft Fog finish.',
    description:
      'Precision-aligned neodymium magnets lock effortlessly onto your phone or earbuds case for efficient wireless charging at your desk or on the road.',
    highlights: ['Qi2 Magnetic Lock', 'Up to 15W', 'Slim Aluminum', 'Travel-Ready'],
    imageClass: 'cm-crop-puck',
    specs: {
      Output: '15W Qi2 / MagSafe-compatible wireless',
      Build: 'Anodized aluminum shell with soft-touch silicone pad',
      Cable: '1.2m reinforced USB-C cable',
      Weight: '54g pocketable travel profile',
    },
    inTheBox: ['Magnetic Wireless Charger Puck', 'Documentation'],
  },
  ring: {
    brand: 'Choice Mobile',
    category: 'accessories',
    badge: '360° Kickstand',
    rating: 4.6,
    reviews: 390,
    tagline: 'Ultra-strong magnetic grip and dual-hinge phone kickstand.',
    description:
      'Clips securely onto MagSafe or magnetic cases with 1.8kg holding force, folding completely flat in your pocket or opening into a stable hands-free stand.',
    highlights: ['1.8kg Magnet', '360° Rotation', 'Rose Gold Alloy', 'Folds Flat'],
    imageClass: 'cm-crop-ring',
    specs: {
      Material: 'CNC zinc alloy in Rose Gold finish',
      Thickness: '3.2mm ultra-slim folded profile',
      Compatibility: 'MagSafe iPhones & magnetic Android cases',
      Mechanism: 'Tested for 10,000+ hinge cycles',
    },
    inTheBox: ['Magnetic Ring Stand', 'Optional adhesive metal adapter ring'],
  },
  ultra: {
    brand: 'Apple',
    category: 'accessories',
    badge: '49mm Titanium',
    rating: 4.9,
    reviews: 1640,
    tagline: 'Rugged 49mm titanium GPS watch with 3,000-nit sapphire display.',
    description:
      'Engineered for endurance athletes, divers, and everyday explorers with dual-frequency L1+L5 GPS, 100m water resistance, and up to 72 hours in Low Power Mode.',
    highlights: ['49mm Titanium', '3,000-Nit OLED', 'Dual-Freq GPS', '36–72h Battery'],
    specs: {
      Case: '49mm Aerospace-grade Titanium · Sapphire Crystal',
      Display: '3,000-nit Always-On Retina LTPO OLED',
      Battery: '36 hrs normal · 72 hrs Low Power Mode',
      Durability: 'WR100 (100m) · EN13319 dive · MIL-STD 810H',
    },
    inTheBox: ['Apple Watch Ultra 2', 'Trail/Ocean Band', 'USB-C Magnetic Fast Charger'],
  },
  edge: {
    brand: 'Fitbit',
    category: 'accessories',
    badge: '7-Day Battery',
    rating: 4.7,
    reviews: 510,
    tagline: 'Slim Coral Gold fitness tracker with Daily Readiness & sleep staging.',
    description:
      'Tracks continuous heart rate, SpO2, Active Zone Minutes, and sleep stages for a full week on a single charge—syncing effortlessly with both iOS and Android.',
    highlights: ['7-Day Battery', 'Sleep & SpO2', '50m Waterproof', 'iOS & Android'],
    specs: {
      Battery: 'Up to 7 days on a single 90-min charge',
      Tracking: '24/7 Heart Rate, SpO2, Sleep Score, Readiness',
      Waterproof: 'Water resistant to 50 meters (swim-proof)',
      Compatibility: 'Android 10+ & iOS 16+',
    },
    inTheBox: ['Fitbit Edge Band (Coral Gold)', 'Small & Large straps', 'Magnetic charger'],
  },
  tag: {
    brand: 'Choice Mobile',
    category: 'accessories',
    badge: 'UWB Precision',
    rating: 4.8,
    reviews: 820,
    tagline: 'Precision UWB item finder with replaceable battery and IP68 seal.',
    description:
      'Attach to keys, luggage, or backpacks for step-by-step directional finding, loud 95dB chime alerts, and crowd-sourced Find My Device network coverage.',
    highlights: ['UWB Precision', 'IP68 Waterproof', '1-Yr Battery', '95dB Speaker'],
    specs: {
      Location: 'Ultra-Wideband (UWB) + Bluetooth 5.3 LE',
      Battery: 'Replaceable CR2032 coin cell (up to 12 months)',
      Durability: 'IP68 dust & water submersion rated',
      Alert: '95dB integrated buzzer + Left-Behind notifications',
    },
    inTheBox: ['Choice Smart Tag', 'Pre-installed CR2032 battery', 'Keyring silicone loop'],
  },
  speaker: {
    brand: 'Choice Mobile',
    category: 'home',
    badge: '360° Room Audio',
    rating: 4.8,
    reviews: 670,
    tagline: 'Room-filling smart speaker with far-field voice and Thread hub.',
    description:
      'Custom 75mm woofer and 19mm tweeter deliver balanced room acoustics, while built-in Matter & Thread border routing connects all your smart home gear.',
    highlights: ['360° Hi-Fi Sound', 'Matter + Thread', 'Far-Field Mics', 'Stereo Pairing'],
    specs: {
      Audio: '75mm mid-woofer + 19mm tweeter · Room EQ tuning',
      SmartHome: 'Built-in Matter controller & Thread border router',
      Connectivity: 'Dual-band Wi-Fi 6 · Bluetooth 5.2',
      Privacy: 'Physical microphone mute toggle switch',
    },
    inTheBox: ['Choice Smart Speaker (Charcoal)', 'Power adapter (1.8m)', 'Quick setup guide'],
  },
  streamer: {
    brand: 'Choice Mobile',
    category: 'home',
    badge: '4K Dolby Vision',
    rating: 4.8,
    reviews: 730,
    tagline: '4K HDR streaming hub with Google TV, Ethernet, and voice remote.',
    description:
      'Transforms any HDMI display into a fast 4K Dolby Vision and Dolby Atmos entertainment center with 32GB storage, Wi-Fi 6, and Gigabit Ethernet built in.',
    highlights: ['4K Dolby Vision', '32GB Storage', 'Gigabit Ethernet', 'Voice Remote'],
    specs: {
      Video: '4K 60fps · Dolby Vision, HDR10+, HLG',
      Audio: 'Dolby Atmos, Dolby Digital Plus passthrough',
      Storage: '4GB RAM · 32GB internal app storage',
      Ports: 'HDMI 2.1 · USB-C Power/Data · RJ45 Gigabit Ethernet',
    },
    inTheBox: ['Choice TV Streamer (Porcelain)', 'Voice Remote + 2x AAA batteries', 'USB-C power cable & adapter'],
  },
};

const APPLIANCE_DETAILS = {
  led: {
    category: 'tvs',
    badge: 'Compact HD',
    rating: 4.6,
    reviews: 310,
    tagline: 'Crisp Full HD smart TV sized cleanly for bedrooms, dorms, and kitchens.',
    description:
      'Slim-bezel LED panel with HDR10 tone mapping, built-in streaming OS, and dual HDMI ports for compact spaces.',
    highlights: ['Full HD 1080p', '60 Hz Smooth', '2 HDMI Ports', '32″ & 40″ Sizes'],
    specs: {
      Resolution: '1920 × 1080 Full HD · HDR10',
      'Refresh Rate': '60 Hz Motion Rate',
      Audio: '20W Stereo + Dolby Audio',
      Connectivity: '2× HDMI, 1× USB, Wi-Fi 5, Optical Out',
    },
    inTheBox: ['Choice LED TV', 'Tabletop stand feet', 'Voice remote + batteries', 'Power cord'],
  },
  qled: {
    category: 'tvs',
    badge: '4K Quantum Dot',
    rating: 4.8,
    reviews: 590,
    tagline: 'High-brightness 4K Quantum Dot picture for sunlit living rooms.',
    description:
      'Quantum Dot color volume keeps daytime sports, movies, and news vibrant even in bright rooms, with 3 HDMI eARC inputs and smart voice search.',
    highlights: ['4K Quantum Dot', 'Vivid Peak HDR', '3 HDMI eARC', '43″ to 65″'],
    specs: {
      Resolution: '3840 × 2160 4K UHD · Quantum Dot QLED',
      'Refresh Rate': '60 Hz · MEMC motion smoothing',
      Audio: '30W Speakers · Dolby Atmos eARC passthrough',
      Connectivity: '3× HDMI (1 eARC), 2× USB, Wi-Fi 6, Bluetooth 5.2',
    },
    inTheBox: ['Choice QLED TV', 'Adjustable stand', 'Backlit smart remote', 'Power cable'],
  },
  oled: {
    category: 'tvs',
    badge: '4K 120Hz OLED',
    rating: 4.9,
    reviews: 440,
    tagline: 'Self-lit infinite contrast and 120Hz HDMI 2.1 gaming precision.',
    description:
      'Over 8 million self-lit OLED pixels turn off completely for true cinema blacks, paired with 0.1ms pixel response, VRR, and four full-bandwidth HDMI 2.1 ports.',
    highlights: ['Self-Lit OLED', '120 Hz VRR', '4× HDMI 2.1', '55″ to 77″'],
    specs: {
      Resolution: '3840 × 2160 4K Self-Lit OLED · Dolby Vision IQ',
      'Refresh Rate': '120 Hz Native · VRR & ALLM Gaming',
      Audio: '40W 2.2ch Down-firing · Dolby Atmos',
      Connectivity: '4× HDMI 2.1, 3× USB, Wi-Fi 6E, Ethernet',
    },
    inTheBox: ['Choice OLED TV', 'Aluminum pedestal stand', 'Premium metal remote', 'Cable management clip'],
  },
  window: {
    category: 'ac',
    badge: 'Single-Unit Fit',
    rating: 4.6,
    reviews: 280,
    tagline: 'Fast, self-contained window cooling with washable filter and remote.',
    description:
      'Installs directly into standard sash windows without an outdoor unit. Features 3 fan speeds, Sleep Mode, 24-hour timer, and an easy-slide filter.',
    highlights: ['0.75–1.5 Ton', 'Window Kit Included', 'Sleep Timer', 'Washable Filter'],
    specs: {
      Capacities: '0.75 Ton (up to 100 sq ft) · 1 Ton · 1.5 Ton',
      Compressor: 'High-efficiency fixed-speed rotary',
      Controls: 'LED front panel + backlit IR remote',
      Installation: 'Expandable side window sealing panels included',
    },
    inTheBox: ['Choice Window AC', 'Expandable window installation kit', 'Remote control + batteries'],
  },
  split: {
    category: 'ac',
    badge: 'Quiet Inverter',
    rating: 4.8,
    reviews: 470,
    tagline: 'Whisper-quiet wall-mounted inverter cooling for bedrooms & offices.',
    description:
      'Variable-speed inverter compressor reduces energy spikes while 4-way swing airflow cools rooms evenly in pearl-white minimalist styling.',
    highlights: ['Variable Inverter', '1–2 Ton Options', '4-Way Airflow', 'Low 26dB Sleep'],
    specs: {
      Capacities: '1 Ton (120 sq ft) · 1.5 Ton (180 sq ft) · 2 Ton (250 sq ft)',
      Compressor: 'Variable-speed inverter · Copper condenser',
      Noise: 'As low as 26 dBA in Quiet Sleep mode',
      Filtration: 'Anti-dust + PM2.5 electrostatic mesh filter',
    },
    inTheBox: ['Indoor Wall Unit', 'Outdoor Condenser Unit', '3m Copper line kit & remote'],
  },
  smart: {
    category: 'ac',
    badge: 'Wi-Fi Dual Inverter',
    rating: 4.9,
    reviews: 390,
    tagline: 'App-controlled dual-inverter cooling in sleek Graphite finish.',
    description:
      'Control room temperature, geofencing schedules, and real-time wattage tracking from your smartphone with dual-inverter efficiency and voice assistant support.',
    highlights: ['Dual Inverter', 'Wi-Fi + App Control', 'Graphite Finish', 'Energy Monitor'],
    specs: {
      Capacities: '1 Ton · 1.5 Ton · 2 Ton (120–260 sq ft)',
      Compressor: 'Dual-rotor inverter · 5-in-1 Convertible modes',
      SmartControl: 'Choice Home App, Google Home & Alexa Wi-Fi',
      Finish: 'Matte Graphite with hidden LED temperature readout',
    },
    inTheBox: ['Graphite Indoor Unit', 'Outdoor Inverter Unit', 'Installation plate, copper kit & smart remote'],
  },
};

function buildAllProducts() {
  const products = [];

  for (const phone of MOBILE_CATALOG) {
    const meta = PHONE_DETAILS[phone.id] || {};
    const variants = Object.entries(phone.prices).map(([cap, price]) => ({
      label: cap,
      price,
      image: phone.views[0].src,
    }));
    products.push({
      id: `phone-${phone.id}`,
      rawId: phone.id,
      category: 'phones',
      categoryLabel: 'Phones',
      tags: ['phones', 'unlocked', '5g'],
      brand: phone.brand === 'Apple iPhone' ? 'Apple' : phone.brand,
      name: phone.name,
      badge: meta.badge || '5G Unlocked',
      rating: meta.rating || 4.8,
      reviews: meta.reviews || 500,
      tagline: meta.tagline || phone.specs,
      description: meta.description || phone.specs,
      highlights: meta.highlights || [phone.display, phone.processor],
      specs: {
        Display: phone.display,
        Processor: phone.processor,
        Camera: phone.camera,
        Battery: phone.battery,
        Finish: phone.finish,
        Connectivity: meta.connectivity || '5G Unlocked · Wi-Fi 7 · Dual SIM',
      },
      inTheBox: meta.inTheBox || [phone.name, 'USB-C cable', 'Quick start guide'],
      warranty: meta.warranty || '1-year manufacturer warranty · 14-day returns',
      delivery: 'Free 2-day insured shipping · 0% APR financing available',
      variants,
      views: phone.views,
      variantLabel: 'Storage',
      compareUrl: `./compare.html?left=${phone.id}`,
      pageUrl: `./phones.html?brand=${encodeURIComponent(phone.brand)}`,
    });
  }

  for (const bud of audioCatalog) {
    const meta = AUDIO_DETAILS[bud.id] || {};
    const photo = bud.photo || `./src/assets/images/accessories/${bud.file}`;
    const variants = bud.finishes
      ? bud.finishes.map((color) => ({
          label: color,
          price: bud.price,
          image: `./src/assets/images/accessories/${bud.id}-${color.toLowerCase()}.webp`,
          swatch: BUD_SWATCHES[color],
        }))
      : [{ label: bud.variant, price: bud.price, image: photo }];

    products.push({
      id: `earbud-${bud.id}`,
      rawId: bud.id,
      category: 'earbuds',
      categoryLabel: 'Earbuds',
      tags: ['earbuds', 'audio', 'wireless'],
      brand: bud.brand,
      name: bud.finishes ? bud.name : `${bud.brand} ${bud.name}`,
      badge: meta.badge || 'Wireless Audio',
      rating: meta.rating || 4.7,
      reviews: meta.reviews || 400,
      tagline: meta.tagline || `${bud.variant} wireless earbuds`,
      description: meta.description || `${bud.brand} ${bud.name} wireless earbuds with balanced acoustic tuning.`,
      highlights: meta.highlights || [bud.variant, 'USB-C Charging', 'Bluetooth'],
      specs: {
        ...(meta.specs || {}),
        Finish: bud.finishes ? bud.finishes.join(', ') : bud.variant,
        Compatibility: 'iOS, Android, Windows & macOS Bluetooth devices',
      },
      inTheBox: [`${bud.name} earbuds`, 'Charging case', 'Ear tips (S/M/L)', 'USB-C charging cable'],
      warranty: '1-year manufacturer warranty · 14-day hygiene-sealed returns',
      delivery: 'Free 2-day shipping on orders $35+',
      variants,
      views: bud.finishes
        ? variants.map((v) => ({ label: v.label, src: v.image }))
        : [{ label: bud.variant, src: photo }],
      variantLabel: bud.finishes ? 'Color' : 'Finish',
      imageClass: bud.finishes ? '' : 'cm-earbud-studio',
      pageUrl: `./earbuds.html#audio-${bud.id}`,
    });
  }

  for (const item of gear) {
    if (item.finishes) continue; // Pixel Buds already included in audioCatalog
    const meta = GEAR_DETAILS[item.id] || {};
    const imgSrc = `./src/assets/images/accessories/${item.file}`;
    const cat = meta.category === 'home' ? 'home' : 'accessories';
    products.push({
      id: `gear-${item.id}`,
      rawId: item.id,
      category: cat,
      categoryLabel: cat === 'home' ? 'Smart Home' : 'Wearables & Gear',
      tags: [cat, ...(item.tags || [])],
      brand: meta.brand || 'Choice Mobile',
      name: item.name,
      badge: meta.badge || 'Official Gear',
      rating: meta.rating || 4.7,
      reviews: meta.reviews || 350,
      tagline: meta.tagline || item.variant,
      description: meta.description || `${item.name} (${item.variant}) designed for everyday multi-brand compatibility.`,
      highlights: meta.highlights || [item.variant, 'Universal Fit'],
      specs: {
        ...(meta.specs || {}),
        Edition: item.variant,
      },
      inTheBox: meta.inTheBox || [item.name, 'Documentation'],
      warranty: '1-year Choice Mobile accessory warranty · 14-day returns',
      delivery: 'In stock · Ships same business day',
      variants: [{ label: item.variant, price: item.price, image: imgSrc }],
      views: [{ label: item.variant, src: imgSrc }],
      variantLabel: 'Edition',
      imageClass: meta.imageClass || '',
      pageUrl: `./accessories.html#gear-${item.id}`,
    });
  }

  for (const [colKey, col] of Object.entries(collections)) {
    for (const model of col.models) {
      const meta = APPLIANCE_DETAILS[model.id] || {};
      const imgSrc = `./src/assets/images/appliances/${model.id}.webp`;
      const variants = Object.entries(model.prices).map(([size, price]) => ({
        label: size,
        price,
        image: imgSrc,
      }));
      products.push({
        id: `${colKey}-${model.id}`,
        rawId: model.id,
        category: colKey,
        categoryLabel: colKey === 'tvs' ? 'TVs' : 'Air Conditioners',
        tags: [colKey, 'home', 'appliances'],
        brand: 'Choice Mobile',
        name: model.name,
        badge: meta.badge || col.name,
        rating: meta.rating || 4.8,
        reviews: meta.reviews || 320,
        tagline: meta.tagline || model.description,
        description: meta.description || model.description,
        highlights: meta.highlights || model.features,
        specs: {
          ...(meta.specs || {}),
          'Available Sizes': Object.keys(model.prices).join(', '),
        },
        inTheBox: meta.inTheBox || [model.name, 'Remote control', 'User manual'],
        warranty: '2-year Choice Mobile appliance warranty · Scheduled white-glove delivery',
        delivery: 'Free scheduled home delivery · 0% APR financing available',
        variants,
        views: [{ label: 'Studio', src: imgSrc }],
        variantLabel: col.option,
        isScenePhoto: true,
        pageUrl: `./${colKey}.html#${model.id}`,
      });
    }
  }

  return products;
}

let cachedAllProducts = null;
export function getAllProducts() {
  if (!cachedAllProducts) {
    cachedAllProducts = buildAllProducts();
  }
  return cachedAllProducts;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBasePrice(product, activeIdx = 0) {
  return product.variants[activeIdx]?.price ?? product.variants[0]?.price ?? 0;
}

function getMinimalSubtitle(product, activeVariant) {
  if (product.category === 'phones') {
    const screen = (product.specs.Display || '').split(' (')[0];
    return [product.specs.Finish, screen].filter(Boolean).join(' · ');
  }
  if (product.category === 'earbuds') {
    return `${activeVariant.label} · ${product.badge}`;
  }
  if (product.category === 'tvs' || product.category === 'ac') {
    return product.highlights.slice(0, 2).join(' · ');
  }
  return activeVariant.label === product.badge
    ? product.badge
    : `${activeVariant.label} · ${product.badge}`;
}

let sharedDetailController = null;

/**
 * Ensures the unified Product Details dialog is mounted and wired to addToCart.
 */
export function initProductDetailModal(addToCart) {
  if (sharedDetailController) {
    if (typeof addToCart === 'function') {
      sharedDetailController.setAddToCart(addToCart);
    }
    return sharedDetailController;
  }

  let dialog = document.getElementById('cm-detail-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'cm-detail-dialog';
    dialog.className = 'cm-detail-dialog';
    dialog.setAttribute('aria-labelledby', 'cm-detail-title');
    dialog.innerHTML = `
      <div class="cm-detail-shell">
        <div class="cm-detail-topbar">
          <div class="cm-detail-crumbs">
            <span class="cm-brand-tag" id="cm-detail-cat"></span>
            <span class="cm-detail-brand" id="cm-detail-brand"></span>
            <span class="cm-rating-pill" id="cm-detail-rating"></span>
          </div>
          <div class="cm-detail-top-actions">
            <button type="button" class="cm-pill cm-pill--sm" id="cm-detail-bg-toggle">Dark Studio</button>
            <button type="button" class="cm-close-btn" id="cm-detail-close" aria-label="Close product details">&times;</button>
          </div>
        </div>

        <div class="cm-detail-body">
          <div class="cm-detail-media">
            <div class="cm-detail-stage" id="cm-detail-stage">
              <img id="cm-detail-img" alt="">
            </div>
            <div class="cm-detail-thumbs" id="cm-detail-thumbs"></div>
            <div class="cm-detail-trust">
              <span id="cm-detail-delivery"></span>
              <span id="cm-detail-warranty"></span>
            </div>
          </div>

          <div class="cm-detail-info">
            <h2 id="cm-detail-title"></h2>
            <p class="cm-detail-tagline" id="cm-detail-tagline"></p>
            <p class="cm-detail-desc" id="cm-detail-desc"></p>

            <div class="cm-detail-highlights" id="cm-detail-highlights"></div>

            <div class="cm-detail-config" id="cm-detail-config">
              <span class="cm-detail-config-label" id="cm-detail-variant-label"></span>
              <div class="cm-detail-variants" id="cm-detail-variants"></div>
            </div>

            <div class="cm-detail-price-box">
              <div>
                <strong class="cm-detail-price" id="cm-detail-price"></strong>
                <span class="cm-detail-monthly" id="cm-detail-monthly"></span>
              </div>
              <span class="cm-stock-badge">In Stock · Ready to Ship</span>
            </div>

            <div class="cm-detail-cta-row">
              <button type="button" class="cm-btn cm-btn--primary" id="cm-detail-add">Add to Cart</button>
              <a class="cm-btn cm-btn--outline" id="cm-detail-link" href="./phones.html">View Category</a>
            </div>

            <div class="cm-detail-panel">
              <h3>Full Specifications</h3>
              <dl class="cm-spec-list" id="cm-detail-specs"></dl>
            </div>

            <div class="cm-detail-panel">
              <h3>What's in the Box</h3>
              <ul class="cm-box-list" id="cm-detail-box"></ul>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
  }

  let currentAddToCart = addToCart;
  const modalState = {
    productId: null,
    viewIdx: 0,
    darkBg: false,
    variantIdx: 0,
    onVariantChange: null,
  };

  function renderModal() {
    const p = getAllProducts().find((item) => item.id === modalState.productId);
    if (!p) return;

    const vIdx = Math.max(0, Math.min(modalState.variantIdx || 0, p.variants.length - 1));
    const activeVariant = p.variants[vIdx] || p.variants[0];
    const views = p.views && p.views.length ? p.views : [{ label: activeVariant.label, src: activeVariant.image }];
    const activeView = views[modalState.viewIdx] || views[0];

    document.getElementById('cm-detail-cat').textContent = p.categoryLabel;
    document.getElementById('cm-detail-brand').textContent = p.brand;
    document.getElementById('cm-detail-rating').textContent = `★ ${p.rating.toFixed(1)} (${p.reviews.toLocaleString()} reviews)`;
    document.getElementById('cm-detail-title').textContent = p.name;
    document.getElementById('cm-detail-tagline').textContent = p.tagline;
    document.getElementById('cm-detail-desc').textContent = p.description;
    document.getElementById('cm-detail-delivery').textContent = p.delivery;
    document.getElementById('cm-detail-warranty').textContent = p.warranty;

    const stage = document.getElementById('cm-detail-stage');
    stage.className = [
      'cm-detail-stage',
      modalState.darkBg ? 'is-dark' : '',
      p.isScenePhoto ? 'is-scene' : '',
      p.imageClass || '',
    ]
      .filter(Boolean)
      .join(' ');
    const imgEl = document.getElementById('cm-detail-img');
    imgEl.src = activeView.src;
    imgEl.alt = `${p.name} — ${activeView.label}`;

    document.getElementById('cm-detail-bg-toggle').textContent = modalState.darkBg ? 'Light Studio' : 'Dark Studio';

    const thumbsEl = document.getElementById('cm-detail-thumbs');
    if (views.length > 1) {
      thumbsEl.hidden = false;
      thumbsEl.innerHTML = views
        .map(
          (v, idx) => `
          <button type="button" class="cm-thumb-btn${idx === modalState.viewIdx ? ' is-active' : ''}" data-modal-thumb="${idx}">
            <img ${responsiveImgAttrs(v.src, '84px')} width="84" height="84" alt="${escapeHtml(p.name)} ${escapeHtml(v.label)}">
            <span class="cm-thumb-label">${escapeHtml(v.label)}</span>
          </button>`
        )
        .join('');
    } else {
      thumbsEl.hidden = true;
      thumbsEl.innerHTML = '';
    }

    document.getElementById('cm-detail-highlights').innerHTML = p.highlights
      .map((h) => `<span class="cm-spec-chip">${escapeHtml(h)}</span>`)
      .join('');

    document.getElementById('cm-detail-variant-label').textContent = `${p.variantLabel}: ${activeVariant.label}`;
    const variantsEl = document.getElementById('cm-detail-variants');
    variantsEl.innerHTML = p.variants
      .map((v, idx) =>
        v.swatch
          ? `<button type="button" class="cm-swatch-dot${idx === vIdx ? ' is-active' : ''}" style="--swatch:${v.swatch}" data-modal-variant="${idx}" aria-label="${escapeHtml(v.label)}" title="${escapeHtml(v.label)}"></button>`
          : `<button type="button" class="cm-storage-btn${idx === vIdx ? ' is-active' : ''}" data-modal-variant="${idx}">${escapeHtml(v.label)} · $${v.price.toLocaleString()}</button>`
      )
      .join('');

    document.getElementById('cm-detail-price').textContent = `$${activeVariant.price.toLocaleString()}`;
    document.getElementById('cm-detail-monthly').textContent =
      activeVariant.price >= 150
        ? `or $${(activeVariant.price / 36).toFixed(2)}/mo for 36 mos at 0% APR`
        : 'Eligible for free 2-day shipping';

    const linkEl = document.getElementById('cm-detail-link');
    if (p.compareUrl) {
      linkEl.href = `${p.compareUrl}&leftStorage=${encodeURIComponent(activeVariant.label)}`;
      linkEl.textContent = 'Compare Specs →';
    } else {
      linkEl.href = p.pageUrl;
      linkEl.textContent = `Open ${p.categoryLabel} Page →`;
    }

    document.getElementById('cm-detail-specs').innerHTML = Object.entries(p.specs)
      .map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`)
      .join('');

    document.getElementById('cm-detail-box').innerHTML = p.inTheBox
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');
  }

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.close();
      return;
    }

    const thumbBtn = e.target.closest('[data-modal-thumb]');
    if (thumbBtn) {
      modalState.viewIdx = Number(thumbBtn.dataset.modalThumb);
      const p = getAllProducts().find((item) => item.id === modalState.productId);
      if (p?.category === 'earbuds' && p.variants.length > 1) {
        modalState.variantIdx = modalState.viewIdx;
        if (typeof modalState.onVariantChange === 'function') {
          modalState.onVariantChange(p.id, modalState.variantIdx, p.variants[modalState.variantIdx]?.label);
        }
      }
      renderModal();
      return;
    }

    const varBtn = e.target.closest('[data-modal-variant]');
    if (varBtn && modalState.productId) {
      const idx = Number(varBtn.dataset.modalVariant);
      modalState.variantIdx = idx;
      const p = getAllProducts().find((item) => item.id === modalState.productId);
      if (p?.category === 'earbuds' && p.views.length > 1) {
        modalState.viewIdx = idx;
      }
      if (p && typeof modalState.onVariantChange === 'function') {
        modalState.onVariantChange(p.id, idx, p.variants[idx]?.label);
      }
      renderModal();
    }
  });

  document.getElementById('cm-detail-close').addEventListener('click', () => dialog.close());
  document.getElementById('cm-detail-bg-toggle').addEventListener('click', () => {
    modalState.darkBg = !modalState.darkBg;
    renderModal();
  });
  document.getElementById('cm-detail-add').addEventListener('click', () => {
    const p = getAllProducts().find((item) => item.id === modalState.productId);
    if (!p || typeof currentAddToCart !== 'function') return;
    const v = p.variants[modalState.variantIdx || 0] || p.variants[0];
    currentAddToCart(p.name, v.label, v.price, v.image);
  });

  sharedDetailController = {
    setAddToCart(fn) {
      currentAddToCart = fn;
    },
    open(productId, options = {}) {
      const p = getAllProducts().find((item) => item.id === productId);
      if (!p) return;
      modalState.productId = productId;
      let resolvedIdx = Number.isInteger(options.variantIndex) ? options.variantIndex : 0;
      if (options.variantLabel) {
        const matchIdx = p.variants.findIndex((v) => v.label === options.variantLabel);
        if (matchIdx !== -1) resolvedIdx = matchIdx;
      }
      modalState.variantIdx = resolvedIdx;
      modalState.viewIdx =
        Number.isInteger(options.viewIndex)
          ? options.viewIndex
          : p.category === 'earbuds' && p.views.length > 1
            ? resolvedIdx
            : 0;
      modalState.onVariantChange = options.onVariantChange || null;
      renderModal();
      if (!dialog.open) dialog.showModal();
    },
  };

  return sharedDetailController;
}

/**
 * Opens the shared Product Details modal from any storefront page.
 */
export function openProductDetails(productId, options = {}) {
  const controller = initProductDetailModal();
  controller.open(productId, options);
}

export function initAllCatalog(addToCart) {
  const root =
    document.getElementById('cm-full-catalog') ||
    document.querySelector('#choice-mobile-catalog[data-catalog-mode="all"]');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const validCategories = CATEGORY_META.map((c) => c.id);
  const initialCategory = validCategories.includes(params.get('category')) ? params.get('category') : 'all';
  const initialBrand = params.get('brand') || 'all';
  const initialSearch = params.get('q') || '';
  const initialPrice = ['all', 'under-100', '100-500', '500-1000', 'over-1000'].includes(params.get('price'))
    ? params.get('price')
    : 'all';
  const initialSort = ['featured', 'price-asc', 'price-desc', 'rating-desc', 'name-asc'].includes(params.get('sort'))
    ? params.get('sort')
    : 'featured';

  const allProducts = getAllProducts();
  const brands = ['all', ...new Set(allProducts.map((p) => p.brand)).values()].sort((a, b) =>
    a === 'all' ? -1 : b === 'all' ? 1 : a.localeCompare(b)
  );

  const state = {
    category: initialCategory,
    brand: brands.includes(initialBrand) ? initialBrand : 'all',
    search: initialSearch,
    priceRange: initialPrice,
    sort: initialSort,
    viewMode: 'grid',
    showAll: false,
    selectedVariant: Object.fromEntries(allProducts.map((p) => [p.id, 0])),
    modalProductId: null,
    modalViewIdx: 0,
    modalDarkBg: false,
  };

  const categoryCounts = Object.fromEntries(
    CATEGORY_META.map((c) => [
      c.id,
      c.id === 'all' ? allProducts.length : allProducts.filter((p) => p.category === c.id).length,
    ])
  );

  root.innerHTML = `
    <div class="cm-all-header">
      <div class="cm-all-header__copy">
        <span class="cm-catalog-eyebrow">Choice Mobile · Complete Product Catalog</span>
        <h2 class="cm-catalog-title">Explore every flagship, earbud, wearable &amp; home display.</h2>
        <p class="cm-catalog-subtitle">Browse all ${allProducts.length} Choice Mobile products side by side with full technical specs, included box contents, interactive configurations, and instant cart checkout.</p>
      </div>
      <div class="cm-all-stats" aria-label="Catalog summary">
        <div class="cm-all-stat"><strong>${allProducts.length}</strong><span>Products</span></div>
        <div class="cm-all-stat"><strong>${CATEGORY_META.length - 1}</strong><span>Categories</span></div>
        <div class="cm-all-stat"><strong>${brands.length - 1}</strong><span>Brands</span></div>
      </div>
    </div>

    <div class="cm-all-toolbar">
      <div class="cm-all-cats" role="tablist" aria-label="Filter by product category">
        ${CATEGORY_META.map(
          (c) => `
          <button type="button" class="cm-pill${c.id === state.category ? ' is-active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${c.id === state.category}">
            ${c.label} <span class="cm-pill-count">${categoryCounts[c.id]}</span>
          </button>`
        ).join('')}
      </div>

      <div class="cm-all-filters">
        <div class="cm-search-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/></svg>
          <input type="search" id="cm-all-search" class="cm-search-input" placeholder="Search phones, earbuds, TVs, specs..." aria-label="Search full catalog" value="${escapeHtml(state.search)}">
        </div>

        <select id="cm-all-brand" class="cm-sort-select" aria-label="Filter by brand">
          ${brands
            .map((b) => `<option value="${escapeHtml(b)}"${b === state.brand ? ' selected' : ''}>${b === 'all' ? 'All Brands' : escapeHtml(b)}</option>`)
            .join('')}
        </select>

        <select id="cm-all-price" class="cm-sort-select" aria-label="Filter by price range">
          <option value="all"${state.priceRange === 'all' ? ' selected' : ''}>All Prices</option>
          <option value="under-100"${state.priceRange === 'under-100' ? ' selected' : ''}>Under $100</option>
          <option value="100-500"${state.priceRange === '100-500' ? ' selected' : ''}>$100 – $500</option>
          <option value="500-1000"${state.priceRange === '500-1000' ? ' selected' : ''}>$500 – $1,000</option>
          <option value="over-1000"${state.priceRange === 'over-1000' ? ' selected' : ''}>$1,000+</option>
        </select>

        <select id="cm-all-sort" class="cm-sort-select" aria-label="Sort products">
          <option value="featured"${state.sort === 'featured' ? ' selected' : ''}>Featured</option>
          <option value="price-asc"${state.sort === 'price-asc' ? ' selected' : ''}>Price: Low to High</option>
          <option value="price-desc"${state.sort === 'price-desc' ? ' selected' : ''}>Price: High to Low</option>
          <option value="rating-desc"${state.sort === 'rating-desc' ? ' selected' : ''}>Highest Rated</option>
          <option value="name-asc"${state.sort === 'name-asc' ? ' selected' : ''}>Name: A–Z</option>
        </select>

        <div class="cm-view-toggle" role="group" aria-label="Catalog layout view">
          <button type="button" class="cm-view-btn is-active" data-view-mode="grid" aria-pressed="true" title="Card grid view">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            Grid
          </button>
          <button type="button" class="cm-view-btn" data-view-mode="list" aria-pressed="false" title="Detailed spec list view">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            Detailed
          </button>
        </div>
      </div>
    </div>

    <div class="cm-results-bar" id="cm-all-results-bar"></div>
    <div class="cm-all-grid" id="cm-all-grid" aria-live="polite"></div>
    <div class="cm-all-more" id="cm-all-more" hidden></div>
  `;

  const detailModal = initProductDetailModal(addToCart);

  const gridEl = document.getElementById('cm-all-grid');
  const moreEl = document.getElementById('cm-all-more');
  const resultsBarEl = document.getElementById('cm-all-results-bar');
  const searchEl = document.getElementById('cm-all-search');
  const brandEl = document.getElementById('cm-all-brand');
  const priceEl = document.getElementById('cm-all-price');
  const sortEl = document.getElementById('cm-all-sort');

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.brand !== 'all' && p.brand !== state.brand) return false;

      const activePrice = getBasePrice(p, state.selectedVariant[p.id]);
      if (state.priceRange === 'under-100' && activePrice >= 100) return false;
      if (state.priceRange === '100-500' && (activePrice < 100 || activePrice > 500)) return false;
      if (state.priceRange === '500-1000' && (activePrice <= 500 || activePrice > 1000)) return false;
      if (state.priceRange === 'over-1000' && activePrice <= 1000) return false;

      if (q) {
        const specText = Object.values(p.specs).join(' ');
        const variantText = p.variants.map((v) => v.label).join(' ');
        const haystack = `${p.name} ${p.brand} ${p.categoryLabel} ${p.tagline} ${p.description} ${p.highlights.join(' ')} ${specText} ${variantText}`.toLowerCase();
        const words = q.split(/\s+/);
        if (!words.every((w) => haystack.includes(w))) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list.sort((a, b) => getBasePrice(a, state.selectedVariant[a.id]) - getBasePrice(b, state.selectedVariant[b.id]));
    } else if (state.sort === 'price-desc') {
      list.sort((a, b) => getBasePrice(b, state.selectedVariant[b.id]) - getBasePrice(a, state.selectedVariant[a.id]));
    } else if (state.sort === 'rating-desc') {
      list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (state.sort === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }

  function hasActiveFilters() {
    return (
      state.category !== 'all' ||
      state.brand !== 'all' ||
      state.search.trim() !== '' ||
      state.priceRange !== 'all'
    );
  }

  function resetFilters() {
    state.category = 'all';
    state.brand = 'all';
    state.search = '';
    state.priceRange = 'all';
    state.sort = 'featured';
    state.showAll = false;
    searchEl.value = '';
    brandEl.value = 'all';
    priceEl.value = 'all';
    sortEl.value = 'featured';
    root.querySelectorAll('[data-cat]').forEach((btn) => {
      const active = btn.dataset.cat === 'all';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    render();
  }

  function renderCard(p) {
    const vIdx = state.selectedVariant[p.id] || 0;
    const activeVariant = p.variants[vIdx] || p.variants[0];
    const monthly = activeVariant.price >= 150 ? `or $${(activeVariant.price / 36).toFixed(2)}/mo` : 'Free 2-day shipping';
    const specEntries = Object.entries(p.specs).slice(0, 4);
    const hasMultiVariants = p.variants.length > 1;
    const isListMode = state.viewMode === 'list';
    const subtitle = getMinimalSubtitle(p, activeVariant);
    const stageClass = [
      'cm-all-stage',
      p.isScenePhoto ? 'is-scene' : '',
      p.imageClass || '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <article class="cm-all-card${isListMode ? '' : ' is-minimal'}" data-product-id="${p.id}">
        <div class="cm-all-card__media">
          <div class="cm-all-card__top">
            <span class="cm-brand-tag">${escapeHtml(p.brand)}</span>
            <span class="cm-all-cat-label">${escapeHtml(p.categoryLabel)}</span>
          </div>

          <button type="button" class="${stageClass}" data-open-detail="${p.id}" aria-label="View details for ${escapeHtml(p.name)}">
            <img ${responsiveImgAttrs(activeVariant.image, '(max-width: 639px) 84vw, 300px')} width="480" height="480" alt="${escapeHtml(p.name)} - ${escapeHtml(activeVariant.label)}">
            ${p.views.length > 1 ? `<span class="cm-media-count">${p.views.length} ${p.category === 'phones' ? 'views' : 'colors'}</span>` : ''}
          </button>
        </div>

        <div class="cm-all-card__body">
          <div class="cm-all-head">
            <h3 class="cm-all-title">
              <button type="button" class="cm-all-title-btn" data-open-detail="${p.id}">${escapeHtml(p.name)}</button>
            </h3>
            <p class="cm-all-subtitle">${escapeHtml(subtitle)}</p>
          </div>

          ${
            isListMode
              ? `<p class="cm-all-tagline">${escapeHtml(p.tagline)}</p>
                 <div class="cm-all-highlights">
                   ${p.highlights.slice(0, 4).map((h) => `<span class="cm-spec-chip">${escapeHtml(h)}</span>`).join('')}
                 </div>
                 <dl class="cm-all-mini-specs">
                   ${specEntries
                     .map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`)
                     .join('')}
                 </dl>`
              : ''
          }

          ${
            hasMultiVariants
              ? `<div class="cm-all-variants" role="group" aria-label="${escapeHtml(p.name)} ${escapeHtml(p.variantLabel)}">
                  ${p.variants
                    .map((v, idx) =>
                      v.swatch
                        ? `<button type="button" class="cm-swatch-dot${idx === vIdx ? ' is-active' : ''}" style="--swatch:${v.swatch}" data-select-variant="${p.id}:${idx}" aria-label="${escapeHtml(v.label)}" title="${escapeHtml(v.label)}"></button>`
                        : `<button type="button" class="cm-storage-btn${idx === vIdx ? ' is-active' : ''}" data-select-variant="${p.id}:${idx}">${escapeHtml(v.label)}</button>`
                    )
                    .join('')}
                </div>`
              : ''
          }

          <div class="cm-all-footer">
            <div class="cm-price-row">
              <span class="cm-price">$${activeVariant.price.toLocaleString()}</span>
              <span class="cm-monthly">${monthly}</span>
            </div>
            <div class="cm-card-actions">
              <button type="button" class="cm-btn cm-btn--outline" data-open-detail="${p.id}">View Details</button>
              <button type="button" class="cm-btn cm-btn--primary" data-add-item="${p.id}">Add to Cart</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function render() {
    const items = getFiltered();
    const hasMore = items.length > VISIBLE_PRODUCT_LIMIT;
    const visibleItems = hasMore && !state.showAll ? items.slice(0, VISIBLE_PRODUCT_LIMIT) : items;
    gridEl.classList.toggle('is-list', state.viewMode === 'list');

    resultsBarEl.innerHTML = `
      <span class="cm-results-count">
        Showing <strong>${visibleItems.length}</strong> of <strong>${items.length}</strong> ${items.length === allProducts.length ? 'products across Choice Mobile' : `matching products (${allProducts.length} total)`}
      </span>
      <div class="cm-results-actions">
        ${hasMore ? `<button type="button" class="cm-clear-btn" data-toggle-show-all aria-expanded="${String(state.showAll)}">${state.showAll ? `Show top ${VISIBLE_PRODUCT_LIMIT}` : `All products (${items.length})`}</button>` : ''}
        ${hasActiveFilters() ? `<button type="button" class="cm-clear-btn" id="cm-all-clear">Clear all filters</button>` : ''}
      </div>
    `;

    if (items.length === 0) {
      gridEl.innerHTML = `
        <div class="cm-empty-state">
          <p>No products matched your current search or filter criteria.</p>
          <button type="button" class="cm-btn cm-btn--outline" id="cm-all-empty-reset">Reset Filters</button>
        </div>
      `;
      moreEl.hidden = true;
      moreEl.innerHTML = '';
      return;
    }

    gridEl.innerHTML = visibleItems.map(renderCard).join('');

    if (hasMore) {
      const remainingCount = items.length - visibleItems.length;
      moreEl.hidden = false;
      moreEl.innerHTML = state.showAll
        ? `
          <p class="cm-all-more__summary">Showing all <strong>${items.length}</strong> products</p>
          <button type="button" class="cm-btn cm-btn--outline cm-all-more__btn" data-toggle-show-all aria-expanded="true">
            Show Fewer Products (Top ${VISIBLE_PRODUCT_LIMIT})
          </button>
        `
        : `
          <p class="cm-all-more__summary">Showing <strong>${visibleItems.length}</strong> of <strong>${items.length}</strong> products · ${remainingCount} more available</p>
          <button type="button" class="cm-btn cm-btn--primary cm-all-more__btn" data-toggle-show-all aria-expanded="false">
            View All Products (${items.length})
          </button>
        `;
    } else {
      moreEl.hidden = true;
      moreEl.innerHTML = '';
    }
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('#cm-all-clear') || e.target.closest('#cm-all-empty-reset')) {
      resetFilters();
      return;
    }

    const toggleAllBtn = e.target.closest('[data-toggle-show-all]');
    if (toggleAllBtn) {
      const wasExpanded = state.showAll;
      state.showAll = !state.showAll;
      render();
      if (wasExpanded && root.getBoundingClientRect().top < 0) {
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      state.showAll = false;
      root.querySelectorAll('[data-cat]').forEach((btn) => {
        const active = btn === catBtn;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      render();
      return;
    }

    const viewBtn = e.target.closest('[data-view-mode]');
    if (viewBtn) {
      state.viewMode = viewBtn.dataset.viewMode;
      root.querySelectorAll('[data-view-mode]').forEach((btn) => {
        const active = btn === viewBtn;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      render();
      return;
    }

    const varBtn = e.target.closest('[data-select-variant]');
    if (varBtn) {
      const [pid, idx] = varBtn.dataset.selectVariant.split(':');
      state.selectedVariant[pid] = Number(idx);
      render();
      return;
    }

    const detailTrigger = e.target.closest('[data-open-detail]');
    if (detailTrigger) {
      const pid = detailTrigger.dataset.openDetail;
      detailModal.open(pid, {
        variantIndex: state.selectedVariant[pid] || 0,
        onVariantChange: (id, idx) => {
          state.selectedVariant[id] = idx;
          render();
        },
      });
      return;
    }

    const addBtn = e.target.closest('[data-add-item]');
    if (addBtn) {
      const pid = addBtn.dataset.addItem;
      const p = allProducts.find((item) => item.id === pid);
      if (!p) return;
      const v = p.variants[state.selectedVariant[pid] || 0] || p.variants[0];
      addToCart(p.name, v.label, v.price, v.image);
    }
  });

  searchEl.addEventListener('input', () => {
    state.search = searchEl.value;
    render();
  });

  brandEl.addEventListener('change', () => {
    state.brand = brandEl.value;
    render();
  });

  priceEl.addEventListener('change', () => {
    state.priceRange = priceEl.value;
    render();
  });

  sortEl.addEventListener('change', () => {
    state.sort = sortEl.value;
    render();
  });

  render();
}

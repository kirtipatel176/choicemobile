/**
 * Choice Mobile Dynamic Offer Store & Inventory Database
 * Persists offers, bank promotions, exchange tables, EMI plans, FAQs,
 * store settings, and impression/click/conversion analytics in localStorage.
 * Sample/demonstration campaigns are explicitly marked and fully editable via admin-offers.html.
 */

const STORAGE_KEY = 'cm-offers-db-v1';
import { createDefaultPopupCampaigns, createDefaultPopupSettings } from './popup-campaigns.js';

export const OFFER_TYPES = [
  { id: 'complimentary_gift', label: 'Complimentary gift' },
  { id: 'multi_gift', label: 'Multiple complimentary gifts' },
  { id: 'instant_discount', label: 'Instant discount' },
  { id: 'bank_offer', label: 'Bank discount' },
  { id: 'cashback', label: 'Cashback' },
  { id: 'exchange_bonus', label: 'Exchange bonus' },
  { id: 'no_cost_emi', label: 'No-cost EMI' },
  { id: 'paid_bundle', label: 'Paid bundle' },
  { id: 'clearance', label: 'Clearance' },
  { id: 'seasonal', label: 'Seasonal campaign' },
  { id: 'custom', label: 'Custom promotional offer' },
];

export const OFFER_CATEGORIES = [
  { id: 'all', label: 'All offers' },
  { id: 'free-gifts', label: 'Free gifts' },
  { id: 'smartphone-deals', label: 'Smartphone deals' },
  { id: 'instant-discounts', label: 'Instant discounts' },
  { id: 'bank-offers', label: 'Bank offers' },
  { id: 'cashback', label: 'Cashback' },
  { id: 'exchange-offers', label: 'Exchange offers' },
  { id: 'no-cost-emi', label: 'No-cost EMI' },
  { id: 'combo-offers', label: 'Combo offers' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'clearance', label: 'Clearance' },
];

export const PASTEL_THEMES = [
  { label: 'Soft Cloud Grey', value: '#F1F3F4' },
  { label: 'Soft Studio Grey', value: '#F8F9FA' },
  { label: 'Soft Blue', value: '#D2E3FC' },
  { label: 'Soft Sage Green', value: '#E3EDE7' },
  { id: 'Soft Lavender', value: '#EAE5F5' },
  { label: 'Soft Cream', value: '#F8F1E5' },
];

const IMG = {
  iphoneFront: './src/assets/images/phones/iphone/iphone-16-pro-1-front.webp',
  iphoneBack: './src/assets/images/phones/iphone/iphone-16-pro-2-back.webp',
  iphoneAngle: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp',
  iphoneShowcase: './src/assets/images/phones/iphone/iphone-16-pro-4-showcase.webp',
  iphoneDetail: './src/assets/images/phones/iphone/iphone-16-pro-5-detail.webp',
  pixelFront: './src/assets/images/phones/google/pixel-9-pro-1-front.webp',
  pixelBack: './src/assets/images/phones/google/pixel-9-pro-2-back.webp',
  pixelAngle: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
  pixelShowcase: './src/assets/images/phones/google/pixel-9-pro-4-showcase.webp',
  samsungFront: './src/assets/images/phones/samsung/galaxy-s25-ultra-1-front.webp',
  samsungBack: './src/assets/images/phones/samsung/galaxy-s25-ultra-2-back.webp',
  samsungAngle: './src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.webp',
  samsungShowcase: './src/assets/images/phones/samsung/galaxy-s25-ultra-4-showcase.webp',
  xiaomiFront: './src/assets/images/phones/xiaomi/xiaomi-15-ultra-1-front.webp',
  xiaomiAngle: './src/assets/images/phones/xiaomi/xiaomi-15-ultra-3-angle.webp',
  xiaomiShowcase: './src/assets/images/phones/xiaomi/xiaomi-15-ultra-4-showcase.webp',
  vivoFront: './src/assets/images/phones/vivo/vivo-x200-pro-1-front.webp',
  vivoAngle: './src/assets/images/phones/vivo/vivo-x200-pro-3-angle.webp',
  vivoShowcase: './src/assets/images/phones/vivo/vivo-x200-pro-4-showcase.webp',
  realmeFront: './src/assets/images/phones/realme/realme-gt7-pro-1-front.webp',
  realmeAngle: './src/assets/images/phones/realme/realme-gt7-pro-3-angle.webp',
  realmeShowcase: './src/assets/images/phones/realme/realme-gt7-pro-4-showcase.webp',
  appleWatch: './src/assets/images/accessories/apple-watch.webp',
  pixelWatch: './src/assets/images/accessories/watch-studio.webp',
  fitbitEdge: './src/assets/images/accessories/fitbit-edge-studio.webp',
  pixelBudsStudio: './src/assets/images/accessories/earbuds-studio.webp',
  pixelBudsPro: './src/assets/images/accessories/pro-porcelain.webp',
  airpodsPro: './src/assets/images/accessories/airpods-pro.webp',
  charger45w: './src/assets/images/accessories/charger-45w.webp',
  magPuck: './src/assets/images/accessories/magnetic-mobile.webp',
  watchBands: './src/assets/images/accessories/tracker-studio.webp',
  smartTag: './src/assets/images/accessories/smart-tag-studio.webp',
  smartSpeaker: './src/assets/images/accessories/smart-speaker-studio.webp',
  budsSamsung: './src/assets/images/earbuds/samsung.webp',
  budsOnePlus: './src/assets/images/earbuds/oneplus.webp',
  budsOppo: './src/assets/images/earbuds/oppo.webp',
  budsXiaomi: './src/assets/images/earbuds/xiaomi.webp',
  budsRealme: './src/assets/images/earbuds/realme.webp',
  budsNothing: './src/assets/images/earbuds/nothing.webp',
};

export function createDefaultOfferDB() {
  return {
    settings: {
      storeName: 'Choice Mobile',
      currencySymbol: '₹',
      currencyCode: 'INR',
      showDemoBadge: true,
      featuredOfferSlug: 'iphone-16-pro-free-apple-watch',
      storePhone: '+91 98765 43210',
      whatsappNumber: '919876543210',
      storeAddress: 'Choice Mobile Flagship Showroom, 100 Feet Road, Indiranagar, Bengaluru 560038 (Demo Address)',
      storeHours: 'Mon–Sun: 10:30 AM – 9:00 PM',
      mapsUrl: 'https://maps.google.com/?q=Indiranagar+Bengaluru',
    },
    offers: [
      {
        id: 'off-apple-watch',
        slug: 'iphone-16-pro-free-apple-watch',
        title: 'iPhone 16 Pro + Free Apple Watch SE',
        headline: 'Buy iPhone. Get Apple Watch.',
        heroHeadline: 'Get an Apple Watch. On us.',
        cardSummary: 'Two favourites. One purchase.',
        description:
          'Purchase an eligible iPhone 16 Pro and receive an Apple Watch SE at no extra cost. Complimentary gift worth ₹24,900.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'no-cost-emi', 'exchange-offers'],
        brand: 'Apple',
        bgColor: '#D2E3FC',
        featured: true,
        priority: 1,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=iphone-16-pro-free-apple-watch',
        seoTitle: 'iPhone 16 Pro with Free Apple Watch SE — Choice Mobile Offers',
        metaDescription: 'Buy an eligible iPhone 16 Pro and receive a complimentary Apple Watch SE worth ₹24,900 at ₹0.',
        primaryProduct: {
          name: 'iPhone 16 Pro',
          brand: 'Apple',
          image: IMG.iphoneAngle,
          gallery: [IMG.iphoneAngle, IMG.iphoneFront, IMG.iphoneBack, IMG.iphoneShowcase, IMG.iphoneDetail],
          mrp: 119900,
          sellingPrice: 119900,
          storageVariants: [
            { label: '128GB', mrp: 119900, sellingPrice: 119900 },
            { label: '256GB', mrp: 129900, sellingPrice: 129900 },
            { label: '512GB', mrp: 149900, sellingPrice: 149900 },
          ],
          colors: [
            { name: 'Desert Titanium', hex: '#C7AE95' },
            { name: 'Natural Titanium', hex: '#B9B5AC' },
            { name: 'Black Titanium', hex: '#2D2E32' },
          ],
          stock: 18,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'Apple Watch SE',
            image: IMG.appleWatch,
            retailValue: 24900,
            stock: 14,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year Apple Manufacturer Warranty',
          },
        ],
        instantDiscount: 0,
        bankOfferId: 'bank-hdfc',
        exchangeBonus: 6000,
        emiEligible: true,
        emiMinMonthly: 4996,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Complimentary Apple Watch SE can be combined with HDFC Bank instant discount and exchange bonus on 256GB & 512GB variants.',
        },
        terms:
          'Demo Campaign: Valid on factory-unlocked iPhone 16 Pro while Apple Watch SE promotional allocation lasts. Gift value of ₹24,900 is shown separately as an added benefit and is not deducted from the smartphone selling price. If the primary smartphone is returned, the unopened complimentary gift must also be returned.',
        analytics: { impressions: 1420, clicks: 318, whatsappEnquiries: 42, reservations: 19 },
      },
      {
        id: 'off-samsung-watch',
        slug: 'galaxy-s25-ultra-free-galaxy-watch',
        title: 'Galaxy S25 Ultra + Free Samsung Galaxy Watch',
        headline: 'Your new Galaxy. A Watch on us.',
        cardSummary: 'Flagship power meets wrist intelligence.',
        description:
          'Purchase an eligible Samsung Galaxy S25 Ultra and receive a complimentary Samsung Galaxy Watch at no extra cost.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'instant-discounts', 'exchange-offers', 'no-cost-emi'],
        brand: 'Samsung',
        bgColor: '#E3EDE7',
        featured: true,
        priority: 2,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=galaxy-s25-ultra-free-galaxy-watch',
        seoTitle: 'Galaxy S25 Ultra + Free Galaxy Watch — Choice Mobile',
        metaDescription: 'Buy Samsung Galaxy S25 Ultra and get a complimentary Galaxy Watch worth ₹21,999.',
        primaryProduct: {
          name: 'Samsung Galaxy S25 Ultra',
          brand: 'Samsung',
          image: IMG.samsungAngle,
          gallery: [IMG.samsungAngle, IMG.samsungFront, IMG.samsungBack, IMG.samsungShowcase],
          mrp: 129999,
          sellingPrice: 124999,
          storageVariants: [
            { label: '256GB', mrp: 129999, sellingPrice: 124999 },
            { label: '512GB', mrp: 141999, sellingPrice: 135999 },
          ],
          colors: [
            { name: 'Titanium Silverblue', hex: '#9EB1C2' },
            { name: 'Titanium Black', hex: '#2B2D30' },
            { name: 'Titanium Gray', hex: '#8A8D93' },
          ],
          stock: 15,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'Samsung Galaxy Watch',
            image: IMG.fitbitEdge,
            retailValue: 21999,
            stock: 11,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year Samsung India Warranty',
          },
        ],
        instantDiscount: 5000,
        bankOfferId: 'bank-icici',
        exchangeBonus: 8000,
        emiEligible: true,
        emiMinMonthly: 5208,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: false,
          note: 'Bank instant discount and exchange bonus cannot be stacked together on this campaign; choose whichever saves more.',
        },
        terms:
          'Demo Campaign: Instant ₹5,000 store reduction included in selling price. Complimentary Galaxy Watch ships together with your Galaxy S25 Ultra.',
        analytics: { impressions: 1180, clicks: 274, whatsappEnquiries: 31, reservations: 14 },
      },
      {
        id: 'off-pixel-buds',
        slug: 'pixel-9-pro-free-pixel-buds',
        title: 'Google Pixel 9 Pro + Free Pixel Buds Pro 2',
        headline: 'More helpful. More rewarding.',
        cardSummary: 'Pure Google AI paired with spatial audio.',
        description:
          'Purchase an eligible Google Pixel 9 Pro smartphone and receive Google Pixel Buds Pro 2 at ₹0.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'no-cost-emi', 'bank-offers'],
        brand: 'Google Pixel',
        bgColor: '#D2E3FC',
        featured: true,
        priority: 3,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=pixel-9-pro-free-pixel-buds',
        seoTitle: 'Google Pixel 9 Pro + Free Pixel Buds — Choice Mobile',
        metaDescription: 'Buy Google Pixel 9 Pro and enjoy complimentary Google Pixel Buds Pro 2 worth ₹18,900.',
        primaryProduct: {
          name: 'Google Pixel 9 Pro',
          brand: 'Google Pixel',
          image: IMG.pixelAngle,
          gallery: [IMG.pixelAngle, IMG.pixelFront, IMG.pixelBack, IMG.pixelShowcase],
          mrp: 109999,
          sellingPrice: 99999,
          storageVariants: [
            { label: '128GB', mrp: 109999, sellingPrice: 99999 },
            { label: '256GB', mrp: 119999, sellingPrice: 109999 },
          ],
          colors: [
            { name: 'Obsidian', hex: '#28292C' },
            { name: 'Porcelain', hex: '#E6DFD3' },
            { name: 'Hazel', hex: '#6F7771' },
          ],
          stock: 12,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'Google Pixel Buds Pro 2',
            image: IMG.pixelBudsStudio,
            retailValue: 18900,
            stock: 16,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year Google Hardware Warranty',
          },
        ],
        instantDiscount: 10000,
        bankOfferId: 'bank-hdfc',
        exchangeBonus: 5000,
        emiEligible: true,
        emiMinMonthly: 4167,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'All benefits are combinable on Pixel 9 Pro while gift stock lasts.',
        },
        terms: 'Demo Campaign: Includes ₹10,000 instant store discount plus complimentary Pixel Buds Pro 2.',
        analytics: { impressions: 960, clicks: 210, whatsappEnquiries: 25, reservations: 11 },
      },
      {
        id: 'off-oneplus-buds',
        slug: 'oneplus-13-free-oneplus-buds',
        title: 'OnePlus 13 5G + Free OnePlus Buds',
        headline: 'More power. More possibilities.',
        cardSummary: 'Flagship speed with Hi-Res wireless audio.',
        description:
          'Purchase an eligible OnePlus 13 5G smartphone and receive OnePlus Buds at no extra charge.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'instant-discounts', 'cashback'],
        brand: 'OnePlus',
        bgColor: '#EAE5F5',
        featured: true,
        priority: 4,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=oneplus-13-free-oneplus-buds',
        seoTitle: 'OnePlus 13 5G + Free OnePlus Buds — Choice Mobile',
        metaDescription: 'Get OnePlus Buds complimentary worth ₹6,999 with OnePlus 13 5G.',
        primaryProduct: {
          name: 'OnePlus 13 5G',
          brand: 'OnePlus',
          image: IMG.realmeAngle,
          gallery: [IMG.realmeAngle, IMG.realmeFront],
          mrp: 69999,
          sellingPrice: 64999,
          storageVariants: [
            { label: '256GB', mrp: 69999, sellingPrice: 64999 },
            { label: '512GB', mrp: 76999, sellingPrice: 71999 },
          ],
          colors: [
            { name: 'Midnight Ocean', hex: '#24416B' },
            { name: 'Arctic Dawn', hex: '#ECEFF4' },
          ],
          stock: 20,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'OnePlus Buds 3',
            image: IMG.budsOnePlus,
            retailValue: 6999,
            stock: 22,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year OnePlus Warranty',
          },
        ],
        instantDiscount: 5000,
        bankOfferId: 'bank-icici',
        exchangeBonus: 4000,
        emiEligible: true,
        emiMinMonthly: 3611,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Full compatibility across instant discount, bank offer, and gift.',
        },
        terms: 'Demo Campaign: Illustrative OnePlus flagship bundle; gift subject to stock availability.',
        analytics: { impressions: 840, clicks: 192, whatsappEnquiries: 19, reservations: 9 },
      },
      {
        id: 'off-vivo-watch',
        slug: 'vivo-x200-pro-free-smartwatch',
        title: 'Vivo X200 Pro + Free Smartwatch',
        headline: 'A smarter combination.',
        cardSummary: 'ZEISS 200MP camera paired with smart fitness tracking.',
        description:
          'Purchase an eligible Vivo X200 Pro and get a complimentary AMOLED Smartwatch at ₹0.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'exchange-offers', 'no-cost-emi'],
        brand: 'Vivo',
        bgColor: '#F8F1E5',
        featured: false,
        priority: 5,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=vivo-x200-pro-free-smartwatch',
        seoTitle: 'Vivo X200 Pro + Free Smartwatch — Choice Mobile',
        metaDescription: 'Buy Vivo X200 Pro and get a complimentary Smartwatch worth ₹8,999.',
        primaryProduct: {
          name: 'Vivo X200 Pro',
          brand: 'Vivo',
          image: IMG.vivoAngle,
          gallery: [IMG.vivoAngle, IMG.vivoFront, IMG.vivoShowcase],
          mrp: 94999,
          sellingPrice: 89999,
          storageVariants: [
            { label: '256GB', mrp: 94999, sellingPrice: 89999 },
            { label: '512GB', mrp: 104999, sellingPrice: 99999 },
          ],
          colors: [
            { name: 'Titanium Grey', hex: '#7E8791' },
            { name: 'Cosmos Black', hex: '#23252A' },
          ],
          stock: 10,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'AMOLED Smartwatch',
            image: IMG.pixelWatch,
            retailValue: 8999,
            stock: 9,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year Manufacturer Warranty',
          },
        ],
        instantDiscount: 5000,
        bankOfferId: 'bank-sbi',
        exchangeBonus: 5000,
        emiEligible: true,
        emiMinMonthly: 3750,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Compatible with SBI Cashback & Exchange bonus.',
        },
        terms: 'Demo Campaign: Complimentary smartwatch worth ₹8,999 included at ₹0.',
        analytics: { impressions: 640, clicks: 132, whatsappEnquiries: 14, reservations: 7 },
      },
      {
        id: 'off-oppo-earbuds',
        slug: 'oppo-reno-13-pro-free-earbuds',
        title: 'OPPO Reno 13 Pro + Free Wireless Earbuds',
        headline: 'Your favourite sound. Included.',
        cardSummary: 'Portrait flagship with crisp wireless audio.',
        description:
          'Purchase an eligible OPPO Reno 13 Pro and receive OPPO Enco Wireless Earbuds at no extra cost.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'instant-discounts', 'cashback'],
        brand: 'OPPO',
        bgColor: '#F1F3F4',
        featured: false,
        priority: 6,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=oppo-reno-13-pro-free-earbuds',
        seoTitle: 'OPPO Reno 13 Pro + Free Wireless Earbuds — Choice Mobile',
        metaDescription: 'Buy OPPO Reno 13 Pro and receive complimentary wireless earbuds worth ₹3,499.',
        primaryProduct: {
          name: 'OPPO Reno 13 Pro',
          brand: 'OPPO',
          image: IMG.xiaomiAngle,
          gallery: [IMG.xiaomiAngle, IMG.xiaomiFront],
          mrp: 49999,
          sellingPrice: 46999,
          storageVariants: [
            { label: '256GB', mrp: 49999, sellingPrice: 46999 },
            { label: '512GB', mrp: 54999, sellingPrice: 51999 },
          ],
          colors: [
            { name: 'Mist Lavender', hex: '#D6CEE8' },
            { name: 'Graphite Grey', hex: '#3A3E44' },
          ],
          stock: 16,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'OPPO Enco Wireless Earbuds',
            image: IMG.budsOppo,
            retailValue: 3499,
            stock: 18,
            condition: 'Brand New · Sealed Box',
            warranty: '1-Year OPPO Warranty',
          },
        ],
        instantDiscount: 3000,
        bankOfferId: 'bank-axis',
        exchangeBonus: 3000,
        emiEligible: true,
        emiMinMonthly: 2611,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Bank cashback applies after 45 days on credit card EMI.',
        },
        terms: 'Demo Campaign: Subject to availability on selected variants.',
        analytics: { impressions: 510, clicks: 98, whatsappEnquiries: 11, reservations: 5 },
      },
      {
        id: 'off-redmi-powerbank',
        slug: 'redmi-note-14-pro-free-powerbank',
        title: 'Redmi Note 14 Pro + Free Power Bank',
        headline: 'Extra power. Zero extra cost.',
        cardSummary: 'Everyday durability with fast portable backup.',
        description:
          'Purchase an eligible Redmi Note 14 Pro and receive a complimentary 20,000mAh Fast Power Bank at ₹0.',
        offerType: 'complimentary_gift',
        categories: ['free-gifts', 'smartphone-deals', 'instant-discounts'],
        brand: 'Redmi',
        bgColor: '#E3EDE7',
        featured: false,
        priority: 7,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=redmi-note-14-pro-free-powerbank',
        seoTitle: 'Redmi Note 14 Pro + Free Power Bank — Choice Mobile',
        metaDescription: 'Buy Redmi Note 14 Pro and receive a complimentary 20,000mAh power bank worth ₹2,499.',
        primaryProduct: {
          name: 'Redmi Note 14 Pro',
          brand: 'Redmi',
          image: IMG.realmeFront,
          gallery: [IMG.realmeFront, IMG.realmeAngle],
          mrp: 26999,
          sellingPrice: 23999,
          storageVariants: [
            { label: '128GB', mrp: 26999, sellingPrice: 23999 },
            { label: '256GB', mrp: 28999, sellingPrice: 25999 },
          ],
          colors: [
            { name: 'Phantom Purple', hex: '#7A6D9A' },
            { name: 'Titan Black', hex: '#232428' },
          ],
          stock: 25,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: '20,000mAh Fast Power Bank',
            image: IMG.magPuck,
            retailValue: 2499,
            stock: 30,
            condition: 'Brand New · Sealed Box',
            warranty: '6-Month Warranty',
          },
        ],
        instantDiscount: 3000,
        bankOfferId: 'bank-sbi',
        exchangeBonus: 2000,
        emiEligible: true,
        emiMinMonthly: 2000,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Combine with bank discount or exchange bonus.',
        },
        terms: 'Demo Campaign: Power bank included at ₹0 in box or counter pickup.',
        analytics: { impressions: 480, clicks: 91, whatsappEnquiries: 9, reservations: 6 },
      },
      {
        id: 'off-multi-gift-kit',
        slug: 'xiaomi-15-ultra-complete-accessory-kit',
        title: 'Xiaomi 15 Ultra + 4-Piece Accessory Kit',
        headline: 'Complimentary gifts worth ₹4,999.',
        cardSummary: 'Wireless earbuds, 45W adapter, magnetic stand & smart tag included.',
        description:
          'Purchase an eligible Xiaomi 15 Ultra and receive four verified accessories — Wireless Earbuds, 45W USB-C Adapter, Magnetic Charging Puck, and Smart Tracker Tag — all for ₹0.',
        offerType: 'multi_gift',
        categories: ['free-gifts', 'smartphone-deals', 'accessories', 'no-cost-emi'],
        brand: 'Xiaomi',
        bgColor: '#F8F1E5',
        featured: true,
        priority: 8,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'Explore eligible phones',
        ctaDestination: './offer.html?slug=xiaomi-15-ultra-complete-accessory-kit',
        seoTitle: 'Xiaomi 15 Ultra + Complimentary ₹4,999 Accessory Kit — Choice Mobile',
        metaDescription: 'Get 4 complimentary accessories worth ₹4,999 free with Xiaomi 15 Ultra.',
        primaryProduct: {
          name: 'Xiaomi 15 Ultra',
          brand: 'Xiaomi',
          image: IMG.xiaomiAngle,
          gallery: [IMG.xiaomiAngle, IMG.xiaomiFront, IMG.xiaomiShowcase],
          mrp: 99999,
          sellingPrice: 94999,
          storageVariants: [
            { label: '256GB', mrp: 99999, sellingPrice: 94999 },
            { label: '512GB', mrp: 109999, sellingPrice: 104999 },
          ],
          colors: [
            { name: 'Silver Chrome', hex: '#D4D7DD' },
            { name: 'Obsidian Black', hex: '#1F2024' },
          ],
          stock: 11,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [
          {
            name: 'Wireless Earbuds',
            image: IMG.budsXiaomi,
            retailValue: 1999,
            stock: 20,
            condition: 'Brand New',
            warranty: '1-Year Warranty',
          },
          {
            name: '45W Fast Adapter',
            image: IMG.charger45w,
            retailValue: 1499,
            stock: 24,
            condition: 'Brand New',
            warranty: '1-Year Warranty',
          },
          {
            name: 'Magnetic Charging Puck',
            image: IMG.magPuck,
            retailValue: 999,
            stock: 18,
            condition: 'Brand New',
            warranty: '6-Month Warranty',
          },
          {
            name: 'Smart Tracker Tag',
            image: IMG.smartTag,
            retailValue: 502,
            stock: 30,
            condition: 'Brand New',
            warranty: '6-Month Warranty',
          },
        ],
        instantDiscount: 5000,
        bankOfferId: 'bank-hdfc',
        exchangeBonus: 5000,
        emiEligible: true,
        emiMinMonthly: 3958,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'All 4 complimentary accessories ship in one kit.',
        },
        terms: 'Demo Campaign: Combined verified accessory value is ₹4,999. All 4 items cost ₹0 with eligible purchase.',
        analytics: { impressions: 720, clicks: 158, whatsappEnquiries: 22, reservations: 10 },
      },
      {
        id: 'off-instant-realme',
        slug: 'realme-gt7-pro-instant-discount',
        title: 'Realme GT 7 Pro — Direct ₹5,000 Off',
        headline: 'Flagship Snapdragon 8 Elite for less.',
        cardSummary: 'Pure instant price drop without codes or coupons.',
        description:
          'Save ₹5,000 unconditionally on the Realme GT 7 Pro with 6,500mAh Titan battery and 120W SuperVOOC charging.',
        offerType: 'instant_discount',
        categories: ['smartphone-deals', 'instant-discounts', 'no-cost-emi'],
        brand: 'Realme',
        bgColor: '#F8F9FA',
        featured: false,
        priority: 9,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=realme-gt7-pro-instant-discount',
        seoTitle: 'Realme GT 7 Pro Instant ₹5,000 Discount — Choice Mobile',
        metaDescription: 'Save ₹5,000 unconditionally on Realme GT 7 Pro at Choice Mobile.',
        primaryProduct: {
          name: 'Realme GT 7 Pro',
          brand: 'Realme',
          image: IMG.realmeAngle,
          gallery: [IMG.realmeAngle, IMG.realmeFront, IMG.realmeShowcase],
          mrp: 59999,
          sellingPrice: 54999,
          storageVariants: [
            { label: '256GB', mrp: 59999, sellingPrice: 54999 },
            { label: '512GB', mrp: 65999, sellingPrice: 60999 },
          ],
          colors: [
            { name: 'Mars Orange', hex: '#D86A3B' },
            { name: 'Galaxy Grey', hex: '#5D6168' },
          ],
          stock: 19,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [],
        instantDiscount: 5000,
        bankOfferId: 'bank-icici',
        exchangeBonus: 3000,
        emiEligible: true,
        emiMinMonthly: 4583,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Stackable with eligible bank card instant discount.',
        },
        terms: 'Demo Campaign: Instant store reduction applied directly to selling price.',
        analytics: { impressions: 410, clicks: 84, whatsappEnquiries: 7, reservations: 4 },
      },
      {
        id: 'off-instant-motorola',
        slug: 'motorola-edge-50-ultra-instant-discount',
        title: 'Motorola Edge 50 Ultra — ₹5,000 Instant Discount',
        headline: 'Crafted design. Clean software.',
        cardSummary: 'Pantone-validated pOLED display with direct savings.',
        description:
          'Save ₹5,000 instantly on Motorola Edge 50 Ultra with 125W TurboPower charging and 50MP triple camera.',
        offerType: 'instant_discount',
        categories: ['smartphone-deals', 'instant-discounts', 'exchange-offers'],
        brand: 'Motorola',
        bgColor: '#F8F9FA',
        featured: false,
        priority: 10,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=motorola-edge-50-ultra-instant-discount',
        seoTitle: 'Motorola Edge 50 Ultra Offer — Choice Mobile',
        metaDescription: 'Save ₹5,000 instantly on Motorola Edge 50 Ultra.',
        primaryProduct: {
          name: 'Motorola Edge 50 Ultra',
          brand: 'Motorola',
          image: IMG.vivoFront,
          gallery: [IMG.vivoFront, IMG.vivoAngle],
          mrp: 54999,
          sellingPrice: 49999,
          storageVariants: [{ label: '512GB', mrp: 54999, sellingPrice: 49999 }],
          colors: [{ name: 'Nordic Wood', hex: '#A58E74' }],
          stock: 8,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [],
        instantDiscount: 5000,
        bankOfferId: 'bank-axis',
        exchangeBonus: 3000,
        emiEligible: true,
        emiMinMonthly: 4167,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Instant discount applies unconditionally.',
        },
        terms: 'Demo Campaign: Valid while current store stock lasts.',
        analytics: { impressions: 320, clicks: 63, whatsappEnquiries: 5, reservations: 3 },
      },
      {
        id: 'off-instant-nothing',
        slug: 'nothing-phone-2a-plus-deal',
        title: 'Nothing Phone (2a) Plus — ₹3,000 Off',
        headline: 'Glyph interface. Everyday clarity.',
        cardSummary: 'Budget-friendly icon under ₹25,000.',
        description:
          'Save ₹3,000 instantly on Nothing Phone (2a) Plus with dual 50MP cameras and clean Nothing OS.',
        offerType: 'instant_discount',
        categories: ['smartphone-deals', 'instant-discounts'],
        brand: 'Nothing',
        bgColor: '#F1F3F4',
        featured: false,
        priority: 11,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=nothing-phone-2a-plus-deal',
        seoTitle: 'Nothing Phone (2a) Plus Deal — Choice Mobile',
        metaDescription: 'Save ₹3,000 on Nothing Phone (2a) Plus at Choice Mobile.',
        primaryProduct: {
          name: 'Nothing Phone (2a) Plus',
          brand: 'Nothing',
          image: IMG.pixelFront,
          gallery: [IMG.pixelFront, IMG.pixelBack],
          mrp: 27999,
          sellingPrice: 24999,
          storageVariants: [{ label: '256GB', mrp: 27999, sellingPrice: 24999 }],
          colors: [{ name: 'Metallic Grey', hex: '#7A7E85' }],
          stock: 14,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [],
        instantDiscount: 3000,
        bankOfferId: 'bank-sbi',
        exchangeBonus: 2000,
        emiEligible: true,
        emiMinMonthly: 2083,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: true,
          allowBankWithExchange: true,
          note: 'Eligible for 6-month and 9-month EMI.',
        },
        terms: 'Demo Campaign: Instant store savings on 256GB variant.',
        analytics: { impressions: 295, clicks: 54, whatsappEnquiries: 6, reservations: 2 },
      },
      {
        id: 'off-budget-entry',
        slug: 'redmi-14c-5g-budget-offer',
        title: 'Redmi 14C 5G — Under ₹10,000 Deal',
        headline: '5G speed made accessible.',
        cardSummary: 'Dependable 5G starter smartphone at ₹9,499.',
        description:
          'Save ₹2,500 on Redmi 14C 5G featuring a 120Hz display, 5,160mAh battery, and dual 5G SIM support.',
        offerType: 'instant_discount',
        categories: ['smartphone-deals', 'instant-discounts'],
        brand: 'Redmi',
        bgColor: '#E3EDE7',
        featured: false,
        priority: 12,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View offer',
        ctaDestination: './offer.html?slug=redmi-14c-5g-budget-offer',
        seoTitle: 'Redmi 14C 5G Under ₹10,000 — Choice Mobile',
        metaDescription: 'Get Redmi 14C 5G for ₹9,499 with ₹2,500 instant store savings.',
        primaryProduct: {
          name: 'Redmi 14C 5G',
          brand: 'Redmi',
          image: IMG.realmeFront,
          gallery: [IMG.realmeFront],
          mrp: 11999,
          sellingPrice: 9499,
          storageVariants: [{ label: '128GB', mrp: 11999, sellingPrice: 9499 }],
          colors: [{ name: 'Stargaze Black', hex: '#23262B' }],
          stock: 28,
          availability: 'In stock · Online & In-Store',
        },
        gifts: [],
        instantDiscount: 2500,
        bankOfferId: '',
        exchangeBonus: 1000,
        emiEligible: false,
        emiMinMonthly: 0,
        compatibility: {
          allowBankWithGift: false,
          allowExchangeWithGift: true,
          allowBankWithExchange: false,
          note: 'Sub-₹10,000 phones are excluded from minimum-spend bank offers.',
        },
        terms: 'Demo Campaign: Instant store price reduction on 128GB model.',
        analytics: { impressions: 390, clicks: 72, whatsappEnquiries: 10, reservations: 5 },
      },
      {
        id: 'off-combo-watch',
        slug: 'iphone-16-pro-watch-paid-bundle',
        title: 'iPhone 16 Pro + Apple Watch Ultra 2 Combo',
        headline: 'Smartphone + Smartwatch Combo.',
        cardSummary: 'Paid ecosystem bundle saving ₹14,000 off combined prices.',
        description:
          'Pair iPhone 16 Pro (256GB) with Apple Watch Ultra 2 (49mm Titanium) in a curated paid combo bundle.',
        offerType: 'paid_bundle',
        categories: ['combo-offers', 'accessories'],
        brand: 'Apple',
        bgColor: '#D2E3FC',
        featured: false,
        priority: 13,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View combo',
        ctaDestination: './offer.html?slug=iphone-16-pro-watch-paid-bundle',
        seoTitle: 'iPhone 16 Pro + Apple Watch Ultra 2 Combo — Choice Mobile',
        metaDescription: 'Save ₹14,000 with the iPhone 16 Pro + Apple Watch Ultra 2 paid combo.',
        primaryProduct: {
          name: 'iPhone 16 Pro + Watch Ultra 2 Combo',
          brand: 'Apple',
          image: IMG.iphoneShowcase,
          gallery: [IMG.iphoneShowcase, IMG.appleWatch],
          mrp: 219800,
          sellingPrice: 205800,
          storageVariants: [{ label: '256GB + 49mm Titanium', mrp: 219800, sellingPrice: 205800 }],
          colors: [{ name: 'Titanium Combo', hex: '#B9B5AC' }],
          stock: 6,
          availability: 'In stock · Paid Combo Bundle',
        },
        bundleItems: [
          { name: 'Apple iPhone 16 Pro (256GB)', price: 129900, image: IMG.iphoneAngle },
          { name: 'Apple Watch Ultra 2 (49mm)', price: 89900, image: IMG.appleWatch },
        ],
        gifts: [],
        instantDiscount: 14000,
        bankOfferId: 'bank-hdfc',
        exchangeBonus: 0,
        emiEligible: true,
        emiMinMonthly: 8575,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: false,
          allowBankWithExchange: false,
          note: 'Paid combo bundles include special multi-item pricing and cannot be paired with complimentary gift campaigns.',
        },
        terms: 'Paid Bundle Offer: Both items are billed together at special combo pricing. Separate from ₹0 complimentary gift offers.',
        analytics: { impressions: 340, clicks: 77, whatsappEnquiries: 8, reservations: 3 },
      },
      {
        id: 'off-combo-audio',
        slug: 'pixel-9-pro-audio-charger-combo',
        title: 'Pixel 9 Pro + Buds + 45W Charger Combo',
        headline: 'Complete Daily Setup Combo.',
        cardSummary: 'Paid bundle including phone, spatial earbuds & 45W adapter.',
        description:
          'Save ₹7,500 when you purchase Pixel 9 Pro, Pixel Buds 2a, and Google 45W USB-C Charger together.',
        offerType: 'paid_bundle',
        categories: ['combo-offers', 'accessories'],
        brand: 'Google Pixel',
        bgColor: '#E3EDE7',
        featured: false,
        priority: 14,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View combo',
        ctaDestination: './offer.html?slug=pixel-9-pro-audio-charger-combo',
        seoTitle: 'Pixel 9 Pro Complete Combo — Choice Mobile',
        metaDescription: 'Save ₹7,500 on Pixel 9 Pro + Pixel Buds + 45W Charger bundle.',
        primaryProduct: {
          name: 'Pixel 9 Pro + Buds + 45W Charger',
          brand: 'Google Pixel',
          image: IMG.pixelShowcase,
          gallery: [IMG.pixelShowcase, IMG.pixelBudsPro, IMG.charger45w],
          mrp: 112998,
          sellingPrice: 105498,
          storageVariants: [{ label: '128GB + Audio + 45W', mrp: 112998, sellingPrice: 105498 }],
          colors: [{ name: 'Obsidian & Porcelain', hex: '#28292C' }],
          stock: 9,
          availability: 'In stock · Paid Combo Bundle',
        },
        bundleItems: [
          { name: 'Google Pixel 9 Pro (128GB)', price: 99999, image: IMG.pixelAngle },
          { name: 'Google Pixel Buds 2a', price: 9999, image: IMG.pixelBudsPro },
          { name: 'Google 45W USB-C Charger', price: 3000, image: IMG.charger45w },
        ],
        gifts: [],
        instantDiscount: 7500,
        bankOfferId: 'bank-hdfc',
        exchangeBonus: 0,
        emiEligible: true,
        emiMinMonthly: 4396,
        compatibility: {
          allowBankWithGift: true,
          allowExchangeWithGift: false,
          allowBankWithExchange: false,
          note: 'Paid combo pricing already reflects multi-accessory savings.',
        },
        terms: 'Paid Bundle Offer: Individual items shown with combined MRP and special bundle price.',
        analytics: { impressions: 290, clicks: 61, whatsappEnquiries: 6, reservations: 4 },
      },
      {
        id: 'off-clearance-pixel8',
        slug: 'pixel-8-pro-clearance-open-box',
        title: 'Google Pixel 8 Pro (Open-Box Mint)',
        headline: 'Previous-generation flagship. Mint condition.',
        cardSummary: 'Verified showroom inspection with 1-year Choice Mobile warranty.',
        description:
          'Open-box flagship inspection unit with zero cosmetic wear, complete original box accessories, and full 1-year Choice Mobile warranty.',
        offerType: 'clearance',
        categories: ['clearance', 'smartphone-deals'],
        brand: 'Google Pixel',
        bgColor: '#F1F3F4',
        featured: false,
        priority: 15,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View clearance',
        ctaDestination: './offer.html?slug=pixel-8-pro-clearance-open-box',
        seoTitle: 'Google Pixel 8 Pro Clearance — Choice Mobile',
        metaDescription: 'Save ₹37,000 on inspected open-box Google Pixel 8 Pro with 1-year warranty.',
        clearanceMeta: {
          condition: 'Open-Box Mint (Showroom Inspected)',
          warranty: '1-Year Choice Mobile Warranty',
          unitsRemaining: 3,
        },
        primaryProduct: {
          name: 'Google Pixel 8 Pro (Open-Box)',
          brand: 'Google Pixel',
          image: IMG.pixelBack,
          gallery: [IMG.pixelBack, IMG.pixelFront],
          mrp: 106999,
          sellingPrice: 69999,
          storageVariants: [{ label: '128GB · Open-Box', mrp: 106999, sellingPrice: 69999 }],
          colors: [{ name: 'Obsidian', hex: '#28292C' }],
          stock: 3,
          availability: '3 verified units in store',
        },
        gifts: [],
        instantDiscount: 37000,
        bankOfferId: '',
        exchangeBonus: 0,
        emiEligible: true,
        emiMinMonthly: 5833,
        compatibility: {
          allowBankWithGift: false,
          allowExchangeWithGift: false,
          allowBankWithExchange: false,
          note: 'Clearance units are priced at final markdown and exclude bank/exchange stacking.',
        },
        terms: 'Clearance Offer: Inspected open-box unit with original cable and 1-year Choice Mobile warranty. Actual remaining showroom stock shown.',
        analytics: { impressions: 430, clicks: 109, whatsappEnquiries: 15, reservations: 4 },
      },
      {
        id: 'off-clearance-iphone15',
        slug: 'iphone-15-pro-refurbished-certified',
        title: 'iPhone 15 Pro (Certified Refurbished)',
        headline: 'Titanium Pro. Certified savings.',
        cardSummary: '100% battery health certified with 6-month store warranty.',
        description:
          'Previous-generation iPhone 15 Pro thoroughly tested across 42 hardware checks with certified battery health and 6-month Choice Mobile warranty.',
        offerType: 'clearance',
        categories: ['clearance', 'smartphone-deals'],
        brand: 'Apple',
        bgColor: '#F1F3F4',
        featured: false,
        priority: 16,
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2027-03-31',
        ctaText: 'View clearance',
        ctaDestination: './offer.html?slug=iphone-15-pro-refurbished-certified',
        seoTitle: 'iPhone 15 Pro Certified Refurbished Clearance — Choice Mobile',
        metaDescription: 'Save ₹45,000 on Certified Refurbished iPhone 15 Pro with 6-month warranty.',
        clearanceMeta: {
          condition: 'Certified Refurbished (Grade A)',
          warranty: '6-Month Choice Mobile Warranty',
          unitsRemaining: 4,
        },
        primaryProduct: {
          name: 'iPhone 15 Pro (Certified Refurbished)',
          brand: 'Apple',
          image: IMG.iphoneBack,
          gallery: [IMG.iphoneBack, IMG.iphoneFront],
          mrp: 134900,
          sellingPrice: 89900,
          storageVariants: [{ label: '256GB · Refurbished Grade A', mrp: 134900, sellingPrice: 89900 }],
          colors: [{ name: 'Natural Titanium', hex: '#B9B5AC' }],
          stock: 4,
          availability: '4 verified units in store',
        },
        gifts: [],
        instantDiscount: 45000,
        bankOfferId: '',
        exchangeBonus: 0,
        emiEligible: true,
        emiMinMonthly: 7492,
        compatibility: {
          allowBankWithGift: false,
          allowExchangeWithGift: false,
          allowBankWithExchange: false,
          note: 'Clearance units are excluded from bank and exchange promotions.',
        },
        terms: 'Clearance Offer: Grade-A certified refurbished unit with 6-month hardware warranty and 7-day replacement guarantee.',
        analytics: { impressions: 375, clicks: 89, whatsappEnquiries: 13, reservations: 3 },
      },
    ],
    brandCampaigns: [
      {
        brand: 'Apple',
        headline: 'Your favourite iPhone. For less.',
        benefit: 'Complimentary Apple Watch SE worth ₹24,900 + up to ₹6,000 exchange bonus',
        maxSavings: 'Up to ₹30,900 in value',
        models: 'iPhone 16 Pro · iPhone 15 Pro (Clearance)',
        image: IMG.iphoneShowcase,
        bg: '#F8F9FA',
      },
      {
        brand: 'Samsung',
        headline: 'Go beyond ordinary.',
        benefit: 'Complimentary Galaxy Watch + ₹5,000 instant savings on Galaxy S25 Ultra',
        maxSavings: 'Up to ₹26,999 in value',
        models: 'Galaxy S25 Ultra (256GB & 512GB)',
        image: IMG.samsungShowcase,
        bg: '#E3EDE7',
      },
      {
        brand: 'Google Pixel',
        headline: 'A little more magic.',
        benefit: 'Free Pixel Buds Pro 2 worth ₹18,900 + ₹10,000 store discount',
        maxSavings: 'Up to ₹28,900 in value',
        models: 'Pixel 9 Pro · Pixel 8 Pro (Open-Box)',
        image: IMG.pixelShowcase,
        bg: '#D2E3FC',
      },
      {
        brand: 'OnePlus',
        headline: 'More power. More value.',
        benefit: 'Free OnePlus Buds 3 + ₹5,000 instant price reduction',
        maxSavings: 'Up to ₹11,999 in value',
        models: 'OnePlus 13 5G (256GB & 512GB)',
        image: IMG.budsOnePlus,
        bg: '#EAE5F5',
      },
      {
        brand: 'Xiaomi',
        headline: 'Leica optics. Complete kit.',
        benefit: '4 complimentary accessories worth ₹4,999 + ₹5,000 instant off',
        maxSavings: 'Up to ₹9,999 in value',
        models: 'Xiaomi 15 Ultra',
        image: IMG.xiaomiShowcase,
        bg: '#F8F1E5',
      },
      {
        brand: 'Vivo',
        headline: 'ZEISS clarity. Smart companion.',
        benefit: 'Free AMOLED Smartwatch + ₹5,000 instant discount',
        maxSavings: 'Up to ₹13,999 in value',
        models: 'Vivo X200 Pro',
        image: IMG.vivoShowcase,
        bg: '#F8F1E5',
      },
      {
        brand: 'OPPO',
        headline: 'Pure sound. Included.',
        benefit: 'Free OPPO Enco Wireless Earbuds + ₹3,000 instant discount',
        maxSavings: 'Up to ₹6,499 in value',
        models: 'OPPO Reno 13 Pro',
        image: IMG.budsOppo,
        bg: '#F1F3F4',
      },
      {
        brand: 'Redmi',
        headline: 'Dependable power. Zero extra cost.',
        benefit: 'Free 20,000mAh Power Bank + sub-₹10,000 5G deals',
        maxSavings: 'Up to ₹5,499 in value',
        models: 'Redmi Note 14 Pro · Redmi 14C 5G',
        image: IMG.realmeShowcase,
        bg: '#E3EDE7',
      },
      {
        brand: 'Realme',
        headline: 'Flagship performance. Direct drop.',
        benefit: '₹5,000 unconditional discount + 120W SuperVOOC in box',
        maxSavings: 'Up to ₹8,000 with exchange',
        models: 'Realme GT 7 Pro',
        image: IMG.realmeAngle,
        bg: '#F8F9FA',
      },
      {
        brand: 'Motorola',
        headline: 'Clean Android. Crafted finish.',
        benefit: '₹5,000 instant discount on Edge 50 Ultra',
        maxSavings: 'Up to ₹8,000 with exchange',
        models: 'Motorola Edge 50 Ultra',
        image: IMG.vivoFront,
        bg: '#F1F3F4',
      },
      {
        brand: 'Nothing',
        headline: 'Iconic transparency. Smarter price.',
        benefit: '₹3,000 instant reduction + 9-month EMI',
        maxSavings: 'Up to ₹5,000 with exchange',
        models: 'Nothing Phone (2a) Plus',
        image: IMG.pixelFront,
        bg: '#EAE5F5',
      },
    ],
    bankOffers: [
      {
        id: 'bank-hdfc',
        bankName: 'HDFC Bank (Demo Partner)',
        cardTypes: 'Credit Cards & Credit Card EMI',
        benefitType: 'Instant Discount',
        discountAmount: 5000,
        maxBenefit: 'Up to ₹5,000 instant discount',
        minTransaction: 45000,
        eligibleModels: 'iPhone 16 Pro, Google Pixel 9 Pro, Xiaomi 15 Ultra',
        emiRequirement: 'Valid on full swipe and 3–12 month EMI',
        validity: 'Valid through 31 Mar 2027 (Demo)',
        creditTimeline: 'Applied immediately at checkout before payment',
        combinable: 'Combinable with complimentary gifts; check per-offer rules for exchange stacking.',
      },
      {
        id: 'bank-icici',
        bankName: 'ICICI Bank (Demo Partner)',
        cardTypes: 'Credit & Debit Card EMI',
        benefitType: 'Instant Discount',
        discountAmount: 4000,
        maxBenefit: 'Up to ₹4,000 instant discount',
        minTransaction: 40000,
        eligibleModels: 'Samsung Galaxy S25 Ultra, OnePlus 13 5G, Realme GT 7 Pro',
        emiRequirement: 'Requires 6-month or 9-month EMI tenure',
        validity: 'Valid through 31 Mar 2027 (Demo)',
        creditTimeline: 'Deducted instantly on card authorization',
        combinable: 'Combinable with complimentary gifts; cannot combine with exchange bonus on Galaxy S25 Ultra.',
      },
      {
        id: 'bank-sbi',
        bankName: 'SBI Card (Demo Partner)',
        cardTypes: 'SBI Credit Cards (excluding Corporate cards)',
        benefitType: 'Post-Purchase Cashback',
        discountAmount: 3000,
        maxBenefit: '5% Cashback up to ₹3,000',
        minTransaction: 20000,
        eligibleModels: 'Vivo X200 Pro, Redmi Note 14 Pro, Nothing Phone (2a) Plus',
        emiRequirement: 'Available on full payment & EMI',
        validity: 'Valid through 31 Mar 2027 (Demo)',
        creditTimeline: 'Credited to card statement within 45–60 days of delivery',
        combinable: 'Post-purchase cashback does not reduce checkout payable; combinable with store instant discounts.',
      },
      {
        id: 'bank-axis',
        bankName: 'Axis Bank (Demo Partner)',
        cardTypes: 'Axis Bank Credit Cards',
        benefitType: 'Post-Purchase Cashback',
        discountAmount: 3500,
        maxBenefit: 'Up to ₹3,500 cashback',
        minTransaction: 30000,
        eligibleModels: 'OPPO Reno 13 Pro, Motorola Edge 50 Ultra',
        emiRequirement: 'Requires EMI tenure of 6 months or higher',
        validity: 'Valid through 31 Mar 2027 (Demo)',
        creditTimeline: 'Posted to card account within 60 days post-purchase',
        combinable: 'Combinable with store instant discounts & free wireless earbuds.',
      },
    ],
    exchangeCatalog: [
      { brand: 'Apple', model: 'iPhone 15 Pro', baseByStorage: { '128GB': 54000, '256GB': 59000, '512GB': 65000 } },
      { brand: 'Apple', model: 'iPhone 14', baseByStorage: { '128GB': 31000, '256GB': 34500 } },
      { brand: 'Samsung', model: 'Galaxy S24 Ultra', baseByStorage: { '256GB': 52000, '512GB': 57000 } },
      { brand: 'Samsung', model: 'Galaxy S23', baseByStorage: { '128GB': 24000, '256GB': 27000 } },
      { brand: 'Google Pixel', model: 'Pixel 8 Pro', baseByStorage: { '128GB': 30000, '256GB': 34000 } },
      { brand: 'OnePlus', model: 'OnePlus 12', baseByStorage: { '256GB': 28000, '512GB': 32000 } },
      { brand: 'Xiaomi', model: 'Xiaomi 14', baseByStorage: { '256GB': 24000, '512GB': 27000 } },
      { brand: 'Vivo', model: 'Vivo X100', baseByStorage: { '256GB': 23000, '512GB': 26000 } },
    ],
    emiPlans: [
      { months: 3, noCost: true, apr: 0, processingFee: 0, partners: 'HDFC, ICICI, SBI, Axis' },
      { months: 6, noCost: true, apr: 0, processingFee: 199, partners: 'HDFC, ICICI, SBI, Axis' },
      { months: 9, noCost: true, apr: 0, processingFee: 299, partners: 'HDFC, ICICI, Bajaj Finserv' },
      { months: 12, noCost: false, apr: 13.5, processingFee: 399, partners: 'All Major Credit Cards & NBFCs' },
      { months: 18, noCost: false, apr: 14.5, processingFee: 499, partners: 'Bajaj Finserv, HDFC, ICICI' },
      { months: 24, noCost: false, apr: 15.0, processingFee: 499, partners: 'Bajaj Finserv, HDFC' },
    ],
    faqs: [
      {
        q: 'How do I claim a complimentary gift?',
        a: 'Select any eligible smartphone offer, review the variant and gift details on the offer page, and click Claim offer or Reserve in-store. Your complimentary gift is automatically bundled at ₹0.',
      },
      {
        q: 'Is the Apple Watch really free with the selected iPhone?',
        a: 'Yes, under the active demonstration campaign, the Apple Watch SE (worth ₹24,900) is priced at ₹0 when purchased with an eligible iPhone 16 Pro while promotional gift stock lasts.',
      },
      {
        q: 'Which smartphones are eligible for free gifts?',
        a: 'Eligible campaigns include iPhone 16 Pro, Samsung Galaxy S25 Ultra, Google Pixel 9 Pro, OnePlus 13 5G, Vivo X200 Pro, OPPO Reno 13 Pro, Redmi Note 14 Pro, and Xiaomi 15 Ultra as listed in the priority gift section.',
      },
      {
        q: 'Can I choose a different complimentary gift?',
        a: 'Each campaign pairs a specific smartphone with a verified complimentary product or accessory kit. Gifts cannot be swapped for cash or an unrelated item unless specified in a variant rule.',
      },
      {
        q: 'Are complimentary gifts brand-new?',
        a: 'Yes. Every complimentary gift is brand-new in a sealed manufacturer box—never open-box or refurbished (unless explicitly purchasing from the Clearance section).',
      },
      {
        q: 'Do complimentary products include a warranty?',
        a: 'Yes. Brand-new complimentary gifts carry their standard manufacturer warranty starting from your invoice date.',
      },
      {
        q: 'Can I combine free gifts with bank offers?',
        a: 'On most campaigns (such as iPhone 16 Pro and Pixel 9 Pro), yes. Where a bank offer cannot be combined, our Offer Calculator disables the conflicting option and explains why.',
      },
      {
        q: 'Can I combine exchange and cashback offers?',
        a: 'Compatibility depends on the specific smartphone campaign. Post-purchase cashback offers generally combine with exchange bonuses, whereas select instant bank discounts cannot stack with exchange bonuses.',
      },
      {
        q: 'Are offers available in the physical store?',
        a: 'Yes. All active online promotions—including complimentary gifts, exchange inspections, and EMI plans—are available at the Choice Mobile showroom subject to counter stock.',
      },
      {
        q: 'Can I reserve a smartphone through WhatsApp?',
        a: 'Yes. Every individual offer page includes an Enquire on WhatsApp button that pre-fills your selected model, storage variant, and offer title so our showroom team can confirm gift stock.',
      },
      {
        q: 'What happens if the complimentary gift is out of stock?',
        a: 'Our Offer Store tracks gift inventory independently from phone inventory. If a gift allocation reaches zero, the campaign automatically marks the gift unavailable instead of letting you check out without it.',
      },
      {
        q: 'What happens to the gift if I return the smartphone?',
        a: 'If you return the primary smartphone within our 14-day return window, the complimentary gift must also be returned unused in its original condition, or its retail value will be deducted from the refund.',
      },
      {
        q: 'How does no-cost EMI work?',
        a: 'On 3, 6, and 9-month No-Cost EMI tenures, the interest charged by the bank is offset as an upfront interest discount so your monthly instalments add up to the smartphone selling price (note: bank processing fees and GST on interest may still apply per bank terms).',
      },
      {
        q: 'When does the offer expire?',
        a: 'Every offer displays its exact start and expiry date on its detail page and automatically moves to expired status once the end date passes.',
      },
    ],
    popupSettings: createDefaultPopupSettings(),
    popupCampaigns: createDefaultPopupCampaigns(),
  };
}

function migrateLegacyImagePaths(node) {
  if (!node || typeof node !== 'object') return false;
  let changed = false;
  for (const key of Object.keys(node)) {
    const val = node[key];
    if (typeof val === 'string') {
      if ((val.includes('/assets/images/') || val.includes('/assets/videos/clients/')) && /\.(png|jpe?g)(\?.*)?$/i.test(val)) {
        node[key] = val.replace(/\.(png|jpe?g)(\?.*)?$/i, '.webp$2');
        changed = true;
      }
    } else if (val && typeof val === 'object') {
      if (migrateLegacyImagePaths(val)) changed = true;
    }
  }
  return changed;
}

export function loadOfferDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.offers)) {
        let dirty = migrateLegacyImagePaths(parsed);
        if (!parsed.popupSettings || typeof parsed.popupSettings !== 'object') {
          parsed.popupSettings = createDefaultPopupSettings();
          dirty = true;
        }
        if (!Array.isArray(parsed.popupCampaigns) || parsed.popupCampaigns.length === 0) {
          parsed.popupCampaigns = createDefaultPopupCampaigns();
          dirty = true;
        }
        if (dirty) saveOfferDB(parsed);
        return parsed;
      }
    }
  } catch {
    /* Fall back to defaults */
  }
  const fresh = createDefaultOfferDB();
  saveOfferDB(fresh);
  return fresh;
}

export function saveOfferDB(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* Ignore quota/private mode errors */
  }
}

export function resetOfferDB() {
  const fresh = createDefaultOfferDB();
  saveOfferDB(fresh);
  return fresh;
}

export function evaluateOfferStatus(offer, nowDate = new Date()) {
  if (offer.status === 'hidden') return 'hidden';
  const today = nowDate.toISOString().slice(0, 10);
  if (offer.startDate && today < offer.startDate) return 'scheduled';
  if (offer.endDate && today > offer.endDate) return 'expired';
  return offer.status || 'active';
}

export function getActiveOffers(db) {
  return [...db.offers]
    .filter(o => evaluateOfferStatus(o) === 'active')
    .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
}

export function getFeaturedHeroOffer(db) {
  const active = getActiveOffers(db);
  return (
    active.find(o => o.slug === db.settings.featuredOfferSlug) ||
    active.find(o => o.featured && o.gifts?.length) ||
    active[0] ||
    db.offers[0]
  );
}

export function getOfferBySlug(db, slug) {
  return db.offers.find(o => o.slug === slug) || getFeaturedHeroOffer(db);
}

export function getGiftTotalValue(offer) {
  if (!offer?.gifts?.length) return 0;
  return offer.gifts.reduce((sum, g) => sum + Number(g.retailValue || 0), 0);
}

export function isGiftAvailable(offer) {
  if (!offer?.gifts?.length) return false;
  return offer.gifts.every(g => Number(g.stock ?? 0) > 0);
}

export function trackOfferMetric(slug, metric) {
  const db = loadOfferDB();
  const target = db.offers.find(o => o.slug === slug);
  if (!target) return;
  target.analytics = target.analytics || { impressions: 0, clicks: 0, whatsappEnquiries: 0, reservations: 0 };
  if (metric in target.analytics) {
    target.analytics[metric] += 1;
    saveOfferDB(db);
  }
}

export function trackPopupMetric(campaignId, metric) {
  const db = loadOfferDB();
  const target = (db.popupCampaigns || []).find(c => c.id === campaignId);
  if (!target) return;
  target.analytics = target.analytics || { impressions: 0, clicks: 0, copies: 0, dismissals: 0 };
  if (metric in target.analytics) {
    target.analytics[metric] += 1;
    saveOfferDB(db);
  }
}

export function formatCurrency(amount, db = null) {
  const symbol = db?.settings?.currencySymbol || '₹';
  const locale = symbol === '₹' ? 'en-IN' : 'en-US';
  return symbol + Math.round(Number(amount || 0)).toLocaleString(locale);
}

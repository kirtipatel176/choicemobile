/**
 * Choice Mobile Universal Promotional Popup Campaign Engine
 * Supports 21 campaign types, 5 Google Store-inspired popup templates,
 * timezone-aware scheduling, day-of-week rotation, priority resolution,
 * product/gift availability checks, and dismissal frequency rules.
 */

export const POPUP_TEMPLATES = [
  {
    id: 'single-featured',
    name: 'Template A: Single featured promotion',
    description: 'Desktop 50/50 split with product photography on left and minimal copy on right.',
  },
  {
    id: 'multiple-offers',
    name: 'Template B: Multiple offers',
    description: 'Centered popup showing up to three featured offer categories with imagery.',
  },
  {
    id: 'complimentary-gift',
    name: 'Template C: Complimentary gift promotion',
    description: 'Displays purchased smartphone beside the free gift with verified ₹ value and eligibility.',
  },
  {
    id: 'coupon-promotion',
    name: 'Template D: Coupon promotion',
    description: 'Highlights discount value, short description, and a Copy code control.',
  },
  {
    id: 'seasonal-promotion',
    name: 'Template E: Seasonal promotion',
    description: 'Designed for festival, anniversary, weekend, and special shopping events.',
  },
];

export const POPUP_CAMPAIGN_TYPES = [
  { id: 'daily_special', label: 'Daily special offers', defaultLabel: "Today's special", suggestedTemplate: 'single-featured' },
  { id: 'storewide_discount', label: 'Storewide discounts', defaultLabel: 'Storewide offer', suggestedTemplate: 'single-featured' },
  { id: 'category_discount', label: 'Category-wide discounts', defaultLabel: 'Category offer', suggestedTemplate: 'single-featured' },
  { id: 'accessories_sale', label: 'Accessories sales', defaultLabel: "Today's special", suggestedTemplate: 'single-featured' },
  { id: 'smartphone_discount', label: 'Smartphone discounts', defaultLabel: 'Smartphone offer', suggestedTemplate: 'single-featured' },
  { id: 'smartwatch_sale', label: 'Smartwatch sales', defaultLabel: 'Wearables offer', suggestedTemplate: 'single-featured' },
  { id: 'earbuds_audio', label: 'Earbuds and audio offers', defaultLabel: 'Audio offer', suggestedTemplate: 'single-featured' },
  { id: 'tv_home_tech', label: 'Television and home technology offers', defaultLabel: 'Home tech', suggestedTemplate: 'single-featured' },
  { id: 'complimentary_gift', label: 'Complimentary gift promotions', defaultLabel: 'Complimentary gift', suggestedTemplate: 'complimentary-gift' },
  { id: 'bogo', label: 'Buy one, get one free promotions', defaultLabel: 'Buy one, get one', suggestedTemplate: 'complimentary-gift' },
  { id: 'purchase_gift', label: 'Purchase-specific free gifts', defaultLabel: 'Included on us', suggestedTemplate: 'complimentary-gift' },
  { id: 'weekend_offer', label: 'Weekend offers', defaultLabel: 'Weekend offer', suggestedTemplate: 'seasonal-promotion' },
  { id: 'festival_campaign', label: 'Festival campaigns', defaultLabel: 'Festival celebration', suggestedTemplate: 'seasonal-promotion' },
  { id: 'anniversary_sale', label: 'Anniversary sales', defaultLabel: 'Anniversary event', suggestedTemplate: 'seasonal-promotion' },
  { id: 'welcome_discount', label: 'Welcome discounts', defaultLabel: 'Welcome offer', suggestedTemplate: 'coupon-promotion' },
  { id: 'bank_cashback', label: 'Bank and cashback offers', defaultLabel: 'Bank offer', suggestedTemplate: 'coupon-promotion' },
  { id: 'exchange_bonus', label: 'Exchange bonuses', defaultLabel: 'Trade-in bonus', suggestedTemplate: 'single-featured' },
  { id: 'no_cost_emi', label: 'No-cost EMI offers', defaultLabel: 'No-cost EMI', suggestedTemplate: 'single-featured' },
  { id: 'product_bundle', label: 'Product bundles', defaultLabel: 'Curated bundle', suggestedTemplate: 'complimentary-gift' },
  { id: 'clearance_sale', label: 'Clearance sales', defaultLabel: 'Clearance', suggestedTemplate: 'single-featured' },
  { id: 'multi_offer_summary', label: 'Multiple active offer summaries', defaultLabel: "Today's best offers", suggestedTemplate: 'multiple-offers' },
];

export const EXAMPLE_HEADLINES = [
  '20% off all accessories.',
  'More favourites. More savings.',
  'Your next upgrade starts here.',
  'Buy iPhone. Get Apple Watch. Free.',
  'Good weekends. Great deals.',
  'Great sound. Better prices.',
  'Power up for less.',
  'Better together.',
  'Everything you need. Already included.',
  'A little extra, on us.',
  'Celebrate something new.',
  "Today's best offers.",
];

export const POPUP_PALETTE = [
  { label: 'White', value: '#FFFFFF' },
  { label: 'Light grey', value: '#F1F3F4' },
  { label: 'Soft sage green', value: '#E3EDE7' },
  { label: 'Pastel blue', value: '#D2E3FC' },
  { label: 'Soft lavender', value: '#EAE5F5' },
  { label: 'Soft cream', value: '#F8F1E5' },
];

export const STORE_TIMEZONES = [
  { id: 'Asia/Kolkata', label: 'India Standard Time (Asia/Kolkata · IST)' },
  { id: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  { id: 'Asia/Dubai', label: 'Gulf Standard Time (Asia/Dubai · GST)' },
  { id: 'Asia/Singapore', label: 'Singapore Time (Asia/Singapore · SGT)' },
  { id: 'Europe/London', label: 'London (Europe/London · GMT/BST)' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (America/Los_Angeles)' },
];

export const WEEKDAYS = [
  { index: 1, short: 'Mon', label: 'Monday' },
  { index: 2, short: 'Tue', label: 'Tuesday' },
  { index: 3, short: 'Wed', label: 'Wednesday' },
  { index: 4, short: 'Thu', label: 'Thursday' },
  { index: 5, short: 'Fri', label: 'Friday' },
  { index: 6, short: 'Sat', label: 'Saturday' },
  { index: 0, short: 'Sun', label: 'Sunday' },
];

export const DISPLAY_FREQUENCIES = [
  { id: 'once_per_session', label: 'Once per browsing session (Recommended)' },
  { id: 'once_per_day', label: 'Once per day (store timezone)' },
  { id: 'once_per_week', label: 'Once every 7 days' },
  { id: 'always_on_entry', label: 'On every site entry (still respects session guard)' },
];

export const ASSET_GALLERY = [
  { label: 'Accessories Collection (Magnetic + Chargers)', path: './src/assets/images/accessories/magnetic-desktop.webp' },
  { label: 'Accessories Mobile (Charging Stand)', path: './src/assets/images/accessories/magnetic-mobile.webp' },
  { label: 'Wireless Earbuds (Pixel Buds Pro 2)', path: './src/assets/images/accessories/earbuds-studio.webp' },
  { label: '45W USB-C Fast Charger', path: './src/assets/images/accessories/charger-45w.webp' },
  { label: 'Apple AirPods Pro 2', path: './src/assets/images/accessories/airpods-pro.webp' },
  { label: 'Pixel Watch 5', path: './src/assets/images/accessories/watch-studio.webp' },
  { label: 'Apple Watch SE / Ultra', path: './src/assets/images/accessories/apple-watch.webp' },
  { label: 'Smart Tracker Tag', path: './src/assets/images/accessories/smart-tag-studio.webp' },
  { label: 'Smart Speaker', path: './src/assets/images/accessories/smart-speaker-studio.webp' },
  { label: 'iPhone 16 Pro', path: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp' },
  { label: 'Google Pixel 9 Pro', path: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp' },
  { label: 'Samsung Galaxy S25 Ultra', path: './src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.webp' },
  { label: 'Xiaomi 15 Ultra', path: './src/assets/images/phones/xiaomi/xiaomi-15-ultra-3-angle.webp' },
  { label: 'Choice 4K QLED TV', path: './src/assets/images/appliances/qled.webp' },
  { label: 'Choice 4K OLED TV', path: './src/assets/images/appliances/oled.webp' },
  { label: 'Choice Smart Split AC', path: './src/assets/images/appliances/smart.webp' },
];

export const CATEGORY_OPTIONS = [
  'All Categories (Storewide)',
  'Accessories',
  'Smartphones',
  'Smartwatches',
  'Earbuds & Audio',
  'Televisions & Home Tech',
  'Charging & Power',
];

export const BRAND_OPTIONS = [
  'All Brands',
  'Apple',
  'Samsung',
  'Google Pixel',
  'OnePlus',
  'Xiaomi',
  'Vivo',
  'OPPO',
  'Sony',
  'Realme',
  'Nothing',
  'Choice Home',
];

export const CTA_DESTINATIONS = [
  { label: 'Accessories Collection (./accessories.html)', value: './accessories.html' },
  { label: 'All Offers Page (./offers.html)', value: './offers.html' },
  { label: 'Smartphones Catalog (./phones.html)', value: './phones.html' },
  { label: 'Earbuds & Audio (./earbuds.html)', value: './earbuds.html' },
  { label: 'Televisions (./tvs.html)', value: './tvs.html' },
  { label: 'Air Conditioners (./ac.html)', value: './ac.html' },
  { label: 'Compare Phones (./compare.html)', value: './compare.html' },
];

export function createDefaultPopupSettings() {
  return {
    enabled: true,
    storeTimezone: 'Asia/Kolkata',
    defaultOpeningDelayMs: 2400,
    weeklyRotationEnabled: false,
  };
}

export function createDefaultPopupCampaigns() {
  return [
    {
      id: 'camp-default-accessories',
      name: "Default Entry — Today's Special: 20% Off All Accessories",
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: "Today's special",
      campaignType: 'accessories_sale',
      template: 'single-featured',
      headline: '20% off all accessories.',
      description: 'From everyday essentials to your favourite tech. Get more for less, today.',
      discountMode: 'flat_percent',
      discountPercentage: 20,
      fixedDiscountAmount: 0,
      applicableCategories: ['Accessories'],
      applicableBrands: ['All Brands'],
      eligibleProducts: ['Wireless earbuds', '45W fast chargers', 'Power banks', 'Magnetic stands & cases'],
      productAvailable: true,
      purchasedProduct: {
        name: 'Selected accessories',
        image: './src/assets/images/accessories/magnetic-desktop.webp',
        price: 2999,
        available: true,
      },
      complimentaryGifts: [],
      multiOfferItems: [
        {
          categoryName: 'Accessories',
          benefitText: 'Flat 20% off',
          image: './src/assets/images/accessories/charger-45w.webp',
          destination: './accessories.html',
        },
        {
          categoryName: 'Smartphones',
          benefitText: 'Save up to ₹10,000',
          image: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
          destination: './phones.html',
        },
        {
          categoryName: 'Selected smartphones',
          benefitText: 'Complimentary gifts',
          image: './src/assets/images/accessories/apple-watch.webp',
          destination: './offers.html#sec-free-gifts',
        },
      ],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/accessories/magnetic-desktop.webp',
      mobileImage: './src/assets/images/accessories/magnetic-mobile.webp',
      galleryImages: [
        { src: './src/assets/images/accessories/earbuds-studio.webp', alt: 'Wireless earbuds', label: 'Earbuds' },
        { src: './src/assets/images/accessories/charger-45w.webp', alt: '45W USB-C fast charger', label: '45W Charger' },
        { src: './src/assets/images/accessories/airpods-pro.webp', alt: 'Wireless noise-cancelling earbuds', label: 'Audio' },
        { src: './src/assets/images/accessories/pro-porcelain.webp', alt: 'Charging case and accessories', label: 'Cases & Gear' },
      ],
      bgColor: '#E3EDE7',
      primaryCtaText: 'Shop accessories',
      ctaDestination: './accessories.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Today only. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      priority: 1,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2400,
      desktopVisible: true,
      mobileVisible: true,
      status: 'active',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-template-b-multi',
      name: "Sunday / Multi-Offer Summary — Today's Best Offers",
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Featured savings',
      campaignType: 'multi_offer_summary',
      template: 'multiple-offers',
      headline: "Today's best offers.",
      description: 'Explore verified category offers across accessories, smartphones, and complimentary gifts.',
      discountMode: 'up_to_amount',
      discountPercentage: 20,
      fixedDiscountAmount: 10000,
      applicableCategories: ['Accessories', 'Smartphones'],
      applicableBrands: ['All Brands'],
      eligibleProducts: ['Accessories collection', 'Selected unlocked smartphones'],
      productAvailable: true,
      purchasedProduct: {
        name: 'Selected products',
        image: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
        price: 99999,
        available: true,
      },
      complimentaryGifts: [],
      multiOfferItems: [
        {
          categoryName: 'Accessories',
          benefitText: 'Flat 20% off',
          image: './src/assets/images/accessories/charger-45w.webp',
          destination: './accessories.html',
        },
        {
          categoryName: 'Smartphones',
          benefitText: 'Save up to ₹10,000',
          image: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
          destination: './phones.html',
        },
        {
          categoryName: 'Selected smartphones',
          benefitText: 'Complimentary gifts',
          image: './src/assets/images/accessories/apple-watch.webp',
          destination: './offers.html#sec-free-gifts',
        },
      ],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
      mobileImage: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
      galleryImages: [],
      bgColor: '#F1F3F4',
      primaryCtaText: 'Explore all offers',
      ctaDestination: './offers.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Valid on eligible categories while stocks last. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [0],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-template-c-gift',
      name: 'Thursday / Complimentary Gift — Buy iPhone. Get Apple Watch. Free.',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Complimentary gift',
      campaignType: 'complimentary_gift',
      template: 'complimentary-gift',
      headline: 'Buy iPhone. Get Apple Watch. Free.',
      description: 'Purchase an eligible iPhone 16 Pro and receive an Apple Watch SE at ₹0.',
      discountMode: 'flat_amount',
      discountPercentage: 0,
      fixedDiscountAmount: 24900,
      applicableCategories: ['Smartphones', 'Smartwatches'],
      applicableBrands: ['Apple'],
      eligibleProducts: ['iPhone 16 Pro (128GB / 256GB / 512GB)'],
      productAvailable: true,
      purchasedProduct: {
        name: 'iPhone 16 Pro',
        image: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp',
        price: 119900,
        available: true,
      },
      complimentaryGifts: [
        {
          name: 'Apple Watch SE',
          image: './src/assets/images/accessories/apple-watch.webp',
          retailValue: 24900,
          stock: 14,
          available: true,
        },
      ],
      multiOfferItems: [],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp',
      mobileImage: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp',
      galleryImages: [],
      bgColor: '#D2E3FC',
      primaryCtaText: 'View offer',
      ctaDestination: './offers.html#sec-free-gifts',
      secondaryActionText: 'Continue shopping',
      termsText: 'Valid on eligible iPhone 16 Pro models while gift allocation lasts. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [4],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-template-d-coupon',
      name: 'Friday / Bank & Coupon Offer — More Favourites. More Savings.',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Exclusive bank offer',
      campaignType: 'bank_cashback',
      template: 'coupon-promotion',
      headline: 'More favourites. More savings.',
      description: 'Apply your verified checkout code for a flat 10% instant bank savings on eligible orders.',
      discountMode: 'flat_percent',
      discountPercentage: 10,
      fixedDiscountAmount: 0,
      applicableCategories: ['Smartphones', 'Earbuds & Audio', 'Smartwatches'],
      applicableBrands: ['Apple', 'Samsung', 'Google Pixel'],
      eligibleProducts: ['Selected smartphones & audio over ₹20,000'],
      productAvailable: true,
      purchasedProduct: {
        name: 'Eligible devices',
        image: './src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.webp',
        price: 124999,
        available: true,
      },
      complimentaryGifts: [],
      multiOfferItems: [],
      requiresCoupon: true,
      couponCode: 'CHOICE10',
      desktopImage: './src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.webp',
      mobileImage: './src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.webp',
      galleryImages: [],
      bgColor: '#EAE5F5',
      primaryCtaText: 'Shop eligible deals',
      ctaDestination: './offers.html#sec-bank-offers',
      secondaryActionText: 'Continue shopping',
      termsText: 'Valid on eligible orders over ₹20,000 with participating cards. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [5],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-template-e-weekend',
      name: 'Saturday / Weekend Special — Good Weekends. Great Deals.',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Weekend special',
      campaignType: 'weekend_offer',
      template: 'seasonal-promotion',
      headline: 'Good weekends. Great deals.',
      description: 'Save up to ₹10,000 on selected smartphones, smartwatches, and home entertainment this weekend.',
      discountMode: 'up_to_amount',
      discountPercentage: 0,
      fixedDiscountAmount: 10000,
      applicableCategories: ['Smartphones', 'Smartwatches', 'Televisions & Home Tech'],
      applicableBrands: ['All Brands'],
      eligibleProducts: ['Pixel 9 Pro', 'Galaxy S25 Ultra', 'Choice 4K QLED TV'],
      productAvailable: true,
      purchasedProduct: {
        name: 'Weekend selection',
        image: './src/assets/images/appliances/qled.webp',
        price: 54999,
        available: true,
      },
      complimentaryGifts: [],
      multiOfferItems: [],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/appliances/qled.webp',
      mobileImage: './src/assets/images/appliances/qled.webp',
      galleryImages: [
        { src: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp', alt: 'Google Pixel 9 Pro', label: 'Phones' },
        { src: './src/assets/images/accessories/watch-studio.webp', alt: 'Pixel Watch 5', label: 'Watches' },
        { src: './src/assets/images/appliances/qled.webp', alt: 'Choice QLED TV', label: '4K TVs' },
      ],
      bgColor: '#F8F1E5',
      primaryCtaText: 'Explore weekend offers',
      ctaDestination: './offers.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Weekend event pricing valid Saturday & Sunday. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [6],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-weekly-mon',
      name: 'Monday — 20% Off Accessories',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Monday offer',
      campaignType: 'accessories_sale',
      template: 'single-featured',
      headline: '20% off all accessories.',
      description: 'Start the week with flat 20% savings on wireless earbuds, fast chargers, and power banks.',
      discountMode: 'flat_percent',
      discountPercentage: 20,
      fixedDiscountAmount: 0,
      applicableCategories: ['Accessories'],
      applicableBrands: ['All Brands'],
      eligibleProducts: ['All charging, audio & magnetic accessories'],
      productAvailable: true,
      purchasedProduct: { name: 'Accessories', image: './src/assets/images/accessories/charger-45w.webp', price: 2999, available: true },
      complimentaryGifts: [],
      multiOfferItems: [],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/accessories/magnetic-desktop.webp',
      mobileImage: './src/assets/images/accessories/magnetic-mobile.webp',
      galleryImages: [
        { src: './src/assets/images/accessories/earbuds-studio.webp', alt: 'Wireless earbuds', label: 'Earbuds' },
        { src: './src/assets/images/accessories/charger-45w.webp', alt: '45W Charger', label: '45W Charger' },
        { src: './src/assets/images/accessories/magnetic-mobile.webp', alt: 'Power bank & wireless pad', label: 'Power Bank' },
        { src: './src/assets/images/accessories/smart-tag-studio.webp', alt: 'Smart tag & cases', label: 'Essentials' },
      ],
      bgColor: '#E3EDE7',
      primaryCtaText: 'Shop accessories',
      ctaDestination: './accessories.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Valid Mondays in store timezone. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [1],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-weekly-tue',
      name: 'Tuesday — Smartphone Upgrade Offers',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Upgrade Tuesday',
      campaignType: 'smartphone_discount',
      template: 'single-featured',
      headline: 'Your next upgrade starts here.',
      description: 'Save up to ₹10,000 on selected unlocked smartphones with instant trade-in credit.',
      discountMode: 'up_to_amount',
      discountPercentage: 0,
      fixedDiscountAmount: 10000,
      applicableCategories: ['Smartphones'],
      applicableBrands: ['Google Pixel', 'Samsung', 'Apple'],
      eligibleProducts: ['Pixel 9 Pro', 'Galaxy S25 Ultra', 'iPhone 16 Pro'],
      productAvailable: true,
      purchasedProduct: { name: 'Google Pixel 9 Pro', image: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp', price: 99999, available: true },
      complimentaryGifts: [],
      multiOfferItems: [],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
      mobileImage: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
      galleryImages: [],
      bgColor: '#D2E3FC',
      primaryCtaText: 'Shop smartphones',
      ctaDestination: './phones.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Maximum ₹10,000 savings on selected flagship models. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [2],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
    {
      id: 'camp-weekly-wed',
      name: 'Wednesday — Wireless Earbuds Discounts',
      brandLabel: 'CHOICE MOBILE',
      campaignLabel: 'Audio Wednesday',
      campaignType: 'earbuds_audio',
      template: 'single-featured',
      headline: 'Great sound. Better prices.',
      description: 'Flat 15% off active noise-cancelling wireless earbuds across top audio brands.',
      discountMode: 'flat_percent',
      discountPercentage: 15,
      fixedDiscountAmount: 0,
      applicableCategories: ['Earbuds & Audio'],
      applicableBrands: ['Apple', 'Samsung', 'Google Pixel', 'Sony'],
      eligibleProducts: ['Pixel Buds Pro 2', 'AirPods Pro 2', 'Sony WF-1000XM5'],
      productAvailable: true,
      purchasedProduct: { name: 'Wireless Earbuds', image: './src/assets/images/accessories/earbuds-studio.webp', price: 18900, available: true },
      complimentaryGifts: [],
      multiOfferItems: [],
      requiresCoupon: false,
      couponCode: '',
      desktopImage: './src/assets/images/accessories/earbuds-studio.webp',
      mobileImage: './src/assets/images/accessories/earbuds-studio.webp',
      galleryImages: [
        { src: './src/assets/images/accessories/earbuds-studio.webp', alt: 'Pixel Buds Pro 2', label: 'Pixel Buds' },
        { src: './src/assets/images/accessories/airpods-pro.webp', alt: 'AirPods Pro 2', label: 'AirPods Pro' },
        { src: './src/assets/images/earbuds/sony.webp', alt: 'Sony WF-1000XM5', label: 'Sony XM5' },
        { src: './src/assets/images/earbuds/samsung.webp', alt: 'Samsung Galaxy Buds3 Pro', label: 'Galaxy Buds' },
      ],
      bgColor: '#EAE5F5',
      primaryCtaText: 'Shop earbuds',
      ctaDestination: './earbuds.html',
      secondaryActionText: 'Continue shopping',
      termsText: 'Valid Wednesdays on selected wireless earbuds. Terms apply.',
      startDateTime: '2026-01-01T00:00',
      endDateTime: '2027-12-31T23:59',
      daysOfWeek: [3],
      priority: 2,
      displayFrequency: 'once_per_session',
      openingDelayMs: 2500,
      desktopVisible: true,
      mobileVisible: true,
      status: 'inactive',
      isSample: true,
      analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
    },
  ];
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url, fallback = './offers.html') {
  const val = String(url ?? '').trim();
  if (!val) return fallback;
  if (/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/i.test(val)) return val;
  if (val.startsWith('./') || val.startsWith('/') || val.startsWith('#')) return val;
  try {
    const parsed = new URL(val, 'https://choicemobile.local');
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return val;
  } catch {
    return fallback;
  }
  return fallback;
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount || 0)));
}

/**
 * Returns { dateTimeStr: 'YYYY-MM-DDTHH:MM', dateStr: 'YYYY-MM-DD', dayIndex: 0..6 }
 * evaluated accurately in the store's configured IANA timezone.
 */
export function getZonedNowParts(date = new Date(), timeZone = 'Asia/Kolkata') {
  let tz = timeZone || 'Asia/Kolkata';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(date);
  } catch {
    tz = 'Asia/Kolkata';
  }

  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = {};
  for (const part of fmt.formatToParts(date)) {
    parts[part.type] = part.value;
  }

  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hour = parts.hour === '24' ? '00' : parts.hour;
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  return {
    dateStr,
    dateTimeStr: `${dateStr}T${hour}:${parts.minute}`,
    dayIndex: weekdayMap[parts.weekday] ?? date.getDay(),
    timeZone: tz,
  };
}

export function formatValidityRange(campaign) {
  if (!campaign?.startDateTime && !campaign?.endDateTime) return campaign?.termsText || 'Terms apply.';
  const fmtDate = iso => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
  };
  if (campaign.termsText) return campaign.termsText;
  return `Valid ${fmtDate(campaign.startDateTime)} – ${fmtDate(campaign.endDateTime)}. Terms apply.`;
}

export function formatDiscountSummary(campaign) {
  const mode = campaign?.discountMode || 'none';
  const pct = Number(campaign?.discountPercentage || 0);
  const amt = Number(campaign?.fixedDiscountAmount || 0);
  if (mode === 'flat_percent' && pct > 0) return `Flat ${pct}% off`;
  if (mode === 'up_to_percent' && pct > 0) return `Up to ${pct}% off`;
  if (mode === 'flat_amount' && amt > 0) return `Flat ${formatINR(amt)} off`;
  if (mode === 'up_to_amount' && amt > 0) return `Save up to ${formatINR(amt)}`;
  return '';
}

export function validateCampaignTruthfulness(campaign) {
  const warnings = [];
  if (!campaign) return warnings;

  if (campaign.campaignType === 'storewide_discount') {
    const cats = campaign.applicableCategories || [];
    const prods = (campaign.eligibleProducts || []).filter(Boolean);
    const isAllCats = cats.length === 0 || cats.includes('All Categories (Storewide)');
    if (!isAllCats || (prods.length > 0 && !prods.some(p => /all/i.test(p)))) {
      warnings.push(
        'Storewide discount is selected while specific categories or products are restricted. Switch type to Category-wide or Smartphone discount for accurate messaging.'
      );
    }
  }

  if (campaign.template === 'multiple-offers' && (campaign.multiOfferItems || []).length > 3) {
    warnings.push('Template B supports a maximum of 3 featured offer categories. Extra items are hidden.');
  }

  if (
    (campaign.template === 'complimentary-gift' ||
      campaign.campaignType === 'complimentary_gift' ||
      campaign.campaignType === 'purchase_gift') &&
    (!campaign.complimentaryGifts?.length ||
      campaign.complimentaryGifts.some(g => g.available === false || Number(g.stock ?? 0) <= 0))
  ) {
    warnings.push('Complimentary gift is unavailable or out of stock — this popup will be automatically hidden on the storefront.');
  }

  if (campaign.productAvailable === false || campaign.purchasedProduct?.available === false) {
    warnings.push('Eligible product is marked unavailable — this popup will be automatically hidden on the storefront.');
  }

  if (campaign.requiresCoupon && !String(campaign.couponCode || '').trim()) {
    warnings.push('Coupon display is enabled, but no coupon code has been entered.');
  }

  return warnings;
}

export function evaluateCampaignEligibility(campaign, settings, options = {}) {
  const nowDate = options.nowDate || new Date();
  const isMobile = Boolean(options.isMobile);
  const ignoreViewport = Boolean(options.ignoreViewport);
  const ignoreGlobalDisabled = Boolean(options.ignoreGlobalDisabled);

  if (!campaign) return { eligible: false, statusLabel: 'missing', reason: 'Campaign not found' };
  if (!ignoreGlobalDisabled && settings && settings.enabled === false) {
    return { eligible: false, statusLabel: 'disabled', reason: 'Global popup system is disabled' };
  }
  if (campaign.status !== 'active') {
    return { eligible: false, statusLabel: 'inactive', reason: 'Campaign status is inactive' };
  }

  const tz = settings?.storeTimezone || 'Asia/Kolkata';
  const zoned = getZonedNowParts(nowDate, tz);
  const targetDay = typeof options.overrideDayIndex === 'number' ? options.overrideDayIndex : zoned.dayIndex;
  const targetDateTime = options.overrideDateTimeStr || zoned.dateTimeStr;

  if (campaign.startDateTime && targetDateTime < campaign.startDateTime) {
    return { eligible: false, statusLabel: 'scheduled', reason: `Starts ${campaign.startDateTime}` };
  }
  if (campaign.endDateTime && targetDateTime > campaign.endDateTime) {
    return { eligible: false, statusLabel: 'expired', reason: `Expired ${campaign.endDateTime}` };
  }

  if (Array.isArray(campaign.daysOfWeek) && campaign.daysOfWeek.length > 0 && !campaign.daysOfWeek.includes(targetDay)) {
    return { eligible: false, statusLabel: 'day_off', reason: 'Not scheduled for this day of week' };
  }

  if (!ignoreViewport) {
    if (isMobile && campaign.mobileVisible === false) {
      return { eligible: false, statusLabel: 'hidden_mobile', reason: 'Hidden on mobile viewports' };
    }
    if (!isMobile && campaign.desktopVisible === false) {
      return { eligible: false, statusLabel: 'hidden_desktop', reason: 'Hidden on desktop viewports' };
    }
  }

  if (campaign.productAvailable === false || campaign.purchasedProduct?.available === false) {
    return { eligible: false, statusLabel: 'unavailable', reason: 'Eligible product unavailable' };
  }

  if (
    campaign.template === 'complimentary-gift' ||
    campaign.campaignType === 'complimentary_gift' ||
    campaign.campaignType === 'purchase_gift'
  ) {
    const gifts = campaign.complimentaryGifts || [];
    const hasAvailableGift = gifts.length > 0 && gifts.every(g => g.available !== false && Number(g.stock ?? 0) > 0);
    if (!hasAvailableGift) {
      return { eligible: false, statusLabel: 'gift_unavailable', reason: 'Complimentary gift out of stock' };
    }
  }

  return { eligible: true, statusLabel: 'active', reason: 'Active & eligible' };
}

export function selectActivePopupCampaign(db, options = {}) {
  const campaigns = db?.popupCampaigns || [];
  const settings = db?.popupSettings || createDefaultPopupSettings();
  if (!options.ignoreGlobalDisabled && settings.enabled === false) return null;

  const eligible = campaigns
    .filter(c => evaluateCampaignEligibility(c, settings, options).eligible)
    .sort((a, b) => {
      const pDiff = Number(a.priority ?? 99) - Number(b.priority ?? 99);
      if (pDiff !== 0) return pDiff;
      return String(b.startDateTime || '').localeCompare(String(a.startDateTime || ''));
    });

  return eligible[0] || null;
}

const SESSION_DISMISS_KEY = 'cm-promo-popup-session-v1';
const LOCAL_DISMISS_KEY = 'cm-promo-popup-dismissals-v1';

export function isCampaignDismissed(campaign, settings) {
  if (!campaign) return true;
  const freq = campaign.displayFrequency || 'once_per_session';

  // Default: do not reopen during normal page navigation within the same session
  try {
    if (sessionStorage.getItem(SESSION_DISMISS_KEY) === '1') {
      return true;
    }
  } catch {
    /* Ignore storage errors */
  }

  if (freq === 'once_per_session' || freq === 'always_on_entry') {
    return false;
  }

  try {
    const map = JSON.parse(localStorage.getItem(LOCAL_DISMISS_KEY) || '{}');
    const record = map[campaign.id];
    if (!record) return false;
    const tz = settings?.storeTimezone || 'Asia/Kolkata';
    const zoned = getZonedNowParts(new Date(), tz);
    if (freq === 'once_per_day') {
      return record.dateStr === zoned.dateStr;
    }
    if (freq === 'once_per_week') {
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      return Date.now() - Number(record.timestamp || 0) < sevenDaysMs;
    }
  } catch {
    /* Ignore storage errors */
  }

  return false;
}

export function markCampaignDismissed(campaign, settings) {
  try {
    sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
  } catch {
    /* Ignore storage errors */
  }

  if (!campaign) return;
  try {
    const map = JSON.parse(localStorage.getItem(LOCAL_DISMISS_KEY) || '{}');
    const tz = settings?.storeTimezone || 'Asia/Kolkata';
    const zoned = getZonedNowParts(new Date(), tz);
    map[campaign.id] = {
      timestamp: Date.now(),
      dateStr: zoned.dateStr,
    };
    localStorage.setItem(LOCAL_DISMISS_KEY, JSON.stringify(map));
  } catch {
    /* Ignore storage errors */
  }
}

export function clearPopupDismissals() {
  try {
    sessionStorage.removeItem(SESSION_DISMISS_KEY);
    localStorage.removeItem(LOCAL_DISMISS_KEY);
  } catch {
    /* Ignore storage errors */
  }
}

import {
  BusinessProfile,
  ChannelPerformance,
  DailyMetricPoint,
  ProductItem,
  SimulatedCampaignRow,
} from '../types';

export interface BusinessPreset {
  id: string;
  label: string;
  business: BusinessProfile;
  products: ProductItem[];
}

export const BUSINESS_CATEGORIES = [
  'Cafe & Bakery',
  'Restaurant & Bistro',
  'Local Retail Boutique',
  'Home-Based Business',
  'Salon & Wellness Studio',
  'Specialty Food & Grocery',
  'Handmade Crafts & Gifts',
  'Fitness & Coaching',
];

export const PRODUCT_CATEGORIES = [
  'Food & Beverage',
  'Bakery & Pastry',
  'Apparel & Accessories',
  'Home & Lifestyle',
  'Health & Beauty',
  'Gift Bundles',
  'Digital / Service Package',
  'Seasonal Special',
];

export const BUSINESS_PRESETS: BusinessPreset[] = [
  {
    id: 'cafe',
    label: 'Neighborhood Cafe & Bakery',
    business: {
      name: 'Willow & Bean Roastery',
      category: 'Cafe & Bakery',
      location: 'Maple Street, Portland, OR',
      description:
        'Independent neighborhood coffee bar and sourdough pastry kitchen serving small-batch single-origin espresso, seasonal lattes, and morning bakes made fresh daily.',
      contact: 'hello@willowandbean.local · (503) 555-0148 · @willowandbean',
      targetAudience:
        'Remote workers, morning commuters, local students, and weekend brunch families within a 5-mile radius.',
      updatedAt: new Date().toISOString(),
    },
    products: [
      {
        id: 'prod-1',
        name: 'Cardamom Honey Oat Latte & Croissant Pairing',
        price: '$9.50',
        category: 'Food & Beverage',
        description:
          'Double-shot house espresso infused with toasted cardamom and raw wildflower honey over steamed oat milk, paired with a warm laminated butter croissant.',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-2',
        name: 'Weekend Sourdough Brunch Box (Serves 4)',
        price: '$34.00',
        category: 'Gift Bundles',
        description:
          'Pre-order weekend box with four assorted seasonal pastries, one country sourdough boule, and whipped cultured herb butter.',
        updatedAt: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'home-bakery',
    label: 'Home-Based Candle & Soap Studio',
    business: {
      name: 'Cedar & Moss Apothecary',
      category: 'Home-Based Business',
      location: 'Austin, TX (Local Pickup & Nationwide Shipping)',
      description:
        'Hand-poured soy wax candles and cold-process botanical soaps crafted in small batches from a home studio using essential oils and recyclable amber glass.',
      contact: 'orders@cedarandmoss.shop · (512) 555-0192 · @cedarandmoss',
      targetAudience:
        'Eco-conscious gift buyers, young professionals decorating apartments, and local farmers market shoppers ages 24–45.',
      updatedAt: new Date().toISOString(),
    },
    products: [
      {
        id: 'prod-hm-1',
        name: 'Botanical Relaxation Trio Gift Set',
        price: '$42.00',
        category: 'Gift Bundles',
        description:
          'Includes an 8oz eucalyptus-cedarwood soy candle, lavender oat milk soap bar, and linen gift pouch ready for birthdays or housewarmings.',
        updatedAt: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'restaurant',
    label: 'Family Bistro & Takeout Kitchen',
    business: {
      name: 'Saffron Corner Kitchen',
      category: 'Restaurant & Bistro',
      location: 'Oakridge Plaza, San Jose, CA',
      description:
        'Warm family-owned neighborhood kitchen serving fresh Mediterranean grain bowls, wood-fired flatbreads, and weekday dinner takeout specials.',
      contact: 'table@saffroncorner.com · (408) 555-0174 · @saffroncorner',
      targetAudience:
        'Busy weekday professionals looking for healthy takeout, local families ordering Friday night dinners, and office lunch groups.',
      updatedAt: new Date().toISOString(),
    },
    products: [
      {
        id: 'prod-rst-1',
        name: 'Family Mezze & Flatbread Feast (For 4)',
        price: '$54.00',
        category: 'Food & Beverage',
        description:
          'Two wood-fired herb flatbreads, grilled lemon-oregano chicken skewers, roasted garlic hummus, crispy falafel, and spiced rice pilaf.',
        updatedAt: new Date().toISOString(),
      },
    ],
  },
];

export const SIMULATED_TIMEFRAMES: Record<
  '7d' | '30d' | '90d',
  {
    label: string;
    reach: number;
    reachDelta: string;
    engagementRate: number;
    engagementDelta: string;
    clicks: number;
    clicksDelta: string;
    conversionRate: number;
    conversionDelta: string;
    series: DailyMetricPoint[];
    channels: ChannelPerformance[];
    campaigns: SimulatedCampaignRow[];
  }
> = {
  '7d': {
    label: 'Last 7 Days',
    reach: 6420,
    reachDelta: '+14.2% vs prior 7d',
    engagementRate: 4.8,
    engagementDelta: '+0.6 pts vs prior 7d',
    clicks: 418,
    clicksDelta: '+11.5% vs prior 7d',
    conversionRate: 3.4,
    conversionDelta: '+0.4 pts vs prior 7d',
    series: [
      {label: 'Mon', reach: 740, clicks: 46, conversions: 2, engagementRate: 4.2},
      {label: 'Tue', reach: 820, clicks: 52, conversions: 2, engagementRate: 4.5},
      {label: 'Wed', reach: 910, clicks: 61, conversions: 3, engagementRate: 4.9},
      {label: 'Thu', reach: 980, clicks: 64, conversions: 3, engagementRate: 5.1},
      {label: 'Fri', reach: 1180, clicks: 82, conversions: 4, engagementRate: 5.4},
      {label: 'Sat', reach: 1050, clicks: 68, conversions: 3, engagementRate: 4.9},
      {label: 'Sun', reach: 740, clicks: 45, conversions: 2, engagementRate: 4.3},
    ],
    channels: [
      {channel: 'Instagram Reels & Stories', reach: 2940, clicks: 205, engagementRate: 5.6, conversionRate: 3.9},
      {channel: 'Facebook Local Feed', reach: 1620, clicks: 94, engagementRate: 3.9, conversionRate: 2.7},
      {channel: 'Google Business Profile', reach: 1210, clicks: 88, engagementRate: 4.7, conversionRate: 4.1},
      {channel: 'WhatsApp / SMS Broadcast', reach: 650, clicks: 31, engagementRate: 4.1, conversionRate: 3.1},
    ],
    campaigns: [
      {
        id: 'sim-1',
        campaignName: 'Morning Pairing Local Reel',
        channel: 'Instagram',
        status: 'Active',
        reach: 2940,
        clicks: 205,
        engagementRate: 5.6,
        conversionRate: 3.9,
      },
      {
        id: 'sim-2',
        campaignName: 'Neighborhood Lunch Map Pin',
        channel: 'Google Business',
        status: 'Active',
        reach: 1210,
        clicks: 88,
        engagementRate: 4.7,
        conversionRate: 4.1,
      },
      {
        id: 'sim-3',
        campaignName: 'Weekend Family Bundle Post',
        channel: 'Facebook',
        status: 'Completed',
        reach: 1620,
        clicks: 94,
        engagementRate: 3.9,
        conversionRate: 2.7,
      },
      {
        id: 'sim-4',
        campaignName: 'VIP Early-Access Offer',
        channel: 'WhatsApp / SMS',
        status: 'Scheduled',
        reach: 650,
        clicks: 31,
        engagementRate: 4.1,
        conversionRate: 3.1,
      },
    ],
  },
  '30d': {
    label: 'Last 30 Days',
    reach: 24850,
    reachDelta: '+18.6% vs prior 30d',
    engagementRate: 4.5,
    engagementDelta: '+0.4 pts vs prior 30d',
    clicks: 1640,
    clicksDelta: '+15.1% vs prior 30d',
    conversionRate: 3.2,
    conversionDelta: '+0.3 pts vs prior 30d',
    series: [
      {label: 'Wk 1', reach: 5120, clicks: 320, conversions: 10, engagementRate: 4.1},
      {label: 'Wk 2', reach: 5890, clicks: 385, conversions: 12, engagementRate: 4.4},
      {label: 'Wk 3', reach: 6480, clicks: 432, conversions: 14, engagementRate: 4.7},
      {label: 'Wk 4', reach: 7360, clicks: 503, conversions: 17, engagementRate: 4.9},
    ],
    channels: [
      {channel: 'Instagram Reels & Stories', reach: 11420, clicks: 810, engagementRate: 5.3, conversionRate: 3.6},
      {channel: 'Facebook Local Feed', reach: 6180, clicks: 345, engagementRate: 3.6, conversionRate: 2.4},
      {channel: 'Google Business Profile', reach: 4920, clicks: 365, engagementRate: 4.6, conversionRate: 4.0},
      {channel: 'WhatsApp / SMS Broadcast', reach: 2330, clicks: 120, engagementRate: 4.0, conversionRate: 2.9},
    ],
    campaigns: [
      {
        id: 'sim-30-1',
        campaignName: 'Neighborhood Discovery Sprint',
        channel: 'Instagram',
        status: 'Active',
        reach: 11420,
        clicks: 810,
        engagementRate: 5.3,
        conversionRate: 3.6,
      },
      {
        id: 'sim-30-2',
        campaignName: 'Local Search & Maps Boost',
        channel: 'Google Business',
        status: 'Active',
        reach: 4920,
        clicks: 365,
        engagementRate: 4.6,
        conversionRate: 4.0,
      },
      {
        id: 'sim-30-3',
        campaignName: 'Community Group Promo',
        channel: 'Facebook',
        status: 'Completed',
        reach: 6180,
        clicks: 345,
        engagementRate: 3.6,
        conversionRate: 2.4,
      },
      {
        id: 'sim-30-4',
        campaignName: 'Repeat Customer Flash Code',
        channel: 'WhatsApp / SMS',
        status: 'Completed',
        reach: 2330,
        clicks: 120,
        engagementRate: 4.0,
        conversionRate: 2.9,
      },
    ],
  },
  '90d': {
    label: 'Last 90 Days',
    reach: 68400,
    reachDelta: '+24.0% vs prior quarter',
    engagementRate: 4.3,
    engagementDelta: '+0.7 pts vs prior quarter',
    clicks: 4390,
    clicksDelta: '+21.3% vs prior quarter',
    conversionRate: 3.1,
    conversionDelta: '+0.5 pts vs prior quarter',
    series: [
      {label: 'Month 1', reach: 18400, clicks: 1120, conversions: 32, engagementRate: 3.9},
      {label: 'Month 2', reach: 22900, clicks: 1480, conversions: 46, engagementRate: 4.3},
      {label: 'Month 3', reach: 27100, clicks: 1790, conversions: 58, engagementRate: 4.7},
    ],
    channels: [
      {channel: 'Instagram Reels & Stories', reach: 31200, clicks: 2150, engagementRate: 5.1, conversionRate: 3.5},
      {channel: 'Facebook Local Feed', reach: 17800, clicks: 940, engagementRate: 3.4, conversionRate: 2.3},
      {channel: 'Google Business Profile', reach: 13200, clicks: 960, engagementRate: 4.4, conversionRate: 3.8},
      {channel: 'WhatsApp / SMS Broadcast', reach: 6200, clicks: 340, engagementRate: 3.9, conversionRate: 2.8},
    ],
    campaigns: [
      {
        id: 'sim-90-1',
        campaignName: 'Seasonal Launch Series',
        channel: 'Instagram',
        status: 'Completed',
        reach: 31200,
        clicks: 2150,
        engagementRate: 5.1,
        conversionRate: 3.5,
      },
      {
        id: 'sim-90-2',
        campaignName: 'Local Maps & Reviews Push',
        channel: 'Google Business',
        status: 'Active',
        reach: 13200,
        clicks: 960,
        engagementRate: 4.4,
        conversionRate: 3.8,
      },
      {
        id: 'sim-90-3',
        campaignName: 'Weekend Neighborhood Bundle',
        channel: 'Facebook',
        status: 'Completed',
        reach: 17800,
        clicks: 940,
        engagementRate: 3.4,
        conversionRate: 2.3,
      },
      {
        id: 'sim-90-4',
        campaignName: 'Loyalty Club Re-engagement',
        channel: 'WhatsApp / SMS',
        status: 'Active',
        reach: 6200,
        clicks: 340,
        engagementRate: 3.9,
        conversionRate: 2.8,
      },
    ],
  },
};

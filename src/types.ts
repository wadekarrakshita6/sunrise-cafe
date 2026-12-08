export type NavSectionId =
  | 'overview'
  | 'business'
  | 'products'
  | 'content'
  | 'campaigns'
  | 'segments'
  | 'offers'
  | 'analytics'
  | 'improvements';

export interface BusinessProfile {
  name: string;
  category: string;
  location: string;
  description: string;
  contact: string;
  targetAudience: string;
  updatedAt?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  price: string;
  category: string;
  description: string;
  updatedAt?: string;
}

export interface GeneratedContentResult {
  instagramCaptions: Array<{angle: string; caption: string}>;
  facebookPosts: Array<{title: string; post: string}>;
  slogans: string[];
  hashtags: string[];
  productAds: Array<{
    format: string;
    headline: string;
    primaryText: string;
    callToAction: string;
  }>;
}

export interface CampaignPlan {
  name: string;
  objective: string;
  platform: string;
  duration: string;
  budgetSuggestion: string;
  strategySummary: string;
  actionSteps: Array<{week: string; task: string}>;
  expectedOutcome: string;
}

export interface GeneratedCampaignResult {
  campaigns: CampaignPlan[];
}

export interface CustomerSegment {
  segmentName: string;
  ageGroup: string;
  estimatedSharePercent: number;
  interests: string[];
  locations: string[];
  buyingMotivation: string;
  bestChannel: string;
}

export interface GeneratedSegmentsResult {
  methodologyNote: string;
  segments: CustomerSegment[];
}

export interface OfferSuggestion {
  title: string;
  offerType: string;
  promoCode: string;
  discountValue: string;
  marginNote: string;
  eligibility: string;
  copyHook: string;
}

export interface GeneratedOffersResult {
  pricingContext: string;
  offers: OfferSuggestion[];
}

export interface ImprovementRecommendation {
  area: string;
  priority: 'High' | 'Medium' | 'Quick Win' | string;
  observation: string;
  actionPlan: string;
  projectedImpact: string;
}

export interface GeneratedImprovementsResult {
  overallDiagnosis: string;
  recommendations: ImprovementRecommendation[];
}

export interface DailyMetricPoint {
  label: string;
  reach: number;
  clicks: number;
  conversions: number;
  engagementRate: number;
}

export interface ChannelPerformance {
  channel: string;
  reach: number;
  clicks: number;
  engagementRate: number;
  conversionRate: number;
}

export interface SimulatedCampaignRow {
  id: string;
  campaignName: string;
  channel: string;
  status: 'Active' | 'Completed' | 'Scheduled';
  reach: number;
  clicks: number;
  engagementRate: number;
  conversionRate: number;
}

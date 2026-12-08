import {
  BusinessProfile,
  GeneratedCampaignResult,
  GeneratedContentResult,
  GeneratedImprovementsResult,
  GeneratedOffersResult,
  GeneratedSegmentsResult,
  ProductItem,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof payload?.error === 'string' && payload.error.trim().length > 0
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

export function generateMarketingContent(params: {
  business: BusinessProfile;
  product: ProductItem;
  tone: string;
  focus: string;
}): Promise<GeneratedContentResult> {
  return postJson<GeneratedContentResult>('/api/ai/content', params);
}

export function generateCampaignPlan(params: {
  business: BusinessProfile;
  product: ProductItem;
  goalOverride: string;
  budgetTier: string;
}): Promise<GeneratedCampaignResult> {
  return postJson<GeneratedCampaignResult>('/api/ai/campaign', params);
}

export function generateCustomerSegments(params: {
  business: BusinessProfile;
  product: ProductItem;
}): Promise<GeneratedSegmentsResult> {
  return postJson<GeneratedSegmentsResult>('/api/ai/segments', params);
}

export function generateOfferRecommendations(params: {
  business: BusinessProfile;
  product: ProductItem;
}): Promise<GeneratedOffersResult> {
  return postJson<GeneratedOffersResult>('/api/ai/offers', params);
}

export function generateImprovementSuggestions(params: {
  business: BusinessProfile;
  product: ProductItem;
  metrics: {
    timeframe: string;
    channelFilter: string;
    reach: number;
    engagementRate: number;
    clicks: number;
    conversionRate: number;
    topPlatform: string;
    lowestPerformingChannel: string;
  };
}): Promise<GeneratedImprovementsResult> {
  return postJson<GeneratedImprovementsResult>('/api/ai/improvements', params);
}

import {Menu} from 'lucide-react';
import {useEffect, useState} from 'react';
import {AiImprovementsView} from './components/AiImprovementsView';
import {AnalyticsDashboardView} from './components/AnalyticsDashboardView';
import {BusinessProfileView} from './components/BusinessProfileView';
import {CampaignPlannerView} from './components/CampaignPlannerView';
import {ContentGeneratorView} from './components/ContentGeneratorView';
import {ContextBanner} from './components/ContextBanner';
import {CustomerSegmentsView} from './components/CustomerSegmentsView';
import {OfferAdvisorView} from './components/OfferAdvisorView';
import {OverviewView} from './components/OverviewView';
import {ProductsView} from './components/ProductsView';
import {Sidebar} from './components/Sidebar';
import {BUSINESS_PRESETS} from './data/presets';
import {
  BusinessProfile,
  GeneratedCampaignResult,
  GeneratedContentResult,
  GeneratedImprovementsResult,
  GeneratedOffersResult,
  GeneratedSegmentsResult,
  NavSectionId,
  ProductItem,
} from './types';

const STORAGE_KEYS = {
  business: 'marketmate_business_v1',
  products: 'marketmate_products_v1',
  activeProductId: 'marketmate_active_product_v1',
  content: 'marketmate_ai_content_v1',
  campaigns: 'marketmate_ai_campaigns_v1',
  segments: 'marketmate_ai_segments_v1',
  offers: 'marketmate_ai_offers_v1',
  improvements: 'marketmate_ai_improvements_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const SECTION_LABELS: Record<NavSectionId, string> = {
  overview: 'Overview',
  business: 'Business Profile',
  products: 'Products',
  content: 'AI Content Generator',
  campaigns: 'Campaign Planner',
  segments: 'Customer Segments',
  offers: 'Offer Recommendation',
  analytics: 'Analytics Dashboard',
  improvements: 'AI Improvements',
};

export default function App() {
  const defaultPreset = BUSINESS_PRESETS[0];

  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [business, setBusiness] = useState<BusinessProfile>(() =>
    readStorage<BusinessProfile>(STORAGE_KEYS.business, defaultPreset.business),
  );
  const [products, setProducts] = useState<ProductItem[]>(() =>
    readStorage<ProductItem[]>(STORAGE_KEYS.products, defaultPreset.products),
  );
  const [activeProductId, setActiveProductId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeProductId, defaultPreset.products[0].id),
  );

  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

  const [contentResult, setContentResult] = useState<GeneratedContentResult | null>(() =>
    readStorage<GeneratedContentResult | null>(STORAGE_KEYS.content, null),
  );
  const [campaignResult, setCampaignResult] = useState<GeneratedCampaignResult | null>(() =>
    readStorage<GeneratedCampaignResult | null>(STORAGE_KEYS.campaigns, null),
  );
  const [segmentsResult, setSegmentsResult] = useState<GeneratedSegmentsResult | null>(() =>
    readStorage<GeneratedSegmentsResult | null>(STORAGE_KEYS.segments, null),
  );
  const [offersResult, setOffersResult] = useState<GeneratedOffersResult | null>(() =>
    readStorage<GeneratedOffersResult | null>(STORAGE_KEYS.offers, null),
  );
  const [improvementsResult, setImprovementsResult] =
    useState<GeneratedImprovementsResult | null>(() =>
      readStorage<GeneratedImprovementsResult | null>(STORAGE_KEYS.improvements, null),
    );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.business, business);
  }, [business]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.activeProductId, activeProductId);
  }, [activeProductId]);

  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0];

  function handleSaveBusiness(updated: BusinessProfile) {
    setBusiness(updated);
  }

  function handleSaveProducts(updatedProducts: ProductItem[], nextActiveId?: string) {
    setProducts(updatedProducts);
    if (nextActiveId !== undefined) {
      setActiveProductId(nextActiveId);
    } else if (!updatedProducts.some((p) => p.id === activeProductId)) {
      setActiveProductId(updatedProducts[0]?.id ?? '');
    }
  }

  function handleLoadPreset(presetId: string) {
    const found = BUSINESS_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    const timestamp = new Date().toISOString();
    setBusiness({...found.business, updatedAt: timestamp});
    setProducts(found.products.map((p) => ({...p, updatedAt: timestamp})));
    setActiveProductId(found.products[0]?.id ?? '');
    setContentResult(null);
    setCampaignResult(null);
    setSegmentsResult(null);
    setOffersResult(null);
    setImprovementsResult(null);
    writeStorage(STORAGE_KEYS.content, null);
    writeStorage(STORAGE_KEYS.campaigns, null);
    writeStorage(STORAGE_KEYS.segments, null);
    writeStorage(STORAGE_KEYS.offers, null);
    writeStorage(STORAGE_KEYS.improvements, null);
  }

  const showContextBanner =
    activeSection === 'content' ||
    activeSection === 'campaigns' ||
    activeSection === 'segments' ||
    activeSection === 'offers' ||
    activeSection === 'improvements';

  return (
    <div className="min-h-screen bg-white text-slate-900 flex">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        businessName={business.name}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">MarketMate AI</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900 truncate">
                {SECTION_LABELS[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSection !== 'content' ? (
              <button
                type="button"
                onClick={() => setActiveSection('content')}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
              >
                AI Content Studio
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('analytics')}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-teal-300 transition-colors whitespace-nowrap shrink-0"
              >
                View Analytics
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 bg-slate-50/40 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto">
            {showContextBanner && (
              <ContextBanner
                business={business}
                products={products}
                activeProductId={activeProduct?.id ?? ''}
                onSelectProduct={setActiveProductId}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'overview' && (
              <OverviewView
                business={business}
                products={products}
                activeProductId={activeProduct?.id ?? ''}
                onNavigate={setActiveSection}
                onLoadPreset={handleLoadPreset}
              />
            )}

            {activeSection === 'business' && (
              <BusinessProfileView
                profile={business}
                onSave={handleSaveBusiness}
                onLoadPreset={handleLoadPreset}
              />
            )}

            {activeSection === 'products' && (
              <ProductsView
                products={products}
                activeProductId={activeProduct?.id ?? ''}
                onSelectActive={setActiveProductId}
                onSaveProducts={handleSaveProducts}
              />
            )}

            {activeSection === 'content' && (
              <ContentGeneratorView
                business={business}
                product={activeProduct}
                savedResult={contentResult}
                onSaveResult={(result) => {
                  setContentResult(result);
                  writeStorage(STORAGE_KEYS.content, result);
                }}
              />
            )}

            {activeSection === 'campaigns' && (
              <CampaignPlannerView
                business={business}
                product={activeProduct}
                savedResult={campaignResult}
                onSaveResult={(result) => {
                  setCampaignResult(result);
                  writeStorage(STORAGE_KEYS.campaigns, result);
                }}
              />
            )}

            {activeSection === 'segments' && (
              <CustomerSegmentsView
                business={business}
                product={activeProduct}
                savedResult={segmentsResult}
                onSaveResult={(result) => {
                  setSegmentsResult(result);
                  writeStorage(STORAGE_KEYS.segments, result);
                }}
              />
            )}

            {activeSection === 'offers' && (
              <OfferAdvisorView
                business={business}
                product={activeProduct}
                savedResult={offersResult}
                onSaveResult={(result) => {
                  setOffersResult(result);
                  writeStorage(STORAGE_KEYS.offers, result);
                }}
              />
            )}

            {activeSection === 'analytics' && (
              <AnalyticsDashboardView
                timeframe={timeframe}
                onChangeTimeframe={setTimeframe}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'improvements' && (
              <AiImprovementsView
                business={business}
                product={activeProduct}
                timeframe={timeframe}
                onChangeTimeframe={setTimeframe}
                savedResult={improvementsResult}
                onSaveResult={(result) => {
                  setImprovementsResult(result);
                  writeStorage(STORAGE_KEYS.improvements, result);
                }}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarRange,
  Lightbulb,
  Package,
  PenTool,
  Tag,
  Users,
} from 'lucide-react';
import {BUSINESS_PRESETS, SIMULATED_TIMEFRAMES} from '../data/presets';
import {BusinessProfile, NavSectionId, ProductItem} from '../types';

interface OverviewViewProps {
  business: BusinessProfile;
  products: ProductItem[];
  activeProductId: string;
  onNavigate: (section: NavSectionId) => void;
  onLoadPreset: (presetId: string) => void;
}

export function OverviewView({
  business,
  products,
  activeProductId,
  onNavigate,
  onLoadPreset,
}: OverviewViewProps) {
  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0];
  const sim = SIMULATED_TIMEFRAMES['30d'];

  const quickTools: Array<{
    id: NavSectionId;
    title: string;
    description: string;
    icon: React.ComponentType<{className?: string}>;
  }> = [
    {
      id: 'content',
      title: 'AI Content Generator',
      description: 'Instagram captions, Facebook posts, slogans, hashtags, and ad copy.',
      icon: PenTool,
    },
    {
      id: 'campaigns',
      title: 'Campaign Planner',
      description: 'Multi-week marketing plans with objectives, channels, and weekly tasks.',
      icon: CalendarRange,
    },
    {
      id: 'segments',
      title: 'Customer Segments',
      description: 'Estimated buyer groups with age brackets, interests, and locations.',
      icon: Users,
    },
    {
      id: 'offers',
      title: 'Offer Advisor',
      description: 'Promotional discounts and bundles calibrated to your product price.',
      icon: Tag,
    },
    {
      id: 'analytics',
      title: 'Analytics Dashboard',
      description: 'Interactive reach, engagement, clicks, and conversion trend charts.',
      icon: BarChart3,
    },
    {
      id: 'improvements',
      title: 'AI Improvements',
      description: 'AI review of campaign metrics with prioritized next-step fixes.',
      icon: Lightbulb,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-teal-700">Small Business Marketing Workspace</p>
          <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900 text-balance">
            Plan campaigns, write local copy, and track performance in one workspace
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Save your business profile and products locally, generate tailored copy and offers with Gemini AI, and review simulated campaign metrics with actionable optimization advice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Generate AI Content</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('business')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-teal-300 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Edit Business Profile</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-teal-600" />
                <h3 className="text-base font-display font-semibold text-slate-900">
                  Saved Business Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('business')}
                className="text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap"
              >
                Update Profile
              </button>
            </div>

            {business.name.trim() ? (
              <div className="space-y-2 pt-1">
                <p className="text-lg font-display font-semibold text-slate-900">
                  {business.name}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span>{business.category || 'Uncategorized'}</span>
                  {business.location && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{business.location}</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {business.description || 'Add a short description to help Gemini tailor brand voice.'}
                </p>
                <p className="text-xs text-slate-500 pt-1">
                  Target Audience: <span className="text-slate-700">{business.targetAudience || 'Not specified yet'}</span>
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-3">
                No business profile saved yet. Enter your shop or cafe details or load a sample business below.
              </p>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500 mb-2.5">Switch sample business preset</p>
            <div className="flex flex-wrap gap-2">
              {BUSINESS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onLoadPreset(preset.id)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-800 transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-emerald-600" />
                <h3 className="text-base font-display font-semibold text-slate-900">
                  Active Product Focus
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap"
              >
                Manage Products ({products.length})
              </button>
            </div>

            {activeProduct ? (
              <div className="space-y-2 pt-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-lg font-display font-semibold text-slate-900">
                    {activeProduct.name}
                  </p>
                  <span className="font-mono-num text-base font-semibold text-emerald-700 shrink-0">
                    {activeProduct.price}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{activeProduct.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Used for AI content, campaigns & offers</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {activeProduct.description}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-3">
                No product added yet. Add at least one product or service to unlock tailored AI generation.
              </p>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              All business and product records are stored in your browser.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              Add Product
            </button>
          </div>
        </section>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-display font-semibold text-slate-900">
            Campaign Performance Snapshot
          </h3>
          <span className="text-xs text-slate-500">
            Simulated campaign metrics · Last 30 Days
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Campaign Reach</p>
            <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
              {sim.reach.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">{sim.reachDelta}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Engagement Rate</p>
            <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
              {sim.engagementRate}%
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">{sim.engagementDelta}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Link Clicks</p>
            <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
              {sim.clicks.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">{sim.clicksDelta}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Conversion Rate</p>
            <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
              {sim.conversionRate}%
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">{sim.conversionDelta}</p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-display font-semibold text-slate-900">
          Marketing Studio Modules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-400 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-teal-600"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                      <Icon className="w-4 h-4" />
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
                  </div>
                  <h4 className="text-sm font-display font-semibold text-slate-900 pt-1">
                    {tool.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

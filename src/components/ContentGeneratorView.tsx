import {PenTool, RefreshCw} from 'lucide-react';
import {useState} from 'react';
import {generateMarketingContent} from '../services/aiClient';
import {BusinessProfile, GeneratedContentResult, ProductItem} from '../types';
import {CopyButton} from './CopyButton';
import {LoadingSkeleton} from './LoadingSkeleton';

interface ContentGeneratorViewProps {
  business: BusinessProfile;
  product?: ProductItem;
  savedResult: GeneratedContentResult | null;
  onSaveResult: (result: GeneratedContentResult) => void;
}

const TONE_OPTIONS = [
  'Warm, neighborly, and authentic',
  'Energetic, upbeat, and visual',
  'Crafted, quality-focused, and refined',
  'Direct, value-driven, and urgent',
];

type ContentTab = 'all' | 'instagram' | 'facebook' | 'slogans' | 'hashtags' | 'ads';

export function ContentGeneratorView({
  business,
  product,
  savedResult,
  onSaveResult,
}: ContentGeneratorViewProps) {
  const [tone, setTone] = useState(TONE_OPTIONS[0]);
  const [focus, setFocus] = useState('');
  const [activeTab, setActiveTab] = useState<ContentTab>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canGenerate = Boolean(business.name.trim() && business.category.trim() && product);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!canGenerate || !product) {
      setError('Please complete your Business Profile and add an active Product first.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await generateMarketingContent({
        business,
        product,
        tone,
        focus: focus.trim() || 'Drive local discovery, engagement, and orders',
      });
      onSaveResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI content.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-slate-900">AI Content Generator</h2>
        <p className="text-sm text-slate-600 mt-1">
          Generate ready-to-publish Instagram captions, Facebook posts, slogans, hashtags, and ad copy powered by Gemini AI.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="content-tone" className="block text-sm font-medium text-slate-800 mb-1.5">
              Brand Tone
            </label>
            <select
              id="content-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="content-focus" className="block text-sm font-medium text-slate-800 mb-1.5">
              Promotion Angle (Optional)
            </label>
            <input
              id="content-focus"
              type="text"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="e.g., Weekend brunch rush, new seasonal launch, local pickup"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            {product
              ? `Generating for ${business.name || 'your business'} · ${product.name} (${product.price})`
              : 'Add a product to enable content generation.'}
          </p>
          <button
            type="submit"
            disabled={loading || !canGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <PenTool className="w-4 h-4" />}
            <span>{savedResult ? 'Regenerate Content' : 'Generate Marketing Content'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <LoadingSkeleton
          message="Writing Instagram captions, Facebook posts, slogans, hashtags, and ad variations..."
          cards={4}
        />
      )}

      {!loading && !savedResult && !error && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Ready to draft your marketing copy
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Click "Generate Marketing Content" above to create tailored captions, social posts, slogans, hashtags, and advertisements for {product?.name || 'your product'}.
          </p>
        </div>
      )}

      {!loading && savedResult && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 w-fit max-w-full overflow-x-auto">
            {(
              [
                ['all', 'All Formats'],
                ['instagram', 'Instagram'],
                ['facebook', 'Facebook'],
                ['slogans', 'Slogans'],
                ['hashtags', 'Hashtags'],
                ['ads', 'Product Ads'],
              ] as Array<[ContentTab, string]>
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tabId
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {(activeTab === 'all' || activeTab === 'instagram') && (
            <section className="space-y-3">
              <h3 className="text-base font-display font-semibold text-slate-900">
                Instagram Captions
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {savedResult.instagramCaptions.map((item, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-teal-700">{item.angle}</p>
                      <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex justify-end">
                      <CopyButton text={item.caption} label="Copy Caption" />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'facebook') && (
            <section className="space-y-3">
              <h3 className="text-base font-display font-semibold text-slate-900">
                Facebook Promotional Posts
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {savedResult.facebookPosts.map((item, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <h4 className="text-sm font-display font-semibold text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                        {item.post}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex justify-end">
                      <CopyButton text={`${item.title}\n\n${item.post}`} label="Copy Post" />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'slogans') && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-display font-semibold text-slate-900">
                  Marketing Slogans
                </h3>
                <CopyButton text={savedResult.slogans.join('\n')} label="Copy All Slogans" />
              </div>
              <ul className="divide-y divide-slate-100">
                {savedResult.slogans.map((slogan, idx) => (
                  <li key={idx} className="py-3 flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-800">{slogan}</span>
                    <CopyButton text={slogan} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'hashtags') && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-display font-semibold text-slate-900">
                  Recommended Hashtags
                </h3>
                <CopyButton
                  text={savedResult.hashtags
                    .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
                    .join(' ')}
                  label="Copy All Hashtags"
                />
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 font-mono-num text-sm text-teal-800 leading-loose flex flex-wrap gap-x-4 gap-y-1">
                {savedResult.hashtags.map((tag, idx) => {
                  const normalized = tag.startsWith('#') ? tag : `#${tag}`;
                  return <span key={idx}>{normalized}</span>;
                })}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'ads') && (
            <section className="space-y-3">
              <h3 className="text-base font-display font-semibold text-slate-900">
                Product Advertisements
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {savedResult.productAds.map((ad, idx) => {
                  const fullAd = `${ad.headline}\n${ad.primaryText}\nCTA: ${ad.callToAction}`;
                  return (
                    <article
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{ad.format}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">CTA: {ad.callToAction}</span>
                        </div>
                        <h4 className="text-base font-display font-semibold text-slate-900">
                          {ad.headline}
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {ad.primaryText}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex justify-end">
                        <CopyButton text={fullAd} label="Copy Ad Copy" />
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

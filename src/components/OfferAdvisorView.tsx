import {RefreshCw, Tag} from 'lucide-react';
import {useState} from 'react';
import {generateOfferRecommendations} from '../services/aiClient';
import {BusinessProfile, GeneratedOffersResult, ProductItem} from '../types';
import {CopyButton} from './CopyButton';
import {LoadingSkeleton} from './LoadingSkeleton';

interface OfferAdvisorViewProps {
  business: BusinessProfile;
  product?: ProductItem;
  savedResult: GeneratedOffersResult | null;
  onSaveResult: (result: GeneratedOffersResult) => void;
}

export function OfferAdvisorView({
  business,
  product,
  savedResult,
  onSaveResult,
}: OfferAdvisorViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canGenerate = Boolean(business.name.trim() && business.category.trim() && product);

  async function handleGenerate() {
    if (!canGenerate || !product) {
      setError('Please complete your Business Profile and add an active Product first.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await generateOfferRecommendations({business, product});
      onSaveResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate offer recommendations.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900">Offer Recommendation</h2>
          <p className="text-sm text-slate-600 mt-1">
            Generate profitable promotional discounts, bundle deals, and loyalty perks based on your product price and business type.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading || !canGenerate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Tag className="w-4 h-4" />}
          <span>{savedResult ? 'Regenerate Offers' : 'Recommend Offers & Bundles'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <LoadingSkeleton
          message={`Calculating promotional deals and bundles for ${product?.price || 'your price point'}...`}
          cards={4}
        />
      )}

      {!loading && !savedResult && !error && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No promotional offers generated yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Generate tailored discounts, multi-item bundles, and promo codes suited to {product?.name || 'your product'} ({product?.price || 'N/A'}).
          </p>
        </div>
      )}

      {!loading && savedResult && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-3.5 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">Pricing Context: </span>
            {savedResult.pricingContext}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedResult.offers.map((offer, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {offer.offerType}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-medium">{offer.discountValue}</span>
                      </p>
                      <h3 className="text-lg font-display font-bold text-slate-900 mt-0.5">
                        {offer.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                    <div>
                      <span className="text-xs text-slate-500 block">Suggested Promo Code</span>
                      <span className="font-mono-num text-sm font-semibold text-teal-800">
                        {offer.promoCode}
                      </span>
                    </div>
                    <CopyButton text={offer.promoCode} label="Copy Code" />
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {offer.copyHook}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-800">Eligibility: </span>
                      {offer.eligibility}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Margin Note: </span>
                      {offer.marginNote}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <CopyButton
                    text={`${offer.title} — ${offer.copyHook} Use code ${offer.promoCode} (${offer.eligibility})`}
                    label="Copy Offer Copy"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import {Info, RefreshCw, Users} from 'lucide-react';
import {useState} from 'react';
import {generateCustomerSegments} from '../services/aiClient';
import {BusinessProfile, GeneratedSegmentsResult, ProductItem} from '../types';
import {CopyButton} from './CopyButton';
import {LoadingSkeleton} from './LoadingSkeleton';

interface CustomerSegmentsViewProps {
  business: BusinessProfile;
  product?: ProductItem;
  savedResult: GeneratedSegmentsResult | null;
  onSaveResult: (result: GeneratedSegmentsResult) => void;
}

export function CustomerSegmentsView({
  business,
  product,
  savedResult,
  onSaveResult,
}: CustomerSegmentsViewProps) {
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
      const result = await generateCustomerSegments({business, product});
      onSaveResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate customer segments.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900">
            Customer Segmentation
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            AI-estimated customer groups showing age ranges, interests, and local neighborhoods based on your product and audience.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading || !canGenerate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
          <span>{savedResult ? 'Refresh Estimated Segments' : 'Identify Customer Segments'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 flex items-start gap-3 text-xs text-teal-900">
        <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Estimated Segments:</span> Groups, age brackets, and audience shares below are directional AI estimates derived from your business profile and product pricing—not verified census or CRM records.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <LoadingSkeleton
          message="Estimating local customer segments, age ranges, interests, and neighborhoods..."
          cards={4}
        />
      )}

      {!loading && !savedResult && !error && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No customer segments generated yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Click "Identify Customer Segments" to map likely buyer groups for {product?.name || 'your product'}.
          </p>
        </div>
      )}

      {!loading && savedResult && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">{savedResult.methodologyNote}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedResult.segments.map((seg, idx) => {
              const summaryText = [
                `${seg.segmentName} (Estimated Segment · ~${seg.estimatedSharePercent}% share)`,
                `Age Group: ${seg.ageGroup}`,
                `Interests: ${seg.interests.join(', ')}`,
                `Locations: ${seg.locations.join(', ')}`,
                `Buying Motivation: ${seg.buyingMotivation}`,
                `Best Channel: ${seg.bestChannel}`,
              ].join('\n');

              return (
                <article
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          Estimated Segment · Ages {seg.ageGroup}
                        </p>
                        <h3 className="text-lg font-display font-bold text-slate-900 mt-0.5">
                          {seg.segmentName}
                        </h3>
                      </div>
                      <span className="font-mono-num text-sm font-semibold text-teal-700 shrink-0">
                        ~{seg.estimatedSharePercent}% est.
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{width: `${Math.min(100, Math.max(8, seg.estimatedSharePercent))}%`}}
                      />
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {seg.buyingMotivation}
                    </p>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm">
                      <div>
                        <span className="text-xs font-medium text-slate-500 block">
                          Estimated Interests
                        </span>
                        <p className="text-slate-800 mt-0.5">{seg.interests.join(' · ')}</p>
                      </div>

                      <div>
                        <span className="text-xs font-medium text-slate-500 block">
                          Likely Locations & Venues
                        </span>
                        <p className="text-slate-800 mt-0.5">{seg.locations.join(' · ')}</p>
                      </div>

                      <div>
                        <span className="text-xs font-medium text-slate-500 block">
                          Recommended Outreach Channel
                        </span>
                        <p className="text-emerald-800 font-medium mt-0.5">{seg.bestChannel}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <CopyButton text={summaryText} label="Copy Segment" />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

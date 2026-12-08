import {Lightbulb, RefreshCw} from 'lucide-react';
import {useEffect, useState} from 'react';
import {SIMULATED_TIMEFRAMES} from '../data/presets';
import {generateImprovementSuggestions} from '../services/aiClient';
import {BusinessProfile, GeneratedImprovementsResult, ProductItem} from '../types';
import {CopyButton} from './CopyButton';
import {LoadingSkeleton} from './LoadingSkeleton';

interface AiImprovementsViewProps {
  business: BusinessProfile;
  product?: ProductItem;
  timeframe: '7d' | '30d' | '90d';
  onChangeTimeframe: (tf: '7d' | '30d' | '90d') => void;
  savedResult: GeneratedImprovementsResult | null;
  onSaveResult: (result: GeneratedImprovementsResult) => void;
}

export function AiImprovementsView({
  business,
  product,
  timeframe,
  onChangeTimeframe,
  savedResult,
  onSaveResult,
}: AiImprovementsViewProps) {
  const sim = SIMULATED_TIMEFRAMES[timeframe];
  const [useCustomMetrics, setUseCustomMetrics] = useState(false);
  const [reachInput, setReachInput] = useState(String(sim.reach));
  const [engagementInput, setEngagementInput] = useState(String(sim.engagementRate));
  const [clicksInput, setClicksInput] = useState(String(sim.clicks));
  const [conversionInput, setConversionInput] = useState(String(sim.conversionRate));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!useCustomMetrics) {
      const next = SIMULATED_TIMEFRAMES[timeframe];
      setReachInput(String(next.reach));
      setEngagementInput(String(next.engagementRate));
      setClicksInput(String(next.clicks));
      setConversionInput(String(next.conversionRate));
    }
  }, [timeframe, useCustomMetrics]);

  const canAnalyze = Boolean(business.name.trim() && business.category.trim() && product);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!canAnalyze || !product) {
      setError('Please complete your Business Profile and add an active Product first.');
      return;
    }

    const parsedReach = Number(reachInput);
    const parsedEng = Number(engagementInput);
    const parsedClicks = Number(clicksInput);
    const parsedConv = Number(conversionInput);

    if (
      reachInput.trim() === '' ||
      engagementInput.trim() === '' ||
      clicksInput.trim() === '' ||
      conversionInput.trim() === '' ||
      !Number.isFinite(parsedReach) ||
      !Number.isFinite(parsedEng) ||
      !Number.isFinite(parsedClicks) ||
      !Number.isFinite(parsedConv) ||
      parsedReach < 0 ||
      parsedEng < 0 ||
      parsedClicks < 0 ||
      parsedConv < 0
    ) {
      setError('Please enter valid non-negative numbers for all four campaign metrics.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const sortedChannels = [...sim.channels].sort((a, b) => b.conversionRate - a.conversionRate);
      const result = await generateImprovementSuggestions({
        business,
        product,
        metrics: {
          timeframe: useCustomMetrics ? 'Custom Campaign Input' : `${sim.label} (Simulated Demo)`,
          channelFilter: 'All Active Local Channels',
          reach: parsedReach,
          engagementRate: parsedEng,
          clicks: parsedClicks,
          conversionRate: parsedConv,
          topPlatform: sortedChannels[0]?.channel || 'Instagram Reels',
          lowestPerformingChannel:
            sortedChannels[sortedChannels.length - 1]?.channel || 'Facebook Local Feed',
        },
      });
      onSaveResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI improvement suggestions.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-slate-900">
          AI Improvement Suggestions
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Let Gemini AI diagnose your campaign results and recommend concrete optimizations for upcoming promotions.
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-display font-semibold text-slate-900">
              Campaign Metrics Input
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {useCustomMetrics
                ? 'Enter your own campaign numbers below for custom AI diagnosis.'
                : 'Using simulated demo metrics from your Analytics Dashboard.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!useCustomMetrics && (
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(['7d', '30d', '90d'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => onChangeTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      timeframe === tf
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {SIMULATED_TIMEFRAMES[tf].label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setUseCustomMetrics((prev) => !prev);
                setError('');
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-300 transition-colors whitespace-nowrap"
            >
              {useCustomMetrics ? 'Use Simulated Demo Data' : 'Enter Custom Metrics'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="imp-reach" className="block text-xs font-medium text-slate-600 mb-1">
              Campaign Reach
            </label>
            <input
              id="imp-reach"
              type="number"
              min={0}
              disabled={!useCustomMetrics}
              value={reachInput}
              onChange={(e) => setReachInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 disabled:text-slate-700 enabled:bg-white px-3 py-2 text-sm font-mono-num text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="imp-eng" className="block text-xs font-medium text-slate-600 mb-1">
              Engagement Rate (%)
            </label>
            <input
              id="imp-eng"
              type="number"
              step="0.1"
              min={0}
              disabled={!useCustomMetrics}
              value={engagementInput}
              onChange={(e) => setEngagementInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 disabled:text-slate-700 enabled:bg-white px-3 py-2 text-sm font-mono-num text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="imp-clicks" className="block text-xs font-medium text-slate-600 mb-1">
              Total Clicks
            </label>
            <input
              id="imp-clicks"
              type="number"
              min={0}
              disabled={!useCustomMetrics}
              value={clicksInput}
              onChange={(e) => setClicksInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 disabled:text-slate-700 enabled:bg-white px-3 py-2 text-sm font-mono-num text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="imp-conv" className="block text-xs font-medium text-slate-600 mb-1">
              Conversion Rate (%)
            </label>
            <input
              id="imp-conv"
              type="number"
              step="0.1"
              min={0}
              disabled={!useCustomMetrics}
              value={conversionInput}
              onChange={(e) => setConversionInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 disabled:text-slate-700 enabled:bg-white px-3 py-2 text-sm font-mono-num text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <span className="text-xs text-slate-500">
            {useCustomMetrics
              ? 'Custom user-entered metrics'
              : `Simulated demo metrics (${sim.label})`}
          </span>

          <button
            type="submit"
            disabled={loading || !canAnalyze}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
            <span>{savedResult ? 'Re-Analyze Results' : 'Analyze & Recommend Improvements'}</span>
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
          message="Evaluating reach, engagement, click-through, and conversion bottlenecks..."
          cards={4}
        />
      )}

      {!loading && !savedResult && !error && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">Ready to review campaign performance</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Click "Analyze & Recommend Improvements" to get prioritized recommendations tailored to {business.name || 'your business'} and {product?.name || 'your product'}.
          </p>
        </div>
      )}

      {!loading && savedResult && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-1.5">
            <p className="text-xs font-semibold text-teal-800">Overall Campaign Diagnosis</p>
            <p className="text-sm text-slate-800 leading-relaxed">
              {savedResult.overallDiagnosis}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedResult.recommendations.map((rec, idx) => {
              const priorityColor =
                rec.priority.toLowerCase() === 'high'
                  ? 'text-amber-700'
                  : rec.priority.toLowerCase().includes('quick')
                    ? 'text-emerald-700'
                    : 'text-teal-700';

              const copyText = [
                `${rec.area} (${rec.priority} Priority)`,
                `Observation: ${rec.observation}`,
                `Action Plan: ${rec.actionPlan}`,
                `Projected Impact: ${rec.projectedImpact}`,
              ].join('\n');

              return (
                <article
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-500">{rec.area}</span>
                      <span className={`font-semibold ${priorityColor}`}>
                        Priority: {rec.priority}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {rec.observation}
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {rec.actionPlan}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-xs">
                      <span className="text-slate-500">Projected Impact: </span>
                      <span className="font-medium text-emerald-800">{rec.projectedImpact}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <CopyButton text={copyText} label="Copy Action Plan" />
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

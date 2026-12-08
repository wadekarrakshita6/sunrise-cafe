import {CalendarRange, RefreshCw} from 'lucide-react';
import {useState} from 'react';
import {generateCampaignPlan} from '../services/aiClient';
import {BusinessProfile, GeneratedCampaignResult, ProductItem} from '../types';
import {CopyButton} from './CopyButton';
import {LoadingSkeleton} from './LoadingSkeleton';

interface CampaignPlannerViewProps {
  business: BusinessProfile;
  product?: ProductItem;
  savedResult: GeneratedCampaignResult | null;
  onSaveResult: (result: GeneratedCampaignResult) => void;
}

const GOALS = [
  'Increase local foot traffic and in-store visits',
  'Boost online & takeaway orders',
  'Launch a new product or seasonal special',
  'Grow repeat purchases from existing customers',
];

const BUDGET_TIERS = [
  'Organic & community channels ($0 ad spend)',
  'Lean local budget ($50–$150 / month)',
  'Growth local budget ($150–$400 / month)',
];

export function CampaignPlannerView({
  business,
  product,
  savedResult,
  onSaveResult,
}: CampaignPlannerViewProps) {
  const [goal, setGoal] = useState(GOALS[0]);
  const [budgetTier, setBudgetTier] = useState(BUDGET_TIERS[1]);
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
      const result = await generateCampaignPlan({
        business,
        product,
        goalOverride: goal,
        budgetTier,
      });
      onSaveResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build campaign plans.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-slate-900">Campaign Planner</h2>
        <p className="text-sm text-slate-600 mt-1">
          Build structured marketing campaigns tailored to your business category, active product, and target audience.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="camp-goal" className="block text-sm font-medium text-slate-800 mb-1.5">
              Campaign Objective
            </label>
            <select
              id="camp-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="camp-budget" className="block text-sm font-medium text-slate-800 mb-1.5">
              Budget Range
            </label>
            <select
              id="camp-budget"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {BUDGET_TIERS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            Tailored for {business.category || 'your business'} · {product?.name || 'No active product'}
          </p>
          <button
            type="submit"
            disabled={loading || !canGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CalendarRange className="w-4 h-4" />}
            <span>{savedResult ? 'Regenerate Campaigns' : 'Generate Campaign Plans'}</span>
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
          message="Designing multi-channel campaign roadmaps and weekly tasks..."
          cards={3}
        />
      )}

      {!loading && !savedResult && !error && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No campaigns planned yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Select an objective and budget above to generate three actionable campaign plans with platforms, durations, and step-by-step schedules.
          </p>
        </div>
      )}

      {!loading && savedResult && (
        <div className="space-y-5">
          {savedResult.campaigns.map((camp, idx) => {
            const copyText = [
              `${camp.name}`,
              `Objective: ${camp.objective}`,
              `Platform: ${camp.platform} | Duration: ${camp.duration} | Budget: ${camp.budgetSuggestion}`,
              `Strategy: ${camp.strategySummary}`,
              'Action Plan:',
              ...camp.actionSteps.map((s) => `- ${s.week}: ${s.task}`),
              `Expected Outcome: ${camp.expectedOutcome}`,
            ].join('\n');

            return (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-medium text-teal-700">{camp.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span>{camp.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{camp.budgetSuggestion}</span>
                    </div>
                    <h3 className="text-lg font-display font-bold text-slate-900">
                      {camp.name}
                    </h3>
                    <p className="text-sm font-medium text-emerald-800">
                      Objective: {camp.objective}
                    </p>
                  </div>

                  <CopyButton text={copyText} label="Copy Campaign" />
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {camp.strategySummary}
                </p>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-700 mb-3">
                    Suggested Execution Schedule
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {camp.actionSteps.map((step, stepIdx) => (
                      <div
                        key={stepIdx}
                        className="rounded-lg bg-slate-50 border border-slate-200/80 px-4 py-3"
                      >
                        <p className="text-xs font-semibold text-teal-800">{step.week}</p>
                        <p className="text-sm text-slate-700 mt-1">{step.task}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Projected Result</span>
                  <span className="font-medium text-slate-800">{camp.expectedOutcome}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

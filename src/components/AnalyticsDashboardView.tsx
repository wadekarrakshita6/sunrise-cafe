import {ArrowRight, BarChart3, Info} from 'lucide-react';
import {useMemo, useState} from 'react';
import {SIMULATED_TIMEFRAMES} from '../data/presets';
import {NavSectionId} from '../types';

interface AnalyticsDashboardViewProps {
  timeframe: '7d' | '30d' | '90d';
  onChangeTimeframe: (tf: '7d' | '30d' | '90d') => void;
  onNavigate: (section: NavSectionId) => void;
}

type ChartMetricKey = 'reach' | 'clicks' | 'engagementRate';

export function AnalyticsDashboardView({
  timeframe,
  onChangeTimeframe,
  onNavigate,
}: AnalyticsDashboardViewProps) {
  const [chartMetric, setChartMetric] = useState<ChartMetricKey>('reach');
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const data = SIMULATED_TIMEFRAMES[timeframe];

  const filteredCampaigns = useMemo(() => {
    if (channelFilter === 'All') return data.campaigns;
    return data.campaigns.filter((c) => c.channel === channelFilter);
  }, [data.campaigns, channelFilter]);

  const seriesValues = data.series.map((point) => point[chartMetric]);
  const maxVal = seriesValues.length > 0 ? Math.max(...seriesValues) : 1;
  const minVal = seriesValues.length > 0 ? Math.min(...seriesValues) : 0;
  const baseline =
    chartMetric === 'engagementRate'
      ? Math.max(0, Math.floor((minVal - 0.5) * 10) / 10)
      : Math.floor(minVal * 0.75);
  const span = Math.max(maxVal - baseline, 0.5);

  const chartWidth = 680;
  const chartHeight = 230;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerWidth = chartWidth - padLeft - padRight;
  const innerHeight = chartHeight - padTop - padBottom;

  const points = data.series.map((pt, idx) => {
    const x =
      data.series.length === 1
        ? padLeft + innerWidth / 2
        : padLeft + (idx / (data.series.length - 1)) * innerWidth;
    const val = pt[chartMetric];
    const normalized = (val - baseline) / span;
    const y = padTop + innerHeight - normalized * innerHeight;
    return {x, y, val, label: pt.label, full: pt};
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerHeight).toFixed(
          1,
        )} L ${points[0].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} Z`
      : '';

  const maxChannelReach = Math.max(...data.channels.map((c) => c.reach), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900">Analytics Dashboard</h2>
          <p className="text-sm text-slate-600 mt-1">
            Track simulated campaign reach, engagement rate, clicks, and conversions across channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['7d', '30d', '90d'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  onChangeTimeframe(tf);
                  setHoveredIndex(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {SIMULATED_TIMEFRAMES[tf].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('improvements')}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Get AI Improvements</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 flex items-start gap-3 text-xs text-teal-900">
        <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Simulated Campaign Metrics (Demo Data):</span> Figures shown below are realistic sample benchmarks for small-business digital campaigns so you can explore charts and test AI optimization workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Campaign Reach (Simulated)</p>
          <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
            {data.reach.toLocaleString()}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">{data.reachDelta}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Engagement Rate (Simulated)</p>
          <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
            {data.engagementRate}%
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">{data.engagementDelta}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Total Clicks (Simulated)</p>
          <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
            {data.clicks.toLocaleString()}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">{data.clicksDelta}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Conversion Rate (Simulated)</p>
          <p className="mt-2 text-2xl font-display font-bold text-slate-900 font-mono-num">
            {data.conversionRate}%
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">{data.conversionDelta}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900">
                Performance Trend
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hover data points to inspect period-by-period simulated results ({data.label})
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
              {(
                [
                  ['reach', 'Reach'],
                  ['clicks', 'Clicks'],
                  ['engagementRate', 'Engagement'],
                ] as Array<[ChartMetricKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartMetric(key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    chartMetric === key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={`Simulated ${chartMetric} trend chart for ${data.label}`}
            >
              <defs>
                <linearGradient id="mmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = padTop + innerHeight * ratio;
                const val = maxVal - ratio * span;
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={ratio === 1 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px]"
                      style={{fontFamily: 'var(--font-mono)'}}
                    >
                      {chartMetric === 'engagementRate'
                        ? `${val.toFixed(1)}%`
                        : Math.round(val).toLocaleString()}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#mmAreaGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((pt, idx) => {
                const isHovered = hoveredIndex === idx;
                return (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 22}
                      y={padTop}
                      width={44}
                      height={innerHeight + 10}
                      fill="transparent"
                    />
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={padTop}
                        x2={pt.x}
                        y2={padTop + innerHeight}
                        stroke="#94a3b8"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 4}
                      fill={isHovered ? '#059669' : '#0d9488'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      className="fill-slate-500 text-[11px]"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredIndex !== null && points[hoveredIndex] && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  {points[hoveredIndex].label} (Simulated)
                </span>
                <div className="flex flex-wrap items-center gap-4 font-mono-num text-slate-700">
                  <span>Reach: {points[hoveredIndex].full.reach.toLocaleString()}</span>
                  <span>Clicks: {points[hoveredIndex].full.clicks.toLocaleString()}</span>
                  <span>Engagement: {points[hoveredIndex].full.engagementRate}%</span>
                  <span>Conversions: {points[hoveredIndex].full.conversions}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900">
                Channel Breakdown
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulated reach & conversion rate by platform
              </p>
            </div>
            <BarChart3 className="w-4 h-4 text-teal-600 shrink-0" />
          </div>

          <div className="space-y-4">
            {data.channels.map((ch) => {
              const widthPct = Math.round((ch.reach / maxChannelReach) * 100);
              return (
                <div key={ch.channel} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 truncate">{ch.channel}</span>
                    <span className="font-mono-num text-slate-600 shrink-0">
                      {ch.reach.toLocaleString()} reach · {ch.conversionRate}% conv.
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{width: `${widthPct}%`}}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono-num">
                    <span>{ch.clicks.toLocaleString()} clicks</span>
                    <span>{ch.engagementRate}% engagement</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-display font-semibold text-slate-900">
              Simulated Campaign Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Demo campaign records for {data.label}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit overflow-x-auto max-w-full">
            {['All', 'Instagram', 'Google Business', 'Facebook', 'WhatsApp / SMS'].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  channelFilter === ch
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Campaign Name</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Reach</th>
                <th className="py-3 px-4 text-right">Clicks</th>
                <th className="py-3 px-4 text-right">Engagement</th>
                <th className="py-3 px-6 text-right">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredCampaigns.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-6 font-medium text-slate-900 whitespace-nowrap">
                    {row.campaignName}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{row.channel}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-medium ${
                        row.status === 'Active'
                          ? 'text-emerald-700'
                          : row.status === 'Completed'
                            ? 'text-slate-600'
                            : 'text-amber-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-slate-800">
                    {row.reach.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-slate-800">
                    {row.clicks.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-slate-800">
                    {row.engagementRate.toFixed(1)}%
                  </td>
                  <td className="py-3 px-6 text-right font-mono-num font-semibold text-teal-700">
                    {row.conversionRate.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

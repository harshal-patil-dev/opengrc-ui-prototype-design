import { useMemo, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import {
  EXPOSURE_BAR_DATA,
  RESOLUTION_BARS,
  TRAJECTORY_LINE_DATA,
  generateHeatmapMatrix,
} from '../data/mockData';
import type { NavItemId, RiskItem } from '../types/grc';

interface DashboardViewProps {
  risks: RiskItem[];
  onOpenAddRisk: () => void;
  onNavigate: (view: NavItemId) => void;
}

const HEATMAP_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LEVEL_COLORS: Record<'High' | 'Medium' | 'Low', string> = {
  High: '#0C7C4B',
  Medium: '#3BB86E',
  Low: '#AEE4A8',
};

const HEAT_COLORS = ['#F3F5F4', '#B7E7A9', '#41BC6E', '#0C7C4B'];

export function DashboardView({
  risks,
  onOpenAddRisk,
  onNavigate,
}: DashboardViewProps) {
  const [exposureRange, setExposureRange] = useState<'Yearly' | 'Quarterly'>('Yearly');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredLineIdx, setHoveredLineIdx] = useState<number | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [hoveredResIdx, setHoveredResIdx] = useState<number | null>(null);
  const [heatmapYear, setHeatmapYear] = useState<2026 | 2025>(2026);
  const [hoveredHeatCell, setHoveredHeatCell] = useState<{
    month: string;
    day: number;
    count: number;
  } | null>(null);

  const exposureSeries = EXPOSURE_BAR_DATA[exposureRange];
  const heatmapMatrix = useMemo(() => generateHeatmapMatrix(heatmapYear), [heatmapYear]);

  // Dynamically compute treatment breakdown from current prototype risk state
  const treatmentStats = useMemo(() => {
    const counts = {
      'In Progress': 0,
      Completed: 0,
      'Not Started': 0,
      Scheduled: 0,
    };
    risks.forEach((r) => {
      counts[r.treatment] += 1;
    });
    const total = Math.max(risks.length, 1);
    return [
      { label: 'In Progress', count: counts['In Progress'], pct: (counts['In Progress'] / total) * 100, color: '#0C7C4B' },
      { label: 'Completed', count: counts.Completed, pct: (counts.Completed / total) * 100, color: '#45BF71' },
      { label: 'Not Started', count: counts['Not Started'], pct: (counts['Not Started'] / total) * 100, color: '#B7E5A8' },
      { label: 'Scheduled', count: counts.Scheduled, pct: (counts.Scheduled / total) * 100, color: '#B8CBE8' },
    ];
  }, [risks]);

  // KPI metrics reflect real count deltas when user adds risks
  const extraCount = Math.max(0, risks.length - 10);
  const mitigatedCount = 1284;
  const passingCount = 642;
  const pendingCount = 48 + extraCount;

  // Build SVG smooth path for trajectory line chart
  const chartW = 640;
  const chartH = 200;
  const padX = 28;
  const padTop = 18;
  const padBottom = 26;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padTop - padBottom;
  const maxVal = 35;

  const toCoords = (values: number[]) =>
    values.map((v, i) => ({
      x: padX + (i / (values.length - 1)) * plotW,
      y: padTop + plotH - (v / maxVal) * plotH,
      v,
    }));

  const currentPts = toCoords(TRAJECTORY_LINE_DATA.map((d) => d.current));
  const priorPts = toCoords(TRAJECTORY_LINE_DATA.map((d) => d.prior));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const currentLinePath = buildSmoothPath(currentPts);
  const priorLinePath = buildSmoothPath(priorPts);
  const currentAreaPath = `${currentLinePath} L ${currentPts[currentPts.length - 1].x} ${padTop + plotH} L ${currentPts[0].x} ${padTop + plotH} Z`;

  // Donut stroke calculations
  const donutSize = 140;
  const donutRadius = 51;
  const circumference = 2 * Math.PI * donutRadius;
  let runningOffset = 0;

  return (
    <div className="space-y-5">
      {/* Row 1: KPI Stack + Resolution Time + Exposure Trend */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Stacked tinted KPI cards */}
        <div className="flex flex-col gap-3.5 xl:col-span-3">
          <button
            type="button"
            onClick={() => onNavigate('risk-register')}
            className="flex flex-1 flex-col justify-between rounded-2xl bg-[#ECEFFA] px-5 py-4 text-left transition-colors hover:bg-[#E3E7F7] focus-visible:outline-2 focus-visible:outline-[#118253]"
          >
            <span className="text-[13.5px] font-medium text-[#2A3347]">
              Mitigated on Time
            </span>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-[26px] font-semibold tracking-tight text-[#141F1A] tabular-nums">
                {mitigatedCount.toLocaleString()}
              </span>
              <span className="font-mono text-[13px] font-medium text-[#394661] tabular-nums">
                72%
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('controls')}
            className="flex flex-1 flex-col justify-between rounded-2xl bg-[#CCF1BC] px-5 py-4 text-left transition-colors hover:bg-[#BFEBAA] focus-visible:outline-2 focus-visible:outline-[#118253]"
          >
            <span className="text-[13.5px] font-medium text-[#1F3A1A]">
              Controls Passing
            </span>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-[26px] font-semibold tracking-tight text-[#142611] tabular-nums">
                {passingCount.toLocaleString()}
              </span>
              <span className="font-mono text-[13px] font-medium text-[#285020] tabular-nums">
                89%
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('issues-actions')}
            className="flex flex-1 flex-col justify-between rounded-2xl bg-[#ECEFFA] px-5 py-4 text-left transition-colors hover:bg-[#E3E7F7] focus-visible:outline-2 focus-visible:outline-[#118253]"
          >
            <span className="text-[13.5px] font-medium text-[#2A3347]">
              Pending Review
            </span>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-[26px] font-semibold tracking-tight text-[#141F1A] tabular-nums">
                {pendingCount.toLocaleString()}
              </span>
              <span className="font-mono text-[13px] font-medium text-[#394661] tabular-nums">
                11%
              </span>
            </div>
          </button>
        </div>

        {/* Mean Resolution Time */}
        <section className="flex flex-col rounded-2xl border border-[#E7ECE9] bg-white p-5 xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#141F1A]">
              Mean Resolution Time
            </h2>
            {hoveredResIdx !== null && (
              <span className="font-mono text-[12px] font-medium text-[#118253] tabular-nums">
                {RESOLUTION_BARS[hoveredResIdx].avgLabel}
              </span>
            )}
          </div>

          <div className="relative mt-6 flex flex-1 flex-col justify-between">
            {/* Horizontal grid lines */}
            <div className="relative h-[168px]">
              {[
                { label: '150%', top: '0%', dashed: false },
                { label: '100%', top: '50%', dashed: true },
                { label: '50%', top: '100%', dashed: false },
              ].map((line) => (
                <div
                  key={line.label}
                  style={{ top: line.top }}
                  className="absolute left-0 right-0 flex -translate-y-1/2 items-center gap-3"
                >
                  <span className="w-10 shrink-0 text-right font-mono text-[11px] font-medium text-[#52615A] tabular-nums">
                    {line.label}
                  </span>
                  <div
                    className={`h-px flex-1 ${
                      line.dashed
                        ? 'border-t border-dashed border-[#1E2B25]'
                        : 'border-t border-[#ECEFED]'
                    }`}
                  />
                </div>
              ))}

              {/* Rounded vertical bars */}
              <div className="absolute bottom-0 left-12 right-4 top-0 flex items-end justify-around">
                {RESOLUTION_BARS.map((bar, idx) => {
                  const pctHeight = Math.min(Math.max(((bar.valuePct - 50) / 100) * 100, 12), 98);
                  const isHovered = hoveredResIdx === idx;
                  return (
                    <button
                      key={bar.label}
                      type="button"
                      onMouseEnter={() => setHoveredResIdx(idx)}
                      onMouseLeave={() => setHoveredResIdx(null)}
                      onFocus={() => setHoveredResIdx(idx)}
                      onBlur={() => setHoveredResIdx(null)}
                      aria-label={`${bar.label}: ${bar.valuePct}% (${bar.avgLabel})`}
                      className="group relative flex h-full w-12 items-end justify-center focus:outline-none"
                    >
                      <span
                        style={{ height: `${pctHeight}%` }}
                        className={`block w-2.5 rounded-t-full transition-colors duration-150 ${
                          isHovered ? 'bg-[#0C6842]' : 'bg-[#3CBD6E]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-around pl-12 pr-4">
              {RESOLUTION_BARS.map((bar) => (
                <span
                  key={bar.label}
                  className="w-16 text-center text-[11.5px] leading-tight text-[#5C6B64]"
                >
                  {bar.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Risk Exposure Trend */}
        <section className="flex flex-col rounded-2xl border border-[#E7ECE9] bg-white p-5 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#141F1A]">
              Risk Exposure Trend
            </h2>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-3 text-[12px] text-[#52615A] sm:flex">
                {(['High', 'Medium', 'Low'] as const).map((lvl) => (
                  <span key={lvl} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: LEVEL_COLORS[lvl] }}
                      aria-hidden="true"
                    />
                    {lvl}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setExposureRange((prev) =>
                    prev === 'Yearly' ? 'Quarterly' : 'Yearly',
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAE7] bg-[#F7F9F8] px-2.5 py-1 text-[12px] font-medium text-[#2A3831] transition-colors hover:border-[#118253]/40 hover:bg-[#ECF7F1] hover:text-[#0C6842] whitespace-nowrap shrink-0"
              >
                {exposureRange}
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="relative mt-5 flex flex-1 flex-col justify-end">
            <div className="flex h-[184px] items-end gap-1.5">
              {/* Y axis */}
              <div className="flex h-full w-8 shrink-0 flex-col justify-between pb-1 text-right font-mono text-[11px] text-[#788780] tabular-nums">
                <span>35</span>
                <span>24</span>
                <span>12</span>
                <span>0</span>
              </div>

              {/* Bars */}
              <div className="relative flex h-full flex-1 items-end justify-between gap-1.5 pl-1">
                {exposureSeries.map((bar, idx) => {
                  const hPct = Math.round((bar.value / 36) * 100);
                  const isHovered = hoveredBarIdx === idx;
                  return (
                    <div
                      key={bar.label}
                      className="relative flex h-full flex-1 flex-col items-center justify-end"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                    >
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-7 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#141F1A] px-2 py-0.5 font-mono text-[11px] text-white tabular-nums shadow">
                          {bar.label}: {bar.value} ({bar.level})
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={`${bar.label}: ${bar.value} risks (${bar.level})`}
                        style={{
                          height: `${hPct}%`,
                          backgroundColor: LEVEL_COLORS[bar.level],
                        }}
                        className={`w-full max-w-[26px] rounded-t-md transition-opacity duration-150 focus:outline-none ${
                          hoveredBarIdx !== null && !isHovered
                            ? 'opacity-50'
                            : 'opacity-100'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* X axis */}
            <div className="mt-2.5 flex justify-between gap-1.5 pl-9">
              {exposureSeries.map((bar) => (
                <span
                  key={bar.label}
                  className="flex-1 text-center font-mono text-[10.5px] text-[#788780]"
                >
                  {bar.label}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Open Risk Trajectory + CTA & Treatment Donut */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Smooth trajectory chart */}
        <section className="flex flex-col rounded-2xl border border-[#E7ECE9] bg-white p-5 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#141F1A]">
                Open Risk Trajectory
              </h2>
              <span className="hidden h-4 w-px bg-[#E1E7E4] sm:inline-block" aria-hidden="true" />
              <div className="flex items-center gap-4 text-[12.5px] text-[#52615A]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#141F1A]">
                  <span className="h-2 w-2 rounded-full bg-[#22A861]" aria-hidden="true" />
                  Current year
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#9DB0C4]" aria-hidden="true" />
                  Prior year
                </span>
              </div>
            </div>

            {hoveredLineIdx !== null && (
              <div className="font-mono text-[12px] text-[#141F1A] tabular-nums">
                {TRAJECTORY_LINE_DATA[hoveredLineIdx].label}
                <span className="mx-1.5 text-[#C5D0CA]">·</span>
                <span className="font-semibold text-[#118253]">
                  {TRAJECTORY_LINE_DATA[hoveredLineIdx].current}
                </span>
                <span className="mx-1 text-[#788780]">vs</span>
                <span className="text-[#6B7E91]">
                  {TRAJECTORY_LINE_DATA[hoveredLineIdx].prior}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-[220px] w-full min-w-[420px]"
              role="img"
              aria-label="Open risk trajectory comparing current year and prior year"
            >
              <defs>
                <linearGradient id="opengrcAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3BB86E" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#3BB86E" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 10, 20, 30].map((tick) => {
                const y = padTop + plotH - (tick / maxVal) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padX}
                      x2={chartW - padX}
                      y1={y}
                      y2={y}
                      stroke="#EEF2F0"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#788780"
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <path d={currentAreaPath} fill="url(#opengrcAreaGrad)" />
              <path
                d={priorLinePath}
                fill="none"
                stroke="#9DB0C4"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d={currentLinePath}
                fill="none"
                stroke="#22A861"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {currentPts.map((pt, idx) => {
                const isActive = hoveredLineIdx === idx;
                return (
                  <g
                    key={TRAJECTORY_LINE_DATA[idx].label}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredLineIdx(idx)}
                    onMouseLeave={() => setHoveredLineIdx(null)}
                  >
                    <rect
                      x={pt.x - 28}
                      y={padTop}
                      width="56"
                      height={plotH + 24}
                      fill="transparent"
                    />
                    {isActive && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={padTop}
                        y2={padTop + plotH}
                        stroke="#CBE3D5"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5 : 3}
                      fill={isActive ? '#118253' : '#FFFFFF'}
                      stroke="#22A861"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={chartH - 6}
                      textAnchor="middle"
                      fill={isActive ? '#141F1A' : '#788780'}
                      fontWeight={isActive ? 600 : 400}
                      fontSize="11"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {TRAJECTORY_LINE_DATA[idx].label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Right column: Primary CTA + Treatment Status donut */}
        <div className="flex min-w-0 flex-col gap-5 xl:col-span-4">
          <button
            type="button"
            onClick={onOpenAddRisk}
            className="flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#118253] px-5 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#0D6B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118253] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add New Risk
          </button>

          <section className="@container flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white p-5">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#141F1A]">
              Treatment Status
            </h2>

            <div className="mt-4 flex flex-col items-center gap-4 @sm:flex-row @sm:justify-between">
              <div className="relative shrink-0">
                <svg
                  width={donutSize}
                  height={donutSize}
                  viewBox={`0 0 ${donutSize} ${donutSize}`}
                  className="-rotate-90"
                  role="img"
                  aria-label="Risk treatment status breakdown"
                >
                  {treatmentStats.map((seg) => {
                    const segLen = (seg.pct / 100) * circumference;
                    const gap = segLen > 6 ? 3 : 0;
                    const offset = runningOffset;
                    runningOffset += segLen;
                    const isActive = hoveredSegment === seg.label;
                    return (
                      <circle
                        key={seg.label}
                        cx={donutSize / 2}
                        cy={donutSize / 2}
                        r={donutRadius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isActive ? 22 : 18}
                        strokeDasharray={`${Math.max(segLen - gap, 0)} ${circumference}`}
                        strokeDashoffset={-offset}
                        className="cursor-pointer transition-all duration-150"
                        onMouseEnter={() => setHoveredSegment(seg.label)}
                        onMouseLeave={() => setHoveredSegment(null)}
                      />
                    );
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[22px] font-semibold leading-none text-[#141F1A] tabular-nums">
                    {risks.length}
                  </span>
                  <span className="mt-1 text-[11px] font-medium text-[#6C7B74]">
                    Total risks
                  </span>
                </div>
              </div>

              <ul className="w-full min-w-0 space-y-2 @sm:max-w-[190px]">
                {treatmentStats.map((seg) => {
                  const isActive = hoveredSegment === seg.label;
                  return (
                    <li
                      key={seg.label}
                      onMouseEnter={() => setHoveredSegment(seg.label)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      className={`flex min-w-0 cursor-default items-center justify-between gap-2 rounded-lg px-2 py-1 text-[13px] transition-colors ${
                        isActive ? 'bg-[#F3F7F5]' : ''
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap text-[#2A3831]">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: seg.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{seg.label}</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono text-[12.5px] font-semibold text-[#141F1A] tabular-nums">
                        {seg.pct.toFixed(1)}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>
      </div>

      {/* Row 3: Annual Compliance Activity heat map */}
      <section className="rounded-2xl border border-[#E7ECE9] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#141F1A]">
              Control Activity Heat Map
            </h2>
            {hoveredHeatCell && (
              <span className="font-mono text-[12px] text-[#118253] tabular-nums">
                {hoveredHeatCell.month} · W{hoveredHeatCell.day}: {hoveredHeatCell.count} checks logged
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setHeatmapYear((prev) => (prev === 2026 ? 2025 : 2026))}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAE7] bg-[#F7F9F8] px-2.5 py-1 text-[12px] font-medium text-[#2A3831] transition-colors hover:border-[#118253]/40 hover:bg-[#ECF7F1] hover:text-[#0C6842] whitespace-nowrap shrink-0"
          >
            {heatmapYear}
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <div className="min-w-[680px]">
            <div className="mb-2 grid grid-cols-12 pl-7 text-[11.5px] font-medium text-[#6C7B74]">
              {HEATMAP_MONTHS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>

            <div className="flex gap-2">
              <div className="flex w-5 shrink-0 flex-col justify-between py-1 font-mono text-[11px] text-[#788780]">
                <span>M</span>
                <span>W</span>
                <span>F</span>
              </div>

              <div className="grid flex-1 grid-rows-5 gap-1.5">
                {heatmapMatrix.map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-[repeat(36,minmax(0,1fr))] gap-1.5">
                    {row.map((level, cIdx) => {
                      const month = HEATMAP_MONTHS[Math.floor(cIdx / 3)];
                      const count = level === 0 ? 0 : level * 4 + ((cIdx + rIdx) % 3);
                      return (
                        <button
                          key={`${rIdx}-${cIdx}`}
                          type="button"
                          onMouseEnter={() =>
                            setHoveredHeatCell({
                              month,
                              day: cIdx + 1,
                              count,
                            })
                          }
                          onMouseLeave={() => setHoveredHeatCell(null)}
                          aria-label={`${month} slot ${cIdx + 1}: ${count} control checks`}
                          style={{ backgroundColor: HEAT_COLORS[level] }}
                          className="h-4 w-full rounded-[4px] transition-transform duration-100 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#118253]"
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1 text-[12px] text-[#6C7B74]">
          <span>{heatmapYear} weekly control attestation cadence</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            {HEAT_COLORS.map((color, i) => (
              <span
                key={color}
                style={{ backgroundColor: color }}
                className="h-3.5 w-3.5 rounded-[4px]"
                aria-label={`Intensity level ${i}`}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </section>
    </div>
  );
}

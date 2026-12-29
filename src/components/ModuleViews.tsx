import { useMemo, useState } from 'react';
import { Check, Download, Search } from 'lucide-react';
import {
  INITIAL_CONTROLS,
  INITIAL_CONTROL_TESTS,
  INITIAL_EVIDENCE,
  INITIAL_ISSUES,
  INITIAL_PROJECTS,
  INITIAL_PROJECT_TYPES,
  INITIAL_TEAM,
} from '../data/mockData';
import type {
  ControlTestItem,
  IssueActionItem,
  ProjectTypeConfig,
  RiskItem,
} from '../types/grc';

/* ------------------------- Projects ------------------------- */
export function ProjectsView() {
  const [filter, setFilter] = useState<'All' | 'Active' | 'In Review' | 'Completed'>('All');

  const items = useMemo(
    () =>
      filter === 'All'
        ? INITIAL_PROJECTS
        : INITIAL_PROJECTS.filter((p) => p.status === filter),
    [filter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECE9] bg-white p-4">
        <div className="flex w-fit items-center gap-1 rounded-xl bg-[#F3F6F4] p-1">
          {(['All', 'Active', 'In Review', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-white text-[#141F1A] shadow-sm'
                  : 'text-[#52615A] hover:text-[#141F1A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-[13px] text-[#6C7B74] tabular-nums">
          {items.length} programs shown
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((project) => (
          <article
            key={project.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-5 transition-colors hover:border-[#C7DDD1]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[12px] text-[#6C7B74]">
                <span className="font-mono font-medium text-[#118253]">
                  {project.id}
                </span>
                <span>
                  {project.type}
                  <span className="mx-1.5 text-[#C5D0CA]" aria-hidden="true">·</span>
                  {project.status}
                </span>
              </div>
              <h3 className="mt-2 text-[16.5px] font-semibold text-[#141F1A]">
                {project.name}
              </h3>
              <p className="mt-1 text-[13px] text-[#52615A]">
                {project.framework}
                <span className="mx-1.5 text-[#C5D0CA]" aria-hidden="true">·</span>
                {project.owner}
                <span className="mx-1.5 text-[#C5D0CA]" aria-hidden="true">·</span>
                <span className="tabular-nums">{project.controlsCount} controls</span>
              </p>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                <span className="text-[#6C7B74]">Completion</span>
                <span className="font-mono font-semibold text-[#141F1A] tabular-nums">
                  {project.progress}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                <div
                  className="h-full rounded-full bg-[#1CA063] transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <p className="mt-2.5 text-right font-mono text-[12px] text-[#6C7B74] tabular-nums">
                Target {project.targetDate}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ------------------------- Risk Assessment (5x5 Matrix) ------------------------- */
export function RiskAssessmentView({ risks }: { risks: RiskItem[] }) {
  const [selectedCell, setSelectedCell] = useState<{ l: number; i: number } | null>(null);

  const cellColor = (score: number) => {
    if (score >= 15) return 'bg-[#D7F0DC] border-[#8DD0A3] text-[#0A4D30]';
    if (score >= 9) return 'bg-[#EBF7EE] border-[#C5E8CF] text-[#115E3C]';
    return 'bg-[#F7F9F8] border-[#E7ECE9] text-[#52615A]';
  };

  const matchingRisks = useMemo(() => {
    if (!selectedCell) return risks;
    return risks.filter(
      (r) => r.likelihood === selectedCell.l && r.impact === selectedCell.i,
    );
  }, [risks, selectedCell]);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <section className="rounded-2xl border border-[#E7ECE9] bg-white p-5 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-semibold text-[#141F1A]">
              5×5 Likelihood & Impact Matrix
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6C7B74]">
              Select any cell to filter risks by inherent score.
            </p>
          </div>
          {selectedCell && (
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-[12.5px] font-medium text-[#118253] hover:underline"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[380px] space-y-2">
            {[5, 4, 3, 2, 1].map((likelihood) => (
              <div key={likelihood} className="grid grid-cols-6 gap-2">
                <div className="flex items-center justify-end pr-2 font-mono text-[12px] text-[#6C7B74] tabular-nums">
                  L{likelihood}
                </div>
                {[1, 2, 3, 4, 5].map((impact) => {
                  const count = risks.filter(
                    (r) => r.likelihood === likelihood && r.impact === impact,
                  ).length;
                  const isSelected =
                    selectedCell?.l === likelihood && selectedCell?.i === impact;
                  return (
                    <button
                      key={`${likelihood}-${impact}`}
                      type="button"
                      onClick={() =>
                        setSelectedCell(
                          isSelected ? null : { l: likelihood, i: impact },
                        )
                      }
                      aria-label={`Likelihood ${likelihood}, Impact ${impact}: ${count} risks`}
                      className={`flex h-14 flex-col items-center justify-center rounded-xl border transition-all ${cellColor(
                        likelihood * impact,
                      )} ${
                        isSelected
                          ? 'ring-2 ring-[#118253] ring-offset-1'
                          : 'hover:border-[#118253]/60'
                      }`}
                    >
                      <span className="font-mono text-[16px] font-semibold leading-none tabular-nums">
                        {count}
                      </span>
                      <span className="mt-1 font-mono text-[10.5px] opacity-75 tabular-nums">
                        {likelihood * impact}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="grid grid-cols-6 gap-2 pt-1 text-center font-mono text-[12px] text-[#6C7B74]">
              <span />
              {[1, 2, 3, 4, 5].map((impact) => (
                <span key={impact}>I{impact}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7ECE9] bg-white p-5 xl:col-span-5">
        <h2 className="text-[17px] font-semibold text-[#141F1A]">
          {selectedCell
            ? `Risks at L${selectedCell.l} × I${selectedCell.i}`
            : 'All Assessed Risks'}
        </h2>
        <p className="mt-0.5 text-[13px] text-[#6C7B74] tabular-nums">
          {matchingRisks.length} matching records
        </p>

        <ul className="mt-4 divide-y divide-[#EEF2F0]">
          {matchingRisks.length === 0 ? (
            <li className="py-10 text-center text-[13px] text-[#6C7B74]">
              No risks scored in this band.
            </li>
          ) : (
            matchingRisks.slice(0, 8).map((risk) => (
              <li key={risk.id} className="py-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono font-semibold text-[#118253]">
                    {risk.id}
                  </span>
                  <span className="font-mono text-[#52615A] tabular-nums">
                    Score {risk.likelihood * risk.impact} · {risk.severity}
                  </span>
                </div>
                <p className="mt-1 text-[13.5px] font-medium leading-snug text-[#141F1A]">
                  {risk.title}
                </p>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}

/* ------------------------- Controls ------------------------- */
export function ControlsView() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_CONTROLS;
    return INITIAL_CONTROLS.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.frameworks.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECE9] bg-white p-4">
        <label className="relative flex w-full items-center sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[#788780]"
            strokeWidth={1.9}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search control codes or frameworks..."
            className="h-9 w-full rounded-xl border border-[#E5EAE7] bg-[#F7F9F8] pl-9 pr-3 text-[13px] text-[#141F1A] placeholder-[#788780] focus:border-[#118253] focus:bg-white focus:outline-none"
          />
        </label>
        <span className="text-[13px] text-[#6C7B74] tabular-nums">
          {filtered.length} controls mapped
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
        <div className="overflow-x-auto subtle-scroll">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Code</th>
                <th className="px-4 py-3">Control</th>
                <th className="px-4 py-3">Frameworks</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Cadence</th>
                <th className="px-4 py-3">Effectiveness</th>
                <th className="px-5 py-3 text-right">Last Tested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {filtered.map((ctl) => (
                <tr key={ctl.id} className="hover:bg-[#F6FAF8]">
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] whitespace-nowrap">
                    {ctl.code}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#141F1A]">{ctl.name}</p>
                    <p className="mt-0.5 text-[12px] text-[#6C7B74]">{ctl.domain}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-[#52615A] whitespace-nowrap">
                    {ctl.frameworks}
                  </td>
                  <td className="px-4 py-3.5 text-[#37463F] whitespace-nowrap">
                    {ctl.owner}
                  </td>
                  <td className="px-4 py-3.5 text-[#52615A] whitespace-nowrap">
                    {ctl.frequency}
                  </td>
                  <td
                    className={`px-4 py-3.5 font-semibold whitespace-nowrap ${
                      ctl.effectiveness === 'Effective'
                        ? 'text-[#0C6842]'
                        : ctl.effectiveness === 'Needs Attention'
                        ? 'text-[#B54708]'
                        : 'text-[#52615A]'
                    }`}
                  >
                    {ctl.effectiveness}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap">
                    {ctl.lastTested}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Control Testing ------------------------- */
export function ControlTestingView({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [tests, setTests] = useState<ControlTestItem[]>(INITIAL_CONTROL_TESTS);

  const cycleResult = (id: string) => {
    setTests((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next: ControlTestItem['result'] =
          t.result === 'In Review'
            ? 'Pass'
            : t.result === 'Pass'
            ? 'Fail'
            : 'In Review';
        onNotify(`${t.id} (${t.controlCode}) marked ${next}`);
        return { ...t, result: next };
      }),
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
      <div className="overflow-x-auto subtle-scroll">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
              <th className="px-5 py-3">Test ID</th>
              <th className="px-4 py-3">Control</th>
              <th className="px-4 py-3">Cycle</th>
              <th className="px-4 py-3">Tester</th>
              <th className="px-4 py-3 text-right">Samples</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
            {tests.map((test) => (
              <tr key={test.id} className="hover:bg-[#F6FAF8]">
                <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] whitespace-nowrap">
                  {test.id}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-[#141F1A]">{test.controlName}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-[#6C7B74]">
                    {test.controlCode} · {test.testedDate}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-[#52615A] whitespace-nowrap">
                  {test.cycle}
                </td>
                <td className="px-4 py-3.5 text-[#37463F] whitespace-nowrap">
                  {test.tester}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-[#141F1A] tabular-nums">
                  {test.sampleSize}
                </td>
                <td
                  className={`px-4 py-3.5 font-semibold whitespace-nowrap ${
                    test.result === 'Pass'
                      ? 'text-[#0C6842]'
                      : test.result === 'Fail'
                      ? 'text-[#B42318]'
                      : 'text-[#B54708]'
                  }`}
                >
                  {test.result}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => cycleResult(test.id)}
                    className="rounded-lg border border-[#DCE4DF] bg-white px-3 py-1 text-[12px] font-medium text-[#2A3831] transition-colors hover:border-[#118253]/50 hover:bg-[#ECF7F1] hover:text-[#0C6842]"
                  >
                    Cycle status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------- Evidence ------------------------- */
export function EvidenceView() {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Approved' | 'Under Review' | 'Requested'>('All');
  const items = useMemo(
    () =>
      statusFilter === 'All'
        ? INITIAL_EVIDENCE
        : INITIAL_EVIDENCE.filter((e) => e.status === statusFilter),
    [statusFilter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECE9] bg-white p-4">
        <div className="flex w-fit items-center gap-1 rounded-xl bg-[#F3F6F4] p-1">
          {(['All', 'Approved', 'Under Review', 'Requested'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === s
                  ? 'bg-white text-[#141F1A] shadow-sm'
                  : 'text-[#52615A] hover:text-[#141F1A]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <span className="text-[13px] text-[#6C7B74] tabular-nums">
          {items.length} artifacts
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
        <div className="overflow-x-auto subtle-scroll">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Artifact ID</th>
                <th className="px-4 py-3">Document Title</th>
                <th className="px-4 py-3">Control</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Uploaded By</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {items.map((evd) => (
                <tr key={evd.id} className="hover:bg-[#F6FAF8]">
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] whitespace-nowrap">
                    {evd.id}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#141F1A]">
                    {evd.title}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[12.5px] text-[#52615A]">
                    {evd.controlCode}
                  </td>
                  <td className="px-4 py-3.5 text-[#52615A] whitespace-nowrap">
                    {evd.artifactType}
                  </td>
                  <td className="px-4 py-3.5 text-[#37463F] whitespace-nowrap">
                    {evd.uploadedBy}
                  </td>
                  <td
                    className={`px-4 py-3.5 font-semibold whitespace-nowrap ${
                      evd.status === 'Approved'
                        ? 'text-[#0C6842]'
                        : evd.status === 'Requested'
                        ? 'text-[#B54708]'
                        : 'text-[#394661]'
                    }`}
                  >
                    {evd.status}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap">
                    {evd.uploadedDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Issues & Actions ------------------------- */
export function IssuesActionsView({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [issues, setIssues] = useState<IssueActionItem[]>(INITIAL_ISSUES);

  const toggleResolve = (id: string) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const resolved = item.status === 'Resolved';
        const nextStatus: IssueActionItem['status'] = resolved ? 'Open' : 'Resolved';
        onNotify(`${item.id} marked ${nextStatus}`);
        return { ...item, status: nextStatus };
      }),
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
      <div className="overflow-x-auto subtle-scroll">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
              <th className="px-5 py-3">Issue ID</th>
              <th className="px-4 py-3">Action Item</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Due Date</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
            {issues.map((item) => (
              <tr key={item.id} className="hover:bg-[#F6FAF8]">
                <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] whitespace-nowrap">
                  {item.id}
                </td>
                <td className="px-4 py-3.5">
                  <p className={`font-medium ${item.status === 'Resolved' ? 'text-[#788780] line-through' : 'text-[#141F1A]'}`}>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6C7B74]">{item.source}</p>
                </td>
                <td className="px-4 py-3.5 text-[#37463F] whitespace-nowrap">
                  {item.owner}
                </td>
                <td
                  className={`px-4 py-3.5 font-semibold whitespace-nowrap ${
                    item.priority === 'High'
                      ? 'text-[#B42318]'
                      : item.priority === 'Medium'
                      ? 'text-[#B54708]'
                      : 'text-[#0C6842]'
                  }`}
                >
                  {item.priority}
                </td>
                <td
                  className={`px-4 py-3.5 font-medium whitespace-nowrap ${
                    item.status === 'Overdue'
                      ? 'text-[#B42318]'
                      : item.status === 'Resolved'
                      ? 'text-[#0C6842]'
                      : 'text-[#37463F]'
                  }`}
                >
                  {item.status}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap">
                  {item.dueDate}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleResolve(item.id)}
                    className={`rounded-lg px-3 py-1 text-[12px] font-medium transition-colors ${
                      item.status === 'Resolved'
                        ? 'border border-[#DCE4DF] text-[#52615A] hover:bg-[#F3F6F4]'
                        : 'bg-[#EAF6EF] text-[#0C6842] hover:bg-[#D7EEDF]'
                    }`}
                  >
                    {item.status === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------- Reports & Analytics ------------------------- */
export function ReportsAnalyticsView({
  risks,
  onNotify,
}: {
  risks: RiskItem[];
  onNotify: (msg: string) => void;
}) {
  const frameworks = [
    { name: 'SOC 2 Type II', coverage: 88, controls: '68 / 77 tested' },
    { name: 'ISO 27001:2022', coverage: 74, controls: '69 / 93 tested' },
    { name: 'GDPR Privacy Baseline', coverage: 92, controls: '35 / 38 tested' },
    { name: 'NIST CSF 2.0', coverage: 81, controls: '52 / 64 tested' },
  ];

  const handleExportCsv = () => {
    const header = 'ID,Title,Category,Owner,Severity,Treatment,DueDate,Control\n';
    const rows = risks
      .map(
        (r) =>
          `"${r.id}","${r.title.replace(/"/g, '""')}","${r.category}","${r.owner}","${r.severity}","${r.treatment}","${r.dueDate}","${r.linkedControl}"`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'opengrc-risk-register.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Exported opengrc-risk-register.csv');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7ECE9] bg-white p-5">
        <div>
          <h2 className="text-[17px] font-semibold text-[#141F1A]">
            Executive Risk & Framework Snapshot
          </h2>
          <p className="mt-0.5 text-[13px] text-[#6C7B74]">
            Download a CSV export of all {risks.length} prototype risk records currently loaded.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[#118253] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0C6842] whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" strokeWidth={2.2} />
          Export CSV
        </button>
      </div>

      <section className="rounded-2xl border border-[#E7ECE9] bg-white p-5">
        <h3 className="text-[16px] font-semibold text-[#141F1A]">
          Framework Readiness Coverage
        </h3>
        <div className="mt-5 space-y-5">
          {frameworks.map((fw) => (
            <div key={fw.name}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-medium text-[#141F1A]">
                  {fw.name}
                </span>
                <span className="font-mono text-[12.5px] text-[#52615A] tabular-nums">
                  {fw.controls} ·{' '}
                  <strong className="font-semibold text-[#0C6842]">
                    {fw.coverage}%
                  </strong>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                <div
                  className="h-full rounded-full bg-[#1CA063]"
                  style={{ width: `${fw.coverage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------- Team Management ------------------------- */
export function TeamManagementView() {
  const [query, setQuery] = useState('');
  const members = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_TEAM;
    return INITIAL_TEAM.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECE9] bg-white p-4">
        <label className="relative flex w-full items-center sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[#788780]"
            strokeWidth={1.9}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search team members or roles..."
            className="h-9 w-full rounded-xl border border-[#E5EAE7] bg-[#F7F9F8] pl-9 pr-3 text-[13px] text-[#141F1A] placeholder-[#788780] focus:border-[#118253] focus:bg-white focus:outline-none"
          />
        </label>
        <span className="text-[13px] text-[#6C7B74] tabular-nums">
          {members.length} members
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
        <div className="overflow-x-auto subtle-scroll">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Assigned Items</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-[#F6FAF8]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DCF2E5] text-[12px] font-bold text-[#0C6842]">
                        {member.initials}
                      </div>
                      <div>
                        <p className="font-medium text-[#141F1A]">{member.name}</p>
                        <p className="text-[12px] text-[#6C7B74]">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#2A3831] whitespace-nowrap">
                    {member.role}
                  </td>
                  <td className="px-4 py-3.5 text-[#52615A] whitespace-nowrap">
                    {member.department}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[#141F1A] tabular-nums">
                    {member.assignedItems}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-right font-semibold whitespace-nowrap ${
                      member.status === 'Active' ? 'text-[#0C6842]' : 'text-[#6C7B74]'
                    }`}
                  >
                    {member.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Project Types & Settings ------------------------- */
export function ProjectSettingsView({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [types, setTypes] = useState<ProjectTypeConfig[]>(INITIAL_PROJECT_TYPES);
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [autoEscalation, setAutoEscalation] = useState(true);

  const toggleEvidenceReq = (id: string) => {
    setTypes((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, requireEvidence: !t.requireEvidence } : t,
      ),
    );
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
        <div className="border-b border-[#ECEFED] px-5 py-4">
          <h2 className="text-[16.5px] font-semibold text-[#141F1A]">
            Project Type Templates
          </h2>
          <p className="mt-0.5 text-[13px] text-[#6C7B74]">
            Define default frameworks, SLA targets, and evidence requirements.
          </p>
        </div>

        <div className="overflow-x-auto subtle-scroll">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Project Type</th>
                <th className="px-4 py-3">Default Framework</th>
                <th className="px-4 py-3 text-right">SLA (Days)</th>
                <th className="px-4 py-3 text-right">Active</th>
                <th className="px-5 py-3 text-right">Evidence Required</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {types.map((pt) => (
                <tr key={pt.id} className="hover:bg-[#F6FAF8]">
                  <td className="px-5 py-3.5 font-medium text-[#141F1A]">
                    {pt.name}
                  </td>
                  <td className="px-4 py-3.5 text-[#52615A]">
                    {pt.defaultFramework}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[#141F1A] tabular-nums">
                    {pt.slaDays}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[#52615A] tabular-nums">
                    {pt.activeProjects}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleEvidenceReq(pt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors ${
                        pt.requireEvidence
                          ? 'bg-[#EAF6EF] text-[#0C6842]'
                          : 'bg-[#F2F4F3] text-[#5C6B64]'
                      }`}
                    >
                      {pt.requireEvidence && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      {pt.requireEvidence ? 'Required' : 'Optional'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7ECE9] bg-white p-5">
        <h2 className="text-[16.5px] font-semibold text-[#141F1A]">
          Workspace Preferences
        </h2>
        <div className="mt-4 divide-y divide-[#EEF2F0]">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[14px] font-medium text-[#141F1A]">
                Weekly compliance digest
              </p>
              <p className="text-[12.5px] text-[#6C7B74]">
                Send summary of upcoming audit tasks and open actions every Monday.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={digestEnabled}
              onClick={() => setDigestEnabled((v) => !v)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                digestEnabled ? 'bg-[#118253]' : 'bg-[#D0D9D4]'
              }`}
            >
              <span
                className={`block h-4.5 w-4.5 translate-y-0 rounded-full bg-white shadow transition-transform ${
                  digestEnabled ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[14px] font-medium text-[#141F1A]">
                Automatic overdue escalation
              </p>
              <p className="text-[12.5px] text-[#6C7B74]">
                Notify workspace administrators 48 hours after a high-severity SLA expires.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoEscalation}
              onClick={() => setAutoEscalation((v) => !v)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                autoEscalation ? 'bg-[#118253]' : 'bg-[#D0D9D4]'
              }`}
            >
              <span
                className={`block h-4.5 w-4.5 translate-y-0 rounded-full bg-white shadow transition-transform ${
                  autoEscalation ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onNotify('Workspace preferences saved')}
            className="rounded-xl bg-[#118253] px-5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0C6842]"
          >
            Save Preferences
          </button>
        </div>
      </section>
    </div>
  );
}

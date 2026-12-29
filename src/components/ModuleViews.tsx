import { useMemo, useState } from 'react';
import { Check, Download, Search } from 'lucide-react';
import {
  INITIAL_ISSUES,
  INITIAL_PROJECT_TYPES,
  INITIAL_TEAM,
} from '../data/mockData';
import type { IssueAccessMode } from '../config/roles';
import type {
  IssueActionItem,
  ProjectTypeConfig,
  RiskItem,
} from '../types/grc';
import { StatusBadge } from './ui/DesignSystem';
import type { BadgeTone } from './ui/DesignSystem';
import { downloadRiskCsv } from '../utils/risk';

/* ------------------------- Issues & Actions ------------------------- */
export function IssuesActionsView({
  issues: externalIssues,
  issueAccess,
  assignedIssueIds = [],
  onToggleIssueStatus,
  onNotify,
}: {
  issues?: IssueActionItem[];
  issueAccess: IssueAccessMode;
  assignedIssueIds?: string[];
  onToggleIssueStatus?: (id: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [localIssues, setLocalIssues] = useState<IssueActionItem[]>(INITIAL_ISSUES);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const issues = externalIssues ?? localIssues;

  const assignedSet = useMemo(() => new Set(assignedIssueIds), [assignedIssueIds]);
  const showActionColumn = issueAccess !== 'read-only';

  const canResolveItem = (id: string) => {
    if (issueAccess === 'manage') return true;
    if (issueAccess === 'assigned-only') return assignedSet.has(id);
    return false;
  };

  const toggleResolve = (id: string) => {
    if (!canResolveItem(id)) return;
    if (onToggleIssueStatus) {
      onToggleIssueStatus(id);
      return;
    }
    const target = issues.find((item) => item.id === id);
    if (!target) return;
    const nextStatus: IssueActionItem['status'] =
      target.status === 'Resolved' ? 'Open' : 'Resolved';
    setLocalIssues((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    onNotify(`${target.id} marked ${nextStatus}`);
  };

  const toggleReview = (id: string) => {
    if (issueAccess !== 'review') return;
    const isReviewed = reviewedIds.includes(id);
    setReviewedIds((prev) =>
      isReviewed ? prev.filter((item) => item !== id) : [...prev, id],
    );
    onNotify(
      isReviewed
        ? `${id} review flag cleared`
        : `${id} marked reviewed by auditor`,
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
              <th
                className={`${
                  showActionColumn ? 'px-4' : 'px-5'
                } py-3 text-right`}
              >
                Due Date
              </th>
              {showActionColumn && (
                <th className="px-5 py-3 text-right">
                  {issueAccess === 'review' ? 'Audit Review' : 'Action'}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
            {issues.map((item) => {
              const isReviewed = reviewedIds.includes(item.id);
              const isAssignedAction = canResolveItem(item.id);

              return (
                <tr key={item.id} className="hover:bg-[#F6FAF8]">
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p
                      className={`font-medium ${
                        item.status === 'Resolved'
                          ? 'text-[#788780] line-through'
                          : 'text-[#141F1A]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6C7B74]">
                      {item.source}
                    </p>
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
                  <td
                    className={`${
                      showActionColumn ? 'px-4' : 'px-5'
                    } py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap`}
                  >
                    {item.dueDate}
                  </td>
                  {showActionColumn && (
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {issueAccess === 'review' ? (
                        <button
                          type="button"
                          onClick={() => toggleReview(item.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[12px] font-medium transition-colors ${
                            isReviewed
                              ? 'bg-[#EAF6EF] text-[#0C6842] hover:bg-[#D7EEDF]'
                              : 'border border-[#DCE4DF] bg-white text-[#2A3831] hover:border-[#118253]/50 hover:bg-[#ECF7F1] hover:text-[#0C6842]'
                          }`}
                        >
                          {isReviewed && (
                            <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                          )}
                          {isReviewed ? 'Reviewed' : 'Mark Reviewed'}
                        </button>
                      ) : isAssignedAction ? (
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
                      ) : (
                        <span className="text-[12px] font-medium text-[#788780]">
                          Read-only
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------- Reports & Analytics ------------------------- */
export function ReportsAnalyticsView({
  risks,
  projectNameById,
  canExportRiskCsv,
  onNotify,
}: {
  risks: RiskItem[];
  projectNameById?: Map<string, string>;
  canExportRiskCsv: boolean;
  onNotify: (msg: string) => void;
}) {
  const frameworks = [
    { name: 'SOC 2 Type II', coverage: 88, controls: '68 / 77 tested' },
    { name: 'ISO 27001:2022', coverage: 74, controls: '69 / 93 tested' },
    { name: 'GDPR Privacy Baseline', coverage: 92, controls: '35 / 38 tested' },
    { name: 'NIST CSF 2.0', coverage: 81, controls: '52 / 64 tested' },
  ];

  const handleExportCsv = () => {
    if (!canExportRiskCsv) return;
    downloadRiskCsv(risks, projectNameById);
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
            {canExportRiskCsv
              ? `Download a CSV export of all ${risks.length} prototype risk records currently loaded.`
              : `Read-only framework snapshot across ${risks.length} prototype risk records.`}
          </p>
        </div>
        {canExportRiskCsv ? (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-[#118253] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0C6842] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" strokeWidth={2.2} />
            Export CSV
          </button>
        ) : (
          <span className="inline-flex items-center rounded-lg border border-[#E0E6E2] bg-[#F2F4F3] px-2.5 py-1 text-[12px] font-semibold text-[#4C5B54] whitespace-nowrap shrink-0">
            Read-only preview
          </span>
        )}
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

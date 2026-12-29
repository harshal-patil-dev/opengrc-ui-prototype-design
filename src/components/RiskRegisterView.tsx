import { useMemo, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import type { RiskItem, RiskSeverity, TreatmentStatus } from '../types/grc';
import {
  EmptyState,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  StatusBadge,
  TableCard,
} from './ui/DesignSystem';
import type { BadgeTone } from './ui/DesignSystem';

interface RiskRegisterViewProps {
  risks: RiskItem[];
  onOpenAddRisk: () => void;
  onUpdateTreatment: (id: string, treatment: TreatmentStatus) => void;
}

const SEVERITY_TONE: Record<RiskSeverity, BadgeTone> = {
  High: 'danger',
  Medium: 'warning',
  Low: 'success',
};

const TREATMENT_TONE: Record<TreatmentStatus, BadgeTone> = {
  'In Progress': 'indigo',
  Completed: 'success',
  Scheduled: 'info',
  'Not Started': 'neutral',
};

export function RiskRegisterView({
  risks,
  onOpenAddRisk,
  onUpdateTreatment,
}: RiskRegisterViewProps) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | RiskSeverity>('All');
  const [treatmentFilter, setTreatmentFilter] = useState<'All' | TreatmentStatus>('All');
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);

  const hasFilters =
    query.trim().length > 0 ||
    severityFilter !== 'All' ||
    treatmentFilter !== 'All';

  const resetFilters = () => {
    setQuery('');
    setSeverityFilter('All');
    setTreatmentFilter('All');
  };

  const filteredRisks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return risks.filter((r) => {
      if (severityFilter !== 'All' && r.severity !== severityFilter) return false;
      if (treatmentFilter !== 'All' && r.treatment !== treatmentFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q) ||
        r.linkedControl.toLowerCase().includes(q)
      );
    });
  }, [risks, query, severityFilter, treatmentFilter]);

  const selectedRisk = useMemo(
    () => risks.find((r) => r.id === selectedRiskId) ?? null,
    [risks, selectedRiskId],
  );

  return (
    <div className="space-y-4">
      <FilterBar
        hasActiveFilters={hasFilters}
        onReset={resetFilters}
      >
        <FilterSearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search risks, IDs, owners..."
        />
        <FilterSelect
          label="Severity"
          value={severityFilter}
          onChange={(v) => setSeverityFilter(v as 'All' | RiskSeverity)}
          options={[
            { value: 'All', label: 'All Severities' },
            { value: 'High', label: 'High Severity' },
            { value: 'Medium', label: 'Medium Severity' },
            { value: 'Low', label: 'Low Severity' },
          ]}
        />
        <FilterSelect
          label="Treatment Status"
          value={treatmentFilter}
          onChange={(v) => setTreatmentFilter(v as 'All' | TreatmentStatus)}
          options={[
            { value: 'All', label: 'All Statuses' },
            { value: 'In Progress', label: 'In Progress' },
            { value: 'Scheduled', label: 'Scheduled' },
            { value: 'Not Started', label: 'Not Started' },
            { value: 'Completed', label: 'Completed' },
          ]}
        />
      </FilterBar>

      <TableCard
        title="Risk Entries"
        subtitle={`${filteredRisks.length} of ${risks.length} shown`}
      >
        {filteredRisks.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="No matching risks found"
            description="Adjust your search term or reset active filters to view all recorded OpenGRC risks."
            actionLabel={hasFilters ? 'Reset Filters' : 'Add New Risk'}
            onAction={hasFilters ? resetFilters : onOpenAddRisk}
          />
        ) : (
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#F7F9F8] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Risk ID</th>
                <th className="px-4 py-3">Description & Category</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3 text-right">Score</th>
                <th className="px-4 py-3">Treatment Status</th>
                <th className="px-5 py-3 text-right">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {filteredRisks.map((risk) => (
                <tr
                  key={risk.id}
                  onClick={() => setSelectedRiskId(risk.id)}
                  className="cursor-pointer transition-colors hover:bg-[#F6FAF8]"
                >
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#118253] tabular-nums whitespace-nowrap">
                    {risk.id}
                  </td>
                  <td className="max-w-[360px] px-4 py-3.5">
                    <p className="truncate font-medium text-[#141F1A]">
                      {risk.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6C7B74]">
                      {risk.category}
                      <span className="mx-1.5 text-[#C1CCC6]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono">{risk.linkedControl}</span>
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-[#37463F] whitespace-nowrap">
                    {risk.owner}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge
                      label={risk.severity}
                      tone={SEVERITY_TONE[risk.severity]}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-[#141F1A] tabular-nums">
                    {risk.likelihood * risk.impact}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge
                      label={risk.treatment}
                      tone={TREATMENT_TONE[risk.treatment]}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap">
                    {risk.dueDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Risk Detail Slide-over Drawer */}
      {selectedRisk && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${selectedRisk.id}`}
        >
          <button
            type="button"
            className="fixed inset-0 bg-[#141F1A]/25 backdrop-blur-[1px]"
            onClick={() => setSelectedRiskId(null)}
            aria-label="Close detail drawer backdrop"
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5EAE7] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#ECEFED] pb-4">
              <div>
                <p className="font-mono text-[12.5px] font-semibold text-[#118253]">
                  {selectedRisk.id}
                </p>
                <h3 className="mt-1 text-[17px] font-semibold leading-snug text-[#141F1A]">
                  {selectedRisk.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRiskId(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52615A] hover:bg-[#F3F6F4]"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" strokeWidth={1.85} />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5 overflow-y-auto subtle-scroll">
              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <div>
                  <p className="text-[#6C7B74]">Category</p>
                  <p className="mt-0.5 font-medium text-[#141F1A]">
                    {selectedRisk.category}
                  </p>
                </div>
                <div>
                  <p className="text-[#6C7B74]">Owner</p>
                  <p className="mt-0.5 font-medium text-[#141F1A]">
                    {selectedRisk.owner}
                  </p>
                </div>
                <div>
                  <p className="text-[#6C7B74]">Severity</p>
                  <div className="mt-1 flex items-center gap-2">
                    <StatusBadge
                      label={selectedRisk.severity}
                      tone={SEVERITY_TONE[selectedRisk.severity]}
                    />
                    <span className="font-mono text-[12px] text-[#52615A] tabular-nums">
                      {selectedRisk.likelihood * selectedRisk.impact}/25
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[#6C7B74]">Linked control</p>
                  <p className="mt-0.5 font-mono font-medium text-[#141F1A]">
                    {selectedRisk.linkedControl}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[13px] text-[#6C7B74]">Mitigation plan</p>
                <p className="mt-1.5 rounded-xl bg-[#F6F8F7] p-3.5 text-[13.5px] leading-relaxed text-[#2A3831]">
                  {selectedRisk.mitigation}
                </p>
              </div>

              <div>
                <label
                  htmlFor="drawer-treatment"
                  className="mb-1.5 block text-[13px] font-medium text-[#2A3831]"
                >
                  Update treatment status
                </label>
                <select
                  id="drawer-treatment"
                  value={selectedRisk.treatment}
                  onChange={(e) =>
                    onUpdateTreatment(
                      selectedRisk.id,
                      e.target.value as TreatmentStatus,
                    )
                  }
                  className="h-10 w-full rounded-xl border border-[#DFE6E2] bg-white px-3 text-[13.5px] text-[#141F1A] focus:border-[#118253] focus:outline-none"
                >
                  <option>In Progress</option>
                  <option>Scheduled</option>
                  <option>Not Started</option>
                  <option>Completed</option>
                </select>
              </div>
            </div>

            <div className="border-t border-[#ECEFED] pt-4 text-right">
              <button
                type="button"
                onClick={() => setSelectedRiskId(null)}
                className="rounded-xl bg-[#118253] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0C6842]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

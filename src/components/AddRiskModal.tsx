import { useState } from 'react';
import { X } from 'lucide-react';
import type { RiskItem, RiskSeverity, TreatmentStatus } from '../types/grc';
import { FormField, INPUT_CLASS, SELECT_CLASS } from './ui/DesignSystem';

interface AddRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRisk: (risk: RiskItem) => void;
  nextSequenceNumber: number;
}

export function AddRiskModal({
  isOpen,
  onClose,
  onCreateRisk,
  nextSequenceNumber,
}: AddRiskModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Access Control');
  const [owner, setOwner] = useState('Elena Vance');
  const [severity, setSeverity] = useState<RiskSeverity>('Medium');
  const [treatment, setTreatment] = useState<TreatmentStatus>('In Progress');
  const [dueDate, setDueDate] = useState('2027-02-20');
  const [linkedControl, setLinkedControl] = useState('AC-04');
  const [mitigation, setMitigation] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (title.trim().length < 5) {
      setError('Please enter a concise risk description (at least 5 characters).');
      return;
    }

    const scoreMap: Record<RiskSeverity, { l: number; i: number }> = {
      High: { l: 4, i: 4 },
      Medium: { l: 3, i: 3 },
      Low: { l: 2, i: 2 },
    };

    const newRisk: RiskItem = {
      id: `RSK-${nextSequenceNumber}`,
      title: title.trim(),
      category,
      owner,
      severity,
      likelihood: scoreMap[severity].l,
      impact: scoreMap[severity].i,
      treatment,
      dueDate,
      linkedControl: linkedControl.trim() || 'AC-04',
      mitigation:
        mitigation.trim() ||
        'Initial triage logged; awaiting control owner mitigation plan.',
    };

    onCreateRisk(newRisk);
    setTitle('');
    setMitigation('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-risk-title"
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-[#141F1A]/35 backdrop-blur-[1px]"
        aria-label="Close modal backdrop"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E5EAE7] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-risk-title"
              className="text-[19px] font-semibold tracking-[-0.015em] text-[#141F1A]"
            >
              Add New Risk
            </h2>
            <p className="mt-1 text-[13px] text-[#65756E]">
              Record a prototype risk entry to update your Risk Register and dashboard counts.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52615A] hover:bg-[#F3F6F4] hover:text-[#141F1A]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" strokeWidth={1.85} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <FormField id="risk-title-input" label="Risk title" error={error}>
            <input
              id="risk-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Unencrypted backup volume in staging environment"
              className={INPUT_CLASS}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="risk-category" label="Category">
              <select
                id="risk-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={SELECT_CLASS}
              >
                <option>Access Control</option>
                <option>Third-Party Risk</option>
                <option>Privacy & GDPR</option>
                <option>Infrastructure</option>
                <option>Data Governance</option>
                <option>Change Management</option>
              </select>
            </FormField>

            <FormField id="risk-owner" label="Owner">
              <select
                id="risk-owner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className={SELECT_CLASS}
              >
                <option>Elena Vance</option>
                <option>Nadia Okafor</option>
                <option>David Park</option>
                <option>Hannah Lindqvist</option>
                <option>Marcus Chen</option>
                <option>Priya Nair</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField id="risk-severity" label="Severity">
              <select
                id="risk-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as RiskSeverity)}
                className={SELECT_CLASS}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </FormField>

            <FormField id="risk-treatment" label="Treatment">
              <select
                id="risk-treatment"
                value={treatment}
                onChange={(e) => setTreatment(e.target.value as TreatmentStatus)}
                className={SELECT_CLASS}
              >
                <option>In Progress</option>
                <option>Scheduled</option>
                <option>Not Started</option>
                <option>Completed</option>
              </select>
            </FormField>

            <FormField id="risk-control" label="Linked control">
              <input
                id="risk-control"
                type="text"
                value={linkedControl}
                onChange={(e) => setLinkedControl(e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="risk-due-date" label="Target due date">
              <input
                id="risk-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </FormField>
          </div>

          <FormField id="risk-mitigation" label="Mitigation summary">
            <textarea
              id="risk-mitigation"
              rows={2}
              value={mitigation}
              onChange={(e) => setMitigation(e.target.value)}
              placeholder="Outline planned remediation actions or compensating controls..."
              className="w-full rounded-xl border border-[#DFE6E2] bg-[#FAFBFB] px-3.5 py-2.5 text-[13.5px] text-[#141F1A] placeholder-[#8A9791] transition-colors focus:border-[#118253] focus:bg-white focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-[13.5px] font-medium text-[#52615A] transition-colors hover:bg-[#F3F6F4] hover:text-[#141F1A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#118253] px-5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0C6842]"
            >
              Save Risk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

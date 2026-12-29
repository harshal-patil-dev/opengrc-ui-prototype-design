import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { ProjectItem, RiskItem, RiskSeverity, TreatmentStatus } from '../types/grc';
import {
  IMPACT_LABELS,
  LIKELIHOOD_LABELS,
  RISK_CATEGORIES,
  RISK_OWNERS,
  calculateRiskScore,
  getRiskSeverityFromScore,
} from '../utils/risk';
import {
  FormField,
  INPUT_CLASS,
  SELECT_CLASS,
  StatusBadge,
} from './ui/DesignSystem';
import type { BadgeTone } from './ui/DesignSystem';

interface AddRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRisk: (risk: RiskItem) => void;
  nextSequenceNumber: number;
  availableProjects: ProjectItem[];
}

const DEFAULT_DUE_DATE = '2027-02-20';
const DEFAULT_CONTROL = 'AC-04';

const SEVERITY_TONE: Record<RiskSeverity, BadgeTone> = {
  High: 'danger',
  Medium: 'warning',
  Low: 'success',
};

interface FormErrors {
  title?: string;
  projectId?: string;
  dueDate?: string;
}

export function AddRiskModal({
  isOpen,
  onClose,
  onCreateRisk,
  nextSequenceNumber,
  availableProjects,
}: AddRiskModalProps) {
  const defaultProjectId = availableProjects[0]?.id ?? '';

  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [category, setCategory] = useState<string>(RISK_CATEGORIES[0]);
  const [owner, setOwner] = useState<string>(RISK_OWNERS[0]);
  const [likelihood, setLikelihood] = useState<number>(3);
  const [impact, setImpact] = useState<number>(3);
  const [treatment, setTreatment] = useState<TreatmentStatus>('In Progress');
  const [dueDate, setDueDate] = useState(DEFAULT_DUE_DATE);
  const [linkedControl, setLinkedControl] = useState(DEFAULT_CONTROL);
  const [mitigation, setMitigation] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const resetForm = useCallback(() => {
    setTitle('');
    setProjectId(availableProjects[0]?.id ?? '');
    setCategory(RISK_CATEGORIES[0]);
    setOwner(RISK_OWNERS[0]);
    setLikelihood(3);
    setImpact(3);
    setTreatment('In Progress');
    setDueDate(DEFAULT_DUE_DATE);
    setLinkedControl(DEFAULT_CONTROL);
    setMitigation('');
    setErrors({});
  }, [availableProjects]);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  // Reset draft values whenever the modal closes or the role's project scope changes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    } else if (!availableProjects.some((p) => p.id === projectId)) {
      setProjectId(availableProjects[0]?.id ?? '');
    }
  }, [availableProjects, isOpen, projectId, resetForm]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, handleClose]);

  const computedScore = useMemo(
    () => calculateRiskScore(likelihood, impact),
    [likelihood, impact],
  );
  const computedSeverity = useMemo(
    () => getRiskSeverityFromScore(computedScore),
    [computedScore],
  );

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (title.trim().length < 5) {
      nextErrors.title = 'Enter a concise risk description (at least 5 characters).';
    }
    if (!projectId || !availableProjects.some((p) => p.id === projectId)) {
      nextErrors.projectId = 'Select an assigned project for this risk.';
    }
    if (!dueDate.trim()) {
      nextErrors.dueDate = 'Target due date is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const newRisk: RiskItem = {
      id: `RSK-${nextSequenceNumber}`,
      projectId,
      title: title.trim(),
      category,
      owner,
      severity: computedSeverity,
      likelihood,
      impact,
      treatment,
      dueDate: dueDate.trim(),
      linkedControl: linkedControl.trim() || DEFAULT_CONTROL,
      mitigation:
        mitigation.trim() ||
        'Initial triage logged; awaiting control owner mitigation plan.',
    };

    onCreateRisk(newRisk);
    resetForm();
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
        onClick={handleClose}
        className="fixed inset-0 bg-[#141F1A]/35 backdrop-blur-[1px]"
        aria-label="Close modal backdrop"
      />

      <form
        noValidate
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white shadow-xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E5EAE7] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="add-risk-title"
              className="text-[18px] font-semibold tracking-[-0.015em] text-[#141F1A]"
            >
              Add New Risk
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#65756E]">
              Record a prototype risk entry. Inherent severity updates automatically from Likelihood × Impact.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52615A] transition-colors hover:bg-[#F3F6F4] hover:text-[#141F1A] focus-visible:outline-2 focus-visible:outline-[#118253]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" strokeWidth={1.85} />
          </button>
        </div>

        <div className="subtle-scroll flex-1 space-y-3.5 overflow-y-auto px-5 py-4 sm:px-6">
          <FormField id="risk-title-input" label="Risk title" error={errors.title}>
            <input
              id="risk-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g. Unencrypted backup volume in staging environment"
              className={INPUT_CLASS}
            />
          </FormField>

          <FormField id="risk-project" label="Project" error={errors.projectId}>
            <select
              id="risk-project"
              required
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                if (errors.projectId) {
                  setErrors((prev) => ({ ...prev, projectId: undefined }));
                }
              }}
              className={SELECT_CLASS}
            >
              {availableProjects.length === 0 ? (
                <option value="">No assigned projects available</option>
              ) : (
                availableProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.id} · {project.name}
                  </option>
                ))
              )}
            </select>
          </FormField>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <FormField id="risk-category" label="Category">
              <select
                id="risk-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={SELECT_CLASS}
              >
                {RISK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="risk-owner" label="Owner">
              <select
                id="risk-owner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className={SELECT_CLASS}
              >
                {RISK_OWNERS.map((person) => (
                  <option key={person} value={person}>
                    {person}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="rounded-xl border border-[#ECEFED] bg-[#FAFBFB] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#52615A]">
                Inherent Risk Rating
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] font-semibold text-[#141F1A] tabular-nums">
                  L{likelihood} × I{impact} = {computedScore}/25
                </span>
                <StatusBadge
                  label={computedSeverity}
                  tone={SEVERITY_TONE[computedSeverity]}
                />
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="risk-likelihood" label="Likelihood (1–5)">
                <select
                  id="risk-likelihood"
                  value={likelihood}
                  onChange={(e) => setLikelihood(Number(e.target.value))}
                  className={`${SELECT_CLASS} bg-white`}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {LIKELIHOOD_LABELS[value]}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="risk-impact" label="Impact (1–5)">
                <select
                  id="risk-impact"
                  value={impact}
                  onChange={(e) => setImpact(Number(e.target.value))}
                  className={`${SELECT_CLASS} bg-white`}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {IMPACT_LABELS[value]}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <p className="mt-2 text-[11px] text-[#6C7B74]">
              Thresholds: High 15–25 · Medium 9–14 · Low 1–8 (aligned with Risk Assessment matrix).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <FormField id="risk-treatment" label="Treatment">
              <select
                id="risk-treatment"
                value={treatment}
                onChange={(e) => setTreatment(e.target.value as TreatmentStatus)}
                className={SELECT_CLASS}
              >
                <option value="In Progress">In Progress</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Not Started">Not Started</option>
                <option value="Completed">Completed</option>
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

            <FormField
              id="risk-due-date"
              label="Target due date"
              error={errors.dueDate}
            >
              <input
                id="risk-due-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) {
                    setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }
                }}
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
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E5EAE7] bg-[#FAFBFB] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl px-4 py-2 text-[13.5px] font-medium text-[#52615A] transition-colors hover:bg-[#EDF2EF] hover:text-[#141F1A] focus-visible:outline-2 focus-visible:outline-[#118253]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={availableProjects.length === 0}
            className="rounded-xl bg-[#118253] px-5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0C6842] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118253] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save Risk
          </button>
        </div>
      </form>
    </div>
  );
}

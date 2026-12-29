import type { ProjectItem, RiskItem, RiskSeverity } from '../types/grc';

/**
 * Shared prototype reference date used for deterministic overdue calculations.
 */
export const PROTOTYPE_TODAY_ISO = '2026-12-29';

export const RISK_CATEGORIES: readonly string[] = [
  'Access Control',
  'Change Management',
  'Data Governance',
  'Human Resources',
  'Infrastructure',
  'Legal & Compliance',
  'Privacy & GDPR',
  'Resilience',
  'Third-Party Risk',
] as const;

export const RISK_OWNERS: readonly string[] = [
  'Elena Vance',
  'Nadia Okafor',
  'Hannah Lindqvist',
  'David Park',
  'Marcus Chen',
  'Priya Nair',
  'Thomas Alvarez',
  'Sofia Morales',
] as const;

export const LIKELIHOOD_LABELS: Record<number, string> = {
  1: '1 — Rare',
  2: '2 — Unlikely',
  3: '3 — Possible',
  4: '4 — Likely',
  5: '5 — Almost Certain',
};

export const IMPACT_LABELS: Record<number, string> = {
  1: '1 — Negligible',
  2: '2 — Minor',
  3: '3 — Moderate',
  4: '4 — Major',
  5: '5 — Severe',
};

export function calculateRiskScore(likelihood: number, impact: number): number {
  return likelihood * impact;
}

/**
 * Canonical inherent risk severity thresholds shared across Risk Register,
 * Add Risk Modal, and Risk Assessment (5×5 matrix).
 */
export function getRiskSeverityFromScore(score: number): RiskSeverity {
  if (score >= 15) return 'High';
  if (score >= 9) return 'Medium';
  return 'Low';
}

export function isRiskOverdue(
  risk: RiskItem,
  referenceDate: string = PROTOTYPE_TODAY_ISO,
): boolean {
  if (risk.treatment === 'Completed' || !risk.dueDate) return false;
  return risk.dueDate < referenceDate;
}

export function formatShortDate(iso?: string): string {
  if (!iso) return 'Not set';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function filterRisksByScope(
  risks: RiskItem[],
  visibleRiskIds: 'all' | 'by-project' | string[],
  visibleProjectIds: 'all' | string[],
): RiskItem[] {
  if (visibleRiskIds === 'all') return risks;
  if (visibleRiskIds === 'by-project') {
    if (visibleProjectIds === 'all') return risks;
    const allowedProjects = new Set(visibleProjectIds);
    return risks.filter((r) => allowedProjects.has(r.projectId));
  }
  const allowedRisks = new Set(visibleRiskIds);
  return risks.filter((r) => allowedRisks.has(r.id));
}

export function buildProjectNameMap(
  projects: ProjectItem[],
): Map<string, string> {
  const map = new Map<string, string>();
  projects.forEach((p) => {
    map.set(p.id, p.name);
  });
  return map;
}

function escapeCsvCell(value: string | number | undefined): string {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula prefixes in exported CSV cells
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildRiskCsv(
  risks: RiskItem[],
  projectNameById?: Map<string, string>,
): string {
  const header = [
    'ID',
    'ProjectID',
    'Project',
    'Title',
    'Category',
    'Owner',
    'Likelihood',
    'Impact',
    'InherentScore',
    'Severity',
    'Treatment',
    'DueDate',
    'LinkedControl',
    'Mitigation',
  ].join(',');

  const rows = risks.map((r) => {
    const score = calculateRiskScore(r.likelihood, r.impact);
    const projectName = projectNameById?.get(r.projectId) ?? '';
    return [
      r.id,
      r.projectId,
      projectName,
      r.title,
      r.category,
      r.owner,
      r.likelihood,
      r.impact,
      score,
      r.severity,
      r.treatment,
      r.dueDate,
      r.linkedControl,
      r.mitigation,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}

export function downloadRiskCsv(
  risks: RiskItem[],
  projectNameById?: Map<string, string>,
  filename = 'opengrc-risk-register.csv',
): void {
  const csv = buildRiskCsv(risks, projectNameById);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

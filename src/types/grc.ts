export type PreviewRole =
  | 'admin'
  | 'project_manager'
  | 'auditor'
  | 'viewer'
  | 'business_user';

export type NavItemId =
  | 'dashboard'
  | 'projects'
  | 'my-tasks'
  | 'risk-register'
  | 'risk-assessment'
  | 'controls'
  | 'control-testing'
  | 'evidence'
  | 'issues-actions'
  | 'reports-analytics'
  | 'team-management'
  | 'project-settings';

export type NavSectionId = 'workspace' | 'administration';

export interface NavItemConfig {
  id: NavItemId;
  label: string;
  section: NavSectionId;
  description: string;
}

export const NAV_SECTIONS: { id: NavSectionId; label: string }[] = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'administration', label: 'Administration' },
];

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    section: 'workspace',
    description: 'Executive governance overview and risk posture metrics',
  },
  {
    id: 'projects',
    label: 'Projects',
    section: 'workspace',
    description: 'Active audit programs, readiness sprints, and compliance initiatives',
  },
  {
    id: 'my-tasks',
    label: 'My Assigned Tasks',
    section: 'workspace',
    description: 'Open compliance tasks and evidence submissions assigned to you',
  },
  {
    id: 'risk-register',
    label: 'Risk Register',
    section: 'workspace',
    description: 'Centralized inventory of identified organizational and operational risks',
  },
  {
    id: 'risk-assessment',
    label: 'Risk Assessment',
    section: 'workspace',
    description: 'Likelihood and impact scoring matrix across active risk items',
  },
  {
    id: 'controls',
    label: 'Controls',
    section: 'workspace',
    description: 'Mapped security, privacy, and financial governance control library',
  },
  {
    id: 'control-testing',
    label: 'Control Testing',
    section: 'workspace',
    description: 'Recurring validation cycles, sampling results, and sign-off status',
  },
  {
    id: 'evidence',
    label: 'Evidence',
    section: 'workspace',
    description: 'Collected artifacts, policy attestations, and audit verification files',
  },
  {
    id: 'issues-actions',
    label: 'Issues & Actions',
    section: 'workspace',
    description: 'Remediation backlog, corrective action plans, and owner deadlines',
  },
  {
    id: 'reports-analytics',
    label: 'Reports & Analytics',
    section: 'workspace',
    description: 'Framework readiness summaries and exportable governance reports',
  },
  {
    id: 'team-management',
    label: 'Team Management',
    section: 'administration',
    description: 'Directory of compliance leads, control owners, and reviewer permissions',
  },
  {
    id: 'project-settings',
    label: 'Project Types & Settings',
    section: 'administration',
    description: 'Configure audit frameworks, workflow templates, and SLA thresholds',
  },
];

export type RiskSeverity = 'High' | 'Medium' | 'Low';
export type TreatmentStatus = 'In Progress' | 'Completed' | 'Not Started' | 'Scheduled';

export interface RiskItem {
  id: string;
  projectId: string;
  title: string;
  category: string;
  owner: string;
  severity: RiskSeverity;
  likelihood: number; // 1–5 (inherent)
  impact: number; // 1–5 (inherent)
  treatment: TreatmentStatus;
  dueDate: string;
  mitigation: string;
  linkedControl: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  framework: string;
  type: 'Audit Readiness' | 'Continuous Monitoring' | 'Vendor Review' | 'Regulatory';
  owner: string;
  progress: number;
  status: 'Active' | 'In Review' | 'Completed';
  startDate?: string;
  targetDate: string;
  completedDate?: string;
  controlsCount: number;
  description?: string;
  objectives?: string[];
  illustrativeSummary?: {
    risks: number;
    controlTests: number;
    evidence: number;
    openIssues: number;
  };
}

export type ControlEffectiveness =
  | 'Effective'
  | 'Partially Effective'
  | 'Ineffective'
  | 'Pending Review';

export type ControlFrequency =
  | 'Continuous'
  | 'Monthly'
  | 'Quarterly'
  | 'Semi-Annual'
  | 'Annual';

export type ControlType = 'Preventive' | 'Detective' | 'Corrective';

export interface ControlItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  domain: string;
  frameworks: string;
  projectIds: string[];
  controlType: ControlType;
  owner: string;
  frequency: ControlFrequency;
  effectiveness: ControlEffectiveness;
  lastTested: string;
}

export type ControlTestResult =
  | 'Pass'
  | 'Fail'
  | 'Partial'
  | 'In Review'
  | 'Not Tested';

export interface ControlTestItem {
  id: string;
  controlId: string;
  controlCode: string;
  controlName: string;
  projectIds: string[];
  cycle: string;
  testingRound: number;
  tester: string;
  reviewer?: string;
  sampleSize: number;
  sampleDetails?: string;
  result: ControlTestResult;
  testedDate?: string;
  reviewedDate?: string;
  notes?: string;
  exceptionSummary?: string;
  evidenceIds: string[];
}

export type EvidenceArtifactType =
  | 'Policy PDF'
  | 'System Export'
  | 'Access Log'
  | 'Attestation'
  | 'Screenshot';

export type EvidenceStatus =
  | 'Pending'
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Rejected';

export interface EvidenceItem {
  id: string;
  title: string;
  controlId: string;
  controlCode: string;
  projectIds: string[];
  artifactType: EvidenceArtifactType;
  uploadedBy?: string;
  uploadedDate?: string;
  requestedBy?: string;
  requestedDate?: string;
  dueDate?: string;
  fileName?: string;
  fileSize?: string;
  submissionNote?: string;
  reviewedBy?: string;
  reviewedDate?: string;
  reviewNote?: string;
  status: EvidenceStatus;
}

export interface AssignedTaskItem {
  id: string;
  referenceCode: string;
  title: string;
  relatedProject: string;
  controlId?: string;
  controlCode: string;
  evidenceId?: string;
  taskType: 'Evidence Submission' | 'Action Item' | 'Evidence Review';
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Under Review' | 'Submitted';
}

export interface IssueActionItem {
  id: string;
  title: string;
  source: string;
  owner: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Overdue' | 'Resolved';
  dueDate: string;
}

export interface TeamMemberItem {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: 'Administrator' | 'GRC Manager' | 'Control Owner' | 'Auditor';
  department: string;
  assignedItems: number;
  status: 'Active' | 'Invited';
}

export interface ProjectTypeConfig {
  id: string;
  name: string;
  defaultFramework: string;
  slaDays: number;
  requireEvidence: boolean;
  activeProjects: number;
}

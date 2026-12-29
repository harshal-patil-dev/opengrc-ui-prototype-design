import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Settings,
  Upload,
} from 'lucide-react';
import { AddControlModal } from './components/AddControlModal';
import { AddRiskModal } from './components/AddRiskModal';
import { ControlsView } from './components/ControlsView';
import { ControlTestingView } from './components/ControlTestingView';
import {
  CreateProjectDemoModal,
  RecordFindingDemoModal,
} from './components/DashboardDemoModals';
import { DashboardView } from './components/DashboardView';
import { EvidenceView } from './components/EvidenceView';
import {
  IssuesActionsView,
  ProjectSettingsView,
  ReportsAnalyticsView,
  TeamManagementView,
} from './components/ModuleViews';
import { MyAssignedTasksView } from './components/MyAssignedTasksView';
import { ProfileRoleMenu } from './components/ProfileRoleMenu';
import { ProjectsView } from './components/ProjectsView';
import { RiskAssessmentView } from './components/RiskAssessmentView';
import { RiskRegisterView } from './components/RiskRegisterView';
import { RoleDashboardView } from './components/RoleDashboardView';
import { Sidebar } from './components/Sidebar';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  ToastBanner,
} from './components/ui/DesignSystem';
import type { ActionMenuItem, ToastTone } from './components/ui/DesignSystem';
import { ROLE_CONFIGS, ROLE_ORDER } from './config/roles';
import {
  INITIAL_ASSIGNED_TASKS,
  INITIAL_CONTROLS,
  INITIAL_CONTROL_TESTS,
  INITIAL_EVIDENCE,
  INITIAL_ISSUES,
  INITIAL_PROJECTS,
  INITIAL_RISKS,
} from './data/mockData';
import { NAV_ITEMS, NAV_SECTIONS } from './types/grc';
import type {
  AssignedTaskItem,
  ControlEffectiveness,
  ControlItem,
  ControlTestItem,
  ControlTestResult,
  EvidenceItem,
  IssueActionItem,
  NavItemId,
  PreviewRole,
  ProjectItem,
  RiskItem,
  TreatmentStatus,
} from './types/grc';
import { filterControlsByScope } from './utils/control';
import {
  PROTOTYPE_TODAY_ISO,
  buildProjectNameMap,
  downloadRiskCsv,
  filterRisksByScope,
} from './utils/risk';
import {
  COMPLETED_TEST_RESULTS,
  canTransitionEvidenceStatus,
  filterControlTestsByScope,
  filterEvidenceByScope,
  isRecordInProjectScope,
  mapTestResultToEffectiveness,
} from './utils/testing';

const ACTOR_NAME_BY_ROLE: Record<PreviewRole, string> = {
  admin: 'Elena Vance',
  project_manager: 'Hannah Lindqvist',
  auditor: 'Claire Dubois',
  viewer: 'Executive Viewer',
  business_user: 'Business Contributor',
};

const SIDEBAR_STORAGE_KEY = 'opengrc_sidebar_collapsed';
const ROLE_STORAGE_KEY = 'opengrc_preview_role';

function readInitialRole(): PreviewRole {
  try {
    const stored = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (stored && ROLE_ORDER.includes(stored as PreviewRole)) {
      return stored as PreviewRole;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'admin';
}

export default function App() {
  const [previewRole, setPreviewRole] = useState<PreviewRole>(readInitialRole);
  const [activeView, setActiveView] = useState<NavItemId>('dashboard');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [risks, setRisks] = useState<RiskItem[]>(INITIAL_RISKS);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [controls, setControls] = useState<ControlItem[]>(INITIAL_CONTROLS);
  const [controlTests, setControlTests] =
    useState<ControlTestItem[]>(INITIAL_CONTROL_TESTS);
  const [evidence, setEvidence] = useState<EvidenceItem[]>(INITIAL_EVIDENCE);
  const [assignedTasks, setAssignedTasks] =
    useState<AssignedTaskItem[]>(INITIAL_ASSIGNED_TASKS);
  const [issues, setIssues] = useState<IssueActionItem[]>(INITIAL_ISSUES);
  const [createdByPmIds, setCreatedByPmIds] = useState<string[]>([]);
  const [isAddRiskOpen, setIsAddRiskOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isControlModalOpen, setIsControlModalOpen] = useState(false);
  const [editingControl, setEditingControl] = useState<ControlItem | null>(null);
  const [isCreateTestOpen, setIsCreateTestOpen] = useState(false);
  const [isUploadEvidenceOpen, setIsUploadEvidenceOpen] = useState(false);
  const [preselectedEvidenceSubmitId, setPreselectedEvidenceSubmitId] =
    useState<string | null>(null);
  const [isRecordFindingOpen, setIsRecordFindingOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(
    null,
  );

  const roleConfig = ROLE_CONFIGS[previewRole];
  const currentActorName = ACTOR_NAME_BY_ROLE[previewRole];

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
    } catch {
      // Ignore storage restrictions
    }
  }, [isCollapsed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, previewRole);
    } catch {
      // Ignore storage restrictions
    }
  }, [previewRole]);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      setToast({ message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSelectRole = useCallback(
    (nextRole: PreviewRole) => {
      if (nextRole === previewRole) return;
      const nextConfig = ROLE_CONFIGS[nextRole];
      setPreviewRole(nextRole);
      setIsAddRiskOpen(false);
      setIsProjectModalOpen(false);
      setEditingProject(null);
      setIsControlModalOpen(false);
      setEditingControl(null);
      setIsCreateTestOpen(false);
      setIsUploadEvidenceOpen(false);
      setPreselectedEvidenceSubmitId(null);
      setIsRecordFindingOpen(false);

      const allowedIds = new Set(nextConfig.navigation.map((n) => n.id));
      if (!allowedIds.has(activeView)) {
        setActiveView('dashboard');
      }

      showToast(`Switched role to ${nextConfig.label}`, 'info');
    },
    [activeView, previewRole, showToast],
  );

  const allowedViewIds = useMemo(
    () => new Set(roleConfig.navigation.map((entry) => entry.id)),
    [roleConfig.navigation],
  );

  const activeNavEntry = useMemo(
    () =>
      roleConfig.navigation.find((entry) => entry.id === activeView) ??
      roleConfig.navigation[0],
    [roleConfig.navigation, activeView],
  );

  const currentNavBase = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0],
    [activeView],
  );

  const currentTitle = activeNavEntry?.label ?? currentNavBase.label;

  const currentSection = useMemo(
    () =>
      NAV_SECTIONS.find(
        (sec) => sec.id === (activeNavEntry?.section ?? currentNavBase.section),
      )?.label ?? 'Workspace',
    [activeNavEntry, currentNavBase],
  );

  const nextSequenceNumber = useMemo(() => {
    const nums = risks
      .map((r) => parseInt(r.id.replace('RSK-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 1042) + 1;
  }, [risks]);

  const nextProjectSequenceNumber = useMemo(() => {
    const nums = projects
      .map((p) => parseInt(p.id.replace('PRJ-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 205) + 1;
  }, [projects]);

  const nextControlSequenceNumber = useMemo(() => {
    const nums = controls
      .map((c) => parseInt(c.id.replace('CTL-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 10) + 1;
  }, [controls]);

  const nextTestSequenceNumber = useMemo(() => {
    const nums = controlTests
      .map((t) => parseInt(t.id.replace('TST-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 510) + 1;
  }, [controlTests]);

  const nextEvidenceSequenceNumber = useMemo(() => {
    const nums = evidence
      .map((e) => parseInt(e.id.replace('EVD-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 810) + 1;
  }, [evidence]);

  const nextIssueSequenceNumber = useMemo(() => {
    const nums = issues
      .map((i) => parseInt(i.id.replace('ISS-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 311) + 1;
  }, [issues]);

  const effectiveVisibleProjectIds = useMemo<'all' | string[]>(() => {
    if (roleConfig.visibleProjectIds === 'all') return 'all';
    if (previewRole === 'project_manager' && createdByPmIds.length > 0) {
      return [...roleConfig.visibleProjectIds, ...createdByPmIds];
    }
    return roleConfig.visibleProjectIds;
  }, [createdByPmIds, previewRole, roleConfig.visibleProjectIds]);

  const projectNameById = useMemo(
    () => buildProjectNameMap(projects),
    [projects],
  );

  const scopedProjectsForRole = useMemo(() => {
    if (effectiveVisibleProjectIds === 'all') return projects;
    const allowed = new Set(effectiveVisibleProjectIds);
    return projects.filter((p) => allowed.has(p.id));
  }, [effectiveVisibleProjectIds, projects]);

  const scopedRisks = useMemo(
    () =>
      filterRisksByScope(
        risks,
        roleConfig.visibleRiskIds,
        effectiveVisibleProjectIds,
      ),
    [risks, roleConfig.visibleRiskIds, effectiveVisibleProjectIds],
  );

  const scopedControls = useMemo(
    () =>
      filterControlsByScope(
        controls,
        roleConfig.visibleControlCodes,
        effectiveVisibleProjectIds,
      ),
    [controls, roleConfig.visibleControlCodes, effectiveVisibleProjectIds],
  );

  const scopedControlTests = useMemo(
    () =>
      filterControlTestsByScope(
        controlTests,
        controls,
        roleConfig.visibleControlTestIds,
        effectiveVisibleProjectIds,
      ),
    [
      controlTests,
      controls,
      roleConfig.visibleControlTestIds,
      effectiveVisibleProjectIds,
    ],
  );

  const scopedEvidence = useMemo(
    () =>
      filterEvidenceByScope(
        evidence,
        controls,
        roleConfig.visibleEvidenceIds,
        effectiveVisibleProjectIds,
      ),
    [
      evidence,
      controls,
      roleConfig.visibleEvidenceIds,
      effectiveVisibleProjectIds,
    ],
  );

  const existingControlCodes = useMemo(
    () => controls.map((c) => c.code),
    [controls],
  );

  const handleOpenCreateProject = useCallback(() => {
    if (!roleConfig.canManageProjects) {
      showToast('Project creation is restricted in this role', 'warning');
      return;
    }
    setEditingProject(null);
    setIsProjectModalOpen(true);
  }, [roleConfig.canManageProjects, showToast]);

  const handleOpenEditProject = useCallback(
    (project: ProjectItem) => {
      if (!roleConfig.canManageProjects) {
        showToast('Project editing is restricted in this role', 'warning');
        return;
      }
      setEditingProject(project);
      setIsProjectModalOpen(true);
    },
    [roleConfig.canManageProjects, showToast],
  );

  const handleSaveProject = useCallback(
    (saved: ProjectItem, mode: 'create' | 'edit') => {
      if (!roleConfig.canManageProjects) {
        showToast('Project updates are restricted in this role', 'warning');
        return;
      }
      if (mode === 'edit') {
        setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        showToast(`${saved.id} updated`, 'success');
      } else {
        setProjects((prev) => [saved, ...prev]);
        if (previewRole === 'project_manager') {
          setCreatedByPmIds((prev) => [...prev, saved.id]);
        }
        showToast(`${saved.id} created`, 'success');
      }
    },
    [previewRole, roleConfig.canManageProjects, showToast],
  );

  const handleCreateRisk = useCallback(
    (newRisk: RiskItem) => {
      if (!roleConfig.canCreateRisk) {
        showToast('Risk creation is restricted in this role', 'warning');
        return;
      }
      if (
        effectiveVisibleProjectIds !== 'all' &&
        !effectiveVisibleProjectIds.includes(newRisk.projectId)
      ) {
        showToast('Cannot add a risk outside your assigned projects', 'warning');
        return;
      }
      setRisks((prev) => [newRisk, ...prev]);
      showToast(`${newRisk.id} added to Risk Register`, 'success');
    },
    [effectiveVisibleProjectIds, roleConfig.canCreateRisk, showToast],
  );

  const handleUpdateTreatment = useCallback(
    (id: string, treatment: TreatmentStatus) => {
      if (!roleConfig.canEditRiskTreatment) {
        showToast('Treatment updates are restricted in this role', 'warning');
        return;
      }
      if (!scopedRisks.some((r) => r.id === id)) {
        showToast('Cannot update a risk outside your visible scope', 'warning');
        return;
      }
      setRisks((prev) =>
        prev.map((r) => (r.id === id ? { ...r, treatment } : r)),
      );
      showToast(`${id} treatment updated to ${treatment}`, 'success');
    },
    [roleConfig.canEditRiskTreatment, scopedRisks, showToast],
  );

  const handleOpenCreateControl = useCallback(() => {
    if (!roleConfig.canManageControls) {
      showToast('Control creation is restricted in this role', 'warning');
      return;
    }
    setEditingControl(null);
    setIsControlModalOpen(true);
  }, [roleConfig.canManageControls, showToast]);

  const handleOpenEditControl = useCallback(
    (control: ControlItem) => {
      if (!roleConfig.canManageControls) {
        showToast('Control editing is restricted in this role', 'warning');
        return;
      }
      if (!scopedControls.some((c) => c.id === control.id)) {
        showToast('Cannot edit a control outside your visible scope', 'warning');
        return;
      }
      setEditingControl(control);
      setIsControlModalOpen(true);
    },
    [roleConfig.canManageControls, scopedControls, showToast],
  );

  const handleSaveControl = useCallback(
    (saved: ControlItem, mode: 'create' | 'edit') => {
      if (!roleConfig.canManageControls) {
        showToast('Control updates are restricted in this role', 'warning');
        return;
      }
      if (effectiveVisibleProjectIds !== 'all') {
        const allowed = new Set(effectiveVisibleProjectIds);
        const existingProjectIds =
          mode === 'edit'
            ? new Set(controls.find((c) => c.id === saved.id)?.projectIds ?? [])
            : new Set<string>();
        const hasUnauthorizedProject = saved.projectIds.some(
          (pid) => !allowed.has(pid) && !existingProjectIds.has(pid),
        );
        if (hasUnauthorizedProject) {
          showToast(
            'Cannot link a control to projects outside your scope',
            'warning',
          );
          return;
        }
      }
      if (mode === 'edit') {
        const previousControl = controls.find((c) => c.id === saved.id);
        setControls((prev) =>
          prev.map((c) => (c.id === saved.id ? saved : c)),
        );
        if (
          previousControl &&
          (previousControl.code !== saved.code ||
            previousControl.name !== saved.name)
        ) {
          setControlTests((prev) =>
            prev.map((t) =>
              t.controlId === saved.id
                ? { ...t, controlCode: saved.code, controlName: saved.name }
                : t,
            ),
          );
          setEvidence((prev) =>
            prev.map((evd) =>
              evd.controlId === saved.id
                ? { ...evd, controlCode: saved.code }
                : evd,
            ),
          );
          setAssignedTasks((prev) =>
            prev.map((task) =>
              task.controlId === saved.id
                ? { ...task, controlCode: saved.code }
                : task,
            ),
          );
          if (previousControl.code !== saved.code) {
            setRisks((prev) =>
              prev.map((risk) =>
                risk.linkedControl === previousControl.code
                  ? { ...risk, linkedControl: saved.code }
                  : risk,
              ),
            );
          }
        }
        showToast(`${saved.code} updated`, 'success');
      } else {
        setControls((prev) => [saved, ...prev]);
        showToast(`${saved.code} added to Controls library`, 'success');
      }
    },
    [
      controls,
      effectiveVisibleProjectIds,
      roleConfig.canManageControls,
      showToast,
    ],
  );

  const handleUpdateControlEffectiveness = useCallback(
    (id: string, effectiveness: ControlEffectiveness) => {
      if (!roleConfig.canManageControls) {
        showToast(
          'Control effectiveness updates are restricted in this role',
          'warning',
        );
        return;
      }
      const target = scopedControls.find((c) => c.id === id);
      if (!target) {
        showToast(
          'Cannot update a control outside your visible scope',
          'warning',
        );
        return;
      }
      setControls((prev) =>
        prev.map((c) => (c.id === id ? { ...c, effectiveness } : c)),
      );
      showToast(
        `${target.code} effectiveness updated to ${effectiveness}`,
        'success',
      );
    },
    [roleConfig.canManageControls, scopedControls, showToast],
  );

  const handleSaveTest = useCallback(
    (saved: ControlTestItem, mode: 'create' | 'edit') => {
      if (mode === 'create' && !roleConfig.canCreateControlTests) {
        showToast('Creating control tests is restricted in this role', 'warning');
        return;
      }
      if (mode === 'edit' && !roleConfig.canEditControlTests) {
        showToast('Editing control tests is restricted in this role', 'warning');
        return;
      }

      const existing =
        mode === 'edit'
          ? controlTests.find((t) => t.id === saved.id)
          : undefined;
      if (mode === 'edit' && !existing) {
        showToast('Control test record could not be found', 'warning');
        return;
      }
      if (
        mode === 'edit' &&
        !scopedControlTests.some((t) => t.id === saved.id)
      ) {
        showToast(
          'Cannot update a control test outside your visible scope',
          'warning',
        );
        return;
      }

      if (effectiveVisibleProjectIds !== 'all') {
        const allowed = new Set(effectiveVisibleProjectIds);
        const existingProjectIds = new Set(existing?.projectIds ?? []);
        const hasUnauthorizedProject = saved.projectIds.some(
          (pid) => !allowed.has(pid) && !existingProjectIds.has(pid),
        );
        if (
          hasUnauthorizedProject ||
          !isRecordInProjectScope(saved.projectIds, effectiveVisibleProjectIds)
        ) {
          showToast(
            'Cannot link a control test to projects outside your scope',
            'warning',
          );
          return;
        }
      }

      if (
        (saved.result === 'Fail' || saved.result === 'Partial') &&
        (!saved.exceptionSummary || saved.exceptionSummary.trim().length < 8)
      ) {
        showToast(
          'Exception summary is required for Fail or Partial outcomes',
          'warning',
        );
        return;
      }

      const parentControl = controls.find((c) => c.id === saved.controlId);
      const isCompleted = COMPLETED_TEST_RESULTS.has(saved.result);
      const normalizedTest: ControlTestItem = {
        ...saved,
        controlCode: parentControl?.code ?? saved.controlCode,
        controlName: parentControl?.name ?? saved.controlName,
        testedDate: isCompleted
          ? saved.testedDate || PROTOTYPE_TODAY_ISO
          : saved.testedDate,
      };

      if (mode === 'edit') {
        setControlTests((prev) =>
          prev.map((t) => (t.id === normalizedTest.id ? normalizedTest : t)),
        );
        showToast(`${normalizedTest.id} updated`, 'success');
      } else {
        setControlTests((prev) => [normalizedTest, ...prev]);
        showToast(`${normalizedTest.id} added to Control Testing`, 'success');
      }

      if (parentControl && isCompleted) {
        const nextEffectiveness = mapTestResultToEffectiveness(
          normalizedTest.result,
        );
        setControls((prev) =>
          prev.map((c) =>
            c.id === parentControl.id
              ? {
                  ...c,
                  effectiveness: nextEffectiveness,
                  lastTested: normalizedTest.testedDate ?? PROTOTYPE_TODAY_ISO,
                }
              : c,
          ),
        );
      }
    },
    [
      controlTests,
      controls,
      effectiveVisibleProjectIds,
      roleConfig.canCreateControlTests,
      roleConfig.canEditControlTests,
      scopedControlTests,
      showToast,
    ],
  );

  const handleUpdateTestOutcome = useCallback(
    (
      testId: string,
      result: ControlTestResult,
      details: { notes?: string; exceptionSummary?: string; reviewer?: string },
    ) => {
      if (!roleConfig.canEditControlTests) {
        showToast('Updating test outcomes is restricted in this role', 'warning');
        return;
      }
      const target = scopedControlTests.find((t) => t.id === testId);
      if (!target) {
        showToast(
          'Cannot update a control test outside your visible scope',
          'warning',
        );
        return;
      }
      if (
        (result === 'Fail' || result === 'Partial') &&
        (!details.exceptionSummary ||
          details.exceptionSummary.trim().length < 8)
      ) {
        showToast(
          'Please provide an exception summary (at least 8 characters)',
          'warning',
        );
        return;
      }

      const isCompleted = COMPLETED_TEST_RESULTS.has(result);
      const nextTestedDate = isCompleted
        ? PROTOTYPE_TODAY_ISO
        : target.testedDate;
      const nextReviewedDate =
        result !== 'Not Tested' ? PROTOTYPE_TODAY_ISO : target.reviewedDate;

      setControlTests((prev) =>
        prev.map((t) =>
          t.id === testId
            ? {
                ...t,
                result,
                testedDate: nextTestedDate,
                reviewedDate: nextReviewedDate,
                reviewer: details.reviewer?.trim() || currentActorName,
                notes:
                  details.notes !== undefined ? details.notes.trim() : t.notes,
                exceptionSummary:
                  result === 'Fail' || result === 'Partial'
                    ? details.exceptionSummary?.trim()
                    : details.exceptionSummary?.trim() || t.exceptionSummary,
              }
            : t,
        ),
      );

      if (isCompleted) {
        const nextEffectiveness = mapTestResultToEffectiveness(result);
        setControls((prev) =>
          prev.map((c) =>
            c.id === target.controlId
              ? {
                  ...c,
                  effectiveness: nextEffectiveness,
                  lastTested: PROTOTYPE_TODAY_ISO,
                }
              : c,
          ),
        );
        showToast(
          `${target.id} marked ${result} · ${target.controlCode} synced to ${nextEffectiveness}`,
          'success',
        );
      } else {
        showToast(`${target.id} moved to ${result}`, 'success');
      }
    },
    [
      currentActorName,
      roleConfig.canEditControlTests,
      scopedControlTests,
      showToast,
    ],
  );

  const handleCreateEvidence = useCallback(
    (item: EvidenceItem) => {
      if (!roleConfig.canUploadEvidence) {
        showToast('Uploading evidence is restricted in this role', 'warning');
        return;
      }
      if (
        !isRecordInProjectScope(item.projectIds, effectiveVisibleProjectIds)
      ) {
        showToast(
          'Cannot upload evidence for projects outside your scope',
          'warning',
        );
        return;
      }
      const parentControl = controls.find((c) => c.id === item.controlId);
      const normalizedItem: EvidenceItem = {
        ...item,
        controlCode: parentControl?.code ?? item.controlCode,
        uploadedBy: item.uploadedBy || currentActorName,
        uploadedDate: item.uploadedDate || PROTOTYPE_TODAY_ISO,
      };
      setEvidence((prev) => [normalizedItem, ...prev]);
      showToast(`${normalizedItem.id} added to Evidence repository`, 'success');
    },
    [
      controls,
      currentActorName,
      effectiveVisibleProjectIds,
      roleConfig.canUploadEvidence,
      showToast,
    ],
  );

  const handleSubmitEvidence = useCallback(
    (
      evidenceId: string,
      payload: { fileName: string; fileSize: string; submissionNote: string },
    ) => {
      if (!roleConfig.canSubmitEvidence && !roleConfig.canUploadEvidence) {
        showToast('Evidence submission is restricted in this role', 'warning');
        return;
      }
      const target = scopedEvidence.find((e) => e.id === evidenceId);
      if (!target) {
        showToast(
          'Cannot submit evidence outside your assigned scope',
          'warning',
        );
        return;
      }
      if (!canTransitionEvidenceStatus(target.status, 'Submitted')) {
        showToast(
          `${target.id} cannot be submitted while ${target.status}`,
          'warning',
        );
        return;
      }

      setEvidence((prev) =>
        prev.map((e) =>
          e.id === evidenceId
            ? {
                ...e,
                status: 'Submitted',
                uploadedBy: currentActorName,
                uploadedDate: PROTOTYPE_TODAY_ISO,
                fileName: payload.fileName,
                fileSize: payload.fileSize,
                submissionNote: payload.submissionNote.trim(),
                reviewNote: undefined,
                reviewedBy: undefined,
                reviewedDate: undefined,
              }
            : e,
        ),
      );

      setAssignedTasks((prev) =>
        prev.map((task) =>
          task.evidenceId === evidenceId
            ? { ...task, status: 'Submitted' }
            : task,
        ),
      );

      showToast(
        `${target.id} submitted for review (simulated local metadata)`,
        'success',
      );
    },
    [
      currentActorName,
      roleConfig.canSubmitEvidence,
      roleConfig.canUploadEvidence,
      scopedEvidence,
      showToast,
    ],
  );

  const handleReviewEvidence = useCallback(
    (
      evidenceId: string,
      nextStatus: 'Under Review' | 'Accepted' | 'Rejected',
      reviewNote?: string,
    ) => {
      if (!roleConfig.canReviewEvidence) {
        showToast('Evidence review is restricted in this role', 'warning');
        return;
      }
      const target = scopedEvidence.find((e) => e.id === evidenceId);
      if (!target) {
        showToast(
          'Cannot review evidence outside your visible scope',
          'warning',
        );
        return;
      }
      if (!canTransitionEvidenceStatus(target.status, nextStatus)) {
        showToast(
          `Cannot move ${target.id} from ${target.status} to ${nextStatus}`,
          'warning',
        );
        return;
      }
      if (
        nextStatus === 'Rejected' &&
        (!reviewNote || reviewNote.trim().length < 5)
      ) {
        showToast(
          'A revision note is required when requesting revisions',
          'warning',
        );
        return;
      }

      setEvidence((prev) =>
        prev.map((e) =>
          e.id === evidenceId
            ? {
                ...e,
                status: nextStatus,
                reviewedBy: currentActorName,
                reviewedDate: PROTOTYPE_TODAY_ISO,
                reviewNote: reviewNote?.trim() || e.reviewNote,
              }
            : e,
        ),
      );

      setAssignedTasks((prev) =>
        prev.map((task) => {
          if (task.evidenceId !== evidenceId) return task;
          if (nextStatus === 'Rejected') return { ...task, status: 'Pending' };
          if (nextStatus === 'Under Review') {
            return { ...task, status: 'Under Review' };
          }
          return { ...task, status: 'Submitted' };
        }),
      );

      showToast(
        nextStatus === 'Rejected'
          ? `${target.id} returned for revision`
          : `${target.id} marked ${nextStatus}`,
        'success',
      );
    },
    [currentActorName, roleConfig.canReviewEvidence, scopedEvidence, showToast],
  );

  const handleSubmitTask = useCallback(
    (taskId: string) => {
      const target = assignedTasks.find((t) => t.id === taskId);
      if (!target) return;
      if (target.status !== 'Pending' && target.status !== 'In Progress') return;
      setAssignedTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: 'Submitted' } : t)),
      );
      showToast(`${target.referenceCode} submitted (demo session)`, 'success');
    },
    [assignedTasks, showToast],
  );

  const handleOpenEvidenceSubmitFromTask = useCallback(
    (evidenceId: string) => {
      const target = scopedEvidence.find((e) => e.id === evidenceId);
      if (!target) {
        showToast('Evidence request is outside your visible scope', 'warning');
        return;
      }
      setPreselectedEvidenceSubmitId(evidenceId);
      setActiveView('evidence');
    },
    [scopedEvidence, showToast],
  );

  const handleRecordFinding = useCallback(
    (payload: {
      title: string;
      controlId: string;
      controlCode: string;
      severity: 'High' | 'Medium' | 'Low';
      observation: string;
    }) => {
      if (previewRole !== 'auditor') {
        showToast('Only auditors can record findings in this preview', 'warning');
        return;
      }
      const targetControl = scopedControls.find(
        (c) => c.id === payload.controlId,
      );
      if (!targetControl) {
        showToast(
          'Cannot log a finding against a control outside your audit scope',
          'warning',
        );
        return;
      }
      const newIssue: IssueActionItem = {
        id: `ISS-${nextIssueSequenceNumber}`,
        title: payload.title,
        source: `${targetControl.code} · Audit Finding`,
        owner: targetControl.owner,
        priority: payload.severity,
        status: 'Open',
        dueDate: '2027-01-31',
      };
      setIssues((prev) => [newIssue, ...prev]);
      showToast(
        `${newIssue.id} logged for ${targetControl.code} (${payload.severity})`,
        'success',
      );
    },
    [nextIssueSequenceNumber, previewRole, scopedControls, showToast],
  );

  const handleToggleIssueStatus = useCallback(
    (id: string) => {
      const canResolve =
        roleConfig.issueAccess === 'manage' ||
        (roleConfig.issueAccess === 'assigned-only' &&
          roleConfig.assignedIssueIds.includes(id));
      if (!canResolve) {
        showToast('Issue status updates are restricted in this role', 'warning');
        return;
      }
      const target = issues.find((item) => item.id === id);
      if (!target) return;
      const nextStatus: IssueActionItem['status'] =
        target.status === 'Resolved' ? 'Open' : 'Resolved';
      setIssues((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item,
        ),
      );
      showToast(`${target.id} marked ${nextStatus}`, 'success');
    },
    [issues, roleConfig.assignedIssueIds, roleConfig.issueAccess, showToast],
  );

  const handleExportCsv = useCallback(() => {
    if (!roleConfig.canExportRiskCsv) {
      showToast('CSV export is not available in this role', 'warning');
      return;
    }
    downloadRiskCsv(scopedRisks, projectNameById);
    showToast('Exported opengrc-risk-register.csv', 'info');
  }, [projectNameById, roleConfig.canExportRiskCsv, scopedRisks, showToast]);

  const headerMenuItems = useMemo<ActionMenuItem[]>(() => {
    const items: ActionMenuItem[] = [
      {
        id: 'toggle-sidebar',
        label: isCollapsed ? 'Expand sidebar' : 'Collapse sidebar',
        icon: isCollapsed ? PanelLeftOpen : PanelLeftClose,
        onSelect: () => setIsCollapsed((v) => !v),
      },
    ];

    if (roleConfig.canExportRiskCsv) {
      items.push({
        id: 'export-csv',
        label: 'Export risk CSV',
        icon: Download,
        onSelect: handleExportCsv,
      });
    }

    if (roleConfig.canManageAdmin) {
      items.push(
        {
          id: 'open-settings',
          label: 'Project settings',
          icon: Settings,
          onSelect: () => setActiveView('project-settings'),
        },
        {
          id: 'reset-demo',
          label: 'Reset sample data',
          icon: RotateCcw,
          destructive: true,
          onSelect: () => setIsResetDialogOpen(true),
        },
      );
    }

    return items;
  }, [
    isCollapsed,
    handleExportCsv,
    roleConfig.canExportRiskCsv,
    roleConfig.canManageAdmin,
  ]);

  const headerPrimaryAction = useMemo(() => {
    if (activeView === 'projects' && roleConfig.canManageProjects) {
      return {
        label: 'Create Project',
        icon: Plus,
        onClick: handleOpenCreateProject,
      };
    }

    if (activeView === 'controls' && roleConfig.canManageControls) {
      return {
        label: 'Add Control',
        icon: Plus,
        onClick: handleOpenCreateControl,
      };
    }

    if (
      activeView === 'control-testing' &&
      roleConfig.canCreateControlTests
    ) {
      return {
        label: 'Start Test',
        icon: Plus,
        onClick: () => setIsCreateTestOpen(true),
      };
    }

    if (activeView === 'evidence') {
      if (roleConfig.canUploadEvidence) {
        return {
          label: 'Upload Evidence',
          icon: Plus,
          onClick: () => setIsUploadEvidenceOpen(true),
        };
      }
      if (roleConfig.canSubmitEvidence) {
        return {
          label: 'Submit Evidence',
          icon: Upload,
          onClick: () => {
            const actionable = scopedEvidence.find(
              (item) =>
                item.status === 'Pending' || item.status === 'Rejected',
            );
            if (!actionable) {
              showToast(
                'No pending or revision-requested evidence items in your queue',
                'info',
              );
              return;
            }
            setPreselectedEvidenceSubmitId(actionable.id);
          },
        };
      }
      if (previewRole === 'auditor') {
        return undefined;
      }
    }

    if (
      (activeView === 'risk-register' || activeView === 'risk-assessment') &&
      roleConfig.canCreateRisk
    ) {
      return {
        label: 'Add New Risk',
        icon: Plus,
        onClick: () => setIsAddRiskOpen(true),
      };
    }

    if (previewRole === 'admin') {
      return activeView === 'dashboard'
        ? {
            label: 'Export Risk CSV',
            icon: Download,
            onClick: handleExportCsv,
          }
        : {
            label: 'Add New Risk',
            icon: Plus,
            onClick: () => setIsAddRiskOpen(true),
          };
    }

    const configAction = roleConfig.headerPrimaryAction;
    if (configAction.actionType === 'add-risk' && roleConfig.canCreateRisk) {
      return {
        label: configAction.label,
        icon: Plus,
        onClick: () => setIsAddRiskOpen(true),
      };
    }
    if (
      configAction.actionType === 'create-project' &&
      roleConfig.canManageProjects
    ) {
      return {
        label: configAction.label,
        icon: Plus,
        onClick: handleOpenCreateProject,
      };
    }
    if (configAction.actionType === 'export-csv') {
      return {
        label: configAction.label,
        icon: Download,
        onClick: handleExportCsv,
      };
    }
    return {
      label: configAction.label,
      icon: ArrowRight,
      onClick: () => {
        if (configAction.targetView) setActiveView(configAction.targetView);
        if (configAction.toastMessage) showToast(configAction.toastMessage, 'info');
      },
    };
  }, [
    activeView,
    handleExportCsv,
    handleOpenCreateControl,
    handleOpenCreateProject,
    previewRole,
    roleConfig.canCreateControlTests,
    roleConfig.canCreateRisk,
    roleConfig.canManageControls,
    roleConfig.canManageProjects,
    roleConfig.canSubmitEvidence,
    roleConfig.canUploadEvidence,
    roleConfig.headerPrimaryAction,
    scopedEvidence,
    showToast,
  ]);

  const renderAccessRestricted = (viewLabel: string) => (
    <section className="rounded-2xl border border-[#E5EAE7] bg-white shadow-[var(--shadow-panel)]">
      <EmptyState
        icon={Lock}
        title="Access restricted"
        description={`${viewLabel} is not available for the ${roleConfig.label} role. Switch roles or return to your dashboard.`}
        actionLabel="Back to Dashboard"
        onAction={() => setActiveView('dashboard')}
      />
    </section>
  );

  const renderActiveView = () => {
    if (activeView !== 'dashboard' && !allowedViewIds.has(activeView)) {
      return renderAccessRestricted(currentNavBase.label);
    }

    switch (activeView) {
      case 'dashboard':
        if (previewRole === 'admin') {
          return (
            <DashboardView
              roleConfig={roleConfig}
              projects={projects}
              risks={risks}
              controls={controls}
              issues={issues}
              onOpenAddRisk={() => {
                if (roleConfig.canCreateRisk) setIsAddRiskOpen(true);
              }}
              onNavigate={setActiveView}
            />
          );
        }
        return (
          <RoleDashboardView
            roleConfig={roleConfig}
            projects={scopedProjectsForRole}
            risks={scopedRisks}
            controls={scopedControls}
            controlTests={scopedControlTests}
            evidence={scopedEvidence}
            assignedTasks={assignedTasks}
            issues={issues}
            onNavigate={setActiveView}
            onNotify={(msg) => showToast(msg, 'info')}
            onCreateProject={handleOpenCreateProject}
            onRecordFinding={() => setIsRecordFindingOpen(true)}
          />
        );
      case 'projects':
        return (
          <ProjectsView
            projects={projects}
            visibleProjectIds={effectiveVisibleProjectIds}
            scopeLabel={roleConfig.projectScopeLabel}
            readOnly={roleConfig.readOnly}
            canManageProjects={roleConfig.canManageProjects}
            allowedViewIds={allowedViewIds}
            onNavigate={setActiveView}
            onEditProject={handleOpenEditProject}
          />
        );
      case 'my-tasks':
        return (
          <MyAssignedTasksView
            tasks={assignedTasks}
            controls={scopedControls}
            onSubmitTask={handleSubmitTask}
            onOpenEvidenceSubmit={handleOpenEvidenceSubmitFromTask}
          />
        );
      case 'risk-register':
        return (
          <RiskRegisterView
            risks={scopedRisks}
            projectNameById={projectNameById}
            scopeLabel={roleConfig.riskScopeLabel}
            readOnly={roleConfig.readOnly}
            canEditRiskTreatment={roleConfig.canEditRiskTreatment}
            onUpdateTreatment={handleUpdateTreatment}
          />
        );
      case 'risk-assessment':
        return (
          <RiskAssessmentView
            risks={scopedRisks}
            projects={scopedProjectsForRole}
            projectNameById={projectNameById}
            scopeLabel={roleConfig.riskScopeLabel}
            readOnly={roleConfig.readOnly || !roleConfig.canEditRiskTreatment}
            canEditRiskTreatment={roleConfig.canEditRiskTreatment}
            onUpdateTreatment={handleUpdateTreatment}
          />
        );
      case 'controls':
        return (
          <ControlsView
            controls={scopedControls}
            controlTests={scopedControlTests}
            evidence={scopedEvidence}
            projects={scopedProjectsForRole}
            projectNameById={projectNameById}
            risks={scopedRisks}
            allowedViewIds={allowedViewIds}
            scopeLabel={roleConfig.controlScopeLabel}
            canManageControls={roleConfig.canManageControls}
            canEditControlTests={roleConfig.canEditControlTests}
            canSubmitEvidence={roleConfig.canSubmitEvidence}
            onNavigate={setActiveView}
            onEditControl={handleOpenEditControl}
            onUpdateEffectiveness={handleUpdateControlEffectiveness}
          />
        );
      case 'control-testing':
        return (
          <ControlTestingView
            tests={scopedControlTests}
            controls={scopedControls}
            projects={scopedProjectsForRole}
            projectNameById={projectNameById}
            evidence={scopedEvidence}
            allowedViewIds={allowedViewIds}
            scopeLabel={roleConfig.controlTestScopeLabel}
            canCreateControlTests={roleConfig.canCreateControlTests}
            canEditControlTests={roleConfig.canEditControlTests}
            currentActorName={currentActorName}
            currentRole={previewRole}
            nextSequenceNumber={nextTestSequenceNumber}
            isCreateModalOpen={
              isCreateTestOpen && roleConfig.canCreateControlTests
            }
            onCloseCreateModal={() => setIsCreateTestOpen(false)}
            onSaveTest={handleSaveTest}
            onUpdateTestOutcome={handleUpdateTestOutcome}
            onNavigate={setActiveView}
          />
        );
      case 'evidence':
        return (
          <EvidenceView
            evidence={scopedEvidence}
            controls={scopedControls}
            controlTests={scopedControlTests}
            projects={scopedProjectsForRole}
            projectNameById={projectNameById}
            allowedViewIds={allowedViewIds}
            scopeLabel={roleConfig.evidenceScopeLabel}
            canUploadEvidence={roleConfig.canUploadEvidence}
            canSubmitEvidence={roleConfig.canSubmitEvidence}
            canReviewEvidence={roleConfig.canReviewEvidence}
            currentActorName={currentActorName}
            nextSequenceNumber={nextEvidenceSequenceNumber}
            isUploadModalOpen={
              isUploadEvidenceOpen && roleConfig.canUploadEvidence
            }
            onCloseUploadModal={() => setIsUploadEvidenceOpen(false)}
            preselectedSubmitId={preselectedEvidenceSubmitId}
            onClearPreselectedSubmit={() =>
              setPreselectedEvidenceSubmitId(null)
            }
            onCreateEvidence={handleCreateEvidence}
            onSubmitEvidence={handleSubmitEvidence}
            onReviewEvidence={handleReviewEvidence}
            onNavigate={setActiveView}
          />
        );
      case 'issues-actions':
        return (
          <IssuesActionsView
            issues={issues}
            issueAccess={roleConfig.issueAccess}
            assignedIssueIds={roleConfig.assignedIssueIds}
            onToggleIssueStatus={handleToggleIssueStatus}
            onNotify={(msg) => showToast(msg, 'success')}
          />
        );
      case 'reports-analytics':
        return (
          <ReportsAnalyticsView
            risks={scopedRisks}
            projectNameById={projectNameById}
            canExportRiskCsv={roleConfig.canExportRiskCsv}
            onNotify={(msg) => showToast(msg, 'info')}
          />
        );
      case 'team-management':
        if (!roleConfig.canManageAdmin) {
          return renderAccessRestricted('Team Management');
        }
        return <TeamManagementView />;
      case 'project-settings':
        if (!roleConfig.canManageAdmin) {
          return renderAccessRestricted('Project Types & Settings');
        }
        return <ProjectSettingsView onNotify={(msg) => showToast(msg, 'success')} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full gap-4 bg-[#F4F6F5] p-3 text-[#141F1A] sm:p-4">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        roleConfig={roleConfig}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((v) => !v)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onLogout={() => setIsLogoutDialogOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <PageHeader
          sectionLabel={currentSection}
          title={currentTitle}
          primaryAction={headerPrimaryAction}
          menuItems={headerMenuItems}
          profileSlot={
            <ProfileRoleMenu
              currentRole={previewRole}
              onSelectRole={handleSelectRole}
            />
          }
          onOpenMobileMenu={() => setIsMobileOpen(true)}
        />

        <main
          key={`${previewRole}-${activeView}`}
          className="animate-panel-enter mx-auto w-full max-w-[1440px] flex-1 pb-6"
        >
          {renderActiveView()}
        </main>
      </div>

      <AddRiskModal
        isOpen={isAddRiskOpen && roleConfig.canCreateRisk}
        onClose={() => setIsAddRiskOpen(false)}
        onCreateRisk={handleCreateRisk}
        nextSequenceNumber={nextSequenceNumber}
        availableProjects={scopedProjectsForRole}
      />

      <CreateProjectDemoModal
        isOpen={isProjectModalOpen && roleConfig.canManageProjects}
        mode={editingProject ? 'edit' : 'create'}
        initialProject={editingProject}
        nextSequenceNumber={nextProjectSequenceNumber}
        onClose={() => {
          setIsProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSaveProject={handleSaveProject}
      />

      <AddControlModal
        isOpen={isControlModalOpen && roleConfig.canManageControls}
        mode={editingControl ? 'edit' : 'create'}
        initialControl={editingControl}
        nextSequenceNumber={nextControlSequenceNumber}
        availableProjects={scopedProjectsForRole}
        existingCodes={existingControlCodes}
        onClose={() => {
          setIsControlModalOpen(false);
          setEditingControl(null);
        }}
        onSaveControl={handleSaveControl}
      />

      <RecordFindingDemoModal
        isOpen={isRecordFindingOpen && previewRole === 'auditor'}
        availableControls={scopedControls}
        onClose={() => setIsRecordFindingOpen(false)}
        onSubmit={handleRecordFinding}
      />

      <ConfirmDialog
        isOpen={isLogoutDialogOpen}
        title="Sign out of prototype?"
        description="This is a static frontend prototype with no live authentication session. Confirming will reset the view back to the Dashboard."
        confirmLabel="Sign out"
        destructive
        onCancel={() => setIsLogoutDialogOpen(false)}
        onConfirm={() => {
          setIsLogoutDialogOpen(false);
          setActiveView('dashboard');
          showToast('Signed out of prototype preview', 'info');
        }}
      />

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset sample data?"
        description="Restore Risks, Projects, Controls, Control Tests, Evidence, Assigned Tasks, and Issues back to the original OpenGRC placeholder dataset."
        confirmLabel="Reset data"
        destructive
        onCancel={() => setIsResetDialogOpen(false)}
        onConfirm={() => {
          setRisks(INITIAL_RISKS);
          setProjects(INITIAL_PROJECTS);
          setControls(INITIAL_CONTROLS);
          setControlTests(INITIAL_CONTROL_TESTS);
          setEvidence(INITIAL_EVIDENCE);
          setAssignedTasks(INITIAL_ASSIGNED_TASKS);
          setIssues(INITIAL_ISSUES);
          setCreatedByPmIds([]);
          setIsCreateTestOpen(false);
          setIsUploadEvidenceOpen(false);
          setPreselectedEvidenceSubmitId(null);
          setIsRecordFindingOpen(false);
          setIsResetDialogOpen(false);
          showToast('Sample data restored', 'info');
        }}
      />

      {toast && (
        <ToastBanner
          message={toast.message}
          tone={toast.tone}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}


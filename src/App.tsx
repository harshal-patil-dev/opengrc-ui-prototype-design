import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { AddRiskModal } from './components/AddRiskModal';
import { DashboardView } from './components/DashboardView';
import {
  ControlTestingView,
  ControlsView,
  EvidenceView,
  IssuesActionsView,
  ProjectSettingsView,
  ProjectsView,
  ReportsAnalyticsView,
  RiskAssessmentView,
  TeamManagementView,
} from './components/ModuleViews';
import { RiskRegisterView } from './components/RiskRegisterView';
import { Sidebar } from './components/Sidebar';
import {
  ConfirmDialog,
  PageHeader,
  ToastBanner,
} from './components/ui/DesignSystem';
import type { ActionMenuItem, ToastTone } from './components/ui/DesignSystem';
import { INITIAL_RISKS } from './data/mockData';
import { NAV_ITEMS, NAV_SECTIONS } from './types/grc';
import type { NavItemId, RiskItem, TreatmentStatus } from './types/grc';

const SIDEBAR_STORAGE_KEY = 'opengrc_sidebar_collapsed';

export default function App() {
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
  const [isAddRiskOpen, setIsAddRiskOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(
    null,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
    } catch {
      // Ignore storage restrictions
    }
  }, [isCollapsed]);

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

  const currentNav = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0],
    [activeView],
  );

  const currentSection = useMemo(
    () =>
      NAV_SECTIONS.find((sec) => sec.id === currentNav.section)?.label ??
      'Workspace',
    [currentNav],
  );

  const nextSequenceNumber = useMemo(() => {
    const nums = risks
      .map((r) => parseInt(r.id.replace('RSK-', ''), 10))
      .filter((n) => Number.isFinite(n));
    return (nums.length > 0 ? Math.max(...nums) : 1042) + 1;
  }, [risks]);

  const handleCreateRisk = useCallback(
    (newRisk: RiskItem) => {
      setRisks((prev) => [newRisk, ...prev]);
      showToast(`${newRisk.id} added to Risk Register`, 'success');
    },
    [showToast],
  );

  const handleUpdateTreatment = useCallback(
    (id: string, treatment: TreatmentStatus) => {
      setRisks((prev) =>
        prev.map((r) => (r.id === id ? { ...r, treatment } : r)),
      );
      showToast(`${id} treatment updated to ${treatment}`, 'success');
    },
    [showToast],
  );

  const handleExportCsv = useCallback(() => {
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
    showToast('Exported opengrc-risk-register.csv', 'info');
  }, [risks, showToast]);

  const headerMenuItems = useMemo<ActionMenuItem[]>(
    () => [
      {
        id: 'toggle-sidebar',
        label: isCollapsed ? 'Expand sidebar' : 'Collapse sidebar',
        icon: isCollapsed ? PanelLeftOpen : PanelLeftClose,
        onSelect: () => setIsCollapsed((v) => !v),
      },
      {
        id: 'export-csv',
        label: 'Export risk CSV',
        icon: Download,
        onSelect: handleExportCsv,
      },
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
    ],
    [isCollapsed, handleExportCsv],
  );

  // Dashboard already contains its own prominent "+ Add New Risk" CTA card,
  // so use "Export Summary" in the shared header on Dashboard to avoid duplication.
  const headerPrimaryAction = useMemo(
    () =>
      activeView === 'dashboard'
        ? {
            label: 'Export Summary',
            icon: Download,
            onClick: handleExportCsv,
          }
        : {
            label: 'Add New Risk',
            icon: Plus,
            onClick: () => setIsAddRiskOpen(true),
          },
    [activeView, handleExportCsv],
  );

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView
            risks={risks}
            onOpenAddRisk={() => setIsAddRiskOpen(true)}
            onNavigate={setActiveView}
          />
        );
      case 'projects':
        return <ProjectsView />;
      case 'risk-register':
        return (
          <RiskRegisterView
            risks={risks}
            onOpenAddRisk={() => setIsAddRiskOpen(true)}
            onUpdateTreatment={handleUpdateTreatment}
          />
        );
      case 'risk-assessment':
        return <RiskAssessmentView risks={risks} />;
      case 'controls':
        return <ControlsView />;
      case 'control-testing':
        return <ControlTestingView onNotify={(msg) => showToast(msg, 'success')} />;
      case 'evidence':
        return <EvidenceView />;
      case 'issues-actions':
        return <IssuesActionsView onNotify={(msg) => showToast(msg, 'success')} />;
      case 'reports-analytics':
        return (
          <ReportsAnalyticsView
            risks={risks}
            onNotify={(msg) => showToast(msg, 'info')}
          />
        );
      case 'team-management':
        return <TeamManagementView />;
      case 'project-settings':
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
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((v) => !v)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onLogout={() => setIsLogoutDialogOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <PageHeader
          sectionLabel={currentSection}
          title={currentNav.label}
          primaryAction={headerPrimaryAction}
          menuItems={headerMenuItems}
          onOpenMobileMenu={() => setIsMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 pb-6">
          {renderActiveView()}
        </main>
      </div>

      <AddRiskModal
        isOpen={isAddRiskOpen}
        onClose={() => setIsAddRiskOpen(false)}
        onCreateRisk={handleCreateRisk}
        nextSequenceNumber={nextSequenceNumber}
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
        description="Restore the Risk Register back to the original OpenGRC placeholder dataset."
        confirmLabel="Reset data"
        destructive
        onCancel={() => setIsResetDialogOpen(false)}
        onConfirm={() => {
          setRisks(INITIAL_RISKS);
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


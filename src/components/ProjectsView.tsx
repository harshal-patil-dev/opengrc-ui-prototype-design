import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  FolderSearch,
  Lock,
  Pencil,
  X,
} from 'lucide-react';
import type { NavItemId, ProjectItem } from '../types/grc';
import { EmptyState, StatusBadge } from './ui/DesignSystem';
import type { BadgeTone } from './ui/DesignSystem';
import {
  CompactFilterToolbar,
  CompactStatCard,
  ToolbarSelect,
} from './ui/CompactFilterToolbar';
import type { ActiveFilterChip } from './ui/CompactFilterToolbar';

interface ProjectsViewProps {
  projects: ProjectItem[];
  visibleProjectIds: 'all' | string[];
  scopeLabel?: string;
  readOnly?: boolean;
  canManageProjects: boolean;
  allowedViewIds: Set<NavItemId>;
  onNavigate: (view: NavItemId) => void;
  onEditProject: (project: ProjectItem) => void;
}

type SortOption = 'date-asc' | 'date-desc' | 'name-asc' | 'progress-desc' | 'progress-asc';

const STATUS_TONE: Record<ProjectItem['status'], BadgeTone> = {
  Active: 'success',
  'In Review': 'warning',
  Completed: 'info',
};

const WORKFLOW_STEPS: {
  id: string;
  label: string;
  targetView?: NavItemId;
  note: string;
}[] = [
  { id: 'project', label: 'Project', note: 'Scope & charter' },
  { id: 'objectives', label: 'Objectives', note: 'Target outcomes' },
  { id: 'risks-controls', label: 'Risks & Controls', targetView: 'controls', note: 'Controls library' },
  { id: 'testing', label: 'Control Testing', targetView: 'control-testing', note: 'Validation cycle' },
  { id: 'evidence', label: 'Evidence', targetView: 'evidence', note: 'Audit artifacts' },
  { id: 'issues', label: 'Issues & Actions', targetView: 'issues-actions', note: 'Remediation log' },
  { id: 'reports', label: 'Reports', targetView: 'reports-analytics', note: 'Readiness summary' },
];

function formatDate(iso?: string): string {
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


export function ProjectsView({
  projects,
  visibleProjectIds,
  scopeLabel,
  readOnly = false,
  canManageProjects,
  allowedViewIds,
  onNavigate,
  onEditProject,
}: ProjectsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const scopedProjects = useMemo(() => {
    if (visibleProjectIds === 'all') return projects;
    const allowed = new Set(visibleProjectIds);
    return projects.filter((p) => allowed.has(p.id));
  }, [projects, visibleProjectIds]);

  const selectedProject = useMemo(
    () => scopedProjects.find((p) => p.id === selectedProjectId) ?? null,
    [scopedProjects, selectedProjectId],
  );

  // Close drawer cleanly on Escape
  useEffect(() => {
    if (!selectedProject) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProjectId(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedProject]);

  // Clear selection if role switch hides the selected project
  useEffect(() => {
    if (selectedProjectId && !scopedProjects.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId(null);
    }
  }, [scopedProjects, selectedProjectId]);

  const summary = useMemo(() => {
    const total = scopedProjects.length;
    const active = scopedProjects.filter((p) => p.status === 'Active').length;
    const inReview = scopedProjects.filter((p) => p.status === 'In Review').length;
    const completed = scopedProjects.filter((p) => p.status === 'Completed').length;
    const avgProgress =
      total > 0
        ? Math.round(
            scopedProjects.reduce((sum, p) => sum + p.progress, 0) / total,
          )
        : 0;
    return { total, active, inReview, completed, avgProgress };
  }, [scopedProjects]);

  const sortLabels: Record<SortOption, string> = {
    'date-asc': 'Target Date ↑',
    'date-desc': 'Target Date ↓',
    'name-asc': 'Name A–Z',
    'progress-desc': 'Progress High',
    'progress-asc': 'Progress Low',
  };

  const activeSecondaryChips = useMemo<ActiveFilterChip[]>(() => {
    const items: ActiveFilterChip[] = [];
    if (typeFilter !== 'All') {
      items.push({
        key: 'type',
        label: `Type: ${typeFilter}`,
        onClear: () => setTypeFilter('All'),
      });
    }
    if (sortBy !== 'date-asc') {
      items.push({
        key: 'sort',
        label: `Sort: ${sortLabels[sortBy]}`,
        onClear: () => setSortBy('date-asc'),
      });
    }
    return items;
  }, [typeFilter, sortBy]);

  const mobileActiveFilterCount =
    activeSecondaryChips.length + (statusFilter !== 'All' ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    activeSecondaryChips.length > 0;

  const handleClearSecondary = () => {
    setTypeFilter('All');
    setSortBy('date-asc');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setStatusFilter('All');
    setSortBy('date-asc');
  };

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = scopedProjects.filter((p) => {
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!query) return true;
      return (
        p.id.toLowerCase().includes(query) ||
        p.name.toLowerCase().includes(query) ||
        p.owner.toLowerCase().includes(query) ||
        p.framework.toLowerCase().includes(query)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.targetDate.localeCompare(b.targetDate);
        case 'date-desc':
          return b.targetDate.localeCompare(a.targetDate);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'progress-desc':
          return b.progress - a.progress;
        case 'progress-asc':
          return a.progress - b.progress;
        default:
          return 0;
      }
    });
    return sorted;
  }, [scopedProjects, searchQuery, typeFilter, statusFilter, sortBy]);

  return (
    <div className="space-y-4">
      {/* 3-Card Portfolio KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <CompactStatCard
          label="Total Projects"
          value={summary.total}
          sublabel={`${summary.active} active · ${summary.inReview} in review`}
        />
        <CompactStatCard
          label="Completed"
          value={summary.completed}
          sublabel="Closed cycles"
        />
        <CompactStatCard
          label="Avg. Progress"
          value={`${summary.avgProgress}%`}
          sublabel={scopeLabel ?? 'Across visible scope'}
          accent="green"
        />
      </div>

      {/* Compact Search, Status & More Filters Toolbar */}
      <div className="space-y-2">
        <CompactFilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search project name, ID, owner, or framework..."
          searchAriaLabel="Search projects"
          primaryFilters={
            <ToolbarSelect
              inline
              ariaLabel="Filter by project status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'In Review', label: 'In Review' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          }
          mobilePrimaryFilters={
            <ToolbarSelect
              id="proj-mobile-status"
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'In Review', label: 'In Review' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          }
          secondaryFilters={
            <>
              <ToolbarSelect
                id="proj-filter-type"
                label="Project Type"
                value={typeFilter}
                onChange={setTypeFilter}
                options={[
                  { value: 'All', label: 'All Types' },
                  { value: 'Audit Readiness', label: 'Audit Readiness' },
                  {
                    value: 'Continuous Monitoring',
                    label: 'Continuous Monitoring',
                  },
                  { value: 'Vendor Review', label: 'Vendor Review' },
                  { value: 'Regulatory', label: 'Regulatory' },
                ]}
              />
              <ToolbarSelect
                id="proj-filter-sort"
                label="Sort"
                value={sortBy}
                onChange={(val) => setSortBy(val as SortOption)}
                options={[
                  { value: 'date-asc', label: 'Target Date ↑' },
                  { value: 'date-desc', label: 'Target Date ↓' },
                  { value: 'name-asc', label: 'Name A–Z' },
                  { value: 'progress-desc', label: 'Progress High' },
                  { value: 'progress-asc', label: 'Progress Low' },
                ]}
              />
            </>
          }
          activeSecondaryChips={activeSecondaryChips}
          mobileActiveFilterCount={mobileActiveFilterCount}
          hasActiveFilters={hasActiveFilters}
          onClearSecondary={handleClearSecondary}
          onResetAll={handleResetFilters}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[#6C7B74]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#141F1A] tabular-nums">
              {filteredProjects.length} of {scopedProjects.length} projects shown
            </span>
            {scopeLabel && (
              <>
                <span className="text-[#D2DAD5]" aria-hidden="true">
                  ·
                </span>
                <span>{scopeLabel}</span>
              </>
            )}
          </div>
          {(readOnly || !canManageProjects) && (
            <StatusBadge label="Read-only" tone="neutral" />
          )}
        </div>
      </div>

      {/* Project Cards Grid or Empty State */}
      {filteredProjects.length === 0 ? (
        <section className="rounded-2xl border border-[#E5EAE7] bg-white shadow-[var(--shadow-panel)]">
          <EmptyState
            icon={FolderSearch}
            title="No matching projects"
            description={
              scopedProjects.length === 0
                ? 'There are no projects assigned in your current scope.'
                : 'No projects match your current search or filter selection.'
            }
            actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const isCompleted = project.status === 'Completed';
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProjectId(project.id)}
                className="group flex h-full flex-col justify-between rounded-2xl border border-[#E5EAE7] bg-white p-4 text-left shadow-[var(--shadow-panel)] transition-colors hover:border-[#118253]/45 hover:bg-[#FCFDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118253]"
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold text-[#118253] tabular-nums">
                      {project.id}
                    </span>
                    <StatusBadge
                      label={project.status}
                      tone={STATUS_TONE[project.status]}
                    />
                  </div>

                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#6C7B74]">
                    {project.type}
                  </p>

                  <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[#141F1A] group-hover:text-[#0C6842]">
                    {project.name}
                  </h3>

                  <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#52615A]">
                    <span className="font-medium text-[#37463F]">{project.framework}</span>
                    <span className="text-[#C5D0CA]" aria-hidden="true">·</span>
                    <span className="truncate">{project.owner}</span>
                  </p>
                </div>

                <div className="mt-4 w-full border-t border-[#F0F4F2] pt-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#6C7B74]">Completion</span>
                    <span className="font-mono font-semibold text-[#141F1A] tabular-nums">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-[#1D6FD1]' : 'bg-[#1CA063]'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px] text-[#6C7B74]">
                    <span className="tabular-nums" title="Illustrative program control count">
                      {project.controlsCount} program controls
                    </span>
                    <span className="whitespace-nowrap font-mono tabular-nums">
                      {isCompleted && project.completedDate
                        ? `Done ${formatDate(project.completedDate)}`
                        : `Due ${formatDate(project.targetDate)}`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Project Details Centered Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-drawer-title"
        >
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            aria-label="Close project details backdrop"
            className="fixed inset-0 bg-[#141F1A]/35 backdrop-blur-[1px]"
          />

          <div className="relative z-10 flex max-h-[90vh] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5EAE7] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] font-semibold text-[#118253] tabular-nums">
                    {selectedProject.id}
                  </span>
                  <StatusBadge
                    label={selectedProject.status}
                    tone={STATUS_TONE[selectedProject.status]}
                  />
                  <span className="text-[12px] text-[#6C7B74]">
                    {selectedProject.type}
                  </span>
                </div>
                <h2
                  id="project-drawer-title"
                  className="mt-1.5 text-[18px] font-bold leading-snug tracking-[-0.015em] text-[#141F1A]"
                >
                  {selectedProject.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                aria-label="Close project details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52615A] transition-colors hover:bg-[#F3F6F4] hover:text-[#141F1A] focus-visible:outline-2 focus-visible:outline-[#118253]"
              >
                <X className="h-5 w-5" strokeWidth={1.9} />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="subtle-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6">
              {/* A. Project Overview */}
              <section>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#52615A]">
                  Project Overview
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#37463F]">
                  {selectedProject.description ??
                    'No summary description provided for this project yet.'}
                </p>

                <dl className="mt-3.5 grid grid-cols-2 gap-3 rounded-xl border border-[#ECEFED] bg-[#FAFBFB] p-3.5 text-[12.5px]">
                  <div>
                    <dt className="text-[#6C7B74]">Framework</dt>
                    <dd className="mt-0.5 font-semibold text-[#141F1A]">
                      {selectedProject.framework}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6C7B74]">Owner</dt>
                    <dd className="mt-0.5 font-semibold text-[#141F1A]">
                      {selectedProject.owner}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6C7B74]">Start Date</dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#141F1A] tabular-nums">
                      {formatDate(selectedProject.startDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6C7B74]">
                      {selectedProject.status === 'Completed' &&
                      selectedProject.completedDate
                        ? 'Completed Date'
                        : 'Target Date'}
                    </dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#141F1A] tabular-nums">
                      {selectedProject.status === 'Completed' &&
                      selectedProject.completedDate
                        ? formatDate(selectedProject.completedDate)
                        : formatDate(selectedProject.targetDate)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#52615A]">
                      Completion Progress
                    </span>
                    <span className="font-mono font-semibold text-[#118253] tabular-nums">
                      {selectedProject.progress}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EDF2EF]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        selectedProject.status === 'Completed'
                          ? 'bg-[#1D6FD1]'
                          : 'bg-[#1CA063]'
                      }`}
                      style={{ width: `${selectedProject.progress}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* B. Project Summary (Clearly labeled illustrative demo counts) */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#52615A]">
                    Program Summary
                  </h3>
                  <span className="rounded-md bg-[#F3F6F4] px-2 py-0.5 text-[10.5px] font-medium text-[#52615A]">
                    Illustrative demo totals
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#6C7B74]">
                  Figures below represent illustrative program totals and are not dynamically linked to individual module records in this static prototype.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {[
                    {
                      label: 'Objectives',
                      value: selectedProject.objectives?.length ?? 0,
                    },
                    {
                      label: 'Risks',
                      value: selectedProject.illustrativeSummary?.risks ?? 0,
                    },
                    {
                      label: 'Controls',
                      value: selectedProject.controlsCount,
                    },
                    {
                      label: 'Control Tests',
                      value:
                        selectedProject.illustrativeSummary?.controlTests ?? 0,
                    },
                    {
                      label: 'Evidence',
                      value: selectedProject.illustrativeSummary?.evidence ?? 0,
                    },
                    {
                      label: 'Open Issues',
                      value:
                        selectedProject.illustrativeSummary?.openIssues ?? 0,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[#ECEFED] bg-[#FAFBFB] px-3 py-2.5"
                    >
                      <p className="text-[11px] font-medium text-[#6C7B74]">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[17px] font-bold text-[#141F1A] tabular-nums">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Objectives List */}
                <div className="mt-3.5 rounded-xl border border-[#ECEFED] bg-white p-3.5">
                  <h4 className="text-[12.5px] font-semibold text-[#141F1A]">
                    Key Objectives
                  </h4>
                  {selectedProject.objectives &&
                  selectedProject.objectives.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#37463F]">
                      {selectedProject.objectives.map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#118253]"
                            aria-hidden="true"
                          />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-[12.5px] text-[#6C7B74]">
                      No objectives defined yet.
                    </p>
                  )}
                </div>
              </section>

              {/* C. Project Workflow Navigation */}
              <section>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#52615A]">
                  Workflow Navigation
                </h3>
                <p className="mt-1 text-[11.5px] text-[#6C7B74]">
                  Jump to related workspace modules permitted for your role.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const canOpen =
                      step.targetView && allowedViewIds.has(step.targetView);
                    const isCurrent = step.id === 'project';
                    return (
                      <div key={step.id} className="inline-flex items-center gap-1.5">
                        {canOpen ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(null);
                              onNavigate(step.targetView!);
                            }}
                            title={`Open ${step.label} module`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CBE3D5] bg-[#ECF7F1] px-2.5 py-1.5 text-[12px] font-semibold text-[#0C6842] transition-colors hover:border-[#118253] hover:bg-[#DCF2E5] focus-visible:outline-2 focus-visible:outline-[#118253]"
                          >
                            <span>{step.label}</span>
                            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.2} />
                          </button>
                        ) : (
                          <span
                            title={
                              isCurrent
                                ? 'Current project view'
                                : step.targetView
                                  ? 'Not available in your current role'
                                  : step.note
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium ${
                              isCurrent
                                ? 'border-[#118253] bg-[#118253] text-white'
                                : 'border-[#E5EAE7] bg-[#F4F6F5] text-[#6C7B74]'
                            }`}
                          >
                            {!isCurrent && step.targetView && (
                              <Lock className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                            )}
                            <span>{step.label}</span>
                          </span>
                        )}
                        {idx < WORKFLOW_STEPS.length - 1 && (
                          <ChevronRight
                            className="h-3.5 w-3.5 shrink-0 text-[#BAC6C0]"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E5EAE7] bg-[#FAFBFB] px-5 py-3.5 sm:px-6">
              {canManageProjects ? (
                <>
                  <span className="text-[12px] text-[#65756E]">
                    Demo edit updates session state only.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(null)}
                      className="rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#52615A] transition-colors hover:bg-[#EDF2EF] hover:text-[#141F1A] focus-visible:outline-2 focus-visible:outline-[#118253]"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEditProject(selectedProject);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#118253] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0C6842] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#118253]"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={2.2} />
                      Edit Project
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#52615A]">
                    <Lock className="h-3.5 w-3.5 text-[#788780]" strokeWidth={2} aria-hidden="true" />
                    <span>Read-only access in this role</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(null)}
                    className="rounded-xl border border-[#DFE6E2] bg-white px-4 py-2 text-[13px] font-medium text-[#141F1A] transition-colors hover:bg-[#F3F6F4] focus-visible:outline-2 focus-visible:outline-[#118253]"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

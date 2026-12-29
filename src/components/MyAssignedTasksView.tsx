import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Upload } from 'lucide-react';
import type { AssignedTaskItem, ControlItem } from '../types/grc';
import { resolveControlForRecord } from '../utils/testing';
import { EmptyState, StatusBadge, TableCard } from './ui/DesignSystem';
import type { BadgeTone } from './ui/DesignSystem';

interface MyAssignedTasksViewProps {
  tasks: AssignedTaskItem[];
  controls: ControlItem[];
  onSubmitTask: (taskId: string) => void;
  onOpenEvidenceSubmit?: (evidenceId: string) => void;
}

type TaskFilterTab = 'All' | AssignedTaskItem['status'];

const PRIORITY_TONE: Record<AssignedTaskItem['priority'], BadgeTone> = {
  High: 'danger',
  Medium: 'warning',
  Low: 'success',
};

const TASK_STATUS_TONE: Record<AssignedTaskItem['status'], BadgeTone> = {
  Pending: 'warning',
  'In Progress': 'info',
  'Under Review': 'indigo',
  Submitted: 'success',
};

const FILTER_TABS: TaskFilterTab[] = [
  'All',
  'Pending',
  'In Progress',
  'Under Review',
  'Submitted',
];

export function MyAssignedTasksView({
  tasks,
  controls,
  onSubmitTask,
  onOpenEvidenceSubmit,
}: MyAssignedTasksViewProps) {
  const [statusFilter, setStatusFilter] = useState<TaskFilterTab>('All');

  const filteredTasks = useMemo(
    () =>
      statusFilter === 'All'
        ? tasks
        : tasks.filter((t) => t.status === statusFilter),
    [tasks, statusFilter],
  );

  const handleSubmitTask = (task: AssignedTaskItem) => {
    if (task.status !== 'Pending' && task.status !== 'In Progress') return;
    if (task.evidenceId && onOpenEvidenceSubmit) {
      onOpenEvidenceSubmit(task.evidenceId);
      return;
    }
    onSubmitTask(task.id);
  };

  const pendingCount = tasks.filter(
    (t) => t.status === 'Pending' || t.status === 'In Progress',
  ).length;

  return (
    <div className="space-y-5">
      {/* Status filter toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7ECE9] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F3F6F4] p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white text-[#141F1A] shadow-sm'
                  : 'text-[#52615A] hover:text-[#141F1A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[13px] text-[#6C7B74] tabular-nums">
          <span>{filteredTasks.length} assigned</span>
          <span className="text-[#C5D0CA]" aria-hidden="true">
            ·
          </span>
          <span className="font-medium text-[#118253]">
            {pendingCount} action needed
          </span>
        </div>
      </div>

      {/* Scoped tasks table */}
      <TableCard
        title="Assigned to You"
        subtitle="Only tasks assigned to your contributor preview"
      >
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No tasks in this status"
            description="No assigned tasks match the selected filter. Switch back to All to review your current queue."
            actionLabel="Show All Tasks"
            onAction={() => setStatusFilter('All')}
          />
        ) : (
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#ECEFED] bg-[#FAFBFB] text-[12px] font-semibold text-[#5C6B64]">
                <th className="px-5 py-3">Task Name</th>
                <th className="px-4 py-3">Related Project</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Due Date</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F0] text-[13.5px]">
              {filteredTasks.map((task) => {
                const canSubmit =
                  task.status === 'Pending' || task.status === 'In Progress';
                const liveControl = resolveControlForRecord(
                  controls,
                  task.controlId,
                  task.controlCode,
                );
                const displayControlCode = liveControl?.code ?? task.controlCode;

                return (
                  <tr key={task.id} className="hover:bg-[#F6FAF8]">
                    <td className="max-w-[340px] px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px] font-semibold text-[#118253] tabular-nums whitespace-nowrap">
                          {task.referenceCode}
                        </span>
                        <span className="truncate font-medium text-[#141F1A]">
                          {task.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#6C7B74]">
                        {task.taskType}
                        <span className="mx-1.5 text-[#C1CCC6]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono">{displayControlCode}</span>
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-[#37463F]">
                      {task.relatedProject}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge
                        label={task.priority}
                        tone={PRIORITY_TONE[task.priority]}
                      />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge
                        label={task.status}
                        tone={TASK_STATUS_TONE[task.status]}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[12.5px] text-[#52615A] tabular-nums whitespace-nowrap">
                      {task.dueDate}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {canSubmit ? (
                        <button
                          type="button"
                          onClick={() => handleSubmitTask(task)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#118253] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#0C6842]"
                        >
                          <Upload className="h-3.5 w-3.5" strokeWidth={2.2} />
                          {task.evidenceId ? 'Submit Evidence' : 'Submit Update'}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6C7B74]">
                          {task.status === 'Submitted' && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-[#118253]"
                              strokeWidth={2.2}
                            />
                          )}
                          {task.status === 'Submitted'
                            ? 'Submitted'
                            : 'Awaiting review'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </TableCard>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { NavSection, NavItem, StatusBadge } from '@drift/design/components';
import { useIntegrationMethod } from '@drift/plugin-api';

interface NavSectionProps {
  onSelect?: (item: { id: string; type?: string; data?: unknown }) => void;
}

interface TodoistTask {
  id: string;
  content: string;
  priority: number;
  completed: boolean;
}

interface ListTasksOutput {
  tasks: TodoistTask[];
}

const PRIORITY_STATUS: Record<number, 'error' | 'pending' | 'idle' | 'success'> = {
  4: 'error',    // p1 - urgent
  3: 'pending',  // p2 - high
  2: 'idle',     // p3 - medium
  1: 'idle',     // p4 - low
};

export default function TodoistNavSection({ onSelect }: NavSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const { call, data, loading } = useIntegrationMethod<ListTasksOutput>('todoist', 'list_tasks');

  useEffect(() => {
    void call();
  }, [call]);

  const tasks = (data?.tasks ?? []).filter((t) => !t.completed);

  return (
    <NavSection
      section={{ id: 'todoist', label: `Todoist (${tasks.length})`, items: [] }}
      isExpanded={isExpanded}
      onToggle={(_, expanded) => setIsExpanded(expanded)}
    >
      {loading && (
        <div className="px-4 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          Loading tasks...
        </div>
      )}

      {tasks.map((task) => (
        <NavItem
          key={task.id}
          item={{
            id: task.id,
            label: task.content,
            variant: 'item',
            meta: <StatusBadge status={PRIORITY_STATUS[task.priority] ?? 'idle'} size="sm" />,
          }}
          onSelect={() =>
            onSelect?.({ id: task.id, type: 'todoist_task', data: task })
          }
        />
      ))}

      {!loading && tasks.length === 0 && (
        <div className="px-4 py-2 text-xs italic" style={{ color: 'var(--text-muted)' }}>
          All done!
        </div>
      )}
    </NavSection>
  );
}

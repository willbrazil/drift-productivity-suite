import { useState, useEffect, useCallback } from 'react';
import { NavSection, NavItem, StatusBadge } from '@drift/design/components';
import { usePluginStorage, useIntegrationMethod } from '@drift/plugin-api';

interface NavSectionProps {
  onSelect?: (item: { id: string; type?: string; data?: unknown }) => void;
}

type FocusState = 'idle' | 'focusing' | 'break';

interface FocusSession {
  taskId: string;
  taskName: string;
  startedAt: number;
  duration: number; // minutes
}

function formatRemaining(startedAt: number, durationMin: number): string {
  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  const remaining = Math.max(0, durationMin * 60 - elapsed);
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function FocusModeNavSection({ onSelect }: NavSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [state, setState] = useState<FocusState>('idle');
  const [session, setSession] = useState<FocusSession | null>(null);
  const [tick, setTick] = useState(0);
  const [completedToday, setCompletedToday] = usePluginStorage<number>('completed-today', 0);

  // Tick every second when focusing
  useEffect(() => {
    if (state === 'idle') return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [state]);

  // Check if timer expired
  useEffect(() => {
    if (!session || state !== 'focusing') return;
    const elapsed = (Date.now() - session.startedAt) / 1000;
    if (elapsed >= session.duration * 60) {
      setState('break');
      setCompletedToday((n: number) => n + 1);
    }
  }, [tick, session, state]);

  const startFocus = useCallback((taskId: string, taskName: string) => {
    setSession({ taskId, taskName, startedAt: Date.now(), duration: 25 });
    setState('focusing');
  }, []);

  const stopFocus = useCallback(() => {
    setState('idle');
    setSession(null);
  }, []);

  return (
    <NavSection
      section={{ id: 'focus-mode', label: 'Focus Mode', items: [] }}
      isExpanded={isExpanded}
      onToggle={(_, expanded) => setIsExpanded(expanded)}
    >
      {state === 'idle' && (
        <>
          <NavItem
            item={{
              id: 'status',
              label: 'Ready to focus',
              variant: 'item',
              meta: <StatusBadge status="idle" size="sm" />,
            }}
          />
          <NavItem
            item={{
              id: 'completed',
              label: `Sessions today: ${completedToday}`,
              variant: 'item',
            }}
          />
          <div className="px-3 pb-2 pt-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                startFocus('quick', 'Quick Focus');
              }}
              className="w-full px-2 py-1 text-xs rounded"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'white' }}
            >
              Start 25min Focus
            </button>
          </div>
        </>
      )}

      {state === 'focusing' && session && (
        <>
          <NavItem
            item={{
              id: 'active',
              label: `Focusing: ${formatRemaining(session.startedAt, session.duration)}`,
              variant: 'item',
              meta: <StatusBadge status="pending" size="sm" />,
            }}
          />
          <NavItem
            item={{ id: 'task', label: session.taskName, variant: 'item' }}
          />
          <div className="px-3 pb-2 pt-1">
            <button
              onClick={(e) => { e.stopPropagation(); stopFocus(); }}
              className="w-full px-2 py-1 text-xs rounded"
              style={{ backgroundColor: 'var(--surface-elevated)', color: 'var(--text-secondary)' }}
            >
              Stop
            </button>
          </div>
        </>
      )}

      {state === 'break' && (
        <>
          <NavItem
            item={{
              id: 'break',
              label: 'Take a break!',
              variant: 'item',
              meta: <StatusBadge status="success" size="sm" />,
            }}
          />
          <div className="px-3 pb-2 pt-1">
            <button
              onClick={(e) => { e.stopPropagation(); stopFocus(); }}
              className="w-full px-2 py-1 text-xs rounded"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'white' }}
            >
              Done
            </button>
          </div>
        </>
      )}
    </NavSection>
  );
}

'use client';

import { HourlyStatus } from '@/lib/storage';

interface HourlyTrackerProps {
  hourlyStatus: HourlyStatus;
  onStatusChange: (hour: number, status: 'not-started' | 'in-progress' | 'completed') => void;
}

const hours = Array.from({ length: 24 }, (_, i) => i);

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 border-green-300 text-green-900';
    case 'in-progress':
      return 'bg-blue-100 border-blue-300 text-blue-900';
    default:
      return 'bg-gray-100 border-gray-300 text-gray-600';
  }
};

const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'completed':
      return '✓';
    case 'in-progress':
      return '⟳';
    default:
      return '○';
  }
};

export function HourlyTracker({ hourlyStatus, onStatusChange }: HourlyTrackerProps) {
  const getNextStatus = (
    current: 'not-started' | 'in-progress' | 'completed'
  ): 'not-started' | 'in-progress' | 'completed' => {
    switch (current) {
      case 'not-started':
        return 'in-progress';
      case 'in-progress':
        return 'completed';
      case 'completed':
        return 'not-started';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <h3 className="font-semibold text-sm mb-4">Hourly Tracking (24 Hours)</h3>
      
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-12">
        {hours.map(hour => {
          const status = hourlyStatus[hour] || 'not-started';
          const timeStr = `${String(hour).padStart(2, '0')}:00`;

          return (
            <div key={hour} className="flex flex-col items-center gap-1">
              <button
                onClick={() => onStatusChange(hour, getNextStatus(status))}
                className={`
                  w-12 h-12 rounded border-2 font-semibold text-sm
                  transition-all hover:shadow-md active:scale-95
                  ${getStatusColor(status)}
                  flex items-center justify-center
                `}
                title={`${timeStr} - Click to cycle status`}
              >
                {getStatusLabel(status)}
              </button>
              <span className="text-xs font-medium text-muted-foreground">{String(hour).padStart(2, '0')}</span>
            </div>
          );
        })}
      </div>

      <div className="flex gap-4 mt-6 pt-4 border-t border-border text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gray-100 border border-gray-300" />
          <span className="text-muted-foreground">Not Started</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-100 border border-blue-300" />
          <span className="text-muted-foreground">In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-300" />
          <span className="text-muted-foreground">Completed</span>
        </div>
      </div>
    </div>
  );
}

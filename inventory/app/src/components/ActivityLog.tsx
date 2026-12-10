import React from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import { ActivityEntry } from '../types';

interface ActivityLogProps {
  entries: ActivityEntry[];
  onResetDemo: () => void;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ entries, onResetDemo }) => {
  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          <h2 className="text-base font-bold text-slate-100">Recent Activity</h2>
        </div>
        <button
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Sample Data
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No activity recorded yet.</div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-200">
                  <span className="font-semibold text-white">{entry.user}</span>{' '}
                  {entry.action === 'take' && (
                    <span className="text-red-300">took {Math.abs(entry.delta ?? 0)}</span>
                  )}
                  {entry.action === 'restock' && (
                    <span className="text-emerald-300">added +{entry.delta}</span>
                  )}
                  {entry.action === 'ordered' && (
                    <span className="text-blue-300">ordered +{entry.delta}</span>
                  )}
                  {entry.action === 'received' && (
                    <span className="text-emerald-300">received +{entry.delta}</span>
                  )}
                  {entry.action === 'added' && (
                    <span className="text-amber-300">added new part</span>
                  )}{' '}
                  — <span className="font-medium text-slate-100">{entry.itemName}</span>
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {entry.locationCode}
                  {entry.newQty !== undefined ? ` • Now ${entry.newQty} in stock` : ''}
                </p>
              </div>
              <span className="text-[11px] text-slate-500 shrink-0">
                {formatTime(entry.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

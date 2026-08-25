import React from 'react';
import { Lock, Clock, Copy, ShieldCheck, KeyRound } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { HealthItemReport } from '../services/healthEvaluator';
import { useVaultStore } from '../../vault/stores/useVaultStore';

interface HealthIssueListProps {
  reports: HealthItemReport[];
  activeFilter: string;
}

export const HealthIssueList: React.FC<HealthIssueListProps> = ({ reports, activeFilter }) => {
  const { openItemModal } = useVaultStore();

  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-sm">
        <div className="max-w-sm mx-auto space-y-2">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No issues found</h3>
          <p className="text-xs text-slate-500">
            {activeFilter === 'ALL'
              ? 'All credentials in your vault are strong, unique, and up to date!'
              : `No items matching the "${activeFilter.toLowerCase()}" filter.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="divide-y divide-slate-100">
        {reports.map((report) => {
          const item = report.item;

          return (
            <div
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
            >
              {/* Item Info & Badges */}
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 mt-0.5 sm:mt-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-slate-900 truncate">
                      {item.title}
                    </span>

                    {/* Risk / Health Badges */}
                    {report.strength.score <= 1 && (
                      <Badge variant="danger" className="text-[10px] py-0">
                        Very Weak
                      </Badge>
                    )}
                    {report.strength.score === 2 && (
                      <Badge variant="warning" className="text-[10px] py-0">
                        Weak
                      </Badge>
                    )}
                    {report.isReused && (
                      <Badge variant="warning" className="text-[10px] py-0 gap-1">
                        <Copy className="w-3 h-3" />
                        <span>Reused ({report.reusedCount} items)</span>
                      </Badge>
                    )}
                    {report.isOld && (
                      <Badge variant="secondary" className="text-[10px] py-0 gap-1 text-slate-600">
                        <Clock className="w-3 h-3" />
                        <span>{report.ageInDays} days old</span>
                      </Badge>
                    )}
                    {report.isHealthy && (
                      <Badge variant="success" className="text-[10px] py-0">
                        Strong & Unique
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    {item.username && <span>{item.username}</span>}
                    {item.username && item.websiteUrl && <span>•</span>}
                    {item.websiteUrl && (
                      <span className="truncate max-w-[200px]">
                        {item.websiteUrl.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions: Update Password */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openItemModal(item, 'edit')}
                  className="gap-1.5 shadow-sm text-xs font-semibold hover:border-blue-500 hover:text-blue-600"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Update Password</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '../../../components/ui/Card';
import { HealthSummary } from '../services/healthEvaluator';

interface SecurityScoreCardProps {
  summary: HealthSummary;
}

export const SecurityScoreCard: React.FC<SecurityScoreCardProps> = ({ summary }) => {
  const getScoreIcon = () => {
    if (summary.overallScore >= 90) {
      return <ShieldCheck className="w-8 h-8 text-emerald-600" />;
    }
    if (summary.overallScore >= 70) {
      return <ShieldCheck className="w-8 h-8 text-blue-600" />;
    }
    if (summary.overallScore >= 40) {
      return <AlertTriangle className="w-8 h-8 text-amber-600" />;
    }
    return <ShieldAlert className="w-8 h-8 text-rose-600" />;
  };

  const getScoreMessage = () => {
    if (summary.totalLoginItems === 0) {
      return 'No password items in your vault yet. Add credentials to evaluate security.';
    }
    if (summary.overallScore >= 90) {
      return 'Excellent vault security! Your passwords are strong, unique, and up to date.';
    }
    if (summary.overallScore >= 70) {
      return 'Good overall security, with a few recommendations to strengthen credentials.';
    }
    if (summary.overallScore >= 40) {
      return 'Your vault has vulnerabilities. Update weak and reused passwords to improve protection.';
    }
    return 'Critical security risks detected! Several passwords are very weak or duplicated across multiple accounts.';
  };

  return (
    <Card className="border-slate-200 shadow-sm overflow-hidden">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Score details */}
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 shadow-inner">
              {getScoreIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {summary.overallScore}%
                </span>
                <span
                  className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    summary.scoreStatus === 'Excellent'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : summary.scoreStatus === 'Good'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : summary.scoreStatus === 'Warning'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {summary.scoreStatus}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                {getScoreMessage()}
              </p>
            </div>
          </div>

          {/* Progress bar visual */}
          <div className="w-full sm:w-64 space-y-2">
            <div className="flex justify-between text-xs text-slate-500 font-medium">
              <span>Security Health</span>
              <span className="font-bold text-slate-800">{summary.overallScore}/100</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  summary.overallScore >= 90
                    ? 'bg-emerald-500'
                    : summary.overallScore >= 70
                    ? 'bg-blue-500'
                    : summary.overallScore >= 40
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${summary.overallScore}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

import React from 'react';
import { AlertCircle, Copy, Clock, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '../../../components/ui/Card';
import { HealthSummary } from '../services/healthEvaluator';

export type HealthFilterCategory = 'ALL' | 'WEAK' | 'REUSED' | 'OLD' | 'STRONG';

interface HealthMetricsGridProps {
  summary: HealthSummary;
  activeFilter: HealthFilterCategory;
  onSelectFilter: (category: HealthFilterCategory) => void;
}

export const HealthMetricsGrid: React.FC<HealthMetricsGridProps> = ({
  summary,
  activeFilter,
  onSelectFilter,
}) => {
  const metrics = [
    {
      id: 'WEAK' as HealthFilterCategory,
      title: 'Weak Passwords',
      count: summary.weakCount,
      icon: AlertCircle,
      desc: 'Vulnerable to guessing',
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      activeBorder: 'border-rose-500 ring-2 ring-rose-200',
    },
    {
      id: 'REUSED' as HealthFilterCategory,
      title: 'Reused Passwords',
      count: summary.reusedCount,
      icon: Copy,
      desc: 'Shared across multiple items',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      activeBorder: 'border-orange-500 ring-2 ring-orange-200',
    },
    {
      id: 'OLD' as HealthFilterCategory,
      title: 'Old Passwords',
      count: summary.oldCount,
      icon: Clock,
      desc: 'Not updated in >90 days',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      activeBorder: 'border-amber-500 ring-2 ring-amber-200',
    },
    {
      id: 'STRONG' as HealthFilterCategory,
      title: 'Strong Passwords',
      count: summary.strongCount,
      icon: ShieldCheck,
      desc: 'Robust and resilient',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      activeBorder: 'border-emerald-500 ring-2 ring-emerald-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m) => {
        const Icon = m.icon;
        const isSelected = activeFilter === m.id;

        return (
          <div
            key={m.id}
            onClick={() => onSelectFilter(isSelected ? 'ALL' : m.id)}
            className="cursor-pointer transition-all"
          >
            <Card
              className={`hover:shadow-md transition-all ${
                isSelected ? m.activeBorder : 'border-slate-200'
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {m.title}
                  </span>
                  <div className={`p-2 rounded-xl ${m.bgColor} ${m.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-2xl font-bold text-slate-900">{m.count}</div>
                  <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
};

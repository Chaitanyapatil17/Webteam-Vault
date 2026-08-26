import React, { useState, useMemo } from 'react';
import { Shield, Lock, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SecurityScoreCard } from '../features/security/components/SecurityScoreCard';
import { HealthMetricsGrid, HealthFilterCategory } from '../features/security/components/HealthMetricsGrid';
import { HealthIssueList } from '../features/security/components/HealthIssueList';
import { ReusedClustersView } from '../features/security/components/ReusedClustersView';
import { usePasswordHealth } from '../features/security/hooks/usePasswordHealth';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { VaultItemModal } from '../features/vault/components/VaultItemModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';

export const SecurityPage: React.FC = () => {
  const { summary, reports, reusedClusters, isUnlocked, oldAgeDays, setOldAgeDays } =
    usePasswordHealth();
  const { openUnlockModal } = useVaultStore();

  const [activeFilter, setActiveFilter] = useState<HealthFilterCategory>('ALL');

  // Filtered reports based on active tab
  const filteredReports = useMemo(() => {
    switch (activeFilter) {
      case 'WEAK':
        return reports.filter((r) => r.isWeak);
      case 'REUSED':
        return reports.filter((r) => r.isReused);
      case 'OLD':
        return reports.filter((r) => r.isOld);
      case 'STRONG':
        return reports.filter((r) => r.isHealthy);
      case 'ALL':
      default:
        // By default show all items with at least one issue, or all if none
        const withIssues = reports.filter((r) => r.isWeak || r.isReused || r.isOld);
        return withIssues.length > 0 ? withIssues : reports;
    }
  }, [reports, activeFilter]);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-6xl w-full select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Password Health Dashboard
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Zero-knowledge, client-side analysis of password strength, reuse, and age.
          </p>
        </div>

        {/* Age Threshold Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Age Threshold:</span>
          <select
            value={oldAgeDays}
            onChange={(e) => setOldAgeDays(parseInt(e.target.value, 10))}
            className="h-8 px-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={60}>60 days</option>
            <option value={90}>90 days (Default)</option>
            <option value={180}>180 days</option>
            <option value={365}>1 year</option>
          </select>
        </div>
      </div>

      {/* Locked Vault Banner */}
      {!isUnlocked ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h2 className="text-base font-bold text-slate-900">Vault is Locked</h2>
            <p className="text-xs text-slate-600">
              Password health analysis is executed locally in your browser memory. Unlock your vault with your master password to analyze password health.
            </p>
          </div>
          <Button size="sm" onClick={openUnlockModal} className="gap-1.5">
            <Lock className="w-4 h-4" />
            <span>Unlock Vault</span>
          </Button>
        </div>
      ) : (
        <>
          {/* Security Score Card */}
          <SecurityScoreCard summary={summary} />

          {/* Health Metrics Grid */}
          <HealthMetricsGrid
            summary={summary}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />

          {/* Reused Password Clusters (if any) */}
          {(activeFilter === 'ALL' || activeFilter === 'REUSED') && reusedClusters.length > 0 && (
            <ReusedClustersView clusters={reusedClusters} />
          )}

          {/* Filtered Issues List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-bold text-slate-900">
                  {activeFilter === 'ALL'
                    ? 'Security Issues & Recommendations'
                    : activeFilter === 'WEAK'
                    ? 'Weak & Very Weak Passwords'
                    : activeFilter === 'REUSED'
                    ? 'Reused Password Items'
                    : activeFilter === 'OLD'
                    ? `Old Passwords (>${oldAgeDays} days)`
                    : 'Strong & Resilient Passwords'}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Showing {filteredReports.length} items</span>
              </div>
            </div>

            <HealthIssueList
              reports={filteredReports}
              activeFilter={activeFilter}
            />
          </div>
        </>
      )}

      {/* Modals */}
      <VaultItemModal />
      <VaultUnlockModal />
    </div>
  );
};

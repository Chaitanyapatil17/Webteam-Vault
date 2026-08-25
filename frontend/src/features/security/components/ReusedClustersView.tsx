import React from 'react';
import { Copy, Lock, KeyRound } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { ReusedPasswordCluster } from '../services/healthEvaluator';
import { useVaultStore } from '../../vault/stores/useVaultStore';

interface ReusedClustersViewProps {
  clusters: ReusedPasswordCluster[];
}

export const ReusedClustersView: React.FC<ReusedClustersViewProps> = ({ clusters }) => {
  const { openItemModal } = useVaultStore();

  if (clusters.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Reused Password Clusters</h3>
          <p className="text-xs text-slate-500">
            These accounts share identical passwords. If one service is compromised, all shared accounts are vulnerable.
          </p>
        </div>
        <Badge variant="warning" className="text-xs">
          {clusters.length} {clusters.length === 1 ? 'Cluster' : 'Clusters'}
        </Badge>
      </div>

      <div className="space-y-3">
        {clusters.map((cluster, idx) => (
          <div
            key={idx}
            className="bg-white border border-amber-200 rounded-xl p-4 shadow-sm space-y-3"
          >
            {/* Cluster Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Copy className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-semibold text-slate-700">
                  Shared across {cluster.count} accounts
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                {cluster.passwordMasked}
              </span>
            </div>

            {/* Clustered Items */}
            <div className="divide-y divide-slate-100">
              {cluster.items.map((item) => (
                <div
                  key={item.id}
                  className="py-2 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-800 truncate">{item.title}</span>
                    {item.username && (
                      <span className="text-xs text-slate-400 truncate">({item.username})</span>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openItemModal(item, 'edit')}
                    className="text-xs gap-1 py-1 h-7"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Update Password</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

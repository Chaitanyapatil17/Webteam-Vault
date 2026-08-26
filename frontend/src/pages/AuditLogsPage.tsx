import React, { useState, useEffect, useCallback } from 'react';
import {
  History,
  Shield,
  KeyRound,
  User,
  Share2,
  Folder,
  Lock,
  ChevronLeft,
  ChevronRight,
  Filter,
  Monitor,
  Globe,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AuditLog, AuditAction } from '../types';
import { fetchAuditLogsApi } from '../features/audit/services/auditApi';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionFilter, setActionFilter] = useState<AuditAction | ''>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAuditLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetchAuditLogsApi({
        page,
        limit: 15,
        action: actionFilter ? actionFilter : undefined,
      });
      setLogs(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const getActionConfig = (action: AuditAction) => {
    switch (action) {
      case 'USER_REGISTERED':
        return { label: 'Account Registered', icon: User, color: 'text-blue-600', bg: 'bg-blue-50' };
      case 'USER_LOGIN':
        return { label: 'User Signed In', icon: Lock, color: 'text-emerald-600', bg: 'bg-emerald-50' };
      case 'USER_LOGOUT':
        return { label: 'User Signed Out', icon: Lock, color: 'text-slate-600', bg: 'bg-slate-50' };
      case 'VAULT_ITEM_CREATED':
        return { label: 'Vault Item Created', icon: KeyRound, color: 'text-blue-600', bg: 'bg-blue-50' };
      case 'VAULT_ITEM_ACCESSED':
        return { label: 'Vault Item Accessed', icon: KeyRound, color: 'text-purple-600', bg: 'bg-purple-50' };
      case 'VAULT_ITEM_UPDATED':
        return { label: 'Vault Item Updated', icon: KeyRound, color: 'text-amber-600', bg: 'bg-amber-50' };
      case 'VAULT_ITEM_DELETED':
        return { label: 'Vault Item Deleted', icon: KeyRound, color: 'text-rose-600', bg: 'bg-rose-50' };
      case 'VAULT_ITEM_FAVORITED':
      case 'VAULT_ITEM_UNFAVORITED':
        return { label: 'Favorite Toggled', icon: KeyRound, color: 'text-amber-500', bg: 'bg-amber-50' };
      case 'SHARE_CREATED':
        return { label: 'Item Shared', icon: Share2, color: 'text-indigo-600', bg: 'bg-indigo-50' };
      case 'SHARE_REVOKED':
        return { label: 'Share Revoked', icon: Share2, color: 'text-rose-600', bg: 'bg-rose-50' };
      case 'FOLDER_CREATED':
      case 'FOLDER_UPDATED':
      case 'FOLDER_DELETED':
        return { label: 'Folder Modified', icon: Folder, color: 'text-blue-500', bg: 'bg-blue-50' };
      case 'PROFILE_UPDATED':
        return { label: 'Profile Updated', icon: User, color: 'text-slate-700', bg: 'bg-slate-50' };
      default:
        return { label: action.replace(/_/g, ' '), icon: Shield, color: 'text-slate-600', bg: 'bg-slate-50' };
    }
  };

  const parseBrowserInfo = (userAgent?: string | null) => {
    if (!userAgent) return 'Unknown Device';
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Web Browser';
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-6xl w-full select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Security Audit Logs
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Immutable timeline of security events, authentication, credential access, and sharing activity.
          </p>
        </div>

        {/* Action Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value as AuditAction | '');
              setPage(1);
            }}
            className="h-9 px-3 text-xs rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Security Events</option>
            <option value="USER_LOGIN">Sign In</option>
            <option value="USER_LOGOUT">Sign Out</option>
            <option value="VAULT_ITEM_CREATED">Item Created</option>
            <option value="VAULT_ITEM_ACCESSED">Item Accessed</option>
            <option value="VAULT_ITEM_UPDATED">Item Updated</option>
            <option value="VAULT_ITEM_DELETED">Item Deleted</option>
            <option value="SHARE_CREATED">Share Created</option>
            <option value="SHARE_REVOKED">Share Revoked</option>
            <option value="FOLDER_CREATED">Folder Created</option>
            <option value="PROFILE_UPDATED">Profile Updated</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading audit history...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Shield className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No activity found</h3>
            <p className="text-xs text-slate-400">
              {actionFilter ? 'No security events match the selected action filter.' : 'Security activity will appear here automatically.'}
            </p>
            {actionFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActionFilter('');
                  setPage(1);
                }}
                className="gap-1.5 text-xs mt-2"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filter</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[720px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-3">Resource / Details</th>
                  <th className="py-3 px-3">Client & Device</th>
                  <th className="py-3 px-3">IP Address</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const cfg = getActionConfig(log.action);
                  const Icon = cfg.icon;
                  const meta = log.metadata as Record<string, unknown> | null;

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Event Action */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-1.5 rounded-lg ${cfg.bg} ${cfg.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-semibold text-xs text-slate-900">
                            {cfg.label}
                          </span>
                        </div>
                      </td>

                      {/* Resource / Details */}
                      <td className="py-3.5 px-3">
                        <div className="text-xs text-slate-700">
                          {meta?.title ? (
                            <span className="font-medium text-slate-900">{meta.title as string}</span>
                          ) : meta?.name ? (
                            <span className="font-medium text-slate-900">{meta.name as string}</span>
                          ) : meta?.recipientEmail ? (
                            <span>Recipient: {meta.recipientEmail as string}</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </td>

                      {/* Client / Device */}
                      <td className="py-3.5 px-3">
                        <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Monitor className="w-3 h-3 text-slate-400" />
                          <span>{parseBrowserInfo(log.userAgent)}</span>
                        </div>
                      </td>

                      {/* IP Address */}
                      <td className="py-3.5 px-3">
                        <div className="inline-flex items-center gap-1 text-xs font-mono text-slate-500">
                          <Globe className="w-3 h-3 text-slate-400" />
                          <span>{log.ipAddress || '127.0.0.1'}</span>
                        </div>
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-right text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {logs.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Showing Page {page} of {totalPages} ({total} total events)
            </span>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="p-1.5 h-8 w-8"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || isLoading}
                className="p-1.5 h-8 w-8"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

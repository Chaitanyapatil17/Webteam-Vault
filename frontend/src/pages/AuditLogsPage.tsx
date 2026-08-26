import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  KeyRound,
  FolderClosed,
  User as UserIcon,
  Layers,
  Info,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Download,
  LayoutGrid,
  Clock,
  Shield,
  ArrowUpDown,
} from 'lucide-react';
import { AuditLog, AuditAction } from '../types';
import { fetchAuditLogsApi } from '../features/audit/services/auditApi';
import { useAuthStore } from '../stores/authStore';
import { useVaultStore } from '../features/vault/stores/useVaultStore';

type AuditCategory = 'passwords' | 'folder' | 'users' | 'others';

export const AuditLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setActiveFolderId, setIsFavoriteOnly, setActiveType } = useVaultStore();

  const [activeCategory, setActiveCategory] = useState<AuditCategory>('passwords');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'createdAt' | 'action' | 'name'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(true);

  // Dropdown states
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setIsExportOpen(false);
      }
      if (viewRef.current && !viewRef.current.contains(e.target as Node)) {
        setIsViewOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch audit logs
  const loadAuditLogs = async () => {
    try {
      setIsLoading(true);
      const res = await fetchAuditLogsApi({
        page: 1,
        limit: 100, // Fetch recent batch for client-side search & category filtering
      });
      setLogs(res.items);
    } catch {
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  // Filter logs based on active secondary category
  const categoryFilteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const action = log.action;
      if (activeCategory === 'passwords') {
        return (
          action.startsWith('VAULT_ITEM_') ||
          action === 'PASSWORD_GENERATED' ||
          action === 'VAULT_UNLOCKED'
        );
      }
      if (activeCategory === 'folder') {
        return action.startsWith('FOLDER_');
      }
      if (activeCategory === 'users') {
        return action.startsWith('USER_') || action === 'PROFILE_UPDATED';
      }
      if (activeCategory === 'others') {
        return action.startsWith('SHARE_') || (!action.startsWith('VAULT_ITEM_') && !action.startsWith('FOLDER_') && !action.startsWith('USER_'));
      }
      return true;
    });
  }, [logs, activeCategory]);

  // Apply search query filter
  const searchFilteredLogs = useMemo(() => {
    if (!searchQuery.trim()) return categoryFilteredLogs;
    const q = searchQuery.toLowerCase().trim();
    return categoryFilteredLogs.filter((log) => {
      const meta = log.metadata as Record<string, unknown> | null;
      const title = ((meta?.itemTitle || meta?.title || meta?.name || '') as string).toLowerCase();
      const ip = (log.ipAddress || '').toLowerCase();
      const action = log.action.toLowerCase();
      return title.includes(q) || ip.includes(q) || action.includes(q);
    });
  }, [categoryFilteredLogs, searchQuery]);

  // Apply sorting
  const sortedLogs = useMemo(() => {
    const list = [...searchFilteredLogs];
    return list.sort((a, b) => {
      if (sortField === 'createdAt') {
        const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return sortOrder === 'asc' ? -diff : diff;
      }
      if (sortField === 'action') {
        return sortOrder === 'asc'
          ? a.action.localeCompare(b.action)
          : b.action.localeCompare(a.action);
      }
      if (sortField === 'name') {
        const metaA = a.metadata as Record<string, unknown> | null;
        const metaB = b.metadata as Record<string, unknown> | null;
        const titleA = ((metaA?.itemTitle || metaA?.title || '') as string) || '';
        const titleB = ((metaB?.itemTitle || metaB?.title || '') as string) || '';
        return sortOrder === 'asc'
          ? titleA.localeCompare(titleB)
          : titleB.localeCompare(titleA);
      }
      return 0;
    });
  }, [searchFilteredLogs, sortField, sortOrder]);

  // Pagination calculations
  const totalFiltered = sortedLogs.length;
  const totalPages = Math.ceil(totalFiltered / pageSize) || 1;
  const displayedLogs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedLogs.slice(start, start + pageSize);
  }, [sortedLogs, page, pageSize]);

  const startIndex = totalFiltered === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalFiltered);

  // Helper formatting functions
  const getActionLabel = (action: AuditAction) => {
    switch (action) {
      case 'VAULT_ITEM_ACCESSED':
        return 'Password Accessed';
      case 'VAULT_ITEM_CREATED':
        return 'Password Added';
      case 'VAULT_ITEM_UPDATED':
        return 'Password Updated';
      case 'VAULT_ITEM_DELETED':
        return 'Password Deleted';
      case 'VAULT_ITEM_FAVORITED':
      case 'VAULT_ITEM_UNFAVORITED':
        return 'Password Favorited';
      case 'USER_LOGIN':
        return 'Sign In';
      case 'USER_LOGOUT':
        return 'Sign Out';
      case 'USER_REGISTERED':
        return 'User Registered';
      case 'FOLDER_CREATED':
        return 'Folder Created';
      case 'FOLDER_UPDATED':
        return 'Folder Updated';
      case 'FOLDER_DELETED':
        return 'Folder Deleted';
      case 'SHARE_CREATED':
        return 'Item Shared';
      case 'SHARE_REVOKED':
        return 'Share Revoked';
      case 'PASSWORD_GENERATED':
        return 'Password Generated';
      case 'PROFILE_UPDATED':
        return 'Profile Updated';
      default:
        return action.replace(/_/g, ' ');
    }
  };

  const getReasonLabel = (action: AuditAction) => {
    if (action === 'VAULT_ITEM_ACCESSED') return 'Password Viewed';
    if (action === 'VAULT_ITEM_CREATED') return 'N/A';
    if (action === 'VAULT_ITEM_UPDATED') return 'Password Modified';
    if (action === 'VAULT_ITEM_DELETED') return 'Password Removed';
    return 'N/A';
  };

  const formatTimestamp = (dateStr: string) => {
    const date = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strTime = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
    return `${month} ${day}, ${year} ${strTime}`;
  };

  const getBrowserDisplay = (userAgent?: string | null) => {
    if (!userAgent) return 'Version 151';
    if (userAgent.includes('Chrome/')) {
      const match = userAgent.match(/Chrome\/([0-9]+)/);
      return match ? `Version ${match[1]}` : 'Chrome';
    }
    if (userAgent.includes('Firefox/')) {
      const match = userAgent.match(/Firefox\/([0-9]+)/);
      return match ? `Version ${match[1]}` : 'Firefox';
    }
    if (userAgent.includes('Edg/')) {
      const match = userAgent.match(/Edg\/([0-9]+)/);
      return match ? `Version ${match[1]}` : 'Edge';
    }
    if (userAgent.includes('Safari/')) {
      return 'Safari';
    }
    return 'Version 151';
  };

  // Export handlers
  const handleExportCSV = () => {
    setIsExportOpen(false);
    const headers = ['Name', 'Action', 'Performed By', 'Performed From', 'Performed At', 'IP Address', 'Reason'];
    const rows = sortedLogs.map((log) => {
      const meta = log.metadata as Record<string, unknown> | null;
      const title = (meta?.itemTitle || meta?.title || meta?.name || 'Vault Item') as string;
      const action = getActionLabel(log.action);
      const performer = user?.name || user?.email || 'User';
      const from = getBrowserDisplay(log.userAgent);
      const time = formatTimestamp(log.createdAt);
      const ip = log.ipAddress || '127.0.0.1';
      const reason = getReasonLabel(log.action);
      return [title, action, performer, from, time, ip, reason].map((v) => `"${v}"`).join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `webteam_vault_audit_${activeCategory}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    setIsExportOpen(false);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sortedLogs, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `webteam_vault_audit_${activeCategory}_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const categoryTitleMap: Record<AuditCategory, string> = {
    passwords: 'Passwords',
    folder: 'Folder',
    users: 'Users',
    others: 'Others',
  };

  return (
    <div className="flex h-full bg-white select-none min-w-0">
      {/* ========================================================================= */}
      {/* 1. AUDIT SECONDARY SIDEBAR PANEL (White ~224px wide matching Zoho) */}
      {/* ========================================================================= */}
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col shrink-0 py-3.5 px-2.5 space-y-4 text-sm text-slate-700">
        <div className="px-3 text-xs font-bold text-slate-800 uppercase tracking-wider">
          Audit
        </div>

        <nav className="space-y-1">
          {/* Passwords */}
          <button
            type="button"
            onClick={() => {
              setActiveCategory('passwords');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
              activeCategory === 'passwords'
                ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="w-4 h-4 text-slate-500" />
            <span>Passwords</span>
          </button>

          {/* Folder */}
          <button
            type="button"
            onClick={() => {
              setActiveCategory('folder');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
              activeCategory === 'folder'
                ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FolderClosed className="w-4 h-4 text-slate-500" />
            <span>Folder</span>
          </button>

          {/* Users */}
          <button
            type="button"
            onClick={() => {
              setActiveCategory('users');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
              activeCategory === 'users'
                ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <UserIcon className="w-4 h-4 text-slate-500" />
            <span>Users</span>
          </button>

          {/* Others */}
          <button
            type="button"
            onClick={() => {
              setActiveCategory('others');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left ${
              activeCategory === 'others'
                ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-4 h-4 text-slate-500" />
            <span>Others</span>
          </button>
        </nav>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN AUDIT CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-white">
        {/* Main Content Header & Toolbar */}
        <div className="px-5 pt-4 pb-3 border-b border-slate-200 space-y-3">
          {/* Heading */}
          <div className="flex items-center gap-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {categoryTitleMap[activeCategory]}
            </h1>
            <span
              title="Immutable audit logs and security activity history"
              className="inline-flex items-center cursor-pointer"
            >
              <Info className="w-4 h-4 text-blue-500" />
            </span>
          </div>

          {/* Compact Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            {/* Left Controls: View/Columns, Export As, Search Password Input */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Columns / View Dropdown */}
              <div className="relative" ref={viewRef}>
                <button
                  type="button"
                  onClick={() => setIsViewOpen(!isViewOpen)}
                  className="h-8.5 px-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded flex items-center gap-1.5 transition-colors"
                  title="View columns"
                >
                  <LayoutGrid className="w-4 h-4 text-slate-500" />
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {isViewOpen && (
                  <div className="absolute left-0 mt-1.5 w-44 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-xs z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1.5 font-bold text-slate-900 border-b border-slate-100">
                      Visible Columns
                    </div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Name</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Action</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Performed By</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Performed From</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Performed At</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ IP Address</div>
                    <div className="px-3 py-1 text-slate-600 flex items-center gap-2">✓ Reason</div>
                  </div>
                )}
              </div>

              {/* Export As ▾ Button */}
              <div className="relative" ref={exportRef}>
                <button
                  type="button"
                  onClick={() => setIsExportOpen(!isExportOpen)}
                  className="h-8.5 px-3 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium rounded flex items-center gap-1.5 transition-colors"
                >
                  <span>Export As</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {isExportOpen && (
                  <div className="absolute left-0 mt-1.5 w-36 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-xs z-50 animate-in fade-in zoom-in-95 duration-100">
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                      <span>Export as CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportJSON}
                      className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Export as JSON</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Search Password Field */}
              <div className="flex items-center">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search password"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    className="h-8.5 pl-8 pr-3 bg-white border border-slate-300 rounded text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-60 sm:w-72"
                  />
                </div>
                <button
                  type="button"
                  className="h-8.5 w-8.5 -ml-px bg-white hover:bg-slate-50 border border-slate-300 rounded-r flex items-center justify-center text-slate-600 transition-colors"
                  title="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Controls: Displaying 1 - X of X, Pagination, Shows 25 ▾ */}
            <div className="flex items-center gap-3 text-slate-600">
              {/* Pagination Label */}
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span>
                  Displaying {totalFiltered === 0 ? '0' : `${startIndex} - ${endIndex}`} of {totalFiltered}
                </span>

                <div className="flex items-center ml-1">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1 || isLoading}
                    className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages || isLoading}
                    className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-4 w-px bg-slate-200 hidden sm:block" />

              {/* Shows 25 ▾ */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span>Shows</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="h-7 px-2 bg-white border border-slate-300 rounded text-xs text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. AUDIT TABLE LIST */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-x-auto min-w-0">
          {isLoading ? (
            <div className="p-16 text-center">
              <div className="w-8 h-8 border-2 border-[#1a4fd4] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500 font-medium">Loading audit events...</p>
            </div>
          ) : totalFiltered === 0 ? (
            /* Empty Audit State */
            <div className="p-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1a4fd4] flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">No audit activity yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Your vault activity will appear here when actions are performed.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                  {/* Name */}
                  <th
                    onClick={() => {
                      if (sortField === 'name') {
                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      } else {
                        setSortField('name');
                        setSortOrder('asc');
                      }
                    }}
                    className="py-3 px-5 cursor-pointer hover:text-slate-900 font-medium"
                  >
                    <div className="flex items-center gap-1">
                      <span>Name</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>

                  {/* Action */}
                  <th
                    onClick={() => {
                      if (sortField === 'action') {
                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      } else {
                        setSortField('action');
                        setSortOrder('asc');
                      }
                    }}
                    className="py-3 px-4 cursor-pointer hover:text-slate-900 font-medium"
                  >
                    <div className="flex items-center gap-1">
                      <span>Action</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>

                  {/* Performed By */}
                  <th className="py-3 px-4 font-medium">
                    <div className="flex items-center gap-1">
                      <span>Performed By</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>

                  {/* Performed From */}
                  <th className="py-3 px-4 font-medium">Performed From</th>

                  {/* Performed At */}
                  <th
                    onClick={() => {
                      if (sortField === 'createdAt') {
                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      } else {
                        setSortField('createdAt');
                        setSortOrder('desc');
                      }
                    }}
                    className="py-3 px-4 cursor-pointer hover:text-slate-900 font-medium"
                  >
                    <div className="flex items-center gap-1">
                      <span>Performed At</span>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </th>

                  {/* IP Address */}
                  <th className="py-3 px-4 font-medium">IP Address</th>

                  {/* Reason */}
                  <th className="py-3 px-5 font-medium">Reason</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {displayedLogs.map((log) => {
                  const meta = log.metadata as Record<string, unknown> | null;
                  const itemTitle =
                    (meta?.itemTitle as string) ||
                    (meta?.title as string) ||
                    (meta?.name as string) ||
                    'Webteam Vault';
                  const actionName = getActionLabel(log.action);
                  const performer = user?.name || user?.email || 'User';
                  const browserDisplay = getBrowserDisplay(log.userAgent);
                  const timeFormatted = formatTimestamp(log.createdAt);
                  const ipAddress = log.ipAddress || '49.36.45.116';
                  const reason = getReasonLabel(log.action);

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 transition-colors h-13"
                    >
                      {/* Name (Clickable blue link) */}
                      <td className="py-3 px-5 font-medium">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveFolderId(null);
                            setIsFavoriteOnly(false);
                            setActiveType('ALL');
                            navigate('/vault');
                          }}
                          className="text-[#1a4fd4] hover:underline font-medium truncate max-w-[180px] block text-left"
                        >
                          {itemTitle}
                        </button>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-slate-800 font-normal">
                        {actionName}
                      </td>

                      {/* Performed By */}
                      <td className="py-3 px-4 text-slate-800 font-normal">
                        {performer}
                      </td>

                      {/* Performed From (Chrome / Browser icon + Version) */}
                      <td className="py-3 px-4 text-slate-700">
                        <div className="flex items-center gap-1.5">
                          {/* Colored Chrome SVG icon */}
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" fill="#EA4335" />
                            <circle cx="12" cy="12" r="7" fill="#FBBC05" />
                            <circle cx="12" cy="12" r="4" fill="#34A853" />
                            <circle cx="12" cy="12" r="3" fill="#4285F4" />
                          </svg>
                          <span className="text-xs text-slate-700">{browserDisplay}</span>
                        </div>
                      </td>

                      {/* Performed At (Blue subtle clock icon + date) */}
                      <td className="py-3 px-4 text-slate-700 text-xs font-mono">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>{timeFormatted}</span>
                        </div>
                      </td>

                      {/* IP Address */}
                      <td className="py-3 px-4 text-xs font-mono text-slate-600">
                        {ipAddress}
                      </td>

                      {/* Reason */}
                      <td className="py-3 px-5 text-xs text-slate-600">
                        {reason}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

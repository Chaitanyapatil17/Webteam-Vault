import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  Unlock,
  FolderClosed,
  RotateCw,
  Info,
} from 'lucide-react';
import { useVaultData } from '../hooks/useVaultData';
import { usePasswordHealth } from '../../security/hooks/usePasswordHealth';
import { fetchAuditLogsApi } from '../../audit/services/auditApi';
import { AuditLog } from '../../../types';

export const DashboardView: React.FC = () => {
  const { items, folders, refetchItems } = useVaultData();
  const { summary, isUnlocked } = usePasswordHealth();
  const [timeRange, setTimeRange] = useState<'30' | '7' | '90'>('30');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchAuditLogsApi({ limit: 50 })
      .then((res) => setAuditLogs(res.items))
      .catch(() => setAuditLogs([]));
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchItems();
    try {
      const res = await fetchAuditLogsApi({ limit: 50 });
      setAuditLogs(res.items);
    } catch {
      // Ignore
    }
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Real Counts
  const totalPasswords = useMemo(
    () => items.filter((i) => i.type === 'LOGIN').length,
    [items]
  );
  const totalFolders = folders.length;
  const totalExpired = summary.oldCount;

  // Category Distribution
  const categoryCounts = useMemo(() => {
    const counts = {
      LOGIN: items.filter((i) => i.type === 'LOGIN').length,
      SECURE_NOTE: items.filter((i) => i.type === 'SECURE_NOTE').length,
      CARD: items.filter((i) => i.type === 'CARD').length,
      IDENTITY: items.filter((i) => i.type === 'IDENTITY').length,
    };
    return counts;
  }, [items]);

  // Frequently accessed passwords based on audit logs / items
  const frequentItems = useMemo(() => {
    const countMap = new Map<string, number>();
    for (const log of auditLogs) {
      const title =
        (log.metadata?.itemTitle as string) ||
        (log.metadata?.title as string);
      if (title) {
        countMap.set(title, (countMap.get(title) || 0) + 1);
      }
    }

    const list: { title: string; count: number }[] = [];
    for (const [title, count] of countMap.entries()) {
      list.push({ title, count });
    }

    // If no access logs yet, list current vault items
    if (list.length === 0 && items.length > 0) {
      return items.slice(0, 5).map((item) => ({
        title: item.title,
        count: 1,
      }));
    }

    return list.sort((a, b) => b.count - a.count).slice(0, 5);
  }, [auditLogs, items]);

  // Activity timeline data points for the 30-day Line/Area Chart
  const activityData = useMemo(() => {
    const now = new Date();
    const points: { label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 4 * 24 * 60 * 60 * 1000);
      const label = `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;

      const count = auditLogs.filter((l) => {
        const logDate = new Date(l.createdAt);
        const diffDays = Math.abs(
          (logDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
        );
        return diffDays <= 2;
      }).length;

      points.push({ label, count: Math.max(count, i === 6 && items.length > 0 ? items.length : 0) });
    }
    return points;
  }, [auditLogs, items]);

  // Score circle calculations
  const score = isUnlocked ? summary.overallScore : 85;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreStrokeColor = (s: number) => {
    if (s >= 90) return '#10b981'; // Green (Excellent)
    if (s >= 70) return '#1a4fd4'; // Blue (Good)
    if (s >= 40) return '#f59e0b'; // Yellow (Fair)
    return '#ef4444'; // Red (Poor)
  };

  return (
    <div className="p-3 sm:p-5 space-y-4 bg-white text-slate-800 select-none min-w-0">
      {/* ========================================================================= */}
      {/* 1. DASHBOARD HEADER TAB */}
      {/* ========================================================================= */}
      <div className="border-b border-slate-200">
        <div className="inline-flex items-center gap-2 border-b-2 border-[#1a4fd4] pb-1.5 px-1">
          <span className="text-sm font-semibold text-[#1a4fd4]">
            My Dashboard
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TOP STATISTICS ROW (3 Rectangular Panels) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Passwords Card */}
        <div className="bg-white border border-slate-200 rounded p-3.5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 block">
              Passwords
            </span>
            <span className="text-2xl font-bold text-[#1a4fd4] block">
              {totalPasswords}
            </span>
          </div>
          <div className="w-10 h-10 rounded border border-blue-100 bg-blue-50/50 flex items-center justify-center text-blue-500">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        {/* Folders Card */}
        <div className="bg-white border border-slate-200 rounded p-3.5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 block">
              Folders
            </span>
            <span className="text-2xl font-bold text-emerald-600 block">
              {totalFolders}
            </span>
          </div>
          <div className="w-10 h-10 rounded border border-emerald-100 bg-emerald-50/50 flex items-center justify-center text-emerald-500">
            <FolderClosed className="w-5 h-5" />
          </div>
        </div>

        {/* Expired Passwords Card */}
        <div className="bg-white border border-slate-200 rounded p-3.5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 block">
              Expired Passwords
            </span>
            <span className="text-2xl font-bold text-rose-600 block">
              {totalExpired}
            </span>
          </div>
          <div className="w-10 h-10 rounded border border-rose-100 bg-rose-50/50 flex items-center justify-center text-rose-500">
            <Unlock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PASSWORD ASSESSMENT SCORE PANEL (Full Width) */}
      {/* ========================================================================= */}
      <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden">
        {/* Panel Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-800">
              Password Assessment Score
            </span>
            <span title="Zero-knowledge password health evaluation" className="inline-flex items-center cursor-pointer">
              <Info className="w-3.5 h-3.5 text-blue-500" />
            </span>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#1a4fd4] transition-colors"
          >
            <span>Refresh Report</span>
            <RotateCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Panel Content */}
        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Donut Chart */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center space-y-3 py-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                {/* Background Ring */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#f1f5f9"
                  strokeWidth="12"
                  fill="transparent"
                />
                {/* Progress Colored Arc */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke={getScoreStrokeColor(score)}
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold text-slate-900 leading-none">
                  {score}%
                </span>
              </div>
            </div>

            {/* Score Legend */}
            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#ef4444]" />
                Poor
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#f59e0b]" />
                Fair
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#1a4fd4]" />
                Good
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#10b981]" />
                Excellent
              </span>
            </div>
          </div>

          {/* Right: 6 Circular Breakdown Indicators (3 x 2 Grid) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-y-6 gap-x-4 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-6">
            {/* 1. Weak */}
            <CircularMetric
              label="Weak"
              value={summary.weakCount}
              total={totalPasswords}
              isDanger={summary.weakCount > 0}
            />

            {/* 2. Reused */}
            <CircularMetric
              label="Reused"
              value={summary.reusedCount}
              total={totalPasswords}
              isDanger={summary.reusedCount > 0}
            />

            {/* 3. Contains username */}
            <CircularMetric
              label="Contains username"
              value={summary.containsUsernameCount}
              total={totalPasswords}
              isDanger={summary.containsUsernameCount > 0}
            />

            {/* 4. Old */}
            <CircularMetric
              label="Old"
              value={summary.oldCount}
              total={totalPasswords}
              isDanger={summary.oldCount > 0}
            />

            {/* 5. Dictionary words */}
            <CircularMetric
              label="Dictionary words"
              value={summary.dictionaryCount}
              total={totalPasswords}
              isDanger={summary.dictionaryCount > 0}
            />

            {/* 6. Recycled */}
            <CircularMetric
              label="Recycled"
              value={summary.recycledCount}
              total={totalPasswords}
              isDanger={summary.recycledCount > 0}
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. ROW 3: PASSWORD ACTIONS & CATEGORIES DISTRIBUTION */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Password Actions Line Chart (Col 7) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded shadow-xs flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Password Actions
            </span>

            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span>View</span>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="h-6 px-1.5 bg-white border border-slate-300 rounded text-[11px] text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="30">Last 30 days</option>
                <option value="7">Last 7 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </div>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between">
            {/* SVG Area Chart */}
            <div className="h-44 w-full relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 400 140" preserveAspectRatio="none">
                {/* Horizontal Grid lines */}
                <line x1="0" y1="20" x2="400" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="0" y1="60" x2="400" y2="60" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="0" y1="100" x2="400" y2="100" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="0" y1="130" x2="400" y2="130" stroke="#e2e8f0" />

                {/* Area Gradient */}
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Area Path */}
                <path
                  d={`M 0,130 ${activityData
                    .map((pt, idx) => {
                      const x = (idx / (activityData.length - 1)) * 400;
                      const maxVal = Math.max(...activityData.map((p) => p.count), 3);
                      const y = 130 - (pt.count / maxVal) * 100;
                      return `L ${x},${y}`;
                    })
                    .join(' ')} L 400,130 Z`}
                  fill="url(#areaGradient)"
                />

                {/* Line Path */}
                <path
                  d={`M ${activityData
                    .map((pt, idx) => {
                      const x = (idx / (activityData.length - 1)) * 400;
                      const maxVal = Math.max(...activityData.map((p) => p.count), 3);
                      const y = 130 - (pt.count / maxVal) * 100;
                      return `${idx === 0 ? '' : 'L '}${x},${y}`;
                    })
                    .join(' ')}`}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.5"
                />

                {/* Data Points */}
                {activityData.map((pt, idx) => {
                  const x = (idx / (activityData.length - 1)) * 400;
                  const maxVal = Math.max(...activityData.map((p) => p.count), 3);
                  const y = 130 - (pt.count / maxVal) * 100;
                  return (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="3.5" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
              {activityData.map((pt, idx) => (
                <span key={idx}>{pt.label}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Distribution Donut (Col 5) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded shadow-xs flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-800">
              Categories Distribution
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col items-center justify-center space-y-4">
            {/* SVG Donut Chart */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" stroke="#38bdf8" strokeWidth="14" fill="transparent" />
                {categoryCounts.SECURE_NOTE > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#10b981"
                    strokeWidth="14"
                    strokeDasharray="238.7"
                    strokeDashoffset="180"
                    fill="transparent"
                  />
                )}
                {categoryCounts.CARD > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#f59e0b"
                    strokeWidth="14"
                    strokeDasharray="238.7"
                    strokeDashoffset="210"
                    fill="transparent"
                  />
                )}
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-xs font-bold text-slate-800">
                  {items.length}
                </span>
                <span className="text-[9px] text-slate-400">Total Items</span>
              </div>
            </div>

            {/* Category Legends */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-600 w-full px-2">
              <div className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#38bdf8] shrink-0" />
                <span className="truncate">Web Account ({categoryCounts.LOGIN})</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10b981] shrink-0" />
                <span className="truncate">Secure Note ({categoryCounts.SECURE_NOTE})</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#f59e0b] shrink-0" />
                <span className="truncate">Card ({categoryCounts.CARD})</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#8b5cf6] shrink-0" />
                <span className="truncate">Identity ({categoryCounts.IDENTITY})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. ROW 4: PASSWORD VALIDITY & FREQUENTLY ACCESSED PASSWORDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Password Validity Panel */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded shadow-xs flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-800">
              Password Validity
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-center space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Valid Passwords</span>
                <span className="font-bold text-emerald-600">
                  {Math.max(0, totalPasswords - totalExpired)} / {totalPasswords}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${
                      totalPasswords > 0
                        ? ((totalPasswords - totalExpired) / totalPasswords) * 100
                        : 100
                    }%`,
                  }}
                />
                {totalExpired > 0 && (
                  <div
                    className="h-full bg-rose-500 transition-all duration-500"
                    style={{
                      width: `${(totalExpired / totalPasswords) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="p-2.5 bg-slate-50 rounded border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Active & Healthy</span>
                <span className="text-sm font-bold text-emerald-600">
                  {Math.max(0, totalPasswords - totalExpired)}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded border border-slate-100">
                <span className="text-[11px] text-slate-500 block">Expired (&gt;90 days)</span>
                <span className="text-sm font-bold text-rose-600">{totalExpired}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Frequently Accessed Passwords */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded shadow-xs flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-800">
              Frequently Accessed Passwords
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-center">
            {frequentItems.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                No password access history recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {frequentItems.map((item, idx) => {
                  const maxCount = Math.max(...frequentItems.map((f) => f.count), 1);
                  const percentage = (item.count / maxCount) * 100;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span className="truncate max-w-[200px]">{item.title}</span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {item.count} {item.count === 1 ? 'access' : 'accesses'}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-component for the 6 circular indicators
interface CircularMetricProps {
  label: string;
  value: number;
  total: number;
  isDanger: boolean;
}

const CircularMetric: React.FC<CircularMetricProps> = ({
  label,
  value,
  total,
  isDanger,
}) => {
  const color = isDanger ? '#ef4444' : '#10b981';
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const percentage = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  const strokeDashoffset = isDanger
    ? circumference - (Math.max(percentage, 25) / 100) * circumference
    : 0;

  return (
    <div className="flex flex-col items-center text-center space-y-1.5">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
          <circle
            cx="30"
            cy="30"
            r={radius}
            stroke="#f1f5f9"
            strokeWidth="4.5"
            fill="transparent"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            stroke={color}
            strokeWidth="4.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-slate-800 leading-tight">
            {value}
          </span>
          <span className="text-[9px] text-slate-400 leading-tight">
            of {total}
          </span>
        </div>
      </div>

      <span className="text-[11px] font-medium text-slate-600 leading-tight">
        {label}
      </span>
    </div>
  );
};

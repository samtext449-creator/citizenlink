'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Activity, Bell, Search, RefreshCw, LayoutGrid, Cloud, Server, Database,
  CheckCircle2, TrendingUp, Gauge, Users, Printer, ArrowLeft, FileText,
  Clock, CheckCircle, XOctagon, AlertCircle, Mail, Phone, Hash, User,
  Play, Pause, Send, XCircle, MessageCircle, Copy, Check,
} from 'lucide-react';
import {
  adminReprintApi,
  AdminApiError,
  type ReprintRequest,
  type PaymentStatus,
  type ReprintStatusFilter,
} from '@/lib/admin-reprint-api';

// ─── Config ──────────────────────────────────────────────────────
const API_BASE =
  process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com';
const ADMIN_API_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY || '';
const AUTO_REFRESH_MS = 30_000;
const REPRINT_REFRESH_MS = 2_000;
const VISIBLE_ROWS = 10;
const ROW_H = 56;

// ─── Types ───────────────────────────────────────────────────────
interface AuditRow {
  id: string;
  timestamp: string;
  event_type: string;
  status: string;
  duration_ms: number | null;
  endpoint: string | null;
  method: string | null;
  taxpayer_type: string | null;
  error_code: string | null;
  correlation_id: string | null;
}
interface TopError { error_code: string; count: number; last_seen: string }
interface StatsData {
  today: number; week: number; month: number; total: number;
  successRate: number; avgDurationMs: number;
  byStatus: Record<string, number>;
  recent: AuditRow[]; topErrors: TopError[];
}

// ─── Static Data ─────────────────────────────────────────────────
type MenuItem = { label: string; view: string };
type Service = { title: string; service: string; health: string; rps: string; pods: string; category: string };

const SERVICES: Service[] = [
  { title: 'KRA Engine', service: 'kra-service-v1', health: '99.97%', rps: '1.2k rps · 22ms', pods: '260 pods', category: 'Integrations' },
  { title: 'Payment Engine', service: 'payment-service-v4', health: '99.94%', rps: '2.4k rps · 14ms', pods: '420 pods', category: 'Financial' },
  { title: 'Billing Engine', service: 'billing-service-v4', health: '100%', rps: '1.8k rps · 14ms', pods: '310 pods', category: 'Financial' },
  { title: 'Communication Engine', service: 'comm-service-v1', health: '99.88%', rps: '3.8k rps · 4ms', pods: '180 pods', category: 'Communications' },
  { title: 'Auth & Identity', service: 'auth-service-v4', health: '100%', rps: '8.6k rps · 4ms', pods: '520 pods', category: 'Core Platform' },
  { title: 'Notification Service', service: 'notif-service', health: '99.87%', rps: '1.1k rps · 4ms', pods: '420 pods', category: 'Communications' },
  { title: 'API Gateway & Router', service: 'api-gateway', health: '100%', rps: '3.8k rps · 3ms', pods: '520 pods', category: 'Core Platform' },
  { title: 'Ledger & Audit Service', service: 'ledger-svc-v4', health: '100%', rps: '850 rps · 18ms', pods: '420 pods', category: 'Financial' },
];

const TABS = ['Global Status', 'Financial', 'Communications', 'Core Platform', 'Integrations'];
const SERVICE_MENUS: Record<string, MenuItem[]> = {
  'kra-service-v1': [{ label: 'Reprint Request', view: 'reprints' }],
};
const HOPS = [
  { name: 'API Gateway', ms: '3ms' }, { name: 'Auth', ms: '4ms' },
  { name: 'Payment', ms: '12ms' }, { name: 'Ledger', ms: '18ms' }, { name: 'DB', ms: '6ms' },
];
const cardCls = 'bg-[#0a1424] border border-[#16263d] rounded-xl';

const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, { label: string; bg: string; text: string; icon: any }> = {
  pending: { label: 'Pending', bg: 'bg-gray-100', text: 'text-gray-700', icon: Clock },
  stk_sent: { label: 'Awaiting PIN', bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
  paid: { label: 'Paid', bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  failed: { label: 'Payment Failed', bg: 'bg-red-100', text: 'text-red-800', icon: XOctagon },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failure'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [serviceTab, setServiceTab] = useState('Global Status');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<string | null>(null);

  // ─── Fetch Stats ──────────────────────────────────────────────
  const fetchStats = async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const res = await fetch(`${API_BASE}/v1/kratax/stats`, {
        headers: { 'x-api-key': ADMIN_API_KEY },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatsError(json.error || `HTTP ${res.status}`);
        return;
      }
      setStats(json.data);
      setLastUpdated(Date.now());
    } catch (err: any) {
      setStatsError(err.message || 'Network error');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(fetchStats, AUTO_REFRESH_MS);
    return () => clearInterval(id);
  }, [autoRefresh]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // ─── Filtering ────────────────────────────────────────────────
  const filteredRows = useMemo(() => {
    if (!stats) return [];
    const q = searchTerm.trim().toLowerCase();
    return stats.recent.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (typeFilter !== 'all' && row.taxpayer_type !== typeFilter) return false;
      if (q) {
        const hay = [row.correlation_id, row.endpoint, row.error_code, row.event_type, row.taxpayer_type, row.status]
          .filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stats, searchTerm, statusFilter, typeFilter]);

  const availableTypes = useMemo(() => {
    if (!stats) return [];
    const s = new Set<string>();
    stats.recent.forEach((r) => { if (r.taxpayer_type) s.add(r.taxpayer_type); });
    return Array.from(s).sort();
  }, [stats]);

  // ─── Helpers ──────────────────────────────────────────────────
  const formatDuration = (ms: number | null) => {
    if (ms === null || ms === undefined) return '—';
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
  };
  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    const s = Math.floor((now - d.getTime()) / 1000);
    if (s < 5) return 'just now';
    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return d.toLocaleDateString('en-KE', { day: '2-digit', month: 'short' });
  };
  const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-KE', { hour12: false });
  const syncedAgo = lastUpdated ? Math.max(0, Math.floor((now - lastUpdated) / 1000)) : null;
  const failures = stats ? stats.recent.filter((r) => r.status === 'failure') : [];
  const errRate = stats ? ((1 - stats.successRate) * 100).toFixed(2) : '0.00';

  return (
    <div className="min-h-screen bg-[#050b16] text-slate-300 font-sans selection:bg-cyan-500/30">
      {/* ═══ TOP BAR ═══ */}
      <nav className="sticky top-0 z-50 h-16 bg-[#050b16]/90 backdrop-blur border-b border-[#16263d] flex items-center justify-between px-5 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <svg viewBox="0 0 48 24" className="h-6 w-12 text-blue-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
            <path d="M24 12c-3-5-6-8-10-8a8 8 0 000 16c4 0 7-3 10-8s6-8 10-8a8 8 0 010 16c-4 0-7-3-10-8z" />
          </svg>
          <div className="min-w-0">
            <h1 className="text-[19px] font-semibold text-white leading-none">Meta Platform</h1>
            <p className="text-[11px] text-slate-500 uppercase tracking-wider mt-1 truncate">Global Service Mesh Control Plane // Enterprise Multi-Cloud Orchestrator</p>
          </div>
        </div>
        <div className="relative hidden md:block w-full max-w-[380px]">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search global mesh: services, clusters, routes…" className="w-full pl-9 pr-14 py-2 bg-[#0a1424] border border-[#1b2f4b] rounded-lg text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60" />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-slate-500">(Cmd+K)</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setAutoRefresh((v) => !v)} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] font-semibold uppercase tracking-wide border ${autoRefresh ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            {autoRefresh ? `Live · Synced ${syncedAgo ?? 0}s ago` : 'Paused'}
          </button>
          <button onClick={fetchStats} disabled={statsLoading} className="p-1.5 text-slate-400 hover:text-white" aria-label="Refresh">
            <RefreshCw className={`h-4 w-4 ${statsLoading ? 'animate-spin' : ''}`} />
          </button>
          <LayoutGrid className="h-4 w-4 text-slate-400 hidden sm:block" />
          <span className="relative">
            <Bell className="h-4 w-4 text-slate-400" />
            <span className="absolute -top-1 -right-1 h-1.5 w-1.5 bg-red-500 rounded-full" />
          </span>
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 border border-slate-500 flex items-center justify-center text-[11px] font-semibold text-white">A</div>
        </div>
      </nav>

      <main className="max-w-[1700px] mx-auto p-4 space-y-3">
        {statsError && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
            <span className="font-semibold text-red-400">Failed to load stats:</span> {statsError}
          </div>
        )}

        {/* ═══ KPI ROW ═══ */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Kpi label="Total Platform Traffic" icon={<TrendingUp className="h-3.5 w-3.5" />} value={stats ? stats.today.toLocaleString() : '—'} sub="+4.2% vs yesterday" color="#22d3ee" chart={<path d="M0,26 Q12,24 22,22 T42,16 T60,18 T80,8 T100,3" />} />
          <Kpi label="Avg System Latency" icon={<Activity className="h-3.5 w-3.5" />} value={stats ? formatDuration(stats.avgDurationMs) : '—'} sub="This week" color="#38bdf8" bars />
          <Kpi label="Global Success Rate" icon={<CheckCircle2 className="h-3.5 w-3.5" />} value={stats ? `${(stats.successRate * 100).toFixed(3)}%` : '—'} sub="Target > 99.9%" color="#22d3ee" chart={<path d="M0,16 C20,14 30,18 50,12 S80,8 100,6" />} />
          <div className={`${cardCls} p-4`}>
            <div className="flex justify-between text-[13px] text-slate-400 uppercase tracking-wide">Platform Resource Utilization <Gauge className="h-3.5 w-3.5" /></div>
            <p className="text-[26px] font-light text-white mt-2 whitespace-nowrap">48.2% CPU <span className="text-slate-500">/</span> 54.1% MEM</p>
            <div className="h-1.5 rounded-full bg-[#13223a] mt-3 overflow-hidden"><div className="h-full w-[48%] bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" /></div>
            <p className="text-[13px] text-emerald-400 mt-2">● Optimal range</p>
          </div>
          <Kpi label="Total Active Users / Sessions" icon={<Users className="h-3.5 w-3.5" />} value={stats ? stats.week.toLocaleString() : '—'} sub="+12.4k peak" color="#818cf8" chart={<path d="M0,20 Q15,8 30,14 T60,10 T100,12" />} />
        </section>

        {/* ═══ 3-COLUMN GRID ═══ */}
        <div className="grid grid-cols-1 xl:grid-cols-[340px_minmax(0,1fr)_380px] gap-3">
          {/* LEFT: REGISTRY */}
          <aside className={`${cardCls} flex flex-col`}>
            <h2 className="px-4 pt-4 text-[13px] font-semibold text-white uppercase tracking-wider">Core Microservices Registry &amp; Health</h2>
            {selectedService && SERVICE_MENUS[selectedService] ? (
              <div className="px-4 py-2 flex flex-wrap gap-1">
                <button onClick={() => { setSelectedService(null); setActiveView(null); }} className="px-2 py-1 text-[11px] rounded border border-[#16263d] text-slate-400 hover:text-white flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> All services</button>
                {SERVICE_MENUS[selectedService].map((m) => (
                  <button key={m.label} onClick={() => setActiveView(m.view)} className={`px-2 py-1 text-[11px] rounded border flex items-center gap-1.5 ${activeView === m.view ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:text-white'}`}><Printer className="h-3 w-3" /> {m.label}</button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-2 flex flex-wrap gap-1">
                {TABS.map((t) => (
                  <button key={t} onClick={() => setServiceTab(t)} className={`px-2 py-1 text-[11px] rounded whitespace-nowrap border ${serviceTab === t ? 'bg-white/10 text-white border-white/20' : 'text-slate-500 border-[#16263d] hover:text-slate-300'}`}>{t}</button>
                ))}
              </div>
            )}
            <div className="p-3 grid grid-cols-2 gap-2 overflow-y-auto max-h-[620px]">
              {SERVICES.filter((x) => serviceTab === 'Global Status' || x.category === serviceTab).map((x) => (
                <ServiceCard key={x.service} {...x} selected={selectedService === x.service} onSelect={() => { setSelectedService(SERVICE_MENUS[x.service] ? x.service : null); setActiveView(null); }} />
              ))}
            </div>
            <div className="p-3 mt-auto grid grid-cols-2 gap-2 border-t border-[#16263d]">
              <button className="py-1.5 text-[12px] rounded border border-[#1b2f4b] text-slate-300 hover:text-white">+ Register New Service</button>
              <button className="py-1.5 text-[12px] rounded border border-[#1b2f4b] text-slate-300 hover:text-white">Global Incident Overview</button>
            </div>
          </aside>

          {/* MIDDLE */}
          <div className="flex flex-col gap-3 min-w-0">
            {activeView === 'reprints' ? (
              <ReprintPanel onClose={() => setActiveView(null)} />
            ) : (
              <>
                <section className={`${cardCls} p-4`}>
                  <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                    <h2 className="text-[13px] font-semibold text-white uppercase tracking-wider">Real-Time Microservices Traffic Flow (Topology View)</h2>
                    <div className="flex gap-1 text-[11px]">
                      {['Topology View', 'Traffic Heatmap', 'mTLS Encryption', 'Latency Map', 'Dependencies'].map((t, i) => (
                        <span key={t} className={`px-1.5 py-1 rounded border ${i === 0 ? 'bg-white/10 text-white border-white/20' : 'text-slate-500 border-[#16263d]'}`}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <Topology />
                </section>
                <section className={`${cardCls} p-4`}>
                  <h2 className="text-[13px] font-semibold text-white uppercase tracking-wider">Request Latency Breakdown by Hop / Trace</h2>
                  <p className="text-[12px] text-slate-500 mb-2">Live distributed tracing &amp; hop metrics</p>
                  <div className="flex gap-2 flex-wrap">
                    {HOPS.map((h) => (
                      <div key={h.name} className="flex-1 min-w-[90px] flex items-center justify-between px-3 py-2 rounded-lg bg-[#071020] border border-[#16263d] text-[13px]">
                        <span className="text-slate-300">{h.name}</span><span className="text-slate-400">{h.ms}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className={`${cardCls} overflow-hidden`}>
                  <div className="p-4 flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h2 className="text-[13px] font-semibold text-white uppercase tracking-wider">Live Errors &amp; Alerts · Recent API Calls</h2>
                      <p className="text-[12px] text-slate-500 mt-0.5">Real-time telemetry stream · scroll to see older events</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5 bg-[#071020] p-0.5 rounded-md border border-[#16263d]">
                        {(['all', 'success', 'failure'] as const).map((s) => (
                          <button key={s} onClick={() => setStatusFilter(s)} className={`px-2.5 py-1 text-[12px] rounded capitalize ${statusFilter === s ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}>{s}</button>
                        ))}
                      </div>
                      {availableTypes.length > 0 && (
                        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="text-[12px] border border-[#16263d] rounded-md px-2 py-1.5 bg-[#071020] text-slate-300 focus:outline-none">
                          <option value="all">All Types</option>
                          {availableTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                  <div className="overflow-auto border-t border-[#16263d]" style={{ maxHeight: 40 + VISIBLE_ROWS * ROW_H }}>
                    <table className="w-full text-left">
                      <thead className="sticky top-0 z-10 bg-[#0a1424]">
                        <tr className="h-10 border-b border-[#16263d]">
                          {['Time', 'Event', 'Endpoint', 'Status', 'Duration'].map((h, i) => (
                            <th key={h} className={`px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-widest ${i === 3 ? 'text-center' : ''} ${i === 4 ? 'text-right' : ''}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#13223a]">
                        {statsLoading && !stats && (
                          <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">Loading stream…</td></tr>
                        )}
                        {stats && filteredRows.length === 0 && (
                          <tr><td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">No calls match current filters.</td></tr>
                        )}
                        {filteredRows.map((row) => (
                          <tr key={row.id} style={{ height: ROW_H }} className="hover:bg-white/[0.02]">
                            <td className="px-4 whitespace-nowrap text-[13px]">
                              <span className="block text-slate-300">{formatTimestamp(row.timestamp)}</span>
                              <span className="block text-[12px] text-slate-600 font-mono">{clock(row.timestamp)}</span>
                            </td>
                            <td className="px-4 whitespace-nowrap text-[13px] text-cyan-400/90">{row.event_type}</td>
                            <td className="px-4 whitespace-nowrap text-[13px] font-mono text-slate-400">{row.endpoint || '—'}</td>
                            <td className="px-4 whitespace-nowrap text-center">
                              <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase border ${row.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>{row.status}</span>
                            </td>
                            <td className="px-4 whitespace-nowrap text-[13px] text-slate-400 text-right font-mono">{formatDuration(row.duration_ms)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {stats && (
                    <div className="px-4 py-2 border-t border-[#16263d] text-[12px] text-slate-500 flex justify-between">
                      <span>Showing {Math.min(VISIBLE_ROWS, filteredRows.length)} of {filteredRows.length} events · scroll for more</span>
                      <span className="text-red-400">{failures.length} failures · error rate {errRate}%</span>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>

          {/* RIGHT: ANALYTICS */}
          <aside className={`${cardCls} p-4 flex flex-col gap-4`}>
            <h2 className="text-[13px] font-semibold text-white uppercase tracking-wider">Analytics, Telemetry &amp; Audit Log</h2>
            <div>
              <p className="text-[12px] text-slate-500 mb-2">Real-time service telemetry</p>
              <p className="text-[13px] text-slate-300 mb-1">Response time distribution</p>
              <p className="text-[13px] text-slate-400">P50: 4.1ms | P95: 8.8ms | P99: {formatDuration(stats?.avgDurationMs ?? 14)}</p>
            </div>
            <div>
              <p className="text-[13px] text-slate-300 mb-2">Top failure codes (24h)</p>
              {stats && (!stats.topErrors || stats.topErrors.length === 0) && (<p className="text-[13px] text-emerald-400">No errors detected.</p>)}
              <div className="space-y-1.5">
                {stats?.topErrors?.slice(0, 5).map((e) => (
                  <div key={e.error_code} className="flex items-center justify-between text-[13px]">
                    <span className="font-mono text-red-400">{e.error_code}</span>
                    <span className="text-slate-500">{formatTimestamp(e.last_seen)}</span>
                    <span className="px-1.5 rounded bg-red-500/10 text-red-400 border border-red-500/30 text-[12px] font-bold">{e.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-[12px] text-slate-400 uppercase tracking-wider mb-2">Infrastructure Clusters (8 Regions)</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { n: 'AWS us-east-1', i: <Cloud className="h-3 w-3" />, h: '99.99%' },
                  { n: 'AWS eu-west-1', i: <Cloud className="h-3 w-3" />, h: '100%' },
                  { n: 'GCP us-central1', i: <Database className="h-3 w-3" />, h: '99.97%' },
                  { n: 'On-Prem Core DC', i: <Server className="h-3 w-3" />, h: '100%' },
                ].map((c) => (
                  <div key={c.n} className="bg-[#071020] border border-[#16263d] rounded-lg p-2">
                    <p className="text-[12px] text-slate-300 flex items-center gap-1">{c.i}{c.n}</p>
                    <p className="text-[12px] text-emerald-400 mt-1">{c.h} · Healthy</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-[12px] text-slate-400 uppercase tracking-wider mb-2">Intelligent Insights &amp; Alerts</h3>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 text-[13px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> All services operating well within SLA parameters.
              </div>
            </div>
            <div className="min-h-0">
              <h3 className="text-[12px] text-slate-400 uppercase tracking-wider mb-2">Live Platform Audit Log &amp; Events</h3>
              <ul className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {(stats?.recent ?? []).slice(0, 30).map((r) => (
                  <li key={r.id} className="flex items-start gap-2 text-[13px]">
                    <span className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${r.status === 'success' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span className="font-mono text-slate-500 shrink-0">{clock(r.timestamp)}</span>
                    <span className="text-slate-300 truncate">{r.event_type} · {r.endpoint || '—'} ({formatDuration(r.duration_ms)})</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

// ─── Components ──────────────────────────────────────────────────
function Kpi({ label, value, sub, icon, color, chart, bars }: { label: string; value: string; sub: string; icon: React.ReactNode; color: string; chart?: React.ReactNode; bars?: boolean; }) {
  return (
    <div className={`${cardCls} p-4 relative overflow-hidden`}>
      <div className="flex justify-between text-[13px] text-slate-400 uppercase tracking-wide"><span>{label}</span><span style={{ color }}>{icon}</span></div>
      <p className="text-[36px] font-light text-white mt-2 leading-none">{value}</p>
      <p className="text-[13px] mt-2" style={{ color }}>{sub}</p>
      <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute right-3 bottom-3 w-[42%] h-9 opacity-80" fill="none" stroke={color} strokeWidth="1.8">
        {bars ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (<rect key={i} x={i * 10 + 1} y={30 - (8 + ((i * 7) % 18))} width="6" height={8 + ((i * 7) % 18)} fill={color} stroke="none" opacity="0.7" />)) : chart}
      </svg>
    </div>
  );
}

function ServiceCard({ title, service, health, rps, pods, selected, onSelect }: Service & { selected: boolean; onSelect: () => void; }) {
  return (
    <button onClick={onSelect} className={`text-left bg-[#071020] border rounded-lg p-2.5 transition-colors ${selected ? 'border-cyan-500/60' : 'border-[#16263d] hover:border-[#2a4468]'}`}>
      <div className="flex justify-between items-start">
        <div className="min-w-0"><h3 className="text-[12px] font-semibold text-white truncate">{title}</h3><p className="text-[11px] text-slate-500 truncate">{service}</p></div>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,.7)] mt-1 shrink-0" />
      </div>
      <p className="text-[13px] text-white mt-2">{health} - <span className="text-emerald-400">Healthy</span></p>
      <p className="text-[11px] text-slate-400 mt-0.5">{rps}</p>
      <div className="h-[3px] rounded-full bg-[#13223a] mt-2 overflow-hidden"><div className="h-full w-[85%] bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full" /></div>
      <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1"><Server className="h-2.5 w-2.5" />{pods}</p>
    </button>
  );
}

function Topology() {
  const nodes = [
    { x: 70, y: 70, l: 'Ingress Gateway', c: '#22d3ee' }, { x: 220, y: 40, l: 'Payment Engine', c: '#34d399' },
    { x: 360, y: 40, l: 'Billing Engine', c: '#34d399' }, { x: 500, y: 70, l: 'Notification Mesh', c: '#22d3ee' },
    { x: 200, y: 150, l: 'Comm Engine', c: '#34d399' }, { x: 350, y: 160, l: 'Auth & Identity', c: '#a78bfa' },
    { x: 490, y: 150, l: 'Ledger', c: '#38bdf8' },
  ];
  const links = [[0,1],[1,2],[2,3],[0,4],[1,5],[2,5],[4,5],[5,6],[3,6],[1,4]];
  return (
    <svg viewBox="0 0 570 200" className="w-full h-[240px]">
      {links.map(([a, b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={nodes[a].c} strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 4">
          <animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.5s" repeatCount="indefinite" />
        </line>
      ))}
      {nodes.map((n) => (
        <g key={n.l}>
          <rect x={n.x - 50} y={n.y - 16} width="100" height="34" rx="8" fill="#071020" stroke={n.c} strokeWidth="1.2" />
          <text x={n.x} y={n.y + 3} textAnchor="middle" fontSize="11" fill="#e2e8f0">{n.l}</text>
        </g>
      ))}
    </svg>
  );
}

// ─── Real Reprint Panel ──────────────────────────────────────────
function ReprintPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<ReprintRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ReprintStatusFilter>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [counts, setCounts] = useState({ pending: 0, sent: 0, rejected: 0, failed: 0, total: 0 });

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fetchItems = useCallback(async () => {
    setError(null);
    try {
      const res = await adminReprintApi.list({ status: statusFilter, search: searchTerm.trim() || undefined, limit: 100 });
      setItems(res.items);
      setLastUpdated(Date.now());
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : 'Failed to load reprint requests.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  const fetchCounts = useCallback(async () => {
    try { setCounts(await adminReprintApi.getCounts()); } catch { /* silent */ }
  }, []);

  useEffect(() => { fetchItems(); fetchCounts(); }, [fetchItems, fetchCounts]);
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => { fetchItems(); fetchCounts(); }, REPRINT_REFRESH_MS);
    return () => clearInterval(id);
  }, [autoRefresh, fetchItems, fetchCounts]);

  const handleMarkSent = async (item: ReprintRequest) => {
    const sentBy = window.prompt(`Mark as SENT?\n\nConfirm that you have emailed the certificate to:\n${item.email}\n\nEnter your name/email (for the audit trail):`);
    if (!sentBy?.trim()) return;
    const notes = window.prompt('Optional note (e.g. "Sent via Gmail at 10:15 AM"). Leave blank to skip:');
    setBusyId(item.id);
    try {
      const updated = await adminReprintApi.markSent(item.id, { sentBy: sentBy.trim(), notes: notes?.trim() || undefined });
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      fetchCounts();
      window.dispatchEvent(new CustomEvent('taxflow:refresh-counts'));
    } catch (err) {
      alert(err instanceof AdminApiError ? `Failed: ${err.message}` : 'Failed to update. Try again.');
    } finally { setBusyId(null); }
  };

  const handleReject = async (item: ReprintRequest) => {
    const reason = window.prompt(`Reject this request?\n\nCustomer: ${item.taxpayer_name}\nEmail: ${item.email}\n\nReason for rejection:`);
    if (!reason?.trim()) return;
    const rejectedBy = window.prompt('Enter your name/email (for the audit trail):');
    if (!rejectedBy?.trim()) return;
    setBusyId(item.id);
    try {
      const updated = await adminReprintApi.reject(item.id, { rejectedBy: rejectedBy.trim(), reason: reason.trim() });
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      fetchCounts();
      window.dispatchEvent(new CustomEvent('taxflow:refresh-counts'));
    } catch (err) {
      alert(err instanceof AdminApiError ? `Failed: ${err.message}` : 'Failed to update. Try again.');
    } finally { setBusyId(null); }
  };

  const lastUpdatedLabel = lastUpdated ? `Last updated ${Math.floor((Date.now() - lastUpdated) / 1000)}s ago` : 'Loading…';

  return (
    <section className={`${cardCls} p-5 min-h-[520px] flex flex-col`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[16px] font-semibold text-white flex items-center gap-2"><Printer className="h-4 w-4 text-cyan-400" />Reprint Requests</h2>
          <p className="text-[12px] text-slate-500 mt-0.5">Manage reprint requests from KRA Engine</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setAutoRefresh((v) => !v)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${autoRefresh ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
            {autoRefresh ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {autoRefresh ? 'Live' : 'Paused'}
          </button>
          <button onClick={() => { fetchItems(); fetchCounts(); }} disabled={loading} className="p-2 text-slate-400 hover:text-white disabled:opacity-40">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={onClose} className="px-3 py-1.5 text-[12px] rounded border border-[#1b2f4b] text-slate-300 hover:text-white">Close</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-1 bg-[#071020] p-1 rounded-lg border border-[#16263d]">
          {([
            { key: 'pending', label: `Pending (${counts.pending})` },
            { key: 'sent', label: `Sent (${counts.sent})` },
            { key: 'failed', label: `Failed (${counts.failed})` },
            { key: 'rejected', label: `Rejected (${counts.rejected})` },
            { key: 'all', label: 'All' },
          ] as const).map((tab) => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key as ReprintStatusFilter)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${statusFilter === tab.key ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}>{tab.label}</button>
          ))}
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Search name, ID, email, M-Pesa receipt…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-[#071020] border border-[#16263d] rounded-lg text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50" />
        </div>
        <span className="text-[11px] text-slate-500">{lastUpdatedLabel}</span>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div><p className="text-sm font-semibold text-red-400">Failed to load</p><p className="text-xs text-red-300/70 mt-0.5">{error}</p></div>
        </div>
      )}

      {loading && items.length === 0 && (
        <div className="bg-[#071020] rounded-xl border border-[#16263d] p-12 text-center flex-1 flex flex-col items-center justify-center">
          <RefreshCw className="h-8 w-8 text-slate-600 mx-auto mb-3 animate-spin" />
          <p className="text-sm text-slate-500">Loading requests…</p>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-[#071020] rounded-xl border border-[#16263d] p-12 text-center flex-1 flex flex-col items-center justify-center">
          <FileText className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{searchTerm ? 'No requests match your search.' : statusFilter === 'pending' ? 'No pending requests. All caught up.' : statusFilter === 'failed' ? 'No failed payments.' : statusFilter === 'all' ? 'No reprint requests yet.' : `No ${statusFilter} requests.`}</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const config = PAYMENT_STATUS_CONFIG[item.payment_status];
          const StatusIcon = config.icon;
          const isBusy = busyId === item.id;
          const isPaid = item.payment_status === 'paid';
          const isFailed = item.payment_status === 'failed';
          const isAwaiting = item.payment_status === 'stk_sent';
          const canFulfill = isPaid && item.fulfillment_status === 'pending';
          const pinCopyId = `pin-${item.id}`;
          const waCopyId = `wa-${item.id}`;

          return (
            <div key={item.id} className="bg-[#071020] rounded-xl border border-[#16263d] p-5 hover:border-[#2a4468] transition-colors">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${config.bg} ${config.text}`}><StatusIcon className="h-3 w-3" />{config.label}</span>
                    {isPaid && item.fulfillment_status === 'sent' && (<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-800"><CheckCircle className="h-3 w-3" />Certificate Sent</span>)}
                    {isPaid && item.fulfillment_status === 'rejected' && (<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-200 text-gray-700"><XCircle className="h-3 w-3" />Rejected</span>)}
                    {item.mpesa_receipt && (<span className="text-[10px] font-mono text-gray-500 bg-gray-50 px-2 py-0.5 rounded">{item.mpesa_receipt}</span>)}
                    <span className="text-[10px] text-gray-400">{formatRelativeTime(item.paid_at || item.created_at)}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5">
                    <div className="flex items-center gap-2 text-xs"><User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" /><span className="font-medium text-gray-800 truncate">{item.taxpayer_name}</span></div>
                    <div className="flex items-center gap-2 text-xs group">
                      <Hash className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" /><span className="font-mono text-gray-600">{item.taxpayer_id}</span>
                      <button onClick={() => handleCopy(item.taxpayer_id, pinCopyId)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded text-gray-500" title="Copy KRA PIN">{copiedField === pinCopyId ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}</button>
                    </div>
                    <div className="flex items-center gap-2 text-xs"><Mail className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" /><span className="text-gray-600 truncate">{item.email}</span></div>
                    <div className="flex items-center gap-2 text-xs"><Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" /><span className="font-mono text-gray-600">{item.payment_phone}</span><span className="text-[9px] text-gray-400 bg-gray-100 px-1 rounded" title="M-Pesa Payment Number">M-Pesa</span></div>
                    {item.whatsapp && (
                      <div className="flex items-center gap-2 text-xs group">
                        <MessageCircle className="h-3.5 w-3.5 text-green-500 flex-shrink-0" /><span className="font-mono text-gray-600">{item.whatsapp}</span><span className="text-[9px] text-green-700 bg-green-50 px-1 rounded border border-green-200" title="WhatsApp Delivery Number">WhatsApp</span>
                        <button onClick={() => handleCopy(item.whatsapp!, waCopyId)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded text-gray-500 ml-1" title="Copy WhatsApp Number">{copiedField === waCopyId ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}</button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-3 text-[11px] text-gray-500 flex-wrap">
                    <span className="font-semibold text-gray-700">{formatKes(item.payment_amount)}</span>
                    {isPaid && item.paid_at && (<><span className="text-gray-300">·</span><span>Paid {formatDateTime(item.paid_at)}</span></>)}
                    {isFailed && (<><span className="text-gray-300">·</span><span className="text-red-600">Attempted {formatDateTime(item.created_at)}</span></>)}
                    {isAwaiting && (<><span className="text-gray-300">·</span><span className="text-blue-600">STK sent {formatDateTime(item.updated_at)}</span></>)}
                    {item.sent_at && (<><span className="text-gray-300">·</span><span className="text-green-600">Sent {formatDateTime(item.sent_at)} by {item.sent_by}</span></>)}
                  </div>

                  {isFailed && item.error_message && (<p className="mt-2 text-[11px] text-red-600 italic">{item.error_message}</p>)}
                  {item.notes && (<p className="mt-2 text-[11px] text-gray-500 italic">Note: {item.notes}</p>)}
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  {canFulfill && (
                    <>
                      <button onClick={() => handleMarkSent(item)} disabled={isBusy} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"><Send className="h-3.5 w-3.5" />{isBusy ? 'Working…' : 'Mark as Sent'}</button>
                      <button onClick={() => handleReject(item)} disabled={isBusy} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"><XCircle className="h-3.5 w-3.5" />Reject</button>
                    </>
                  )}
                  {isPaid && item.fulfillment_status === 'sent' && (<span className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] text-green-700 bg-green-50 rounded-lg"><CheckCircle className="h-3.5 w-3.5" />Completed</span>)}
                  {isPaid && item.fulfillment_status === 'rejected' && (<span className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] text-gray-600 bg-gray-100 rounded-lg"><XCircle className="h-3.5 w-3.5" />Rejected</span>)}
                  {isFailed && (<span className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] text-red-700 bg-red-50 rounded-lg"><XOctagon className="h-3.5 w-3.5" />Payment Failed</span>)}
                  {isAwaiting && (<span className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] text-blue-700 bg-blue-50 rounded-lg"><Clock className="h-3.5 w-3.5" />Awaiting PIN</span>)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center text-[11px] text-gray-400 pt-6 pb-2">
        {autoRefresh ? 'Auto-refreshing every 2s' : 'Auto-refresh paused'}
        {lastUpdated && ` · ${lastUpdatedLabel}`}
      </div>
    </section>
  );
}

// ─── Helpers for Reprints ────────────────────────────────────────
function formatKes(amount: number): string { return `KES ${amount.toLocaleString('en-KE')}`; }
function formatRelativeTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return d.toLocaleDateString('en-KE', { day: '2-digit', month: 'short' });
}
function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-KE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
}
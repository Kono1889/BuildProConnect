import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/axios';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { formatDate, getStatusColor, getLeadStatusLabel } from '../../lib/utils';
import { pageTransition } from '../../animations/variants';
import { LEAD_STATUSES } from '../../constants';
import toast from 'react-hot-toast';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchLeads(); }, [page, statusFilter]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await api.get('/leads', { params });
      setLeads(data.data);
      setPagination(data.pagination);
    } catch { setLeads([]); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/leads/${id}`, { status });
      toast.success('Lead updated');
      fetchLeads();
    } catch { toast.error('Update failed'); }
  };

  return (
    <motion.div {...pageTransition}>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="page-title">Leads</h1><p className="page-subtitle">Track and manage your client leads</p></div>
        <Button icon={Plus} onClick={() => toast('Lead form — implement in full app')}>Add Lead</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input-field pl-10" placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchLeads()} />
        </div>
        <select className="input-field w-auto" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {loading ? <TableSkeleton /> : leads.length === 0 ? (
        <EmptyState title="No leads yet" description="Start adding leads to track your pipeline." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-surface-50 border-b border-surface-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Lead</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Source</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Follow-up</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Created</th>
              </tr></thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l._id} className="border-b border-surface-100 hover:bg-surface-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-surface-900">{l.name}</p>
                      <p className="text-xs text-surface-500">{l.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-600 capitalize">{l.source?.replace('_', ' ')}</td>
                    <td className="px-4 py-3">
                      <select className="text-xs border rounded-lg px-2 py-1" value={l.status} onChange={(e) => updateStatus(l._id, e.target.value)}>
                        {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{l.nextFollowUp ? formatDate(l.nextFollowUp) : '—'}</td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4"><Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} /></div>
        </div>
      )}
    </motion.div>
  );
}

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';
import { pageTransition } from '../../animations/variants';
import toast from 'react-hot-toast';

export default function Properties() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => { fetchProperties(); }, [page]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const endpoint = isAdmin ? '/properties/admin/all' : '/properties/my-listings';
      const { data } = await api.get(endpoint, { params: { page, limit: 10 } });
      setProperties(data.data);
      setPagination(data.pagination);
    } catch { setProperties([]); }
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/properties/${id}/approve`);
      toast.success('Property approved');
      fetchProperties();
    } catch { toast.error('Failed to approve'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this property?')) return;
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted');
      fetchProperties();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <motion.div {...pageTransition}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">{isAdmin ? 'All Properties' : 'My Properties'}</h1>
          <p className="page-subtitle">{isAdmin ? 'Manage and approve property listings' : 'Manage your property listings'}</p>
        </div>
        {!isAdmin && <Button icon={Plus} onClick={() => toast('Property form — implement in full app')}>Add Property</Button>}
      </div>

      {loading ? <TableSkeleton rows={5} cols={5} /> : properties.length === 0 ? (
        <EmptyState title="No properties yet" description={isAdmin ? 'No properties have been listed.' : 'Start by adding your first property listing.'} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-surface-50 border-b border-surface-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Property</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Price</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Date</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-surface-500 uppercase">Actions</th>
              </tr></thead>
              <tbody>
                {properties.map((p) => (
                  <tr key={p._id} className="border-b border-surface-100 hover:bg-surface-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url || 'https://via.placeholder.com/48'} alt="" className="w-12 h-12 rounded-lg object-cover" />
                        <div>
                          <p className="font-medium text-surface-900 line-clamp-1">{p.title}</p>
                          <p className="text-xs text-surface-500">{p.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-surface-900">{formatCurrency(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${getStatusColor(p.status)}`}>{p.status}</span>
                      {!p.isApproved && <Badge variant="warning" className="ml-1">Pending</Badge>}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {isAdmin && !p.isApproved && (
                          <button onClick={() => handleApprove(p._id)} className="p-1.5 rounded-lg hover:bg-success-50 text-success-700"><CheckCircle className="w-4 h-4" /></button>
                        )}
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 rounded-lg hover:bg-danger-50 text-danger-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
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

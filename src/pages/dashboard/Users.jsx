import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserX, UserCheck } from 'lucide-react';
import api from '../../lib/axios';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { formatDate } from '../../lib/utils';
import { pageTransition } from '../../animations/variants';
import toast from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => { fetchUsers(); }, [page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', { params: { page, limit: 10 } });
      setUsers(data.data);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  const toggleUser = async (id, isActive) => {
    try {
      await api.put(`/users/${id}/${isActive ? 'suspend' : 'activate'}`);
      toast.success(`User ${isActive ? 'suspended' : 'activated'}`);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <motion.div {...pageTransition}>
      <div className="page-header"><h1 className="page-title">Users</h1><p className="page-subtitle">Manage platform users</p></div>

      {loading ? <TableSkeleton /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-surface-50 border-b border-surface-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase">Joined</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-surface-500 uppercase">Actions</th>
              </tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-surface-100 hover:bg-surface-50">
                    <td className="px-4 py-3"><p className="font-medium text-surface-900">{u.name}</p><p className="text-xs text-surface-500">{u.email}</p></td>
                    <td className="px-4 py-3"><Badge variant={u.role === 'admin' ? 'primary' : u.role === 'agent' ? 'accent' : 'default'}>{u.role}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Suspended'}</Badge></td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== 'admin' && (
                        <button onClick={() => toggleUser(u._id, u.isActive)} className={`p-1.5 rounded-lg ${u.isActive ? 'hover:bg-danger-50 text-danger-500' : 'hover:bg-success-50 text-success-700'}`}>
                          {u.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      )}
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

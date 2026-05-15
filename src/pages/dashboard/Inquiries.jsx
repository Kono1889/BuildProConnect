import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { formatDate, formatRelativeTime } from '../../lib/utils';
import { pageTransition } from '../../animations/variants';
import toast from 'react-hot-toast';

export default function Inquiries() {
  const { user } = useAuthStore();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchInquiries(); }, []);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const endpoint = user?.role === 'agent' ? '/inquiries/agent' : '/inquiries/client';
      const { data } = await api.get(endpoint);
      setInquiries(data.data);
    } catch { setInquiries([]); }
    finally { setLoading(false); }
  };

  const handleRespond = async (id, response) => {
    try {
      await api.put(`/inquiries/${id}/respond`, { response });
      toast.success('Response sent');
      fetchInquiries();
    } catch { toast.error('Failed to respond'); }
  };

  return (
    <motion.div {...pageTransition}>
      <div className="page-header">
        <h1 className="page-title">Inquiries</h1>
        <p className="page-subtitle">{user?.role === 'agent' ? 'Manage property inquiries from clients' : 'Track your property inquiries'}</p>
      </div>

      {loading ? <TableSkeleton /> : inquiries.length === 0 ? (
        <EmptyState title="No inquiries yet" description="Inquiries will appear here when clients reach out." />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold">
                    {(user?.role === 'agent' ? inq.client?.name : inq.agent?.name)?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-surface-900">{user?.role === 'agent' ? inq.client?.name : inq.agent?.name}</p>
                    <p className="text-xs text-surface-500">Re: {inq.property?.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={inq.status === 'pending' ? 'warning' : inq.status === 'responded' ? 'success' : 'default'}>{inq.status}</Badge>
                  <span className="text-xs text-surface-400">{formatRelativeTime(inq.createdAt)}</span>
                </div>
              </div>
              <p className="text-sm text-surface-600 mb-3 bg-surface-50 p-3 rounded-xl">{inq.message}</p>
              {inq.response && <p className="text-sm text-surface-600 bg-primary-50 p-3 rounded-xl mb-3"><strong>Response:</strong> {inq.response}</p>}
              {user?.role === 'agent' && inq.status === 'pending' && (
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const r = e.target.response.value; if (r) handleRespond(inq._id, r); }}>
                  <input name="response" className="input-field flex-1" placeholder="Type your response..." />
                  <Button type="submit" size="sm">Reply</Button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

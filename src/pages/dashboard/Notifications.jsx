import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import api from '../../lib/axios';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { formatRelativeTime } from '../../lib/utils';
import { pageTransition } from '../../animations/variants';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data.notifications);
    } catch {} finally { setLoading(false); }
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    toast.success('All marked as read');
    fetchNotifications();
  };

  const deleteNotification = async (id) => {
    await api.delete(`/notifications/${id}`);
    setNotifications(notifications.filter((n) => n._id !== id));
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>;

  return (
    <motion.div {...pageTransition}>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="page-title">Notifications</h1><p className="page-subtitle">Stay updated on your activities</p></div>
        {notifications.length > 0 && <Button variant="outline" size="sm" icon={CheckCheck} onClick={markAllRead}>Mark all read</Button>}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n._id} className={`card p-4 flex items-start gap-3 ${!n.isRead ? 'border-l-4 border-l-primary-500 bg-primary-50/30' : ''}`}>
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-surface-900 text-sm">{n.title}</p>
                <p className="text-sm text-surface-500">{n.message}</p>
                <p className="text-xs text-surface-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <button onClick={() => deleteNotification(n._id)} className="p-1.5 rounded-lg hover:bg-surface-100"><Trash2 className="w-4 h-4 text-surface-400" /></button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

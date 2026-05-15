import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, Target, MessageSquare, Eye, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { staggerContainer } from '../../animations/variants';
import useAuthStore from '../../store/authStore';
import api from '../../lib/axios';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';

const COLORS = ['#3b82f6', '#d946ef', '#f59e0b', '#22c55e', '#ef4444'];

export default function Overview() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint = user?.role === 'admin' ? '/analytics/admin' : user?.role === 'agent' ? '/analytics/agent' : '/analytics/client';
    api.get(endpoint)
      .then(({ data: res }) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const o = data?.overview || {};

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="page-subtitle">Here's what's happening with your {user?.role === 'admin' ? 'platform' : 'account'} today.</p>
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {user?.role === 'admin' && (
          <>
            <StatCard title="Total Users" value={o.totalUsers} icon={Users} color="primary" />
            <StatCard title="Total Properties" value={o.totalProperties} icon={Building2} color="success" />
            <StatCard title="Pending Approval" value={o.pendingProperties} icon={BarChart3} color="warning" />
            <StatCard title="Total Inquiries" value={o.totalInquiries} icon={MessageSquare} color="accent" />
          </>
        )}
        {user?.role === 'agent' && (
          <>
            <StatCard title="My Properties" value={o.totalProperties} icon={Building2} color="primary" />
            <StatCard title="Active Listings" value={o.activeListings} icon={Eye} color="success" />
            <StatCard title="Total Leads" value={o.totalLeads} icon={Target} color="warning" />
            <StatCard title="Pending Inquiries" value={o.pendingInquiries} icon={MessageSquare} color="danger" />
          </>
        )}
        {user?.role === 'client' && (
          <>
            <StatCard title="My Inquiries" value={o.totalInquiries} icon={MessageSquare} color="primary" />
            <StatCard title="Pending" value={o.pendingInquiries} icon={Target} color="warning" />
            <StatCard title="Responded" value={o.respondedInquiries} icon={BarChart3} color="success" />
          </>
        )}
      </motion.div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {user?.role !== 'client' && data?.monthlyInquiries && (
          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 mb-4">
              {user?.role === 'admin' ? 'Monthly Registrations' : 'Monthly Inquiries'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={(user?.role === 'admin' ? data.monthlyRegistrations : data.monthlyInquiries).map((d) => ({
                name: `${d._id.month}/${d._id.year}`,
                count: d.count,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {user?.role === 'admin' && data?.propertyByType && (
          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 mb-4">Properties by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={data.propertyByType.map((d) => ({ name: d._id, value: d.count }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {data.propertyByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {user?.role === 'agent' && data?.leadPipeline && (
          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 mb-4">Lead Pipeline</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.leadPipeline.map((d) => ({ name: d._id, count: d.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {data.leadPipeline.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

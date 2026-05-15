import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { pageTransition } from '../../animations/variants';
import { getInitials } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    location: user?.location || '',
    company: user?.company || '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <motion.div {...pageTransition}>
      <div className="page-header"><h1 className="page-title">Profile</h1><p className="page-subtitle">Manage your account information</p></div>

      <div className="max-w-2xl">
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center text-2xl font-bold">
              {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full rounded-2xl object-cover" /> : getInitials(user?.name)}
            </div>
            <div>
              <p className="text-lg font-semibold text-surface-900">{user?.name}</p>
              <p className="text-surface-500">{user?.email}</p>
              <p className="text-sm text-primary-600 capitalize">{user?.role}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            {user?.role === 'agent' && (
              <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            )}
            <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-surface-700">Bio</label>
              <textarea className="input-field min-h-[100px]" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={500} />
            </div>
            <Button type="submit" loading={loading} icon={Save}>Save Changes</Button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}

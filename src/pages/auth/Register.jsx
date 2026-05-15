import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, User, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').regex(/\d/, 'Must contain a number'),
  confirmPassword: z.string(),
  role: z.enum(['agent', 'client']),
  phone: z.string().optional(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function Register() {
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'client' },
  });

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      const { confirmPassword, ...data } = formData;
      await registerUser(data);
      toast.success('Account created! Check your email for verification.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-surface-900 mb-1">Create an account</h1>
      <p className="text-surface-500 mb-8">Join BuildProConnect today</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" placeholder="John Doe" icon={User} error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} error={errors.email?.message} {...register('email')} />
        <Input label="Phone (optional)" placeholder="+233 XX XXX XXXX" icon={Phone} {...register('phone')} />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">I am a</label>
          <div className="grid grid-cols-2 gap-3">
            {[{ value: 'client', label: 'Property Seeker' }, { value: 'agent', label: 'Real Estate Agent' }].map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 p-3 border border-surface-200 rounded-xl cursor-pointer hover:bg-surface-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" value={opt.value} {...register('role')} className="text-primary-600" />
                <span className="text-sm font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <Input label="Password" type="password" placeholder="Min 6 characters" icon={Lock} error={errors.password?.message} {...register('password')} />
        <Input label="Confirm Password" type="password" placeholder="Re-enter password" icon={Lock} error={errors.confirmPassword?.message} {...register('confirmPassword')} />

        <Button type="submit" loading={loading} className="w-full">Create Account</Button>
      </form>

      <p className="text-center text-sm text-surface-500 mt-6">
        Already have an account? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
      </p>
    </div>
  );
}

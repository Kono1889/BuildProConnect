import { motion } from 'framer-motion';
import { staggerItem } from '../../animations/variants';
import { cn } from '../../lib/utils';

export default function StatCard({ title, value, icon: Icon, change, color = 'primary', className }) {
  const colorClasses = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-success-50 text-success-700',
    warning: 'bg-warning-50 text-warning-700',
    danger: 'bg-danger-50 text-danger-700',
    accent: 'bg-accent-50 text-accent-700',
  };

  return (
    <motion.div variants={staggerItem} className={cn('stat-card', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-surface-500">{title}</p>
        {Icon && (
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colorClasses[color])}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-surface-900">{value}</p>
      {change !== undefined && (
        <p className={cn('text-sm', change >= 0 ? 'text-success-700' : 'text-danger-700')}>
          {change >= 0 ? '+' : ''}{change}% from last month
        </p>
      )}
    </motion.div>
  );
}

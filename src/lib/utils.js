import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount, currency = 'GHS') {
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

export function truncate(str, length = 100) {
  if (!str) return '';
  return str.length > length ? `${str.substring(0, length)}...` : str;
}

export function getInitials(name) {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

export function getStatusColor(status) {
  const colors = {
    available: 'bg-success-50 text-success-700',
    sold: 'bg-danger-50 text-danger-700',
    rented: 'bg-primary-50 text-primary-700',
    pending: 'bg-warning-50 text-warning-700',
    'off-market': 'bg-surface-100 text-surface-600',
    new: 'bg-primary-50 text-primary-700',
    interested: 'bg-accent-50 text-accent-700',
    follow_up: 'bg-warning-50 text-warning-700',
    closed: 'bg-success-50 text-success-700',
    lost: 'bg-danger-50 text-danger-700',
    responded: 'bg-success-50 text-success-700',
  };
  return colors[status] || 'bg-surface-100 text-surface-600';
}

export function getLeadStatusLabel(status) {
  const labels = {
    new: 'New',
    interested: 'Interested',
    follow_up: 'Follow Up',
    closed: 'Closed',
    lost: 'Lost',
  };
  return labels[status] || status;
}

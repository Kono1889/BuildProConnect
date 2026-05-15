import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Building2, Users, BarChart3, Bell, MessageSquare,
  Heart, UserCircle, LogOut, Menu, X, ChevronLeft, Settings,
  Target, FileText,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import useUIStore from '../store/uiStore';
import { sidebarVariants } from '../animations/variants';
import { getInitials } from '../lib/utils';

const agentLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dashboard/properties', icon: Building2, label: 'Properties' },
  { to: '/dashboard/leads', icon: Target, label: 'Leads' },
  { to: '/dashboard/inquiries', icon: MessageSquare, label: 'Inquiries' },
  { to: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/profile', icon: UserCircle, label: 'Profile' },
];

const adminLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dashboard/users', icon: Users, label: 'Users' },
  { to: '/dashboard/properties', icon: Building2, label: 'Properties' },
  { to: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/profile', icon: UserCircle, label: 'Profile' },
];

const clientLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dashboard/favorites', icon: Heart, label: 'Favorites' },
  { to: '/dashboard/inquiries', icon: MessageSquare, label: 'My Inquiries' },
  { to: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
  { to: '/dashboard/profile', icon: UserCircle, label: 'Profile' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, mobileSidebarOpen, toggleMobileSidebar, closeMobileSidebar } = useUIStore();
  const navigate = useNavigate();

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'agent' ? agentLinks : clientLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-100">
        <Building2 className="w-8 h-8 text-primary-600 shrink-0" />
        {sidebarOpen && <span className="text-lg font-bold text-gradient whitespace-nowrap">BuildProConnect</span>}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={closeMobileSidebar}
            className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}
          >
            <Icon className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span className="whitespace-nowrap">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-surface-100 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-900 truncate">{user?.name}</p>
              <p className="text-xs text-surface-500 capitalize">{user?.role}</p>
            </div>
          )}
        </div>
        <button onClick={handleLogout} className="sidebar-link w-full mt-1 text-danger-500 hover:bg-danger-50 hover:text-danger-700">
          <LogOut className="w-5 h-5 shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-50">
      {/* Desktop Sidebar */}
      <motion.aside
        variants={sidebarVariants}
        animate={sidebarOpen ? 'open' : 'closed'}
        className="hidden lg:flex flex-col bg-white border-r border-surface-200 overflow-hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={closeMobileSidebar} />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="fixed top-0 left-0 w-[280px] h-full bg-white shadow-xl z-50"
          >
            <SidebarContent />
          </motion.aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-surface-200 flex items-center justify-between px-4 lg:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={toggleMobileSidebar} className="lg:hidden p-2 rounded-lg hover:bg-surface-100">
              <Menu className="w-5 h-5" />
            </button>
            <button onClick={toggleSidebar} className="hidden lg:block p-2 rounded-lg hover:bg-surface-100">
              <ChevronLeft className={`w-5 h-5 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <NavLink to="/dashboard/notifications" className="relative p-2 rounded-lg hover:bg-surface-100">
              <Bell className="w-5 h-5 text-surface-600" />
            </NavLink>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

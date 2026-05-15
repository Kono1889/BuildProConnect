import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

const Loader = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
  </div>
);

// Lazy loaded pages
const Home = lazy(() => import('../pages/public/Home'));
const PropertyListing = lazy(() => import('../pages/public/PropertyListing'));
const PropertyDetail = lazy(() => import('../pages/public/PropertyDetail'));
const About = lazy(() => import('../pages/public/About'));
const Contact = lazy(() => import('../pages/public/Contact'));

const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('../pages/auth/VerifyEmail'));

const DashboardOverview = lazy(() => import('../pages/dashboard/Overview'));
const DashboardProperties = lazy(() => import('../pages/dashboard/Properties'));
const DashboardLeads = lazy(() => import('../pages/dashboard/Leads'));
const DashboardInquiries = lazy(() => import('../pages/dashboard/Inquiries'));
const DashboardNotifications = lazy(() => import('../pages/dashboard/Notifications'));
const DashboardProfile = lazy(() => import('../pages/dashboard/Profile'));
const DashboardUsers = lazy(() => import('../pages/dashboard/Users'));
const DashboardAnalytics = lazy(() => import('../pages/dashboard/Analytics'));
const DashboardFavorites = lazy(() => import('../pages/dashboard/Favorites'));

const S = (Component) => (
  <Suspense fallback={<Loader />}>
    <Component />
  </Suspense>
);

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: S(Home) },
      { path: '/properties', element: S(PropertyListing) },
      { path: '/properties/:id', element: S(PropertyDetail) },
      { path: '/about', element: S(About) },
      { path: '/contact', element: S(Contact) },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: S(Login) },
      { path: '/register', element: S(Register) },
      { path: '/forgot-password', element: S(ForgotPassword) },
      { path: '/reset-password', element: S(ResetPassword) },
      { path: '/verify-email', element: S(VerifyEmail) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/dashboard', element: S(DashboardOverview) },
          { path: '/dashboard/properties', element: S(DashboardProperties) },
          { path: '/dashboard/leads', element: S(DashboardLeads) },
          { path: '/dashboard/inquiries', element: S(DashboardInquiries) },
          { path: '/dashboard/notifications', element: S(DashboardNotifications) },
          { path: '/dashboard/profile', element: S(DashboardProfile) },
          { path: '/dashboard/users', element: S(DashboardUsers) },
          { path: '/dashboard/analytics', element: S(DashboardAnalytics) },
          { path: '/dashboard/favorites', element: S(DashboardFavorites) },
        ],
      },
    ],
  },
]);

export default router;

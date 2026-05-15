import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Building2, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/authStore';
import Button from '../components/ui/Button';

export default function PublicLayout() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return '/login';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 glass border-b border-surface-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <Building2 className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gradient">BuildProConnect</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/properties" className="text-surface-600 hover:text-primary-600 font-medium transition-colors">
                Properties
              </Link>
              <Link to="/about" className="text-surface-600 hover:text-primary-600 font-medium transition-colors">
                About
              </Link>
              <Link to="/contact" className="text-surface-600 hover:text-primary-600 font-medium transition-colors">
                Contact
              </Link>
              {isAuthenticated ? (
                <Button onClick={() => navigate(getDashboardPath())} size="sm">Dashboard</Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => navigate('/login')} size="sm">Sign In</Button>
                  <Button onClick={() => navigate('/register')} size="sm">Get Started</Button>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-surface-200 bg-white"
            >
              <div className="px-4 py-4 space-y-3">
                <Link to="/properties" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-surface-600 hover:text-primary-600">Properties</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-surface-600 hover:text-primary-600">About</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-surface-600 hover:text-primary-600">Contact</Link>
                {isAuthenticated ? (
                  <Button onClick={() => { navigate(getDashboardPath()); setMobileMenuOpen(false); }} className="w-full">Dashboard</Button>
                ) : (
                  <div className="space-y-2">
                    <Button variant="outline" onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="w-full">Sign In</Button>
                    <Button onClick={() => { navigate('/register'); setMobileMenuOpen(false); }} className="w-full">Get Started</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-surface-900 text-surface-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-6 h-6 text-primary-400" />
                <span className="text-lg font-bold text-white">BuildProConnect</span>
              </div>
              <p className="text-sm">The leading property listing and CRM platform for real estate professionals in Ghana.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <Link to="/properties" className="block hover:text-white transition-colors">Browse Properties</Link>
                <Link to="/about" className="block hover:text-white transition-colors">About Us</Link>
                <Link to="/contact" className="block hover:text-white transition-colors">Contact</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">For Agents</h4>
              <div className="space-y-2 text-sm">
                <Link to="/register" className="block hover:text-white transition-colors">List Properties</Link>
                <Link to="/register" className="block hover:text-white transition-colors">CRM Tools</Link>
                <Link to="/register" className="block hover:text-white transition-colors">Manage Leads</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Contact</h4>
              <div className="space-y-2 text-sm">
                <p>Accra, Ghana</p>
                <p>info@buildproconnect.com</p>
                <p>+233 30 000 0000</p>
              </div>
            </div>
          </div>
          <div className="border-t border-surface-700 mt-8 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} BuildProConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { Outlet, Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeIn } from '../animations/variants';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <Building2 className="w-8 h-8 text-primary-600" />
            <span className="text-xl font-bold text-gradient">BuildProConnect</span>
          </Link>
          <motion.div variants={fadeIn} initial="hidden" animate="visible">
            <Outlet />
          </motion.div>
        </div>
      </div>

      {/* Right side - Decorative */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary-600 to-primary-900 items-center justify-center p-12">
        <div className="max-w-md text-center text-white">
          <Building2 className="w-16 h-16 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl font-bold mb-4">Manage Your Properties & Clients</h2>
          <p className="text-primary-100 text-lg leading-relaxed">
            The all-in-one platform for real estate professionals in Ghana.
            List properties, manage leads, and grow your business.
          </p>
        </div>
      </div>
    </div>
  );
}

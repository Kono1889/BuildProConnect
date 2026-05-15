import { motion } from 'framer-motion';
import { Building2, Target, Users, Globe } from 'lucide-react';
import { fadeInUp, staggerContainer } from '../../animations/variants';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center mb-16">
        <h1 className="text-4xl font-bold text-surface-900 mb-4">About BuildProConnect</h1>
        <p className="text-lg text-surface-500 leading-relaxed">
          BuildProConnect is Ghana's premier integrated property listing and CRM platform, designed to revolutionize how real estate professionals manage their business and connect with clients.
        </p>
      </motion.div>

      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 gap-12 mb-16">
        {[
          { icon: Target, title: 'Our Mission', desc: 'To empower real estate professionals in Ghana with modern tools that streamline property management, lead tracking, and client communication.' },
          { icon: Globe, title: 'Our Vision', desc: 'To become the leading real estate technology platform in West Africa, setting the standard for property listing and CRM solutions.' },
          { icon: Users, title: 'Who We Serve', desc: 'Real estate agents, property developers, individual sellers, and property seekers across all 16 regions of Ghana.' },
          { icon: Building2, title: 'What We Offer', desc: 'A comprehensive platform combining property listings, CRM tools, analytics dashboards, and communication features in one seamless experience.' },
        ].map(({ icon: Icon, title, desc }) => (
          <motion.div key={title} variants={fadeInUp} className="flex gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-surface-900 mb-2">{title}</h3>
              <p className="text-surface-500">{desc}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Building2, Users, Shield, ArrowRight } from 'lucide-react';
import { staggerContainer, fadeInUp } from '../../animations/variants';
import { DUMMY_PROPERTIES } from '../../data/dummy';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const featured = DUMMY_PROPERTIES.filter((p) => p.isApproved && p.featured);
    setFeatured(featured);
    setLoading(false);
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600')] bg-cover bg-center opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Find Your Perfect<br />
              <span className="text-primary-300">Property in Ghana</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl leading-relaxed">
              BuildProConnect is the premier platform connecting real estate professionals with clients across Ghana. Browse listings, manage leads, and close deals faster.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/properties">
                <Button size="lg" className="bg-white text-primary-900 hover:bg-primary-50">
                  Browse Properties <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline" className="border-primary-300 text-white hover:bg-primary-800">
                  List Your Property
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b border-surface-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Properties Listed' },
              { value: '200+', label: 'Verified Agents' },
              { value: '16', label: 'Regions Covered' },
              { value: '1000+', label: 'Happy Clients' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-primary-700">{s.value}</p>
                <p className="text-surface-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-surface-900 mb-3">Featured Properties</h2>
            <p className="text-surface-500 max-w-2xl mx-auto">Handpicked properties from top agents across Ghana</p>
          </div>
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : featured.map((property) => <PropertyCard key={property._id} property={property} />)
            }
          </motion.div>
          <div className="text-center mt-10">
            <Link to="/properties"><Button variant="outline" icon={ArrowRight}>View All Properties</Button></Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 lg:py-24 bg-surface-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-surface-900 mb-3">Why BuildProConnect?</h2>
          </div>
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Building2, title: 'Comprehensive Listings', desc: 'Browse thousands of verified properties across all 16 regions of Ghana.' },
              { icon: Users, title: 'Built-in CRM', desc: 'Agents get powerful lead management, follow-ups, and pipeline tracking tools.' },
              { icon: Shield, title: 'Secure & Reliable', desc: 'Enterprise-grade security with verified agents and property approval workflows.' },
            ].map(({ icon: Icon, title, desc }) => (
              <motion.div key={title} variants={fadeInUp} className="glass-card p-8 text-center">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-2">{title}</h3>
                <p className="text-surface-500">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-100 text-lg mb-8">Join hundreds of real estate professionals already using BuildProConnect.</p>
          <Link to="/register"><Button size="lg" className="bg-white text-primary-900 hover:bg-primary-50">Create Free Account</Button></Link>
        </div>
      </section>
    </div>
  );
}

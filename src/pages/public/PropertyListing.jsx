import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { staggerContainer } from '../../animations/variants';
import { DUMMY_PROPERTIES } from '../../data/dummy';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton } from '../../components/ui/Skeleton';
import Pagination from '../../components/ui/Pagination';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { PROPERTY_TYPES, GHANA_REGIONS, LISTING_TYPES } from '../../constants';

export default function PropertyListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    propertyType: searchParams.get('propertyType') || '',
    region: searchParams.get('region') || '',
    listingType: searchParams.get('listingType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
  });

  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    fetchProperties();
  }, [searchParams]);

  const fetchProperties = () => {
    setLoading(true);
    const params = Object.fromEntries([...searchParams.entries()].filter(([, v]) => v));

    let result = DUMMY_PROPERTIES.filter((p) => p.isApproved);
    if (params.propertyType) result = result.filter((p) => p.propertyType === params.propertyType);
    if (params.listingType)  result = result.filter((p) => p.listingType  === params.listingType);
    if (params.region)       result = result.filter((p) => p.location.includes(params.region));
    if (params.bedrooms)     result = result.filter((p) => p.bedrooms >= Number(params.bedrooms));
    if (params.minPrice)     result = result.filter((p) => p.price >= Number(params.minPrice));
    if (params.maxPrice)     result = result.filter((p) => p.price <= Number(params.maxPrice));
    if (params.search) {
      const q = params.search.toLowerCase();
      result = result.filter((p) => p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q));
    }
    if (params.sortBy === 'price')  result = [...result].sort((a, b) => a.price - b.price);
    if (params.sortBy === '-price') result = [...result].sort((a, b) => b.price - a.price);

    const LIMIT = 12;
    const pg = page;
    const total = result.length;
    setProperties(result.slice((pg - 1) * LIMIT, pg * LIMIT));
    setPagination({ page: pg, pages: Math.max(1, Math.ceil(total / LIMIT)), total, limit: LIMIT });
    setLoading(false);
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    params.set('page', '1');
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({ search: '', propertyType: '', region: '', listingType: '', minPrice: '', maxPrice: '', bedrooms: '', sortBy: 'createdAt' });
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-surface-900 mb-2">Browse Properties</h1>
        <p className="text-surface-500">Find your dream property across Ghana</p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
          <input
            type="text"
            placeholder="Search by title, location..."
            className="input-field pl-10"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          />
        </div>
        <Button onClick={() => setShowFilters(!showFilters)} variant="outline" icon={SlidersHorizontal}>Filters</Button>
        <Button onClick={applyFilters}>Search</Button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card p-6 mb-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <select className="input-field" value={filters.propertyType} onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}>
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select className="input-field" value={filters.region} onChange={(e) => setFilters({ ...filters, region: e.target.value })}>
              <option value="">All Regions</option>
              {GHANA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select className="input-field" value={filters.listingType} onChange={(e) => setFilters({ ...filters, listingType: e.target.value })}>
              <option value="">Sale & Rent</option>
              {LISTING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select className="input-field" value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })}>
              <option value="">Any Bedrooms</option>
              {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}+ beds</option>)}
            </select>
            <input type="number" placeholder="Min Price" className="input-field" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
            <input type="number" placeholder="Max Price" className="input-field" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
            <select className="input-field" value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}>
              <option value="createdAt">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
            <Button variant="ghost" onClick={clearFilters} icon={X}>Clear All</Button>
          </div>
        </motion.div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      ) : properties.length === 0 ? (
        <EmptyState title="No properties found" description="Try adjusting your search or filters" />
      ) : (
        <>
          <p className="text-sm text-surface-500 mb-4">{pagination.total} properties found</p>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((p) => <PropertyCard key={p._id} property={p} />)}
          </motion.div>
          <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => { searchParams.set('page', p); setSearchParams(searchParams); }} />
        </>
      )}
    </div>
  );
}

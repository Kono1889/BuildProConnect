import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import api from '../../lib/axios';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { staggerContainer, pageTransition } from '../../animations/variants';
import toast from 'react-hot-toast';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => { fetchFavorites(); }, [page]);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/favorites', { params: { page, limit: 12 } });
      setFavorites(data.data);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  const handleUnfavorite = async (propertyId) => {
    await api.post(`/favorites/${propertyId}`);
    toast.success('Removed from favorites');
    fetchFavorites();
  };

  return (
    <motion.div {...pageTransition}>
      <div className="page-header"><h1 className="page-title">Saved Properties</h1><p className="page-subtitle">Properties you've saved for later</p></div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState icon={Heart} title="No saved properties" description="Browse properties and save your favorites." />
      ) : (
        <>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((f) => f.property && (
              <PropertyCard key={f._id} property={f.property} onFavorite={() => handleUnfavorite(f.property._id)} isFavorited />
            ))}
          </motion.div>
          <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
        </>
      )}
    </motion.div>
  );
}

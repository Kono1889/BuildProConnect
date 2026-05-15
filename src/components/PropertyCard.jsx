import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Bed, Bath, Square, Heart } from 'lucide-react';
import { staggerItem } from '../animations/variants';
import { formatCurrency } from '../lib/utils';
import Badge from './ui/Badge';

export default function PropertyCard({ property, onFavorite, isFavorited }) {
  const image = property.images?.[0]?.url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400';

  const saveToStorage = () =>
    localStorage.setItem('viewingProperty', JSON.stringify(property));

  return (
    <motion.div variants={staggerItem} className="card overflow-hidden group">
      <div className="relative">
        <Link to={`/properties/${property._id}`} onClick={saveToStorage}>
          <img
            src={image}
            alt={property.title}
            className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={property.listingType === 'rent' ? 'primary' : 'success'}>
            {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
          </Badge>
          {property.featured && <Badge variant="warning">Featured</Badge>}
        </div>
        {onFavorite && (
          <button
            onClick={() => onFavorite(property._id)}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-danger-500 text-danger-500' : 'text-surface-500'}`} />
          </button>
        )}
      </div>
      <div className="p-4">
        <Link to={`/properties/${property._id}`} onClick={saveToStorage}>
          <h3 className="font-semibold text-surface-900 mb-1 line-clamp-1 hover:text-primary-600 transition-colors">
            {property.title}
          </h3>
        </Link>
        <div className="flex items-center gap-1 text-surface-500 text-sm mb-3">
          <MapPin className="w-3.5 h-3.5" />
          <span className="line-clamp-1">{property.location}</span>
        </div>
        {property.propertyType !== 'land' && (
          <div className="flex gap-4 text-sm text-surface-500 mb-3">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{property.bedrooms}</span>
            )}
            {property.bathrooms > 0 && (
              <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms}</span>
            )}
            {property.squareFeet > 0 && (
              <span className="flex items-center gap-1"><Square className="w-3.5 h-3.5" />{property.squareFeet} sqft</span>
            )}
          </div>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-surface-100">
          <p className="text-lg font-bold text-primary-700">
            {formatCurrency(property.price)}
            {property.listingType === 'rent' && <span className="text-sm font-normal text-surface-500">/mo</span>}
          </p>
          <span className="text-xs text-surface-400 capitalize">{property.propertyType}</span>
        </div>
      </div>
    </motion.div>
  );
}

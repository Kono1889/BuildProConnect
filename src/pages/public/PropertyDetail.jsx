import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Bed, Bath, Square, Calendar, Eye, Phone, Mail, Send } from 'lucide-react';
import { fadeInUp } from '../../animations/variants';
import api from '../../lib/axios';
import { formatCurrency, formatDate } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import { DUMMY_PROPERTIES } from '../../data/dummy';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    // Load directly from dummy data — no network call needed for prototype
    const found = DUMMY_PROPERTIES.find((p) => p._id === id);
    if (found) {
      setProperty(found);
    } else {
      toast.error('Property not found');
    }
    setLoading(false);
  }, [id]);

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to send inquiries');
    if (user.role !== 'client') return toast.error('Only clients can send inquiries');
    setSending(true);
    try {
      await api.post('/inquiries', { property: id, message });
      toast.success('Inquiry sent successfully!');
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    );
  }

  if (!property) return <div className="text-center py-20"><p className="text-surface-500">Property not found</p></div>;

  const agent = property.listedBy;
  const images = property.images?.length > 0 ? property.images : [{ url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800' }];

  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Image Gallery */}
      <div className="mb-8">
        <img src={images[activeImage]?.url} alt={property.title} className="w-full h-[400px] lg:h-[500px] object-cover rounded-2xl" />
        {images.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
            {images.map((img, i) => (
              <button key={i} onClick={() => setActiveImage(i)} className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 ${i === activeImage ? 'border-primary-500' : 'border-transparent'}`}>
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant={property.listingType === 'rent' ? 'primary' : 'success'}>{property.listingType === 'rent' ? 'For Rent' : 'For Sale'}</Badge>
              <Badge>{property.propertyType}</Badge>
              <Badge variant={property.status === 'available' ? 'success' : 'warning'}>{property.status}</Badge>
            </div>
            <h1 className="text-3xl font-bold text-surface-900 mb-2">{property.title}</h1>
            <div className="flex items-center gap-1 text-surface-500"><MapPin className="w-4 h-4" />{property.location}</div>
          </div>

          <p className="text-2xl font-bold text-primary-700">
            {formatCurrency(property.price)}{property.listingType === 'rent' && <span className="text-base font-normal text-surface-500">/month</span>}
          </p>

          {/* Details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {property.bedrooms > 0 && <div className="card p-4 text-center"><Bed className="w-5 h-5 mx-auto text-primary-600 mb-1" /><p className="font-semibold">{property.bedrooms}</p><p className="text-xs text-surface-500">Bedrooms</p></div>}
            {property.bathrooms > 0 && <div className="card p-4 text-center"><Bath className="w-5 h-5 mx-auto text-primary-600 mb-1" /><p className="font-semibold">{property.bathrooms}</p><p className="text-xs text-surface-500">Bathrooms</p></div>}
            {property.squareFeet > 0 && <div className="card p-4 text-center"><Square className="w-5 h-5 mx-auto text-primary-600 mb-1" /><p className="font-semibold">{property.squareFeet}</p><p className="text-xs text-surface-500">Sq Ft</p></div>}
            <div className="card p-4 text-center"><Eye className="w-5 h-5 mx-auto text-primary-600 mb-1" /><p className="font-semibold">{property.views}</p><p className="text-xs text-surface-500">Views</p></div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-surface-900 mb-3">Description</h2>
            <p className="text-surface-600 leading-relaxed whitespace-pre-line">{property.description}</p>
          </div>

          {property.amenities?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-surface-900 mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => <Badge key={a}>{a}</Badge>)}
              </div>
            </div>
          )}

          <p className="text-sm text-surface-400">Listed on {formatDate(property.createdAt)}</p>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Agent card */}
          {agent && (
            <div className="card p-6">
              <h3 className="font-semibold text-surface-900 mb-4">Listed By</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                  {agent.avatar ? <img src={agent.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : agent.name?.[0]}
                </div>
                <div>
                  <p className="font-medium text-surface-900">{agent.name}</p>
                  {agent.company && <p className="text-sm text-surface-500">{agent.company}</p>}
                </div>
              </div>
              {agent.phone && <p className="flex items-center gap-2 text-sm text-surface-600 mb-2"><Phone className="w-4 h-4" />{agent.phone}</p>}
              <p className="flex items-center gap-2 text-sm text-surface-600"><Mail className="w-4 h-4" />{agent.email}</p>
            </div>
          )}

          {/* Inquiry form */}
          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 mb-4">Send Inquiry</h3>
            <form onSubmit={handleInquiry} className="space-y-4">
              <textarea
                className="input-field min-h-[100px]"
                placeholder="I'm interested in this property..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <Button type="submit" loading={sending} className="w-full" icon={Send}>Send Message</Button>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

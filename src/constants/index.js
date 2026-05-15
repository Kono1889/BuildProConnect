export const APP_NAME = 'BuildProConnect';

export const ROLES = { ADMIN: 'admin', AGENT: 'agent', CLIENT: 'client' };

export const PROPERTY_TYPES = [
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'office', label: 'Office' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'villa', label: 'Villa' },
];

export const LISTING_TYPES = [
  { value: 'sale', label: 'For Sale' },
  { value: 'rent', label: 'For Rent' },
];

export const PROPERTY_STATUSES = [
  { value: 'available', label: 'Available' },
  { value: 'sold', label: 'Sold' },
  { value: 'rented', label: 'Rented' },
  { value: 'pending', label: 'Pending' },
  { value: 'off-market', label: 'Off Market' },
];

export const LEAD_STATUSES = [
  { value: 'new', label: 'New', color: 'primary' },
  { value: 'interested', label: 'Interested', color: 'accent' },
  { value: 'follow_up', label: 'Follow Up', color: 'warning' },
  { value: 'closed', label: 'Closed', color: 'success' },
  { value: 'lost', label: 'Lost', color: 'danger' },
];

export const LEAD_SOURCES = [
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'walk_in', label: 'Walk-In' },
  { value: 'phone', label: 'Phone' },
  { value: 'other', label: 'Other' },
];

export const GHANA_REGIONS = [
  'Greater Accra', 'Ashanti', 'Western', 'Eastern', 'Central',
  'Northern', 'Volta', 'Upper East', 'Upper West', 'Brong-Ahafo',
  'Bono East', 'Ahafo', 'Savannah', 'North East', 'Oti', 'Western North',
];

export const AMENITIES_OPTIONS = [
  'Swimming Pool', 'Garden', 'Garage', 'Security', 'Gym',
  'Parking', 'Elevator', 'Air Conditioning', 'Internet',
  'Balcony', 'Staff Quarters', 'Generator', 'Borehole',
  '24/7 Water', 'CCTV', 'Playground', 'Conference Room',
  'Home Theater', 'Laundry Room', 'Storage',
];

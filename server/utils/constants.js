export const ROLES = {
  ADMIN: 'admin',
  AGENT: 'agent',
  CLIENT: 'client',
};

export const PROPERTY_TYPES = [
  'house',
  'apartment',
  'land',
  'commercial',
  'office',
  'warehouse',
  'townhouse',
  'villa',
];

export const PROPERTY_STATUS = ['available', 'sold', 'rented', 'pending', 'off-market'];

export const LEAD_STATUS = ['new', 'interested', 'follow_up', 'closed', 'lost'];

export const LEAD_SOURCES = ['website', 'referral', 'social_media', 'walk_in', 'phone', 'other'];

export const INQUIRY_STATUS = ['pending', 'responded', 'closed'];

export const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Eastern',
  'Central',
  'Northern',
  'Volta',
  'Upper East',
  'Upper West',
  'Brong-Ahafo',
  'Bono East',
  'Ahafo',
  'Savannah',
  'North East',
  'Oti',
  'Western North',
];

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 12,
  MAX_LIMIT: 100,
};

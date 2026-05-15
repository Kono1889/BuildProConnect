/**
 * PROTOTYPE MOCK API
 * Replaces the real axios instance with an in-memory mock.
 * All data lives in src/data/dummy.js — no network calls are made.
 */
import {
  DUMMY_PROPERTIES,
  DUMMY_LEADS,
  DUMMY_INQUIRIES,
  DUMMY_NOTIFICATIONS,
  DUMMY_USERS_LIST,
  DUMMY_ANALYTICS,
  DUMMY_FAVORITES,
} from '../data/dummy';

// ─── Mutable in-memory state ─────────────────────────────────────────────────
let properties = DUMMY_PROPERTIES.map((p) => ({ ...p }));
let leads = DUMMY_LEADS.map((l) => ({ ...l }));
let inquiries = DUMMY_INQUIRIES.map((i) => ({ ...i }));
let notifications = DUMMY_NOTIFICATIONS.map((n) => ({ ...n }));
let users = DUMMY_USERS_LIST.map((u) => ({ ...u }));
let favorites = DUMMY_FAVORITES.map((f) => ({ ...f }));

// ─── Helpers ─────────────────────────────────────────────────────────────────
const wait = () => new Promise((res) => setTimeout(res, 180));

/** Wrap a response body the way axios does: { data: body } */
const ok = (body) => ({ data: body });

/** Paginate an array and return the standard API shape */
const paginate = (arr, page = 1, limit = 10) => {
  const p = Number(page);
  const l = Number(limit);
  return {
    data: arr.slice((p - 1) * l, p * l),
    pagination: { page: p, pages: Math.max(1, Math.ceil(arr.length / l)), total: arr.length, limit: l },
  };
};

/**
 * Match a URL against an Express-style pattern (e.g. '/properties/:id').
 * Returns an array of captured segment values, or null if no match.
 */
const matchUrl = (url, pattern) => {
  const re = new RegExp('^' + pattern.replace(/:[^/]+/g, '([^/]+)') + '$');
  const m = url.match(re);
  return m ? m.slice(1) : null;
};

/** Read current user from localStorage (set by authStore) */
const getUser = () => {
  try { return JSON.parse(localStorage.getItem('dummyUser')); }
  catch { return null; }
};

// ─── Mock API object ─────────────────────────────────────────────────────────
const api = {
  // ── GET ────────────────────────────────────────────────────────────────────
  get: async (url, config = {}) => {
    await wait();
    const params = config.params || {};
    const { page, limit } = params;

    // Analytics
    if (url === '/analytics/admin')  return ok({ data: DUMMY_ANALYTICS.admin });
    if (url === '/analytics/agent')  return ok({ data: DUMMY_ANALYTICS.agent });
    if (url === '/analytics/client') return ok({ data: DUMMY_ANALYTICS.client });

    // Properties — public
    if (url === '/properties/featured') {
      return ok({ data: properties.filter((p) => p.isApproved && p.featured) });
    }
    if (url === '/properties') {
      let result = properties.filter((p) => p.isApproved);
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
      return ok(paginate(result, page, limit));
    }

    // Properties — dashboard (exact paths before dynamic :id)
    if (url === '/properties/admin/all') return ok(paginate(properties, page, limit));
    if (url === '/properties/my-listings') {
      const me = getUser();
      return ok(paginate(properties.filter((p) => p.agentId === me?._id), page, limit));
    }

    const propById = matchUrl(url, '/properties/:id');
    if (propById) return ok({ data: properties.find((p) => p._id === propById[0]) ?? null });

    // Leads
    if (url === '/leads') {
      let result = [...leads];
      if (params.status) result = result.filter((l) => l.status === params.status);
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter((l) => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));
      }
      return ok(paginate(result, page, limit));
    }

    // Inquiries
    if (url === '/inquiries/agent' || url === '/inquiries/client') return ok({ data: inquiries });

    // Notifications
    if (url === '/notifications') return ok({ data: { notifications } });

    // Favorites
    if (url === '/favorites') return ok(paginate(favorites, page, limit));

    // Users (admin)
    if (url === '/users') return ok(paginate(users, page, limit));

    return ok({ data: null });
  },

  // ── POST ───────────────────────────────────────────────────────────────────
  post: async (url, data = {}) => {
    await wait();

    // Toggle favorite
    const favMatch = matchUrl(url, '/favorites/:id');
    if (favMatch) {
      const propertyId = favMatch[0];
      const idx = favorites.findIndex((f) => f.property?._id === propertyId);
      if (idx >= 0) {
        favorites.splice(idx, 1);
      } else {
        const prop = properties.find((p) => p._id === propertyId);
        if (prop) favorites.push({ _id: `f${Date.now()}`, property: prop, userId: getUser()?._id });
      }
    }

    // Send inquiry
    if (url === '/inquiries') {
      const me = getUser();
      inquiries.unshift({
        _id: `i${Date.now()}`,
        property: properties.find((p) => p._id === data.property) ?? { _id: data.property, title: 'Property' },
        client: me,
        agent: { name: 'Kofi Mensah', email: 'agent@buildpro.com' },
        message: data.message,
        status: 'pending',
        response: null,
        createdAt: new Date().toISOString(),
      });
    }

    return ok({ success: true });
  },

  // ── PUT ────────────────────────────────────────────────────────────────────
  put: async (url, data = {}) => {
    await wait();

    // Approve property
    const approveMatch = matchUrl(url, '/properties/:id/approve');
    if (approveMatch) {
      const prop = properties.find((p) => p._id === approveMatch[0]);
      if (prop) prop.isApproved = true;
    }

    // Update lead status
    const leadMatch = matchUrl(url, '/leads/:id');
    if (leadMatch) {
      const lead = leads.find((l) => l._id === leadMatch[0]);
      if (lead && data.status) lead.status = data.status;
    }

    // Respond to inquiry
    const respondMatch = matchUrl(url, '/inquiries/:id/respond');
    if (respondMatch) {
      const inq = inquiries.find((i) => i._id === respondMatch[0]);
      if (inq) { inq.status = 'responded'; inq.response = data.response; }
    }

    // Mark all notifications read
    if (url === '/notifications/read-all') notifications.forEach((n) => (n.isRead = true));

    // Suspend / activate user
    const suspendMatch = matchUrl(url, '/users/:id/suspend');
    if (suspendMatch) {
      const u = users.find((u) => u._id === suspendMatch[0]);
      if (u) u.isActive = false;
    }
    const activateMatch = matchUrl(url, '/users/:id/activate');
    if (activateMatch) {
      const u = users.find((u) => u._id === activateMatch[0]);
      if (u) u.isActive = true;
    }

    return ok({ data: {}, success: true });
  },

  // ── DELETE ─────────────────────────────────────────────────────────────────
  delete: async (url) => {
    await wait();

    const propMatch = matchUrl(url, '/properties/:id');
    if (propMatch) properties = properties.filter((p) => p._id !== propMatch[0]);

    const notifMatch = matchUrl(url, '/notifications/:id');
    if (notifMatch) notifications = notifications.filter((n) => n._id !== notifMatch[0]);

    return ok({ success: true });
  },

  // ── Stubs (keep shape compatible with any lingering interceptor setup) ─────
  interceptors: { request: { use: () => {} }, response: { use: () => {} } },
  defaults: { headers: { common: {} } },
};

export default api;

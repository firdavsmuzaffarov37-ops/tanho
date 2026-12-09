import { isSupabaseConfigured, supabase } from './supabase';

// --- Row Mappers (App camelCase <-> PostgreSQL snake_case) ---
const toDbMenu = (m) => ({
  id: m.id,
  name: m.name,
  description: m.description || '',
  price: Number(m.price || 0),
  category: m.category,
  image: m.image || '',
  available: Boolean(m.available),
  featured: Boolean(m.featured),
  orders_count: Number(m.ordersCount || 0),
  prep_time: m.prepTime || '12 min',
  calories: Number(m.calories || 0),
});

const fromDbMenu = (r) => ({
  id: r.id,
  name: r.name,
  description: r.description || '',
  price: Number(r.price || 0),
  category: r.category,
  image: r.image || '',
  available: Boolean(r.available),
  featured: Boolean(r.featured),
  ordersCount: Number(r.orders_count || 0),
  prepTime: r.prep_time || '12 min',
  calories: Number(r.calories || 0),
});

const toDbCategory = (c) => ({
  id: c.id,
  name: c.name,
  description: c.description || '',
  color: c.color || '#F5C428',
  icon: c.icon || 'Utensils',
  status: c.status || 'Active',
});

const fromDbCategory = (r) => ({
  id: r.id,
  name: r.name,
  description: r.description || '',
  color: r.color || '#F5C428',
  icon: r.icon || 'Utensils',
  status: r.status || 'Active',
});

const toDbTable = (t) => ({
  id: t.id,
  number: t.number,
  capacity: Number(t.capacity || 4),
  location: t.location || 'Main Dining Hall',
  status: t.status || 'Available',
  current_order: t.currentOrder || '',
});

const fromDbTable = (r) => ({
  id: r.id,
  number: r.number,
  capacity: Number(r.capacity || 4),
  location: r.location || 'Main Dining Hall',
  status: r.status || 'Available',
  currentOrder: r.current_order || '',
});

const toDbCustomer = (c) => ({
  id: c.id,
  name: c.name,
  email: c.email || '',
  phone: c.phone || '',
  avatar: c.avatar || '',
  total_orders: Number(c.totalOrders || 0),
  total_spent: Number(c.totalSpent || 0),
  registered_at: c.registeredAt || '',
  tier: c.tier || 'Regular',
  favorite_dish: c.favoriteDish || '',
  notes: c.notes || '',
});

const fromDbCustomer = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email || '',
  phone: r.phone || '',
  avatar: r.avatar || '',
  totalOrders: Number(r.total_orders || 0),
  totalSpent: Number(r.total_spent || 0),
  registeredAt: r.registered_at || '',
  tier: r.tier || 'Regular',
  favoriteDish: r.favorite_dish || '',
  notes: r.notes || '',
});

const toDbOrder = (o) => ({
  id: o.id,
  customer_id: o.customerId || '',
  customer_name: o.customerName,
  customer_avatar: o.customerAvatar || '',
  table_number: o.tableNumber || 'T-01',
  order_type: o.orderType || 'Dine-In',
  items: Array.isArray(o.items) ? o.items : [],
  total: Number(o.total || 0),
  payment_status: o.paymentStatus || 'Unpaid',
  status: o.status || 'Pending',
  date: o.date || '',
  time: o.time || '',
  notes: o.notes || '',
});

const fromDbOrder = (r) => ({
  id: r.id,
  customerId: r.customer_id || '',
  customerName: r.customer_name,
  customerAvatar: r.customer_avatar || '',
  tableNumber: r.table_number || 'T-01',
  orderType: r.order_type || 'Dine-In',
  items: Array.isArray(r.items) ? r.items : [],
  total: Number(r.total || 0),
  paymentStatus: r.payment_status || 'Unpaid',
  status: r.status || 'Pending',
  date: r.date || '',
  time: r.time || '',
  notes: r.notes || '',
});

const toDbReservation = (r) => ({
  id: r.id,
  customer_name: r.customerName,
  phone: r.phone || '',
  email: r.email || '',
  date: r.date,
  time: r.time,
  guests: Number(r.guests || 2),
  table_number: r.tableNumber || 'T-01',
  special_requests: r.specialRequests || '',
  status: r.status || 'Pending',
});

const fromDbReservation = (r) => ({
  id: r.id,
  customerName: r.customer_name,
  phone: r.phone || '',
  email: r.email || '',
  date: r.date,
  time: r.time,
  guests: Number(r.guests || 2),
  tableNumber: r.table_number || 'T-01',
  specialRequests: r.special_requests || '',
  status: r.status || 'Pending',
});

const toDbEmployee = (e) => ({
  id: e.id,
  name: e.name,
  email: e.email || '',
  phone: e.phone || '',
  position: e.position,
  department: e.department || 'Kitchen',
  salary: Number(e.salary || 0),
  status: e.status || 'Active',
  joined_at: e.joinedAt || '',
  avatar: e.avatar || '',
});

const fromDbEmployee = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email || '',
  phone: r.phone || '',
  position: r.position,
  department: r.department || 'Kitchen',
  salary: Number(r.salary || 0),
  status: r.status || 'Active',
  joinedAt: r.joined_at || '',
  avatar: r.avatar || '',
});

const toDbInventory = (i) => ({
  id: i.id,
  name: i.name,
  category: i.category || 'Pantry',
  quantity: Number(i.quantity || 0),
  min_threshold: Number(i.minThreshold || 10),
  unit: i.unit || 'kg',
  purchase_price: Number(i.purchasePrice || 0),
  supplier: i.supplier || '',
  last_restocked: i.lastRestocked || '',
});

const fromDbInventory = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category || 'Pantry',
  quantity: Number(r.quantity || 0),
  minThreshold: Number(r.min_threshold || 10),
  unit: r.unit || 'kg',
  purchasePrice: Number(r.purchase_price || 0),
  supplier: r.supplier || '',
  lastRestocked: r.last_restocked || '',
});

const toDbSettings = (s) => ({
  id: 'default',
  restaurant_name: s.restaurantName || 'Aurelia Bistro & Kitchen',
  tagline: s.tagline || '',
  address: s.address || '',
  phone: s.phone || '',
  email: s.email || '',
  currency: s.currency || 'UZS',
  tax_rate: Number(s.taxRate ?? 12),
  theme: s.theme || 'light',
  logo_text: s.logoText || 'A',
  opening_hours: s.openingHours || '',
  auto_approve_reservations: Boolean(s.autoApproveReservations),
  low_stock_email_alerts: Boolean(s.lowStockEmailAlerts),
});

const fromDbSettings = (r) => ({
  restaurantName: r.restaurant_name,
  tagline: r.tagline,
  address: r.address,
  phone: r.phone,
  email: r.email,
  currency: r.currency || 'UZS',
  taxRate: Number(r.tax_rate ?? 12),
  theme: r.theme || 'light',
  logoText: r.logo_text || 'A',
  openingHours: r.opening_hours || '',
  autoApproveReservations: Boolean(r.auto_approve_reservations),
  lowStockEmailAlerts: Boolean(r.low_stock_email_alerts),
});

const toDbNotification = (n) => ({
  id: n.id,
  title: n.title,
  message: n.message || '',
  time: n.time || '',
  read: Boolean(n.read),
  type: n.type || 'order',
});

const fromDbNotification = (r) => ({
  id: r.id,
  title: r.title,
  message: r.message || '',
  time: r.time || '',
  read: Boolean(r.read),
  type: r.type || 'order',
});

// Safe background DB write helper
const safeExec = async (promise) => {
  if (!isSupabaseConfigured || !supabase) return { ok: false };
  try {
    const { error } = await promise;
    if (error) {
      console.warn('Supabase sync skipped:', error.message);
      return { ok: false, error };
    }
    return { ok: true };
  } catch (err) {
    console.warn('Supabase network error:', err);
    return { ok: false, error: err };
  }
};

export const fetchAllFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { status: 'unconfigured', data: null };
  }

  try {
    const [
      catRes,
      menuRes,
      tblRes,
      custRes,
      ordRes,
      resRes,
      empRes,
      invRes,
      setRes,
      notifRes,
    ] = await Promise.all([
      supabase.from('categories').select('*').order('created_at', { ascending: true }),
      supabase.from('menu_items').select('*').order('created_at', { ascending: false }),
      supabase.from('restaurant_tables').select('*').order('number', { ascending: true }),
      supabase.from('customers').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('reservations').select('*').order('created_at', { ascending: false }),
      supabase.from('employees').select('*').order('created_at', { ascending: false }),
      supabase.from('inventory_items').select('*').order('created_at', { ascending: false }),
      supabase.from('restaurant_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }),
    ]);

    const firstErr =
      catRes.error ||
      menuRes.error ||
      tblRes.error ||
      custRes.error ||
      ordRes.error ||
      resRes.error ||
      empRes.error ||
      invRes.error ||
      setRes.error ||
      notifRes.error;

    if (firstErr) {
      const missingTable =
        firstErr.code === '42P01' ||
        firstErr.code === 'PGRST205' ||
        /does not exist|could not find the table/i.test(firstErr.message || '');
      return {
        status: missingTable ? 'needs_schema' : 'error',
        error: firstErr.message,
        data: null,
      };
    }

    const isEmpty =
      (!catRes.data || catRes.data.length === 0) &&
      (!menuRes.data || menuRes.data.length === 0) &&
      (!ordRes.data || ordRes.data.length === 0);

    if (isEmpty) {
      return { status: 'empty', data: null };
    }

    return {
      status: 'connected',
      data: {
        categories: (catRes.data || []).map(fromDbCategory),
        menu: (menuRes.data || []).map(fromDbMenu),
        tables: (tblRes.data || []).map(fromDbTable),
        customers: (custRes.data || []).map(fromDbCustomer),
        orders: (ordRes.data || []).map(fromDbOrder),
        reservations: (resRes.data || []).map(fromDbReservation),
        employees: (empRes.data || []).map(fromDbEmployee),
        inventory: (invRes.data || []).map(fromDbInventory),
        settings: setRes.data ? fromDbSettings(setRes.data) : null,
        notifications: (notifRes.data || []).map(fromDbNotification),
      },
    };
  } catch (err) {
    return { status: 'error', error: err.message, data: null };
  }
};

export const seedAllToSupabase = async (snapshot) => {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase not configured' };

  const ops = [
    snapshot.categories?.length
      ? supabase.from('categories').upsert(snapshot.categories.map(toDbCategory))
      : Promise.resolve({ error: null }),
    snapshot.menu?.length
      ? supabase.from('menu_items').upsert(snapshot.menu.map(toDbMenu))
      : Promise.resolve({ error: null }),
    snapshot.tables?.length
      ? supabase.from('restaurant_tables').upsert(snapshot.tables.map(toDbTable))
      : Promise.resolve({ error: null }),
    snapshot.customers?.length
      ? supabase.from('customers').upsert(snapshot.customers.map(toDbCustomer))
      : Promise.resolve({ error: null }),
    snapshot.orders?.length
      ? supabase.from('orders').upsert(snapshot.orders.map(toDbOrder))
      : Promise.resolve({ error: null }),
    snapshot.reservations?.length
      ? supabase.from('reservations').upsert(snapshot.reservations.map(toDbReservation))
      : Promise.resolve({ error: null }),
    snapshot.employees?.length
      ? supabase.from('employees').upsert(snapshot.employees.map(toDbEmployee))
      : Promise.resolve({ error: null }),
    snapshot.inventory?.length
      ? supabase.from('inventory_items').upsert(snapshot.inventory.map(toDbInventory))
      : Promise.resolve({ error: null }),
    snapshot.settings
      ? supabase.from('restaurant_settings').upsert(toDbSettings(snapshot.settings))
      : Promise.resolve({ error: null }),
    snapshot.notifications?.length
      ? supabase.from('notifications').upsert(snapshot.notifications.map(toDbNotification))
      : Promise.resolve({ error: null }),
  ];

  const results = await Promise.all(ops);
  const failed = results.find((r) => r.error);
  if (failed) {
    return { ok: false, error: failed.error.message };
  }
  return { ok: true };
};

export const dbSync = {
  upsertMenuItem: (item) => safeExec(supabase?.from('menu_items').upsert(toDbMenu(item))),
  deleteMenuItem: (id) => safeExec(supabase?.from('menu_items').delete().eq('id', id)),

  upsertCategory: (cat) => safeExec(supabase?.from('categories').upsert(toDbCategory(cat))),
  deleteCategory: (id) => safeExec(supabase?.from('categories').delete().eq('id', id)),

  upsertOrder: (order) => safeExec(supabase?.from('orders').upsert(toDbOrder(order))),
  deleteOrder: (id) => safeExec(supabase?.from('orders').delete().eq('id', id)),

  upsertTable: (tbl) => safeExec(supabase?.from('restaurant_tables').upsert(toDbTable(tbl))),
  deleteTable: (id) => safeExec(supabase?.from('restaurant_tables').delete().eq('id', id)),

  upsertReservation: (res) => safeExec(supabase?.from('reservations').upsert(toDbReservation(res))),
  deleteReservation: (id) => safeExec(supabase?.from('reservations').delete().eq('id', id)),

  upsertCustomer: (cust) => safeExec(supabase?.from('customers').upsert(toDbCustomer(cust))),
  deleteCustomer: (id) => safeExec(supabase?.from('customers').delete().eq('id', id)),

  upsertEmployee: (emp) => safeExec(supabase?.from('employees').upsert(toDbEmployee(emp))),
  deleteEmployee: (id) => safeExec(supabase?.from('employees').delete().eq('id', id)),

  upsertInventory: (item) => safeExec(supabase?.from('inventory_items').upsert(toDbInventory(item))),
  deleteInventory: (id) => safeExec(supabase?.from('inventory_items').delete().eq('id', id)),

  upsertSettings: (settings) =>
    safeExec(supabase?.from('restaurant_settings').upsert(toDbSettings(settings))),

  upsertNotification: (notif) =>
    safeExec(supabase?.from('notifications').upsert(toDbNotification(notif))),
};


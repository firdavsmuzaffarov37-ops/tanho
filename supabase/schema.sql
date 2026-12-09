-- ============================================================================
-- Aurelia Restaurant Management System — Supabase PostgreSQL Schema
-- Paste and run this script in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  color TEXT DEFAULT '#F5C428',
  icon TEXT DEFAULT 'Utensils',
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Menu Items
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  image TEXT DEFAULT '',
  available BOOLEAN DEFAULT TRUE,
  featured BOOLEAN DEFAULT FALSE,
  orders_count INTEGER DEFAULT 0,
  prep_time TEXT DEFAULT '12 min',
  calories INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Restaurant Tables
CREATE TABLE IF NOT EXISTS public.restaurant_tables (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 4,
  location TEXT NOT NULL DEFAULT 'Main Dining Hall',
  status TEXT NOT NULL DEFAULT 'Available',
  current_order TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  total_orders INTEGER DEFAULT 0,
  total_spent NUMERIC DEFAULT 0,
  registered_at TEXT DEFAULT '',
  tier TEXT DEFAULT 'Regular',
  favorite_dish TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_id TEXT DEFAULT '',
  customer_name TEXT NOT NULL,
  customer_avatar TEXT DEFAULT '',
  table_number TEXT DEFAULT 'T-01',
  order_type TEXT DEFAULT 'Dine-In',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total NUMERIC NOT NULL DEFAULT 0,
  payment_status TEXT DEFAULT 'Unpaid',
  status TEXT DEFAULT 'Pending',
  date TEXT DEFAULT '',
  time TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Reservations
CREATE TABLE IF NOT EXISTS public.reservations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 2,
  table_number TEXT DEFAULT 'T-01',
  special_requests TEXT DEFAULT '',
  status TEXT DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Employees
CREATE TABLE IF NOT EXISTS public.employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  position TEXT NOT NULL,
  department TEXT DEFAULT 'Kitchen',
  salary NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Active',
  joined_at TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Inventory Items
CREATE TABLE IF NOT EXISTS public.inventory_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Pantry',
  quantity NUMERIC NOT NULL DEFAULT 0,
  min_threshold NUMERIC NOT NULL DEFAULT 10,
  unit TEXT DEFAULT 'kg',
  purchase_price NUMERIC NOT NULL DEFAULT 0,
  supplier TEXT DEFAULT '',
  last_restocked TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Restaurant Settings (singleton row id = 'default')
CREATE TABLE IF NOT EXISTS public.restaurant_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  restaurant_name TEXT DEFAULT 'Aurelia Bistro & Kitchen',
  tagline TEXT DEFAULT 'Modern Culinary & Hospitality Suite',
  address TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  currency TEXT DEFAULT 'UZS',
  tax_rate NUMERIC DEFAULT 12,
  theme TEXT DEFAULT 'light',
  logo_text TEXT DEFAULT 'A',
  opening_hours TEXT DEFAULT '11:00 – 23:30',
  auto_approve_reservations BOOLEAN DEFAULT FALSE,
  low_stock_email_alerts BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT DEFAULT '',
  time TEXT DEFAULT '',
  read BOOLEAN DEFAULT FALSE,
  type TEXT DEFAULT 'order',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Enable Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policies allowing authenticated & publishable-key admin dashboard access.
-- For strict multi-user production, change `USING (true)` to `USING (auth.role() = 'authenticated')`.
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'categories',
    'menu_items',
    'restaurant_tables',
    'customers',
    'orders',
    'reservations',
    'employees',
    'inventory_items',
    'restaurant_settings',
    'notifications'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow full access on %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Allow full access on %I" ON public.%I FOR ALL USING (true) WITH CHECK (true);',
      tbl, tbl
    );
  END LOOP;
END $$;


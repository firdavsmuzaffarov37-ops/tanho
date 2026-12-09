import { AVATAR_IMAGES, FOOD_IMAGES } from '../assets/images';

export const STORAGE_KEYS = {
  AUTH_USER: 'aurelia_auth_user_v1',
  USERS: 'aurelia_users_v1',
  DATA: 'aurelia_restaurant_data_v2',
};

export const getStoredItem = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const setStoredItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('LocalStorage write failed:', err);
  }
};

export const removeStoredItem = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
};

// Base prices are stored natively in UZS (so'm)
export const formatCurrency = (amount, currency = 'UZS', language = 'uz') => {
  const num = Number(amount || 0);
  if (currency === 'UZS') {
    const formatted = Math.round(num)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const suffix = language === 'ru' ? 'сум' : language === 'en' ? 'UZS' : 'soʻm';
    return `${formatted} ${suffix}`;
  }

  const ratesFromUzs = {
    USD: 12800,
    EUR: 13900,
    GBP: 16200,
    AED: 3485,
  };
  const symbols = { USD: '$', EUR: '€', GBP: '£', AED: 'AED ' };
  const rate = ratesFromUzs[currency] || 12800;
  const converted = num / rate;
  const symbol = symbols[currency] || '$';

  return `${symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const exportToCSV = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((field) => {
          const val = String(row[field] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const INITIAL_BRANCHES = [
  { id: 'br-1', name: 'Aurelia Markaziy — Tashkent City', city: 'Toshkent', code: 'TAS-01' },
  { id: 'br-2', name: 'Aurelia Bogʻ Terrasasi', city: 'Toshkent', code: 'TAS-02' },
  { id: 'br-3', name: 'Aurelia Samarqand Lounge', city: 'Samarqand', code: 'SAM-03' },
];

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Burgers',
    description: 'Hand-pressed dry-aged wagyu and artisan brioche burgers',
    color: '#F5C428',
    icon: 'Beef',
    status: 'Active',
  },
  {
    id: 'cat-2',
    name: 'Pizza',
    description: '72-hour fermented sourdough wood-fired Neapolitan pizzas',
    color: '#EF4444',
    icon: 'Flame',
    status: 'Active',
  },
  {
    id: 'cat-3',
    name: 'Pasta',
    description: 'Fresh bronze-die pasta crafted daily with seasonal sauces',
    color: '#8B5CF6',
    icon: 'Utensils',
    status: 'Active',
  },
  {
    id: 'cat-4',
    name: 'Salads',
    description: 'Organic farm greens, heritage grains, and aged cheeses',
    color: '#10B981',
    icon: 'Leaf',
    status: 'Active',
  },
  {
    id: 'cat-5',
    name: 'Desserts',
    description: 'Artisanal patisserie, Belgian chocolate, and Italian classics',
    color: '#EC4899',
    icon: 'CakeSlice',
    status: 'Active',
  },
  {
    id: 'cat-6',
    name: 'Drinks',
    description: 'Signature botanical mocktails, craft espresso, and pairings',
    color: '#0EA5E9',
    icon: 'Wine',
    status: 'Active',
  },
  {
    id: 'cat-7',
    name: 'Traditional Food',
    description: 'Heritage slow-cooked specialties and charcoal-grilled platters',
    color: '#D97706',
    icon: 'Soup',
    status: 'Active',
  },
];

export const INITIAL_MENU = [
  {
    id: 'menu-1',
    name: 'Black Truffle Wagyu Burger',
    description: 'Double dry-aged wagyu patty, aged gruyere, caramelized shallots, truffle aioli on toasted brioche.',
    price: 115000,
    category: 'Burgers',
    image: FOOD_IMAGES.truffleBurger,
    available: true,
    featured: true,
    ordersCount: 342,
    prepTime: '14 min',
    calories: 780,
  },
  {
    id: 'menu-2',
    name: 'Crispy Honey Chili Chicken Burger',
    description: 'Buttermilk fried free-range chicken, fennel slaw, hot wildflower honey, dill pickles.',
    price: 78000,
    category: 'Burgers',
    image: FOOD_IMAGES.chickenBurger,
    available: true,
    featured: false,
    ordersCount: 218,
    prepTime: '12 min',
    calories: 690,
  },
  {
    id: 'menu-3',
    name: 'San Marzano Margherita Pizza',
    description: 'Wood-fired sourdough crust, crushed San Marzano tomatoes, fior di latte, sweet basil, cold-pressed olive oil.',
    price: 95000,
    category: 'Pizza',
    image: FOOD_IMAGES.margheritaPizza,
    available: true,
    featured: true,
    ordersCount: 410,
    prepTime: '11 min',
    calories: 720,
  },
  {
    id: 'menu-4',
    name: 'Wild Mushroom & Burrata Pizza',
    description: 'Roasted chanterelles, creamy Pugliese burrata, thyme, white garlic cream, lemon zest.',
    price: 125000,
    category: 'Pizza',
    image: FOOD_IMAGES.trufflePizza,
    available: true,
    featured: true,
    ordersCount: 289,
    prepTime: '13 min',
    calories: 760,
  },
  {
    id: 'menu-5',
    name: 'Slow-Braised Beef Tagliatelle',
    description: 'Hand-cut egg tagliatelle tossed in 8-hour Chianti beef ragu with 24-month Parmigiano.',
    price: 118000,
    category: 'Pasta',
    image: FOOD_IMAGES.bolognesePasta,
    available: true,
    featured: true,
    ordersCount: 312,
    prepTime: '15 min',
    calories: 640,
  },
  {
    id: 'menu-6',
    name: 'Truffle Cream Porcini Rigatoni',
    description: 'Bronze-die rigatoni, roasted porcini mushrooms, black truffle crema, crispy sage.',
    price: 108000,
    category: 'Pasta',
    image: FOOD_IMAGES.mushroomPasta,
    available: true,
    featured: false,
    ordersCount: 265,
    prepTime: '14 min',
    calories: 610,
  },
  {
    id: 'menu-7',
    name: 'Heirloom Burrata Harvest Salad',
    description: 'Organic heirloom tomatoes, torn burrata, toasted pine nuts, aged balsamic glaze, micro basil.',
    price: 82000,
    category: 'Salads',
    image: FOOD_IMAGES.burrataSalad,
    available: true,
    featured: false,
    ordersCount: 194,
    prepTime: '8 min',
    calories: 410,
  },
  {
    id: 'menu-8',
    name: 'Charred Avocado & Quinoa Bowl',
    description: 'Tri-color quinoa, roasted sweet potato, baby kale, avocado, tahini citrus dressing.',
    price: 74000,
    category: 'Salads',
    image: FOOD_IMAGES.caesarSalad,
    available: true,
    featured: false,
    ordersCount: 168,
    prepTime: '9 min',
    calories: 450,
  },
  {
    id: 'menu-9',
    name: 'Artisanal Mascarpone Tiramisu',
    description: 'Savoiardi soaked in single-origin espresso, whipped mascarpone zabaglione, Valrhona cocoa.',
    price: 62000,
    category: 'Desserts',
    image: FOOD_IMAGES.tiramisu,
    available: true,
    featured: true,
    ordersCount: 276,
    prepTime: '6 min',
    calories: 460,
  },
  {
    id: 'menu-10',
    name: 'Molten Belgian Chocolate Fondant',
    description: 'Warm 70% dark chocolate cake with salted caramel core and Madagascar vanilla gelato.',
    price: 68000,
    category: 'Desserts',
    image: FOOD_IMAGES.lavaCake,
    available: false,
    featured: false,
    ordersCount: 185,
    prepTime: '12 min',
    calories: 540,
  },
  {
    id: 'menu-11',
    name: 'Yuzu Elderflower Botanical Spritz',
    description: 'Japanese yuzu juice, elderflower cordial, rosemary sprig, sparkling mineral water.',
    price: 45000,
    category: 'Drinks',
    image: FOOD_IMAGES.yuzuSpritz,
    available: true,
    featured: false,
    ordersCount: 330,
    prepTime: '4 min',
    calories: 95,
  },
  {
    id: 'menu-12',
    name: 'Cold-Brew Saffron Espresso Tonic',
    description: 'Double ristretto layered over saffron-infused tonic water and candied orange peel.',
    price: 39000,
    category: 'Drinks',
    image: FOOD_IMAGES.espressoMartini,
    available: true,
    featured: false,
    ordersCount: 244,
    prepTime: '4 min',
    calories: 80,
  },
  {
    id: 'menu-13',
    name: 'Royal Heritage Saffron Lamb Plov',
    description: 'Slow-cooked spiced lamb shoulder, caramelized heirloom carrots, aromatic basmati, sweet barberries.',
    price: 120000,
    category: 'Traditional Food',
    image: FOOD_IMAGES.lambPlov,
    available: true,
    featured: true,
    ordersCount: 358,
    prepTime: '18 min',
    calories: 820,
  },
  {
    id: 'menu-14',
    name: 'Charcoal-Grilled Beef Kebab Platter',
    description: 'Marinated prime tenderloin skewers, blistered tomatoes, sumac onions, warm flatbread, herb yogurt.',
    price: 145000,
    category: 'Traditional Food',
    image: FOOD_IMAGES.beefKebab,
    available: true,
    featured: true,
    ordersCount: 295,
    prepTime: '16 min',
    calories: 790,
  },
];

export const INITIAL_TABLES = [
  { id: 'tbl-1', number: 'T-01', capacity: 2, location: 'Window Lounge', status: 'Available', currentOrder: '' },
  { id: 'tbl-2', number: 'T-02', capacity: 4, location: 'Main Dining Hall', status: 'Occupied', currentOrder: 'ORD-2409' },
  { id: 'tbl-3', number: 'T-03', capacity: 4, location: 'Main Dining Hall', status: 'Reserved', currentOrder: 'RES-301' },
  { id: 'tbl-4', number: 'T-04', capacity: 6, location: 'Main Dining Hall', status: 'Occupied', currentOrder: 'ORD-2410' },
  { id: 'tbl-5', number: 'T-05', capacity: 2, location: 'Window Lounge', status: 'Available', currentOrder: '' },
  { id: 'tbl-6', number: 'T-06', capacity: 8, location: 'Private VIP Room', status: 'Reserved', currentOrder: 'RES-302' },
  { id: 'tbl-7', number: 'T-07', capacity: 4, location: 'Garden Terrace', status: 'Occupied', currentOrder: 'ORD-2412' },
  { id: 'tbl-8', number: 'T-08', capacity: 4, location: 'Garden Terrace', status: 'Available', currentOrder: '' },
  { id: 'tbl-9', number: 'T-09', capacity: 6, location: 'Chef Counter', status: 'Occupied', currentOrder: 'ORD-2413' },
  { id: 'tbl-10', number: 'T-10', capacity: 2, location: 'Garden Terrace', status: 'Available', currentOrder: '' },
  { id: 'tbl-11', number: 'T-11', capacity: 10, location: 'Private VIP Room', status: 'Reserved', currentOrder: 'RES-304' },
  { id: 'tbl-12', number: 'T-12', capacity: 4, location: 'Main Dining Hall', status: 'Available', currentOrder: '' },
];

export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'Elena Rostova',
    email: 'elena.rostova@example.com',
    phone: '+998 (90) 555-01-48',
    avatar: AVATAR_IMAGES[0],
    totalOrders: 18,
    totalSpent: 6420000,
    registeredAt: '2026-02-14',
    tier: 'VIP',
    favoriteDish: 'Black Truffle Wagyu Burger',
    notes: 'Prefers window seating; sparkling water with lemon.',
  },
  {
    id: 'cust-2',
    name: 'Marcus Vance',
    email: 'marcus.vance@example.com',
    phone: '+998 (91) 555-01-92',
    avatar: AVATAR_IMAGES[1],
    totalOrders: 12,
    totalSpent: 4120000,
    registeredAt: '2026-03-22',
    tier: 'Gold',
    favoriteDish: 'Royal Heritage Saffron Lamb Plov',
    notes: 'No peanuts; celebrates anniversary in December.',
  },
  {
    id: 'cust-3',
    name: 'Sofia Al-Mansoor',
    email: 'sofia.mansoor@example.com',
    phone: '+998 (93) 555-01-74',
    avatar: AVATAR_IMAGES[2],
    totalOrders: 24,
    totalSpent: 9390000,
    registeredAt: '2026-01-08',
    tier: 'VIP',
    favoriteDish: 'San Marzano Margherita Pizza',
    notes: 'Hosts weekly business lunches for 4-6 guests.',
  },
  {
    id: 'cust-4',
    name: 'Daniel Brooks',
    email: 'daniel.brooks@example.com',
    phone: '+998 (94) 555-01-33',
    avatar: AVATAR_IMAGES[3],
    totalOrders: 7,
    totalSpent: 2140000,
    registeredAt: '2026-06-19',
    tier: 'Regular',
    favoriteDish: 'Slow-Braised Beef Tagliatelle',
    notes: 'Likes extra Parmigiano on pasta.',
  },
  {
    id: 'cust-5',
    name: 'Chloe Takahashi',
    email: 'chloe.takahashi@example.com',
    phone: '+998 (97) 555-01-66',
    avatar: AVATAR_IMAGES[4],
    totalOrders: 15,
    totalSpent: 5410000,
    registeredAt: '2026-04-11',
    tier: 'Gold',
    favoriteDish: 'Yuzu Elderflower Botanical Spritz',
    notes: 'Vegetarian options preferred.',
  },
  {
    id: 'cust-6',
    name: 'Liam O’Connor',
    email: 'liam.oconnor@example.com',
    phone: '+998 (99) 555-01-85',
    avatar: AVATAR_IMAGES[5],
    totalOrders: 9,
    totalSpent: 3285000,
    registeredAt: '2026-07-03',
    tier: 'Regular',
    favoriteDish: 'Charcoal-Grilled Beef Kebab Platter',
    notes: 'Outdoor terrace enthusiast.',
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-2415',
    customerId: 'cust-1',
    customerName: 'Elena Rostova',
    customerAvatar: AVATAR_IMAGES[0],
    tableNumber: 'T-02',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-1', name: 'Black Truffle Wagyu Burger', qty: 2, price: 115000 },
      { menuId: 'menu-11', name: 'Yuzu Elderflower Botanical Spritz', qty: 2, price: 45000 },
      { menuId: 'menu-9', name: 'Artisanal Mascarpone Tiramisu', qty: 1, price: 62000 },
    ],
    total: 382000,
    paymentStatus: 'Paid',
    status: 'Preparing',
    date: '2026-12-07',
    time: '13:45',
    notes: 'Medium-rare burgers please.',
  },
  {
    id: 'ORD-2414',
    customerId: 'cust-3',
    customerName: 'Sofia Al-Mansoor',
    customerAvatar: AVATAR_IMAGES[2],
    tableNumber: 'T-04',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-3', name: 'San Marzano Margherita Pizza', qty: 2, price: 95000 },
      { menuId: 'menu-5', name: 'Slow-Braised Beef Tagliatelle', qty: 2, price: 118000 },
      { menuId: 'menu-7', name: 'Heirloom Burrata Harvest Salad', qty: 1, price: 82000 },
    ],
    total: 508000,
    paymentStatus: 'Paid',
    status: 'Ready',
    date: '2026-12-07',
    time: '13:20',
    notes: 'Serve salad first.',
  },
  {
    id: 'ORD-2413',
    customerId: 'cust-2',
    customerName: 'Marcus Vance',
    customerAvatar: AVATAR_IMAGES[1],
    tableNumber: 'T-09',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-13', name: 'Royal Heritage Saffron Lamb Plov', qty: 2, price: 120000 },
      { menuId: 'menu-14', name: 'Charcoal-Grilled Beef Kebab Platter', qty: 1, price: 145000 },
      { menuId: 'menu-12', name: 'Cold-Brew Saffron Espresso Tonic', qty: 2, price: 39000 },
    ],
    total: 463000,
    paymentStatus: 'Unpaid',
    status: 'Pending',
    date: '2026-12-07',
    time: '14:10',
    notes: 'Extra warm flatbread.',
  },
  {
    id: 'ORD-2412',
    customerId: 'cust-5',
    customerName: 'Chloe Takahashi',
    customerAvatar: AVATAR_IMAGES[4],
    tableNumber: 'T-07',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-4', name: 'Wild Mushroom & Burrata Pizza', qty: 1, price: 125000 },
      { menuId: 'menu-8', name: 'Charred Avocado & Quinoa Bowl', qty: 2, price: 74000 },
      { menuId: 'menu-11', name: 'Yuzu Elderflower Botanical Spritz', qty: 2, price: 45000 },
    ],
    total: 363000,
    paymentStatus: 'Paid',
    status: 'Confirmed',
    date: '2026-12-07',
    time: '12:55',
    notes: 'No nuts.',
  },
  {
    id: 'ORD-2411',
    customerId: 'cust-4',
    customerName: 'Daniel Brooks',
    customerAvatar: AVATAR_IMAGES[3],
    tableNumber: 'Delivery',
    orderType: 'Delivery',
    items: [
      { menuId: 'menu-2', name: 'Crispy Honey Chili Chicken Burger', qty: 2, price: 78000 },
      { menuId: 'menu-6', name: 'Truffle Cream Porcini Rigatoni', qty: 1, price: 108000 },
    ],
    total: 264000,
    paymentStatus: 'Paid',
    status: 'Delivered',
    date: '2026-12-06',
    time: '19:40',
    notes: 'Leave with concierge.',
  },
  {
    id: 'ORD-2410',
    customerId: 'cust-6',
    customerName: 'Liam O’Connor',
    customerAvatar: AVATAR_IMAGES[5],
    tableNumber: 'T-04',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-14', name: 'Charcoal-Grilled Beef Kebab Platter', qty: 2, price: 145000 },
      { menuId: 'menu-9', name: 'Artisanal Mascarpone Tiramisu', qty: 2, price: 62000 },
    ],
    total: 414000,
    paymentStatus: 'Paid',
    status: 'Delivered',
    date: '2026-12-06',
    time: '18:15',
    notes: '',
  },
  {
    id: 'ORD-2409',
    customerId: 'cust-1',
    customerName: 'Elena Rostova',
    customerAvatar: AVATAR_IMAGES[0],
    tableNumber: 'Takeaway',
    orderType: 'Takeaway',
    items: [
      { menuId: 'menu-3', name: 'San Marzano Margherita Pizza', qty: 1, price: 95000 },
      { menuId: 'menu-10', name: 'Molten Belgian Chocolate Fondant', qty: 1, price: 68000 },
    ],
    total: 163000,
    paymentStatus: 'Refunded',
    status: 'Cancelled',
    date: '2026-12-05',
    time: '20:05',
    notes: 'Customer rescheduled dinner.',
  },
  {
    id: 'ORD-2408',
    customerId: 'cust-3',
    customerName: 'Sofia Al-Mansoor',
    customerAvatar: AVATAR_IMAGES[2],
    tableNumber: 'T-06',
    orderType: 'Dine-In',
    items: [
      { menuId: 'menu-13', name: 'Royal Heritage Saffron Lamb Plov', qty: 3, price: 120000 },
      { menuId: 'menu-1', name: 'Black Truffle Wagyu Burger', qty: 2, price: 115000 },
      { menuId: 'menu-11', name: 'Yuzu Elderflower Botanical Spritz', qty: 4, price: 45000 },
    ],
    total: 770000,
    paymentStatus: 'Paid',
    status: 'Delivered',
    date: '2026-12-05',
    time: '13:00',
    notes: 'VIP business table.',
  },
];

export const INITIAL_RESERVATIONS = [
  {
    id: 'RES-301',
    customerName: 'Elena Rostova',
    phone: '+998 (90) 555-01-48',
    email: 'elena.rostova@example.com',
    date: '2026-12-07',
    time: '19:30',
    guests: 4,
    tableNumber: 'T-03',
    specialRequests: 'Deraza yonidagi stol va bayram shirinligi.',
    status: 'Approved',
  },
  {
    id: 'RES-302',
    customerName: 'Sofia Al-Mansoor',
    phone: '+998 (93) 555-01-74',
    email: 'sofia.mansoor@example.com',
    date: '2026-12-07',
    time: '20:00',
    guests: 8,
    tableNumber: 'T-06',
    specialRequests: 'VIP xona, maxsus degustatsiya menyusi.',
    status: 'Approved',
  },
  {
    id: 'RES-303',
    customerName: 'Julian Mercer',
    phone: '+998 (91) 555-01-29',
    email: 'julian.mercer@example.com',
    date: '2026-12-08',
    time: '18:45',
    guests: 2,
    tableNumber: 'T-01',
    specialRequests: 'Glyutensiz non savatchasi.',
    status: 'Pending',
  },
  {
    id: 'RES-304',
    customerName: 'Amara Patel',
    phone: '+998 (97) 555-01-55',
    email: 'amara.patel@example.com',
    date: '2026-12-08',
    time: '20:30',
    guests: 10,
    tableNumber: 'T-11',
    specialRequests: 'Korporativ kecha, stol bezagi.',
    status: 'Pending',
  },
  {
    id: 'RES-305',
    customerName: 'Liam O’Connor',
    phone: '+998 (99) 555-01-85',
    email: 'liam.oconnor@example.com',
    date: '2026-12-09',
    time: '13:00',
    guests: 4,
    tableNumber: 'T-08',
    specialRequests: 'Bogʻ terrasasi.',
    status: 'Rejected',
  },
];

export const INITIAL_EMPLOYEES = [
  {
    id: 'emp-1',
    name: 'Chef Lorenzo Bellini',
    email: 'lorenzo@aureliabistro.com',
    phone: '+998 (90) 555-02-01',
    position: 'Executive Chef',
    department: 'Kitchen',
    salary: 18500000,
    status: 'Active',
    joinedAt: '2024-03-15',
    avatar: AVATAR_IMAGES[1],
  },
  {
    id: 'emp-2',
    name: 'Camille Laurent',
    email: 'camille@aureliabistro.com',
    phone: '+998 (90) 555-02-02',
    position: 'General Manager',
    department: 'Management',
    salary: 15000000,
    status: 'Active',
    joinedAt: '2024-05-01',
    avatar: AVATAR_IMAGES[0],
  },
  {
    id: 'emp-3',
    name: 'Mateo Silva',
    email: 'mateo@aureliabistro.com',
    phone: '+998 (90) 555-02-03',
    position: 'Sous Chef',
    department: 'Kitchen',
    salary: 11800000,
    status: 'Active',
    joinedAt: '2024-09-12',
    avatar: AVATAR_IMAGES[3],
  },
  {
    id: 'emp-4',
    name: 'Hannah Lindqvist',
    email: 'hannah@aureliabistro.com',
    phone: '+998 (90) 555-02-04',
    position: 'Head Sommelier',
    department: 'Service',
    salary: 9800000,
    status: 'On Leave',
    joinedAt: '2025-01-18',
    avatar: AVATAR_IMAGES[2],
  },
  {
    id: 'emp-5',
    name: 'Devon Carter',
    email: 'devon@aureliabistro.com',
    phone: '+998 (90) 555-02-05',
    position: 'Lead Floor Captain',
    department: 'Service',
    salary: 8400000,
    status: 'Active',
    joinedAt: '2025-04-07',
    avatar: AVATAR_IMAGES[5],
  },
  {
    id: 'emp-6',
    name: 'Nadia Karim',
    email: 'nadia@aureliabistro.com',
    phone: '+998 (90) 555-02-06',
    position: 'Pastry Chef',
    department: 'Kitchen',
    salary: 10500000,
    status: 'Active',
    joinedAt: '2025-06-22',
    avatar: AVATAR_IMAGES[4],
  },
];

export const INITIAL_INVENTORY = [
  {
    id: 'inv-1',
    name: 'Dry-Aged Wagyu Beef',
    category: 'Meat & Poultry',
    quantity: 18,
    minThreshold: 12,
    unit: 'kg',
    purchasePrice: 380000,
    supplier: 'Prime Heritage Farms',
    lastRestocked: '2026-12-05',
  },
  {
    id: 'inv-2',
    name: 'Black Winter Truffles',
    category: 'Specialty',
    quantity: 1.4,
    minThreshold: 2.5,
    unit: 'kg',
    purchasePrice: 2450000,
    supplier: 'Umbria Tartufi Imports',
    lastRestocked: '2026-12-02',
  },
  {
    id: 'inv-3',
    name: 'San Marzano DOP Tomatoes',
    category: 'Pantry',
    quantity: 42,
    minThreshold: 20,
    unit: 'cans',
    purchasePrice: 54000,
    supplier: 'Bella Italia Wholesale',
    lastRestocked: '2026-12-04',
  },
  {
    id: 'inv-4',
    name: 'Pugliese Fresh Burrata',
    category: 'Dairy',
    quantity: 9,
    minThreshold: 15,
    unit: 'pcs',
    purchasePrice: 48000,
    supplier: 'Artisan Creamery Co.',
    lastRestocked: '2026-12-06',
  },
  {
    id: 'inv-5',
    name: 'Organic Saffron Threads',
    category: 'Spices',
    quantity: 0.25,
    minThreshold: 0.5,
    unit: 'kg',
    purchasePrice: 4800000,
    supplier: 'Silk Road Botanicals',
    lastRestocked: '2026-11-28',
  },
  {
    id: 'inv-6',
    name: '00 Neapolitan Flour',
    category: 'Dry Goods',
    quantity: 65,
    minThreshold: 25,
    unit: 'kg',
    purchasePrice: 26000,
    supplier: 'Caputo Mill Direct',
    lastRestocked: '2026-12-03',
  },
  {
    id: 'inv-7',
    name: 'Valrhona 70% Dark Chocolate',
    category: 'Pastry',
    quantity: 0,
    minThreshold: 8,
    unit: 'kg',
    purchasePrice: 215000,
    supplier: 'Maison Cacao Supply',
    lastRestocked: '2026-11-20',
  },
  {
    id: 'inv-8',
    name: 'Japanese Yuzu Concentrate',
    category: 'Beverages',
    quantity: 14,
    minThreshold: 10,
    unit: 'liters',
    purchasePrice: 175000,
    supplier: 'Kyoto Citrus Collective',
    lastRestocked: '2026-12-05',
  },
];

export const INITIAL_SETTINGS = {
  restaurantName: 'Aurelia Bistro & Kitchen',
  tagline: 'Modern Culinary & Hospitality Suite',
  address: 'Toshkent sh., Amir Temur shoh koʻchasi 108',
  phone: '+998 (71) 200-01-99',
  email: 'concierge@aureliabistro.com',
  currency: 'UZS',
  taxRate: 12,
  theme: 'light',
  logoText: 'A',
  openingHours: '11:00 – 23:30',
  autoApproveReservations: false,
  lowStockEmailAlerts: true,
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'New VIP Reservation Request',
    message: 'Amara Patel requested Table T-11 for 10 guests on Dec 8.',
    time: '4 min ago',
    read: false,
    type: 'reservation',
  },
  {
    id: 'notif-2',
    title: 'Low Stock Alert: Black Winter Truffles',
    message: 'Inventory dropped to 1.4 kg (threshold 2.5 kg).',
    time: '22 min ago',
    read: false,
    type: 'inventory',
  },
  {
    id: 'notif-3',
    title: 'Order ORD-2414 Ready for Service',
    message: 'Kitchen marked Table T-04 order ready at pass.',
    time: '38 min ago',
    read: true,
    type: 'order',
  },
];

export const ANALYTICS_SERIES = {
  daily: [
    { label: '09:00', revenue: 3200000, expense: 1450000, orders: 14, customers: 12 },
    { label: '11:00', revenue: 6400000, expense: 2600000, orders: 28, customers: 24 },
    { label: '13:00', revenue: 14500000, expense: 5100000, orders: 56, customers: 49 },
    { label: '15:00', revenue: 8200000, expense: 3200000, orders: 31, customers: 28 },
    { label: '17:00', revenue: 10800000, expense: 4400000, orders: 42, customers: 36 },
    { label: '19:00', revenue: 21600000, expense: 7400000, orders: 74, customers: 68 },
    { label: '21:00', revenue: 18400000, expense: 6300000, orders: 62, customers: 55 },
  ],
  weekly: [
    { label: 'Du', revenue: 56000000, expense: 24000000, orders: 184, customers: 142 },
    { label: 'Se', revenue: 67250000, expense: 26500000, orders: 212, customers: 168 },
    { label: 'Ch', revenue: 79000000, expense: 30500000, orders: 248, customers: 195 },
    { label: 'Pa', revenue: 89500000, expense: 34000000, orders: 279, customers: 221 },
    { label: 'Ju', revenue: 123000000, expense: 44500000, orders: 368, customers: 304 },
    { label: 'Sh', revenue: 142000000, expense: 49000000, orders: 412, customers: 348 },
    { label: 'Ya', revenue: 109500000, expense: 38000000, orders: 329, customers: 275 },
  ],
  monthly: [
    { label: 'Jan', revenue: 340000000, expense: 155000000, orders: 1120, customers: 420 },
    { label: 'Feb', revenue: 372500000, expense: 167000000, orders: 1210, customers: 465 },
    { label: 'Mar', revenue: 410000000, expense: 179000000, orders: 1340, customers: 512 },
    { label: 'Apr', revenue: 456000000, expense: 194500000, orders: 1490, customers: 580 },
    { label: 'May', revenue: 443000000, expense: 186000000, orders: 1435, customers: 610 },
    { label: 'Jun', revenue: 512000000, expense: 207500000, orders: 1620, customers: 685 },
    { label: 'Jul', revenue: 584000000, expense: 226000000, orders: 1810, customers: 740 },
    { label: 'Aug', revenue: 561500000, expense: 220500000, orders: 1765, customers: 790 },
    { label: 'Sep', revenue: 529500000, expense: 210000000, orders: 1680, customers: 835 },
    { label: 'Oct', revenue: 597500000, expense: 234000000, orders: 1890, customers: 910 },
    { label: 'Nov', revenue: 632000000, expense: 245500000, orders: 1980, customers: 980 },
    { label: 'Dec', revenue: 694500000, expense: 262000000, orders: 2145, customers: 1085 },
  ],
  yearly: [
    { label: '2022', revenue: 3925000000, expense: 1825000000, orders: 13200, customers: 2850 },
    { label: '2023', revenue: 4710000000, expense: 2090000000, orders: 15840, customers: 3920 },
    { label: '2024', revenue: 5620000000, expense: 2360000000, orders: 18420, customers: 5140 },
    { label: '2025', revenue: 6430000000, expense: 2560000000, orders: 20650, customers: 6480 },
    { label: '2026', revenue: 7325000000, expense: 2820000000, orders: 23490, customers: 8120 },
  ],
};

export const getInitialRestaurantData = () => ({
  branches: INITIAL_BRANCHES,
  activeBranchId: INITIAL_BRANCHES[0].id,
  categories: INITIAL_CATEGORIES,
  menu: INITIAL_MENU,
  orders: INITIAL_ORDERS,
  tables: INITIAL_TABLES,
  reservations: INITIAL_RESERVATIONS,
  customers: INITIAL_CUSTOMERS,
  employees: INITIAL_EMPLOYEES,
  inventory: INITIAL_INVENTORY,
  settings: INITIAL_SETTINGS,
  notifications: INITIAL_NOTIFICATIONS,
});

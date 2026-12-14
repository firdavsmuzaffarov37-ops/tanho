import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flame,
  LogOut,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  UtensilsCrossed,
  X,
  Mail,
} from 'lucide-react';
import { AUTH_IMAGES, AVATAR_IMAGES, FALLBACK_FOOD_IMAGE } from '../../assets/images';
import { AURELIA_LOGO } from '../../assets/logo';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import CartDrawer from '../../components/CartDrawer';
import Modal, { ToastContainer } from '../../components/Modal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { SITE_TRANSLATIONS } from '../../utils/siteTranslations';

const REVIEWS = [
  {
    id: 1,
    name: 'Madina Karimova',
    role: 'Toshkent',
    avatar: AVATAR_IMAGES[0],
    rating: 5,
    text: {
      uz: 'Tanho restoranidagi zaʼfaronli osh va muhit aql bovar qilmas darajada zoʻr! Xizmat koʻrsatish juda tez va samimiy.',
      ru: 'Плов с шафраном и атмосфера в Tanho просто невероятные! Обслуживание быстрое, вежливое и на высшем уровне.',
      en: 'The saffron lamb plov and warm ambiance at Tanho are unforgettable. Attentive service from start to finish.',
    },
  },
  {
    id: 2,
    name: 'Timur Alimov',
    role: 'Toshkent',
    avatar: AVATAR_IMAGES[1],
    rating: 5,
    text: {
      uz: 'Qora tryufelli Vagyu burger va tiramisu — Toshkentdagi eng yaxshi taʼm! VIP xonada oilaviy bayramimiz ajoyib oʻtdi.',
      ru: 'Бургер Вагю с трюфелем и тирамису — лучшие в Ташкенте! Провели семейный ужин в VIP-зале, всё прошло идеально.',
      en: 'Best truffle wagyu burger and tiramisu in the city. Our private VIP room dinner was orchestrated flawlessly.',
    },
  },
  {
    id: 3,
    name: 'Sofia Al-Mansoor',
    role: 'Samarqand',
    avatar: AVATAR_IMAGES[2],
    rating: 5,
    text: {
      uz: 'Saytdan toʻgʻridan-toʻgʻri stol bron qildik va hammasi tayyor kutib oldi. Zamonaviy dizayn va yuqori oshxona!',
      ru: 'Забронировали столик прямо на сайте — нас встретили без ожидания. Современный интерьер и потрясающая кухня!',
      en: 'Reserved our terrace table online in seconds. Gorgeous interior, wood-fired sourdough pizza, and warm hospitality.',
    },
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const {
    language,
    t,
    tCategory,
    tDish,
    tZone,
    tBranch,
    tPrepTime,
    formatPrice,
  } = useLanguage();
  const {
    menu,
    categories,
    tables,
    branches,
    settings,
    updateSettings,
    addReservation,
    showToast,
    toasts,
    dismissToast,
  } = useRestaurant();

  const st = SITE_TRANSLATIONS[language] || SITE_TRANSLATIONS.uz;
  const currency = settings.currency || 'UZS';

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [guestProfile, setGuestProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('tanho_guest_profile_v1');
      return saved ? JSON.parse(saved) : { name: '', phone: '', address: '' };
    } catch {
      return { name: '', phone: '', address: '' };
    }
  });

  const handleSiteLogout = async () => {
    try {
      localStorage.removeItem('tanho_guest_profile_v1');
    } catch {
      // ignore
    }
    setGuestProfile({ name: '', phone: '', address: '' });
    await logout();
    setSettingsOpen(false);
    navigate('/login');
  };

  const handleSaveGuestSettings = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('tanho_guest_profile_v1', JSON.stringify(guestProfile));
    } catch {
      // ignore
    }
    setResForm((prev) => ({
      ...prev,
      customerName: prev.customerName || guestProfile.name,
      phone: prev.phone || guestProfile.phone,
    }));
    showToast(st.settingsModal.savedMsg);
    setSettingsOpen(false);
  };

  // Hidden admin access: Ctrl+Alt+A, Ctrl+Shift+A, or 5 quick clicks on Tanho logo
  const [logoClicks, setLogoClicks] = useState(0);

  useEffect(() => {
    const handleAdminShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.altKey || e.shiftKey) && e.code === 'KeyA') {
        e.preventDefault();
        navigate(isAuthenticated && isAdmin ? '/admin/dashboard' : '/login');
      }
    };
    window.addEventListener('keydown', handleAdminShortcut);
    return () => window.removeEventListener('keydown', handleAdminShortcut);
  }, [navigate, isAuthenticated, isAdmin]);

  useEffect(() => {
    if (logoClicks === 0) return undefined;
    if (logoClicks >= 5) {
      setLogoClicks(0);
      navigate(isAuthenticated && isAdmin ? '/admin/dashboard' : '/login');
      return undefined;
    }
    const timer = setTimeout(() => setLogoClicks(0), 2000);
    return () => clearTimeout(timer);
  }, [logoClicks, navigate, isAuthenticated, isAdmin]);

  const availableTables = useMemo(
    () => tables.filter((tb) => tb.status === 'Available'),
    [tables]
  );

  const [resForm, setResForm] = useState({
    customerName: guestProfile.name || '',
    phone: guestProfile.phone || '',
    email: '',
    date: new Date().toISOString().slice(0, 10),
    time: '19:30',
    guests: '4',
    tableNumber: availableTables[0]?.number || tables[0]?.number || 'T-01',
    specialRequests: '',
  });
  const [resSubmitted, setResSubmitted] = useState(false);

  const availableMenu = useMemo(() => menu.filter((m) => m.available), [menu]);
  const featuredDishes = useMemo(
    () => availableMenu.filter((m) => m.featured).slice(0, 4),
    [availableMenu]
  );

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return availableMenu.filter((dish) => {
      const dishText = tDish(dish);
      const matchCat = selectedCategory === 'All' || dish.category === selectedCategory;
      const matchQuery =
        !q ||
        dishText.name.toLowerCase().includes(q) ||
        dishText.description.toLowerCase().includes(q) ||
        tCategory(dish.category).toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [availableMenu, selectedCategory, menuSearch, tDish, tCategory]);

  const addToCart = (dish) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.menuId === dish.id);
      if (exists) {
        return prev.map((i) => (i.menuId === dish.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          menuId: dish.id,
          name: dish.name,
          price: dish.price,
          image: dish.image,
          qty: 1,
        },
      ];
    });
  };

  const updateCartQty = (menuId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.menuId === menuId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const handleReservationSubmit = (e) => {
    e.preventDefault();
    if (!resForm.customerName.trim() || !resForm.phone.trim()) return;
    addReservation({
      ...resForm,
      customerName: resForm.customerName.trim(),
      guests: Number(resForm.guests || 2),
      status: 'Pending',
    });
    setResSubmitted(true);
  };

  const navLinks = [
    { href: '#home', label: st.nav.home },
    { href: '#menu', label: st.nav.menu },
    { href: '#reserve', label: st.nav.reserve },
    { href: '#about', label: st.nav.about },
    { href: '#contact', label: st.nav.contact },
  ];

  return (
    <div className="min-h-screen bg-ivory-100 dark:bg-[#141312] text-charcoal-900 dark:text-ivory-100">
      {/* Sticky Luxury Website Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#191715]/90 backdrop-blur-md border-b border-ivory-300/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo (5 quick clicks opens hidden admin login) */}
          <a
            href="#home"
            onClick={() => setLogoClicks((c) => c + 1)}
            className="flex items-center gap-3 shrink-0 select-none"
          >
            <img
              src={AURELIA_LOGO}
              alt="Tanho"
              className="w-11 h-11 rounded-2xl object-cover shadow-gold"
            />
            <div>
              <span className="font-display text-xl font-bold text-charcoal-900 dark:text-ivory-50 block leading-none">
                {settings.restaurantName?.split(' ')[0] || 'Tanho'}
              </span>
              <span className="text-[11px] font-medium text-charcoal-500 dark:text-ivory-300/60">
                {t('nav.restaurantSuite')}
              </span>
            </div>
          </a>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-charcoal-700 dark:text-ivory-200 hover:text-lavender-600 dark:hover:text-gold-300 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title={st.nav.settings}
              aria-label={st.nav.settings}
              className="w-11 h-11 flex items-center justify-center rounded-2xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 dark:hover:bg-white/10 border border-ivory-300/80 dark:border-white/10 text-charcoal-700 dark:text-ivory-100 transition-colors shrink-0"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative h-11 px-3.5 rounded-2xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 dark:hover:bg-white/10 border border-ivory-300/80 dark:border-white/10 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-charcoal-900 dark:text-ivory-50 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-lavender-600 dark:text-gold-300" />
              <span className="hidden md:inline">{st.nav.cart}</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gold-400 text-charcoal-950 text-[11px] font-extrabold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <a
              href="#reserve"
              className="btn-gold h-11 px-4 py-0 text-xs sm:text-sm whitespace-nowrap hidden sm:inline-flex"
            >
              <CalendarCheck className="w-4 h-4" />
              {st.nav.reserve}
            </a>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-2xl bg-ivory-100 dark:bg-white/5"
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileNavOpen && (
          <div className="lg:hidden px-4 pb-5 pt-2 bg-white dark:bg-[#191715] border-t border-ivory-200 dark:border-white/10 space-y-3">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-charcoal-800 dark:text-ivory-100 hover:bg-ivory-100 dark:hover:bg-white/5"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-ivory-200 dark:border-white/10">
              <LanguageSwitcher compact />
              <a
                href="#reserve"
                onClick={() => setMobileNavOpen(false)}
                className="btn-gold text-xs py-2.5 px-4"
              >
                <CalendarCheck className="w-4 h-4" />
                {st.nav.reserve}
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gold-200/40 dark:bg-gold-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-lavender-200/40 dark:bg-lavender-500/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-ivory-300 dark:border-white/10 shadow-soft text-xs font-bold text-lavender-600 dark:text-lavender-300">
                <Sparkles className="w-3.5 h-3.5 text-gold-500" />
                {st.hero.badge}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-charcoal-950 dark:text-ivory-50 leading-[1.1]">
                {st.hero.titleLine1}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-gold-600 via-gold-500 to-lavender-600 mt-1">
                  {st.hero.titleLine2}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-charcoal-600 dark:text-ivory-300/80 leading-relaxed max-w-xl">
                {st.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a href="#menu" className="btn-gold px-7 py-3.5 text-sm font-bold">
                  {st.hero.exploreMenu}
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#reserve"
                  className="btn-secondary px-7 py-3.5 text-sm font-bold bg-white dark:bg-white/5"
                >
                  <CalendarCheck className="w-4 h-4 text-lavender-600" />
                  {st.hero.bookTable}
                </a>
              </div>

              {/* Trust Strip */}
              <div className="pt-5 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-ivory-300/80 dark:border-white/10">
                <div>
                  <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50 flex items-center gap-1">
                    <Star className="w-4 h-4 text-gold-500 fill-current" />
                    4.9 / 5.0
                  </p>
                  <p className="text-xs text-charcoal-500">{st.hero.statReviews}</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50">
                    {availableTables.length} / {tables.length}
                  </p>
                  <p className="text-xs text-charcoal-500">{st.hero.liveTables}</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50">
                    {settings.openingHours || '11:00 – 23:30'}
                  </p>
                  <p className="text-xs text-charcoal-500">{st.hero.openDaily}</p>
                </div>
              </div>
            </div>

            {/* Hero Editorial Visual */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[2.25rem] overflow-hidden shadow-float border-4 border-white dark:border-white/10 aspect-[4/3] lg:aspect-[5/4] group">
                <img
                  src={AUTH_IMAGES.loginHero}
                  alt="Tanho Restaurant fine dining interior"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-charcoal-950/15 to-transparent" />

                {/* Floating Top Rating Pill */}
                <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md shadow-float text-xs font-bold text-charcoal-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  {st.hero.openDaily} · {settings.openingHours || '11:00 – 23:30'}
                </div>

                {/* Floating Chef Special Card */}
                <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:w-80 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-float border border-white/70 flex items-center gap-3.5 animate-float-slow">
                  <img
                    src={featuredDishes[0]?.image || FALLBACK_FOOD_IMAGE}
                    alt="Chef special"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-lavender-600">
                      {st.hero.floatingTitle}
                    </p>
                    <p className="text-sm font-extrabold text-charcoal-900 truncate">
                      {featuredDishes[0] ? tDish(featuredDishes[0]).name : st.hero.floatingDish}
                    </p>
                    <p className="text-xs font-bold text-gold-600 mt-0.5">
                      {formatPrice(featuredDishes[0]?.price || 120000, currency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE FEATURED DISHES */}
      <section className="py-16 bg-white/75 dark:bg-white/[0.02] border-y border-ivory-300/70 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-lavender-600 dark:text-lavender-300 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-gold-500" />
                {st.featured.eyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900 dark:text-ivory-50 mt-1.5">
                {st.featured.title}
              </h2>
              <p className="text-sm text-charcoal-500 mt-2 max-w-xl">{st.featured.subtitle}</p>
            </div>
            <a href="#menu" className="btn-secondary text-xs self-start sm:self-auto">
              {st.hero.exploreMenu}
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDishes.map((dish) => {
              const dishText = tDish(dish);
              const inCart = cart.find((c) => c.menuId === dish.id);
              return (
                <div
                  key={dish.id}
                  className="card-surface overflow-hidden group hover:shadow-card hover:-translate-y-1 flex flex-col"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={dish.image || FALLBACK_FOOD_IMAGE}
                      alt={dishText.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-charcoal-900 text-[11px] font-bold shadow-sm">
                      {tCategory(dish.category)}
                    </div>
                    {dish.prepTime && (
                      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-charcoal-950/65 text-white text-[11px] font-semibold flex items-center gap-1 backdrop-blur-sm">
                        <Clock className="w-3 h-3" />
                        {tPrepTime(dish.prepTime)}
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-bold text-base text-charcoal-900 dark:text-ivory-50 line-clamp-1">
                      {dishText.name}
                    </h3>
                    <p className="text-xs text-charcoal-500 dark:text-ivory-300/70 mt-1.5 line-clamp-2 flex-1">
                      {dishText.description}
                    </p>
                    <div className="mt-4 pt-3.5 border-t border-ivory-200 dark:border-white/10 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
                        {formatPrice(dish.price, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(dish);
                          setCartOpen(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-charcoal-950 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-all whitespace-nowrap shrink-0"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        {inCart ? `${st.featured.added} (${inCart.qty})` : st.featured.addToCart}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE FULL MENU & ONLINE ORDERING */}
      <section id="menu" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600 dark:text-lavender-300">
              {st.menu.eyebrow}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900 dark:text-ivory-50 mt-1.5">
              {st.menu.title}
            </h2>
            <p className="text-sm text-charcoal-500 mt-2">{st.menu.subtitle}</p>
          </div>

          {/* Category Filter + Search */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {['All', ...categories.map((c) => c.name)].map((catName) => (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setSelectedCategory(catName)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all ${
                    selectedCategory === catName
                      ? 'bg-gold-400 text-charcoal-950 border-gold-400 shadow-gold'
                      : 'bg-white dark:bg-[#1E1C1A] text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10 hover:border-gold-400'
                  }`}
                >
                  {catName === 'All' ? t('common.all') : tCategory(catName)}
                </button>
              ))}
            </div>

            <div className="relative lg:w-72">
              <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder={st.menu.searchPlaceholder}
                className="input-field pl-10 bg-white dark:bg-[#1E1C1A]"
              />
            </div>
          </div>

          {/* Menu Grid */}
          {filteredMenu.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-charcoal-500">
              {st.menu.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredMenu.map((dish) => {
                const dishText = tDish(dish);
                const inCart = cart.find((c) => c.menuId === dish.id);
                return (
                  <div
                    key={dish.id}
                    className="card-surface p-4 flex items-center gap-4 hover:shadow-card transition-all"
                  >
                    <img
                      src={dish.image || FALLBACK_FOOD_IMAGE}
                      alt={dishText.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-24 h-24 rounded-2xl object-cover shrink-0 shadow-sm"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-lavender-600 dark:text-lavender-300">
                          {tCategory(dish.category)}
                        </span>
                        <h3 className="text-sm font-bold text-charcoal-900 dark:text-ivory-50 truncate mt-0.5">
                          {dishText.name}
                        </h3>
                        <p className="text-xs text-charcoal-500 dark:text-ivory-300/70 line-clamp-2 mt-1">
                          {dishText.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
                          {formatPrice(dish.price, currency)}
                        </span>

                        {inCart ? (
                          <div className="inline-flex items-center gap-1.5 bg-ivory-100 dark:bg-white/10 rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(dish.id, -1)}
                              className="w-7 h-7 rounded-lg bg-white dark:bg-[#1E1C1A] flex items-center justify-center shadow-sm"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-5 text-center text-xs font-extrabold">
                              {inCart.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(dish.id, 1)}
                              className="w-7 h-7 rounded-lg bg-gold-400 text-charcoal-950 flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(dish)}
                            className="px-3 py-1.5 rounded-xl bg-gold-100 hover:bg-gold-400 text-charcoal-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                            {st.menu.add}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* LIVE TABLE RESERVATION SECTION */}
      <section id="reserve" className="py-20 bg-white/80 dark:bg-white/[0.02] border-y border-ivory-300/70 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-float">
            {/* Left Ambiance Panel */}
            <div className="lg:col-span-5 relative min-h-[320px] flex flex-col justify-between p-8 text-white">
              <img
                src={AUTH_IMAGES.registerHero}
                alt="Tanho dining table"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/90 via-charcoal-950/55 to-charcoal-950/40" />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold text-gold-300 border border-white/15">
                  <CalendarCheck className="w-3.5 h-3.5" />
                  {st.reservation.eyebrow}
                </span>
                <h2 className="font-display text-3xl font-bold mt-4 leading-tight">
                  {st.reservation.title}
                </h2>
                <p className="text-sm text-ivory-200/90 mt-3 leading-relaxed">
                  {st.reservation.subtitle}
                </p>
              </div>

              <div className="relative z-10 mt-8 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-ivory-200">{st.hero.openDaily}</span>
                  <span className="font-bold text-gold-300">
                    {settings.openingHours || '11:00 – 23:30'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ivory-200">{st.hero.liveTables}</span>
                  <span className="font-bold text-emerald-300">
                    {availableTables.length} {st.reservation.availableNow}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Booking Form */}
            <div className="lg:col-span-7 p-7 sm:p-10">
              {resSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
                    {st.reservation.successTitle}
                  </h3>
                  <p className="text-sm text-charcoal-500 max-w-md">
                    {st.reservation.successDesc}
                  </p>
                  <div className="px-5 py-3 rounded-2xl bg-ivory-100 dark:bg-white/5 text-xs font-semibold text-charcoal-800 dark:text-ivory-100">
                    {resForm.customerName} · {resForm.date} · {resForm.time} · {resForm.tableNumber} ({resForm.guests}{' '}
                    {t('common.guests')})
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResSubmitted(false);
                      setResForm((p) => ({ ...p, customerName: '', phone: '', email: '', specialRequests: '' }));
                    }}
                    className="btn-gold text-sm mt-2"
                  >
                    {st.reservation.bookAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-text">{st.reservation.name}</label>
                      <input
                        type="text"
                        className="input-field"
                        value={resForm.customerName}
                        onChange={(e) =>
                          setResForm((p) => ({ ...p, customerName: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="label-text">{st.reservation.phone}</label>
                      <input
                        type="tel"
                        className="input-field"
                        value={resForm.phone}
                        onChange={(e) => setResForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="+998 (90) 123-45-67"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label-text">{st.reservation.date}</label>
                      <input
                        type="date"
                        className="input-field"
                        value={resForm.date}
                        onChange={(e) => setResForm((p) => ({ ...p, date: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="label-text">{st.reservation.time}</label>
                      <input
                        type="time"
                        className="input-field"
                        value={resForm.time}
                        onChange={(e) => setResForm((p) => ({ ...p, time: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="label-text">{st.reservation.guests}</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        className="input-field"
                        value={resForm.guests}
                        onChange={(e) => setResForm((p) => ({ ...p, guests: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-text">{st.reservation.email}</label>
                      <input
                        type="email"
                        className="input-field"
                        value={resForm.email}
                        onChange={(e) => setResForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="guest@example.com"
                      />
                    </div>
                    <div>
                      <label className="label-text">{st.reservation.table}</label>
                      <select
                        className="input-field"
                        value={resForm.tableNumber}
                        onChange={(e) =>
                          setResForm((p) => ({ ...p, tableNumber: e.target.value }))
                        }
                      >
                        {tables.map((tb) => (
                          <option key={tb.id} value={tb.number}>
                            {tb.number} · {tZone(tb.location)} ({tb.capacity} {t('common.seats')})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label-text">{st.reservation.requests}</label>
                    <input
                      type="text"
                      className="input-field"
                      value={resForm.specialRequests}
                      onChange={(e) =>
                        setResForm((p) => ({ ...p, specialRequests: e.target.value }))
                      }
                      placeholder={st.reservation.requestsPlaceholder}
                    />
                  </div>

                  <button type="submit" className="btn-gold w-full py-3.5 text-sm font-bold mt-2">
                    <CalendarCheck className="w-4 h-4" />
                    {st.reservation.submit}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT & LOCATIONS & REVIEWS */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Culinary Story */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-lavender-600 dark:text-lavender-300">
                {st.about.eyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900 dark:text-ivory-50 mt-1.5">
                {st.about.title}
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 dark:text-ivory-300/80 mt-4 leading-relaxed">
                {st.about.desc}
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: UtensilsCrossed, title: st.about.p1Title, desc: st.about.p1Desc, tone: 'bg-gold-100 text-gold-600' },
                { icon: Flame, title: st.about.p2Title, desc: st.about.p2Desc, tone: 'bg-lavender-100 text-lavender-600' },
                { icon: Award, title: st.about.p3Title, desc: st.about.p3Desc, tone: 'bg-emerald-100 text-emerald-600' },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="card-surface p-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${card.tone}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base text-charcoal-900 dark:text-ivory-50">
                      {card.title}
                    </h3>
                    <p className="text-xs text-charcoal-500 mt-2 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Branches */}
          <div>
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="font-display text-3xl font-bold text-charcoal-900 dark:text-ivory-50">
                {st.about.branchesTitle}
              </h2>
              <p className="text-sm text-charcoal-500 mt-2">{st.about.branchesSub}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {branches.map((br) => {
                const localized = tBranch(br);
                return (
                  <div key={br.id} className="card-surface p-6 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-gold-600">{br.code}</span>
                      <h3 className="font-bold text-base text-charcoal-900 dark:text-ivory-50 mt-0.5">
                        {localized.name}
                      </h3>
                      <p className="text-xs text-charcoal-500 mt-1">
                        {localized.city} · {settings.openingHours || '11:00 – 23:30'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Guest Reviews */}
          <div>
            <h2 className="font-display text-3xl font-bold text-center text-charcoal-900 dark:text-ivory-50 mb-8">
              {st.about.reviewsTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REVIEWS.map((rev) => (
                <div key={rev.id} className="card-surface p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-gold-500 mb-3">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-charcoal-700 dark:text-ivory-200 leading-relaxed">
                      “{rev.text[language] || rev.text.uz}”
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mt-5 pt-4 border-t border-ivory-200 dark:border-white/10">
                    <img
                      src={rev.avatar}
                      alt={rev.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-50">
                        {rev.name}
                      </p>
                      <p className="text-[11px] text-charcoal-500">{rev.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="bg-charcoal-950 text-ivory-200 pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={AURELIA_LOGO}
                  alt="Tanho"
                  className="w-11 h-11 rounded-2xl object-cover"
                />
                <span className="font-display text-2xl font-bold text-white">
                  {settings.restaurantName || 'Tanho Restaurant'}
                </span>
              </div>
              <p className="text-sm text-ivory-300/75 max-w-sm leading-relaxed">
                {st.footer.desc}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gold-300">
                {st.footer.quickLinks}
              </h4>
              <div className="flex flex-col gap-2 text-sm text-ivory-300/80">
                {navLinks.map((l) => (
                  <a key={l.href} href={l.href} className="hover:text-gold-300 transition-colors">
                    {l.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gold-300">
                {st.footer.contactTitle}
              </h4>
              <div className="space-y-2.5 text-sm text-ivory-300/80">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                  {settings.address}
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                  {settings.phone}
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                  {settings.email}
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-gold-400 shrink-0" />
                  {settings.openingHours || '11:00 – 23:30'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory-300/60">
            <p>{st.footer.rights}</p>
            <LanguageSwitcher compact />
          </div>
        </div>
      </footer>

      {/* Floating Mobile Cart Pill */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-40 btn-gold py-3.5 px-6 rounded-full shadow-float text-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          {st.nav.cart} ({cartCount}) ·{' '}
          {formatPrice(
            cart.reduce((s, i) => s + i.price * i.qty, 0),
            currency
          )}
        </button>
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={updateCartQty}
        onClearCart={() => setCart([])}
        guestProfile={guestProfile}
      />

      {/* Customer Site Settings Modal */}
      <Modal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={st.settingsModal.title}
        subtitle={st.settingsModal.subtitle}
        size="md"
      >
        <form onSubmit={handleSaveGuestSettings} className="space-y-5">
          {/* Language & Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10 space-y-2.5">
              <label className="label-text mb-0">{st.settingsModal.language}</label>
              <LanguageSwitcher compact />
            </div>

            <div className="p-4 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10 space-y-2.5">
              <label className="label-text mb-0">{st.settingsModal.theme}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'light' })}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    settings.theme !== 'dark'
                      ? 'bg-gold-400 text-charcoal-950 border-gold-400 shadow-sm'
                      : 'bg-white dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  {st.settingsModal.light}
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'dark' })}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    settings.theme === 'dark'
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-white dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  {st.settingsModal.dark}
                </button>
              </div>
            </div>
          </div>

          {/* Currency */}
          <div>
            <label className="label-text">{st.settingsModal.currency}</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'UZS', label: 'UZS (soʻm)' },
                { code: 'USD', label: 'USD ($)' },
                { code: 'EUR', label: 'EUR (€)' },
              ].map((cur) => (
                <button
                  key={cur.code}
                  type="button"
                  onClick={() => updateSettings({ currency: cur.code })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    currency === cur.code
                      ? 'bg-charcoal-900 text-white border-charcoal-900 dark:bg-gold-400 dark:text-charcoal-950'
                      : 'bg-ivory-50 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
                  }`}
                >
                  {cur.label}
                </button>
              ))}
            </div>
          </div>

          {/* Saved Guest Profile */}
          <div className="pt-2 border-t border-ivory-200 dark:border-white/10 space-y-3">
            <div>
              <h4 className="text-sm font-bold text-charcoal-900 dark:text-ivory-50">
                {st.settingsModal.guestProfile}
              </h4>
              <p className="text-xs text-charcoal-500">{st.settingsModal.guestProfileSub}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label-text">{st.settingsModal.name}</label>
                <input
                  type="text"
                  className="input-field"
                  value={guestProfile.name}
                  onChange={(e) => setGuestProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder={st.settingsModal.name}
                />
              </div>
              <div>
                <label className="label-text">{st.settingsModal.phone}</label>
                <input
                  type="tel"
                  className="input-field"
                  value={guestProfile.phone}
                  onChange={(e) => setGuestProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+998 (90) 123-45-67"
                />
              </div>
            </div>
            <div>
              <label className="label-text">{st.settingsModal.address}</label>
              <input
                type="text"
                className="input-field"
                value={guestProfile.address}
                onChange={(e) => setGuestProfile((p) => ({ ...p, address: e.target.value }))}
                placeholder={st.settingsModal.address}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ivory-200 dark:border-white/10">
            <button
              type="button"
              onClick={handleSiteLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-200/80 dark:border-rose-500/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t('nav.logout')}
            </button>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="btn-secondary text-sm"
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn-gold text-sm">
                {st.settingsModal.saveBtn}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}


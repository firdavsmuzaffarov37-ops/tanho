import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  CalendarCheck,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
  UserSquare2,
  UtensilsCrossed,
  X,
  Armchair,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRestaurant } from '../context/RestaurantContext';
import { SITE_TRANSLATIONS } from '../utils/siteTranslations';
import { AURELIA_LOGO } from '../assets/logo';

const NAV_ITEMS = [
  { to: '/admin/dashboard', key: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/admin/orders', key: 'nav.orders', icon: ShoppingBag, showPendingBadge: true },
  { to: '/admin/menu', key: 'nav.menu', icon: UtensilsCrossed },
  { to: '/admin/categories', key: 'nav.categories', icon: FolderKanban },
  { to: '/admin/reservations', key: 'nav.reservations', icon: CalendarCheck, showResBadge: true },
  { to: '/admin/tables', key: 'nav.tables', icon: Armchair },
  { to: '/admin/customers', key: 'nav.customers', icon: Users },
  { to: '/admin/employees', key: 'nav.employees', icon: UserSquare2 },
  { to: '/admin/inventory', key: 'nav.inventory', icon: Boxes, showLowStockBadge: true },
  { to: '/admin/analytics', key: 'nav.analytics', icon: BarChart3 },
  { to: '/admin/settings', key: 'nav.settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout } = useAuth();
  const { language, t } = useLanguage();
  const { orders, reservations, inventory, settings } = useRestaurant();
  const navigate = useNavigate();
  const st = SITE_TRANSLATIONS[language] || SITE_TRANSLATIONS.uz;

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Preparing'
  ).length;
  const pendingResCount = reservations.filter((r) => r.status === 'Pending').length;
  const lowStockCount = inventory.filter((i) => i.quantity <= i.minThreshold).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#191715] border-r border-ivory-300/80 dark:border-white/10">
      {/* Brand header */}
      <div className="h-20 px-6 flex items-center justify-between border-b border-ivory-200/80 dark:border-white/5 shrink-0">
        <div
          onClick={() => navigate('/admin/dashboard')}
          className="flex items-center gap-3 cursor-pointer"
        >
          <img
            src={AURELIA_LOGO}
            alt="Tanho"
            className="w-11 h-11 rounded-2xl object-cover shadow-gold shrink-0"
          />
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-charcoal-900 dark:text-ivory-50 block leading-none">
              {settings.restaurantName?.split(' ')[0] || 'Tanho'}
            </span>
            <span className="text-[11px] font-medium text-charcoal-500 dark:text-ivory-300/60">
              {t('nav.restaurantSuite')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-2 rounded-xl text-charcoal-500 hover:bg-ivory-100 dark:hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-charcoal-500/80 dark:text-ivory-300/40">
          {t('nav.operations')}
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          let badge = null;
          if (item.showPendingBadge && pendingOrdersCount > 0) {
            badge = (
              <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-lavender-600 text-white">
                {pendingOrdersCount}
              </span>
            );
          } else if (item.showResBadge && pendingResCount > 0) {
            badge = (
              <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-gold-200 text-charcoal-900">
                {pendingResCount}
              </span>
            );
          } else if (item.showLowStockBadge && lowStockCount > 0) {
            badge = (
              <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                {lowStockCount}
              </span>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-lavender-100 to-lavender-50 dark:from-lavender-500/20 dark:to-lavender-500/10 text-lavender-600 dark:text-lavender-300 shadow-sm'
                    : 'text-charcoal-600 dark:text-ivory-300/80 hover:bg-ivory-100 dark:hover:bg-white/5 hover:text-charcoal-900 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-transform group-hover:scale-105 ${
                      isActive
                        ? 'text-lavender-600 dark:text-lavender-300'
                        : 'text-charcoal-500 dark:text-ivory-300/60'
                    }`}
                  />
                  <span className="truncate">{t(item.key)}</span>
                  {badge}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Promo Card inspired by Reference Image 2 */}
      <div className="p-4 shrink-0 space-y-3 border-t border-ivory-200/80 dark:border-white/5">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-lavender-600 via-lavender-500 to-indigo-600 p-4 text-white shadow-card">
          <div className="absolute -right-5 -top-5 w-20 h-20 rounded-full bg-gold-300/25 blur-xl" />
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gold-200 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            {t('nav.chefTools')}
          </div>
          <p className="text-xs text-white/90 leading-relaxed mb-3">
            {t('nav.chefToolsDesc')}
          </p>
          <button
            type="button"
            onClick={() => {
              navigate('/admin/menu?new=1');
              onClose?.();
            }}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-gold-50 text-charcoal-900 font-bold text-xs py-2.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 text-lavender-600" />
            {t('nav.addMenuItem')}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            navigate('/');
            onClose?.();
          }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-charcoal-700 dark:text-ivory-200 hover:bg-ivory-100 dark:hover:bg-white/5 transition-colors"
        >
          <ExternalLink className="w-[18px] h-[18px] text-lavender-600 dark:text-lavender-300" />
          <span>{st.nav.viewWebsite}</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 xl:w-72 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal-950/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-float">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}


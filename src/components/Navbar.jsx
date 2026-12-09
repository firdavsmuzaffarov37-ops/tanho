import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useRestaurant } from '../context/RestaurantContext';
import LanguageSwitcher from './LanguageSwitcher';
import { AURELIA_LOGO } from '../assets/logo';

export default function Navbar({ onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const { t, tBranch, tNotification } = useLanguage();
  const {
    branches,
    activeBranchId,
    setActiveBranch,
    globalSearch,
    setGlobalSearch,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setIsQuickOrderOpen,
    settings,
    updateSettings,
  } = useRestaurant();

  const navigate = useNavigate();
  const [branchOpen, setBranchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navRef = useRef(null);

  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setBranchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 h-20 bg-white/95 dark:bg-[#191715]/95 backdrop-blur-md border-b border-ivory-300/80 dark:border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3"
    >
      {/* Left: Mobile hamburger + Brand + Branch selector + Search */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden w-11 h-11 flex items-center justify-center rounded-2xl bg-ivory-100 dark:bg-white/5 text-charcoal-700 dark:text-ivory-100 hover:bg-ivory-200 shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile mini logo */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <img
            src={AURELIA_LOGO}
            alt="Aurelia"
            className="w-9 h-9 rounded-xl object-cover shadow-sm"
          />
          <span className="font-display font-bold text-charcoal-900 dark:text-ivory-50 hidden sm:inline">
            {settings.restaurantName?.split(' ')[0] || 'Aurelia'}
          </span>
        </div>

        {/* Branch selector */}
        <div className="relative hidden md:block shrink-0">
          <button
            type="button"
            onClick={() => {
              setBranchOpen((v) => !v);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            className="h-11 flex items-center gap-2.5 px-3 rounded-2xl bg-ivory-100/90 hover:bg-ivory-200/80 dark:bg-white/5 dark:hover:bg-white/10 border border-ivory-300/80 dark:border-white/10 transition-colors"
          >
            <div className="w-7 h-7 rounded-xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 dark:text-lavender-300 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-wider text-charcoal-500 dark:text-ivory-300/60 leading-none">
                {t('nav.activeBranch')}
              </p>
              <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100 mt-0.5 max-w-[130px] xl:max-w-[155px] 2xl:max-w-[200px] truncate leading-tight">
                {tBranch(activeBranch).name}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-charcoal-500 shrink-0" />
          </button>

          {branchOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#211E1C] border border-ivory-300 dark:border-white/10 shadow-float p-2 z-50">
              <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
                {t('nav.selectBranch')}
              </p>
              {branches.map((branch) => {
                const selected = branch.id === activeBranchId;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      setActiveBranch(branch.id);
                      setBranchOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                      selected
                        ? 'bg-lavender-50 dark:bg-lavender-500/15 text-lavender-600 dark:text-lavender-300 font-semibold'
                        : 'text-charcoal-700 dark:text-ivory-200 hover:bg-ivory-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{tBranch(branch).name}</p>
                      <p className="text-[11px] opacity-70">
                        {tBranch(branch).city} · {branch.code}
                      </p>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative hidden sm:block flex-1 min-w-[150px] max-w-[260px] 2xl:max-w-[340px]">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={t('nav.searchPlaceholder')}
            className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-ivory-100/90 dark:bg-white/5 border border-ivory-300/70 dark:border-white/10 text-xs sm:text-sm text-charcoal-900 dark:text-ivory-100 placeholder:text-charcoal-500/70 focus:outline-none focus:bg-white dark:focus:bg-[#24211E] focus:border-gold-400 focus:ring-4 focus:ring-gold-400/15 transition-all"
          />
        </div>
      </div>

      {/* Right actions: Language, Create New Order, Theme, Notifications, Profile */}
      <div className="flex items-center gap-2 shrink-0">
        <LanguageSwitcher />

        <button
          type="button"
          onClick={() => setIsQuickOrderOpen(true)}
          className="btn-gold h-11 text-xs sm:text-sm px-3.5 sm:px-4 py-0 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{t('nav.createNewOrder')}</span>
          <span className="sm:hidden">{t('nav.orderShort')}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title="Toggle color theme"
          className="w-11 h-11 flex items-center justify-center rounded-2xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 dark:hover:bg-white/10 text-charcoal-700 dark:text-gold-300 border border-ivory-300/60 dark:border-white/10 transition-colors shrink-0"
        >
          {settings.theme === 'dark' ? (
            <Sun className="w-[18px] h-[18px]" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setBranchOpen(false);
              setProfileOpen(false);
            }}
            className="relative w-11 h-11 flex items-center justify-center rounded-2xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600 dark:text-lavender-300 border border-lavender-200/70 dark:border-lavender-500/20 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-lavender-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#191715]">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-white dark:bg-[#211E1C] border border-ivory-300 dark:border-white/10 shadow-float overflow-hidden z-50">
              <div className="px-4 py-3.5 border-b border-ivory-200 dark:border-white/10 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-charcoal-900 dark:text-ivory-50">
                    {t('nav.notifications')}
                  </h4>
                  <p className="text-[11px] text-charcoal-500">
                    {unreadCount} {t('nav.unreadUpdates')}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-lavender-600 hover:underline"
                  >
                    {t('nav.markAllRead')}
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-ivory-200/70 dark:divide-white/5">
                {notifications.map((n) => {
                  const localized = tNotification(n);
                  return (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-4 cursor-pointer hover:bg-ivory-50 dark:hover:bg-white/5 transition-colors ${
                        !n.read ? 'bg-lavender-50/40 dark:bg-lavender-500/5' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100">
                          {localized.title}
                        </p>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-lavender-600 mt-1 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-charcoal-600 dark:text-ivory-300/70 mt-1">
                        {localized.message}
                      </p>
                      <p className="text-[10px] text-charcoal-400 mt-1.5">{localized.time}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Pill inspired by Reference Image 2 */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
              setBranchOpen(false);
            }}
            className="h-11 flex items-center gap-2.5 pl-3.5 pr-1.5 rounded-full bg-gradient-to-r from-lavender-600 to-indigo-600 text-white shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <span className="hidden xl:inline text-xs font-semibold whitespace-nowrap max-w-[125px] truncate">
              {t('nav.hello')}, {user?.fullName?.split(' ')[0] || 'Admin'}
            </span>
            <img
              src={user?.avatar}
              alt={user?.fullName}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-white/80 shrink-0"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-[#211E1C] border border-ivory-300 dark:border-white/10 shadow-float p-2 z-50">
              <div className="px-3 py-2.5 border-b border-ivory-200 dark:border-white/10 mb-1">
                <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-50 truncate">
                  {user?.fullName}
                </p>
                <p className="text-xs text-charcoal-500 truncate">{user?.email}</p>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold-100 text-charcoal-900">
                  {user?.role || 'Executive Admin'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigate('/admin/settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-charcoal-700 dark:text-ivory-200 hover:bg-ivory-100 dark:hover:bg-white/5"
              >
                <User className="w-4 h-4" />
                {t('nav.adminProfile')}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/admin/settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-charcoal-700 dark:text-ivory-200 hover:bg-ivory-100 dark:hover:bg-white/5"
              >
                <Settings className="w-4 h-4" />
                {t('nav.restaurantSettings')}
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 mt-1"
              >
                <LogOut className="w-4 h-4" />
                {t('nav.signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}


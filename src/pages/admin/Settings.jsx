import React, { useState } from 'react';
import {
  Building2,
  Cloud,
  Database,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Save,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { AURELIA_LOGO } from '../../assets/logo';

export default function Settings() {
  const { t } = useLanguage();
  const { user, updateProfile, updatePassword } = useAuth();
  const {
    settings,
    updateSettings,
    showToast,
    supabaseStatus,
    supabaseError,
    refreshFromSupabase,
    syncLocalToSupabase,
  } = useRestaurant();

  const [restaurantForm, setRestaurantForm] = useState({
    restaurantName: settings.restaurantName || 'Aurelia Bistro & Kitchen',
    tagline: settings.tagline || '',
    address: settings.address || '',
    phone: settings.phone || '',
    email: settings.email || '',
    currency: settings.currency || 'UZS',
    openingHours: settings.openingHours || '',
    autoApproveReservations: Boolean(settings.autoApproveReservations),
    lowStockEmailAlerts: Boolean(settings.lowStockEmailAlerts),
  });

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const handleSaveRestaurant = (e) => {
    e.preventDefault();
    updateSettings(restaurantForm);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profileForm);
    showToast('Admin profile updated');
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    try {
      await updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      setPasswordError(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
          {t('settingsPage.title')}
        </h1>
        <p className="text-sm text-charcoal-500 mt-0.5">{t('settingsPage.subtitle')}</p>
      </div>

      {/* Restaurant Information */}
      <form onSubmit={handleSaveRestaurant} className="card-surface p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-ivory-200 dark:border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gold-100 dark:bg-gold-500/20 text-gold-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                {t('settingsPage.restaurantInfo')}
              </h2>
              <p className="text-xs text-charcoal-500">{t('settingsPage.restaurantInfoSub')}</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-ivory-100 dark:bg-white/5">
            <img
              src={AURELIA_LOGO}
              alt="Aurelia"
              className="w-9 h-9 rounded-xl object-cover shadow-sm"
            />
            <span className="font-display font-bold text-sm">{restaurantForm.restaurantName}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text">{t('settingsPage.restaurantName')}</label>
            <input
              type="text"
              className="input-field"
              value={restaurantForm.restaurantName}
              onChange={(e) =>
                setRestaurantForm((p) => ({ ...p, restaurantName: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="label-text">{t('settingsPage.currency')}</label>
            <select
              className="input-field"
              value={restaurantForm.currency}
              onChange={(e) => setRestaurantForm((p) => ({ ...p, currency: e.target.value }))}
            >
              <option value="UZS">UZS (soʻm) — Oʻzbek soʻmi</option>
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
              <option value="AED">AED — UAE Dirham</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text">{t('auth.emailLabel')}</label>
            <input
              type="email"
              className="input-field"
              value={restaurantForm.email}
              onChange={(e) => setRestaurantForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">{t('auth.phoneLabel')}</label>
            <input
              type="tel"
              className="input-field"
              value={restaurantForm.phone}
              onChange={(e) => setRestaurantForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text">{t('settingsPage.streetAddress')}</label>
            <input
              type="text"
              className="input-field"
              value={restaurantForm.address}
              onChange={(e) => setRestaurantForm((p) => ({ ...p, address: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">{t('settingsPage.openingHours')}</label>
            <input
              type="text"
              className="input-field"
              value={restaurantForm.openingHours}
              onChange={(e) => setRestaurantForm((p) => ({ ...p, openingHours: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={restaurantForm.autoApproveReservations}
              onChange={(e) =>
                setRestaurantForm((p) => ({ ...p, autoApproveReservations: e.target.checked }))
              }
              className="w-4 h-4 rounded accent-gold-400"
            />
            {t('settingsPage.autoApproveRes')}
          </label>
          <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={restaurantForm.lowStockEmailAlerts}
              onChange={(e) =>
                setRestaurantForm((p) => ({ ...p, lowStockEmailAlerts: e.target.checked }))
              }
              className="w-4 h-4 rounded accent-gold-400"
            />
            {t('settingsPage.enableLowStock')}
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-gold text-sm">
            <Save className="w-4 h-4" />
            {t('settingsPage.saveRestaurantBtn')}
          </button>
        </div>
      </form>

      {/* Admin Profile & Password Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admin Profile */}
        <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-ivory-200 dark:border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                {t('settingsPage.adminProfile')}
              </h2>
              <p className="text-xs text-charcoal-500">{t('settingsPage.adminProfileSub')}</p>
            </div>
          </div>

          <div>
            <label className="label-text">{t('auth.fullNameLabel')}</label>
            <input
              type="text"
              className="input-field"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label-text">{t('auth.emailLabel')}</label>
            <input
              type="email"
              className="input-field"
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label-text">{t('auth.phoneLabel')}</label>
            <input
              type="tel"
              className="input-field"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-gold text-sm">
              {t('settingsPage.updateProfileBtn')}
            </button>
          </div>
        </form>

        {/* Password Settings */}
        <form onSubmit={handleSavePassword} className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-ivory-200 dark:border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                {t('settingsPage.passwordSecurity')}
              </h2>
              <p className="text-xs text-charcoal-500">{t('settingsPage.passwordSecuritySub')}</p>
            </div>
          </div>

          {passwordError && (
            <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              {passwordError}
            </div>
          )}

          <div>
            <label className="label-text">{t('settingsPage.currentPassword')}</label>
            <input
              type="password"
              className="input-field"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="label-text">{t('settingsPage.newPassword')}</label>
            <input
              type="password"
              className="input-field"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
          </div>
          <div>
            <label className="label-text">{t('settingsPage.confirmNewPassword')}</label>
            <input
              type="password"
              className="input-field"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-secondary text-sm">
              {t('settingsPage.updatePasswordBtn')}
            </button>
          </div>
        </form>
      </div>

      {/* Supabase Cloud Connection Card */}
      <div className="card-surface p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                Supabase PostgreSQL &amp; Auth
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  supabaseStatus === 'connected'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : supabaseStatus === 'connecting'
                    ? 'bg-lavender-100 text-lavender-700'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                }`}
              >
                {supabaseStatus === 'connected'
                  ? 'Ulangan (Live)'
                  : supabaseStatus === 'connecting'
                  ? 'Ulanmoqda...'
                  : supabaseStatus === 'needs_schema'
                  ? 'SQL jadval kutilmoqda'
                  : 'Local rejim'}
              </span>
            </div>
            <p className="text-xs text-charcoal-500 mt-1">
              {supabaseStatus === 'connected'
                ? 'Barcha menyu, buyurtmalar, stollar va mijozlar Supabase bazasi bilan sinxronlanmoqda.'
                : 'Supabase loyihasi ulangan. Jadvallarni yaratish uchun supabase/schema.sql faylini SQL Editor’da ishga tushiring.'}
            </p>
            {supabaseError && supabaseStatus !== 'connected' && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 font-medium">
                {supabaseError}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={refreshFromSupabase}
            className="btn-secondary text-xs"
          >
            <RefreshCw className="w-4 h-4" />
            Tekshirish
          </button>
          <button type="button" onClick={syncLocalToSupabase} className="btn-gold text-xs">
            <Cloud className="w-4 h-4" />
            Supabase’ga sinxronlash
          </button>
        </div>
      </div>

      {/* Theme, Language & Demo Data Settings */}
      <div className="card-surface p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
              {t('settingsPage.appearanceData')}
            </h2>
            <p className="text-xs text-charcoal-500 mt-0.5">
              {t('settingsPage.appearanceDataSub')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'light' })}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
              settings.theme !== 'dark'
                ? 'bg-gold-400 text-charcoal-950 border-gold-400 shadow-gold'
                : 'bg-ivory-100 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
            }`}
          >
            <Sun className="w-4 h-4" />
            {t('settingsPage.warmIvory')}
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
              settings.theme === 'dark'
                ? 'bg-lavender-600 text-white border-lavender-600'
                : 'bg-ivory-100 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
            }`}
          >
            <Moon className="w-4 h-4" />
            {t('settingsPage.charcoalDark')}
          </button>
        </div>
      </div>
    </div>
  );
}


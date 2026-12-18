import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { AUTH_IMAGES } from '../../assets/images';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { validateRegisterForm } from '../../utils/validation';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M12 5.04c1.9 0 3.51.64 4.85 1.91l3.6-3.6C18.24 1.32 15.39 0 12 0 7.31 0 3.25 2.69 1.27 6.61l4.22 3.27C6.49 6.95 9.02 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.16-2 3.71-4.94 3.71-8.7z"
      />
      <path
        fill="#FBBC05"
        d="M5.49 14.12a7.17 7.17 0 0 1-.38-2.12c0-.74.13-1.45.38-2.12L1.27 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.22-3.27z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.08.72-2.45 1.16-4.22 1.16-2.98 0-5.51-1.91-6.51-4.84l-4.22 3.27C3.25 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

export default function Register() {
  const { register, loginWithGoogleDemo, authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRegisterForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    try {
      const createdUser = await register(form);
      navigate(createdUser?.isAdmin ? '/admin/dashboard' : '/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleGoogleRegister = async () => {
    try {
      await loginWithGoogleDemo();
      navigate('/admin/dashboard');
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <AuthLayout
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      heroImage={AUTH_IMAGES.registerHero}
      heroBadge={t('auth.registerHeroBadge')}
    >
      {serverError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" autoComplete="off" noValidate>
        {/* Full Name */}
        <div>
          <label className="label-text" htmlFor="reg-name">
            {t('auth.fullNameLabel')}
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="reg-name"
              type="text"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              placeholder="Chef Alexandra Sterling"
              className={`input-field pl-11 ${errors.fullName ? 'border-rose-400' : ''}`}
            />
          </div>
          {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="label-text" htmlFor="reg-email">
              {t('auth.emailLabel')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="you@restaurant.com"
                className={`input-field pl-11 ${errors.email ? 'border-rose-400' : ''}`}
              />
            </div>
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="label-text" htmlFor="reg-phone">
              {t('auth.phoneLabel')}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+1 (212) 555-0199"
                className={`input-field pl-11 ${errors.phone ? 'border-rose-400' : ''}`}
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="label-text" htmlFor="reg-password">
              {t('auth.passwordLabel')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Min 6 characters"
                className={`input-field pl-11 pr-10 ${errors.password ? 'border-rose-400' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="label-text" htmlFor="reg-confirm">
              {t('auth.confirmPasswordLabel')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                placeholder="Repeat password"
                className={`input-field pl-11 pr-10 ${
                  errors.confirmPassword ? 'border-rose-400' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        {/* Terms & Conditions */}
        <div>
          <label className="inline-flex items-start gap-2.5 text-xs text-charcoal-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) => handleChange('acceptTerms', e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-ivory-300 accent-gold-400"
            />
            <span>
              {t('auth.acceptTermsPrefix')}{' '}
              <span className="font-semibold text-charcoal-900 underline decoration-gold-400">
                {t('auth.termsLink')}
              </span>{' '}
              {t('auth.andPrivacy')}
            </span>
          </label>
          {errors.acceptTerms && <p className="text-xs text-rose-600 mt-1">{errors.acceptTerms}</p>}
        </div>

        {/* Yellow Create Account CTA */}
        <button
          type="submit"
          disabled={authLoading}
          className="btn-gold w-full py-3.5 text-sm font-bold mt-1"
        >
          {authLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('auth.creatingWorkspace')}
            </>
          ) : (
            t('auth.createAccountBtn')
          )}
        </button>

        {/* Divider */}
        <div className="relative py-1.5 flex items-center">
          <div className="flex-1 border-t border-ivory-300" />
          <span className="px-3 text-xs text-charcoal-400 font-medium">{t('auth.or')}</span>
          <div className="flex-1 border-t border-ivory-300" />
        </div>

        {/* Google Signup */}
        <button
          type="button"
          onClick={handleGoogleRegister}
          disabled={authLoading}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl border border-ivory-300 bg-white hover:bg-ivory-50 text-sm font-semibold text-charcoal-800 transition-all shadow-soft"
        >
          <GoogleIcon />
          {t('auth.signUpWithGoogle')}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-charcoal-500">
        {t('auth.alreadyHaveAccount')}{' '}
        <Link
          to="/login"
          className="font-bold text-charcoal-900 hover:text-lavender-600 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors"
        >
          {t('auth.signInLink')}
        </Link>
      </p>
    </AuthLayout>
  );
}


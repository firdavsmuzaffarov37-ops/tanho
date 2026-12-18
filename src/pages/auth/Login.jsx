import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { AUTH_IMAGES } from '../../assets/images';
import { DEMO_ADMIN_CREDENTIALS, useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { validateLoginForm } from '../../utils/validation';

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

export default function Login() {
  const { login, loginWithGoogleDemo, authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const isFormFilled = form.email.trim().length > 0 && form.password.trim().length > 0;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    try {
      const loggedUser = await login(form);
      navigate(loggedUser?.isAdmin ? '/admin/dashboard' : '/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogleDemo();
      navigate('/admin/dashboard');
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleForgotPassword = () => {
    setResetMessage(
      `${t('auth.resetSimulated')} ${form.email || DEMO_ADMIN_CREDENTIALS.email}.`
    );
  };

  return (
    <AuthLayout
      title={t('auth.loginTitle')}
      subtitle={t('auth.loginSubtitle')}
      heroImage={AUTH_IMAGES.loginHero}
      heroBadge={t('auth.loginHeroBadge')}
    >
      {serverError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {serverError}
        </div>
      )}

      {resetMessage && (
        <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{resetMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off" noValidate>
        {/* Email */}
        <div>
          <label className="label-text" htmlFor="user-contact-field">
            {t('auth.emailLabel')}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="user-contact-field"
              name="tanho_contact_no_autofill"
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck="false"
              data-lpignore="true"
              data-form-type="other"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="email@example.com"
              className={`input-field pl-11 ${
                errors.email ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : ''
              }`}
            />
          </div>
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="label-text" htmlFor="user-secret-field">
            {t('auth.passwordLabel')}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="user-secret-field"
              name="tanho_secret_no_autofill"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              data-lpignore="true"
              data-form-type="other"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder={t('auth.passwordPlaceholder')}
              className={`input-field pl-11 pr-11 ${
                errors.password ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15' : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal-600 cursor-pointer">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => handleChange('remember', e.target.checked)}
              className="w-4 h-4 rounded border-ivory-300 text-gold-500 focus:ring-gold-400 accent-gold-400"
            />
            {t('auth.rememberMe')}
          </label>
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs font-semibold text-lavender-600 hover:text-lavender-500 hover:underline"
          >
            {t('auth.forgotPassword')}
          </button>
        </div>

        {/* Sign In Button: light/muted until both email & password are typed, then bright yellow */}
        <button
          type="submit"
          disabled={!isFormFilled || authLoading}
          className={`w-full py-3.5 text-sm font-bold mt-2 inline-flex items-center justify-center gap-2 rounded-2xl transition-all duration-200 ${
            isFormFilled
              ? 'bg-gold-400 hover:bg-gold-500 active:scale-[0.99] text-charcoal-950 shadow-gold cursor-pointer'
              : 'bg-ivory-200/90 text-charcoal-400 border border-ivory-300/80 shadow-none cursor-not-allowed'
          }`}
        >
          {authLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('auth.signingIn')}
            </>
          ) : (
            <>
              {t('auth.signInBtn')}
              <Sparkles className="w-4 h-4" />
            </>
          )}
        </button>

        {/* Divider */}
        <div className="relative py-2 flex items-center">
          <div className="flex-1 border-t border-ivory-300" />
          <span className="px-3 text-xs text-charcoal-400 font-medium">
            {t('auth.orContinueWith')}
          </span>
          <div className="flex-1 border-t border-ivory-300" />
        </div>

        {/* Google Login Demo Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={authLoading}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl border border-ivory-300 bg-white hover:bg-ivory-50 text-sm font-semibold text-charcoal-800 transition-all shadow-soft"
        >
          <GoogleIcon />
          {t('auth.signInWithGoogle')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal-500">
        {t('auth.noAccount')}{' '}
        <Link
          to="/register"
          className="font-bold text-charcoal-900 hover:text-lavender-600 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors"
        >
          {t('auth.createAnAccountLink')}
        </Link>
      </p>
    </AuthLayout>
  );
}


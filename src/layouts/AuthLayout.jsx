import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Star, Utensils } from 'lucide-react';
import { AUTH_IMAGES, AVATAR_IMAGES } from '../assets/images';
import { AURELIA_LOGO } from '../assets/logo';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function AuthLayout({
  title,
  subtitle,
  heroImage = AUTH_IMAGES.registerHero,
  heroBadge,
  children,
}) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory-100 via-ivory-50 to-lavender-50/60 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-float border border-ivory-300/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[700px]">
        {/* LEFT SECTION: Form Container */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-white relative">
          {/* Brand Logo */}
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <img
                src={AURELIA_LOGO}
                alt="Tanho"
                className="w-11 h-11 rounded-2xl object-cover shadow-gold shrink-0"
              />
              <div>
                <span className="font-display text-xl font-bold text-charcoal-900 tracking-tight block leading-none">
                  Tanho
                </span>
                <span className="text-[11px] font-semibold tracking-wider uppercase text-charcoal-500">
                  {t('auth.culinarySuite')}
                </span>
              </div>
            </Link>

            <LanguageSwitcher />
          </div>

          {/* Heading + Form Body */}
          <div className="my-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-charcoal-500 mt-1.5">{subtitle}</p>

            <div className="mt-6">{children}</div>
          </div>

          {/* Subtle Footer */}
          <p className="text-[11px] text-charcoal-400 text-center lg:text-left">
            {t('auth.footer')}
          </p>
        </div>

        {/* RIGHT SECTION: Editorial Restaurant Photograph & Floating Cards */}
        <div className="lg:col-span-6 p-4 sm:p-5 bg-ivory-50/70 hidden lg:flex flex-col">
          <div className="relative flex-1 rounded-[1.75rem] overflow-hidden shadow-card group">
            <img
              src={heroImage}
              alt="Tanho executive chef and restaurant ambiance"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/25 to-charcoal-950/10" />

            {/* Top decorative status pill */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md shadow-float text-xs font-bold text-charcoal-900">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                {heroBadge || t('auth.registerHeroBadge')}
              </div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-charcoal-950/60 backdrop-blur-md text-gold-300 text-xs font-semibold border border-white/15">
                <Star className="w-3.5 h-3.5 fill-current" />
                4.9 Michelin Guide
              </div>
            </div>

            {/* Floating Reservation Card 1 */}
            <div className="absolute top-24 right-6 w-64 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-float border border-white/60 animate-float-slow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gold-100 text-gold-600 flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-lavender-600">
                    {t('auth.newReservation')}
                  </p>
                  <p className="text-sm font-bold text-charcoal-900 truncate">
                    Elena Rostova · 4 Guests
                  </p>
                  <p className="text-[11px] text-charcoal-500">
                    Table T-03 · Tonight, 7:30 PM
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Kitchen Ticket Card 2 */}
            <div className="absolute bottom-36 left-6 w-60 rounded-2xl bg-charcoal-950/80 backdrop-blur-md p-3.5 shadow-float border border-white/15 text-white animate-float-delayed">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold-300">
                  <Utensils className="w-3.5 h-3.5" />
                  {t('auth.kitchenPassLive')}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 font-semibold">
                  {t('auth.onTime')}
                </span>
              </div>
              <p className="text-xs font-semibold mt-1.5 text-ivory-100">
                2× Truffle Wagyu Burger · 1× Saffron Plov
              </p>
              <div className="mt-2.5 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-gold-400 to-lavender-400" />
              </div>
            </div>

            {/* Bottom Guest Social Proof & Brand Statement */}
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-float border border-white/60 flex items-center justify-between gap-4">
              <div>
                <p className="font-display text-base font-bold text-charcoal-900">
                  {t('auth.heroStatementTitle')}
                </p>
                <p className="text-xs text-charcoal-500 mt-0.5">
                  {t('auth.heroStatementSub')}
                </p>
              </div>
              <div className="flex items-center -space-x-2.5 shrink-0">
                {AVATAR_IMAGES.slice(0, 4).map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Guest avatar"
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
                  />
                ))}
                <span className="w-9 h-9 rounded-full bg-lavender-100 text-lavender-600 text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                  +48
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


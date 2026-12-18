import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

const TONE_STYLES = {
  lavender: {
    iconBg: 'bg-lavender-100 dark:bg-lavender-500/15',
    iconColor: 'text-lavender-600 dark:text-lavender-300',
  },
  gold: {
    iconBg: 'bg-gold-100 dark:bg-gold-500/15',
    iconColor: 'text-gold-600 dark:text-gold-300',
  },
  emerald: {
    iconBg: 'bg-emerald-100/90 dark:bg-emerald-500/15',
    iconColor: 'text-emerald-600 dark:text-emerald-300',
  },
  amber: {
    iconBg: 'bg-amber-100/90 dark:bg-amber-500/15',
    iconColor: 'text-amber-600 dark:text-amber-300',
  },
  rose: {
    iconBg: 'bg-rose-100/90 dark:bg-rose-500/15',
    iconColor: 'text-rose-600 dark:text-rose-300',
  },
  sky: {
    iconBg: 'bg-sky-100/90 dark:bg-sky-500/15',
    iconColor: 'text-sky-600 dark:text-sky-300',
  },
};

export default function StatCard({
  title,
  value,
  change = '+12.4%',
  comparison = 'vs last 30 days',
  positive = true,
  icon: Icon,
  tone = 'lavender',
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.lavender;

  return (
    <div className="card-surface p-5 hover:shadow-card hover:-translate-y-0.5 group flex flex-col justify-between h-full min-w-0">
      <div className="flex items-center gap-4 min-w-0">
        {Icon && (
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${styles.iconBg} ${styles.iconColor}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-charcoal-500 dark:text-ivory-300/70 truncate">
            {title}
          </p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50 tracking-tight mt-0.5 whitespace-nowrap truncate">
            {value}
          </h3>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-ivory-200/80 dark:border-white/5 flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
            positive
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
          }`}
        >
          {positive ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          {change}
        </span>
        <span className="text-charcoal-500 dark:text-ivory-300/60 truncate">{comparison}</span>
      </div>
    </div>
  );
}


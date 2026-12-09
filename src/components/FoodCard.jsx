import React from 'react';
import { Clock, Edit3, Flame, Star, Trash2 } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE } from '../assets/images';
import { useLanguage } from '../context/LanguageContext';

export default function FoodCard({
  item,
  currency = 'UZS',
  onEdit,
  onDelete,
  onToggleAvailability,
  onToggleFeatured,
}) {
  const { t, tCategory, tDish, tPrepTime, formatPrice } = useLanguage();
  const dishText = tDish(item);

  return (
    <div className="card-surface overflow-hidden group hover:shadow-card hover:-translate-y-1 flex flex-col">
      <div className="relative h-48 overflow-hidden bg-ivory-100 dark:bg-white/5">
        <img
          src={item.image || FALLBACK_FOOD_IMAGE}
          alt={dishText.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_FOOD_IMAGE;
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 dark:bg-charcoal-900/90 text-charcoal-900 dark:text-ivory-50 shadow-sm">
            {tCategory(item.category)}
          </span>
          <button
            type="button"
            onClick={() => onToggleFeatured?.(item)}
            title={item.featured ? 'Remove from featured' : 'Mark as featured'}
            className={`p-1.5 rounded-full backdrop-blur-md transition-all ${
              item.featured
                ? 'bg-gold-400 text-charcoal-950 shadow-gold'
                : 'bg-charcoal-950/40 text-white hover:bg-charcoal-950/65'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom availability & prep time */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              item.available
                ? 'bg-emerald-500/90 text-white'
                : 'bg-charcoal-900/85 text-ivory-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.available ? 'bg-white' : 'bg-rose-400'
              }`}
            />
            {item.available ? t('menuPage.inStockDish') : t('menuPage.soldOut')}
          </span>

          {item.prepTime && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium bg-charcoal-950/55 text-white backdrop-blur-sm">
              <Clock className="w-3 h-3" />
              {tPrepTime(item.prepTime)}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold text-charcoal-900 dark:text-ivory-50 text-base leading-snug line-clamp-1">
            {dishText.name}
          </h4>
        </div>
        <p className="text-xs text-charcoal-500 dark:text-ivory-300/70 mt-1.5 line-clamp-2 leading-relaxed flex-1">
          {dishText.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-ivory-200/80 dark:border-white/10 flex items-center justify-between gap-2">
          <div>
            <span className="text-base font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
              {formatPrice(item.price, currency)}
            </span>
            {item.ordersCount > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-charcoal-500 dark:text-ivory-300/60">
                <Flame className="w-3 h-3 text-gold-500" />
                {item.ordersCount} {t('common.orders')}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleAvailability?.(item)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                item.available
                  ? 'bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 dark:hover:bg-white/10 text-charcoal-700 dark:text-ivory-200'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {item.available ? t('menuPage.disable') : t('menuPage.enable')}
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(item)}
              className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600 dark:text-lavender-300 transition-colors"
              title={t('common.edit')}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(item)}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 transition-colors"
              title={t('common.delete')}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

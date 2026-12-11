import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FALLBACK_FOOD_IMAGE } from '../assets/images';
import { useLanguage } from '../context/LanguageContext';
import { useRestaurant } from '../context/RestaurantContext';
import { SITE_TRANSLATIONS } from '../utils/siteTranslations';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onClearCart,
  guestProfile,
}) {
  const { language, tStatus, tDishNameById, tZone, formatPrice } = useLanguage();
  const { tables, settings, addOrder } = useRestaurant();
  const st = SITE_TRANSLATIONS[language] || SITE_TRANSLATIONS.uz;
  const currency = settings.currency || 'UZS';

  const [customerName, setCustomerName] = useState(guestProfile?.name || '');
  const [phone, setPhone] = useState(guestProfile?.phone || '');
  const [orderType, setOrderType] = useState('Delivery');
  const [tableNumber, setTableNumber] = useState(
    tables.find((tb) => tb.status === 'Available')?.number || tables[0]?.number || 'T-01'
  );
  const [notes, setNotes] = useState(guestProfile?.address || '');
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (guestProfile?.name && !customerName) setCustomerName(guestProfile.name);
    if (guestProfile?.phone && !phone) setPhone(guestProfile.phone);
    if (guestProfile?.address && !notes) setNotes(guestProfile.address);
  }, [guestProfile, isOpen]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError(st.cart.errName);
      return;
    }
    const created = addOrder({
      customerName: customerName.trim(),
      tableNumber: orderType === 'Dine-In' ? tableNumber : orderType,
      orderType,
      paymentStatus: 'Unpaid',
      status: 'Pending',
      items: cart.map((c) => ({
        menuId: c.menuId,
        name: c.name,
        price: c.price,
        qty: c.qty,
      })),
      notes: [phone.trim() ? `Tel: ${phone.trim()}` : '', notes.trim()]
        .filter(Boolean)
        .join(' · '),
    });
    setPlacedOrder(created);
    onClearCart();
    setError('');
  };

  const handleCloseAll = () => {
    setPlacedOrder(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-charcoal-950/55 backdrop-blur-sm"
        onClick={handleCloseAll}
      />

      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#191715] h-full shadow-float flex flex-col border-l border-ivory-300/80 dark:border-white/10">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-ivory-200 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gold-100 text-charcoal-950 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-charcoal-900 dark:text-ivory-50">
                {st.cart.title}
              </h3>
              <p className="text-xs text-charcoal-500">
                {cart.reduce((s, i) => s + i.qty, 0)} · {formatPrice(subtotal, currency)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseAll}
            className="p-2 rounded-xl text-charcoal-500 hover:bg-ivory-100 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {placedOrder ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-extrabold text-charcoal-900 dark:text-ivory-50">
                {st.cart.successTitle}
              </h4>
              <p className="text-sm text-charcoal-500 max-w-xs mx-auto">
                {st.cart.successDesc}
              </p>
              <div className="inline-block px-5 py-3 rounded-2xl bg-ivory-100 dark:bg-white/5 border border-ivory-300 dark:border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
                  {st.cart.orderCode}
                </p>
                <p className="text-xl font-extrabold text-lavender-600 dark:text-lavender-300 mt-0.5">
                  {placedOrder.id}
                </p>
                <p className="text-xs font-bold text-charcoal-800 dark:text-ivory-100 mt-1">
                  {formatPrice(placedOrder.total, currency)}
                </p>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleCloseAll}
                  className="btn-gold w-full text-sm"
                >
                  {st.cart.continueBrowsing}
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-ivory-100 dark:bg-white/5 text-charcoal-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                {st.cart.empty}
              </h4>
              <p className="text-xs text-charcoal-500 max-w-xs mx-auto">
                {st.cart.emptySub}
              </p>
              <button
                type="button"
                onClick={handleCloseAll}
                className="btn-gold text-xs mt-2"
              >
                {st.cart.browseMenu}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.menuId}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10"
                  >
                    <img
                      src={item.image || FALLBACK_FOOD_IMAGE}
                      alt={tDishNameById(item.menuId, item.name)}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100 truncate">
                        {tDishNameById(item.menuId, item.name)}
                      </p>
                      <p className="text-xs font-extrabold text-lavender-600 dark:text-lavender-300 mt-0.5">
                        {formatPrice(item.price * item.qty, currency)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.menuId, -1)}
                          className="w-6 h-6 rounded-lg bg-white dark:bg-white/10 border border-ivory-300 dark:border-white/10 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.menuId, 1)}
                          className="w-6 h-6 rounded-lg bg-gold-400 text-charcoal-950 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.menuId, -item.qty)}
                          className="ml-auto text-rose-500 hover:text-rose-700 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form id="public-checkout-form" onSubmit={handleCheckout} className="space-y-3.5">
                {error && (
                  <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
                    {error}
                  </div>
                )}

                <div>
                  <label className="label-text">{st.cart.customerName}</label>
                  <input
                    type="text"
                    className="input-field"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={st.cart.customerName}
                    required
                  />
                </div>

                <div>
                  <label className="label-text">{st.cart.phone}</label>
                  <input
                    type="tel"
                    className="input-field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 (90) 123-45-67"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['Delivery', 'Takeaway', 'Dine-In'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                        orderType === type
                          ? 'bg-charcoal-900 text-white border-charcoal-900 dark:bg-gold-400 dark:text-charcoal-950'
                          : 'bg-ivory-50 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
                      }`}
                    >
                      {tStatus(type)}
                    </button>
                  ))}
                </div>

                {orderType === 'Dine-In' && (
                  <div>
                    <label className="label-text">{st.cart.selectTable}</label>
                    <select
                      className="input-field"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                    >
                      {tables.map((tb) => (
                        <option key={tb.id} value={tb.number}>
                          {tb.number} · {tZone(tb.location)} ({tb.capacity})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="label-text">{st.cart.notes}</label>
                  <textarea
                    rows={2}
                    className="input-field"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={st.cart.notesPlaceholder}
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {!placedOrder && cart.length > 0 && (
          <div className="p-6 border-t border-ivory-200 dark:border-white/10 bg-ivory-50/80 dark:bg-white/[0.02] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-charcoal-600 dark:text-ivory-300">
                {st.cart.subtotal}
              </span>
              <span className="text-xl font-extrabold text-charcoal-900 dark:text-ivory-50">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            <button
              type="submit"
              form="public-checkout-form"
              className="btn-gold w-full py-3.5 text-sm font-bold"
            >
              {st.cart.checkoutBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


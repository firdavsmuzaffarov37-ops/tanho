import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Modal, { ToastContainer } from '../components/Modal';
import { useLanguage } from '../context/LanguageContext';
import { useRestaurant } from '../context/RestaurantContext';
import { FALLBACK_FOOD_IMAGE } from '../assets/images';

function QuickOrderModal() {
  const { t, tStatus, tCategory, tDish, tDishNameById, tZone, formatPrice } = useLanguage();
  const {
    isQuickOrderOpen,
    setIsQuickOrderOpen,
    menu,
    tables,
    customers,
    addOrder,
    settings,
  } = useRestaurant();

  const [customerName, setCustomerName] = useState(customers[0]?.name || 'Walk-in Guest');
  const [tableNumber, setTableNumber] = useState(tables[0]?.number || 'T-01');
  const [orderType, setOrderType] = useState('Dine-In');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [notes, setNotes] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [error, setError] = useState('');

  const availableMenu = menu.filter((m) => m.available);

  const addDishToOrder = (dish) => {
    setError('');
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.menuId === dish.id);
      if (exists) {
        return prev.map((i) => (i.menuId === dish.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        { menuId: dish.id, name: dish.name, price: dish.price, image: dish.image, qty: 1 },
      ];
    });
  };

  const updateQty = (menuId, delta) => {
    setSelectedItems((prev) =>
      prev
        .map((i) => (i.menuId === menuId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const orderTotal = selectedItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError(t('quickOrder.errCustomer'));
      return;
    }
    if (selectedItems.length === 0) {
      setError(t('quickOrder.errItems'));
      return;
    }
    addOrder({
      customerName: customerName.trim(),
      tableNumber: orderType === 'Dine-In' ? tableNumber : orderType,
      orderType,
      paymentStatus,
      status: 'Pending',
      items: selectedItems,
      notes,
    });
    setSelectedItems([]);
    setNotes('');
    setError('');
    setIsQuickOrderOpen(false);
  };

  return (
    <Modal
      isOpen={isQuickOrderOpen}
      onClose={() => setIsQuickOrderOpen(false)}
      title={t('quickOrder.title')}
      subtitle={t('quickOrder.subtitle')}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text">{t('quickOrder.customerName')}</label>
            <input
              list="quick-order-customers"
              className="input-field"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t('quickOrder.customerName')}
            />
            <datalist id="quick-order-customers">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="label-text">{t('quickOrder.orderType')}</label>
            <select
              className="input-field"
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
            >
              <option value="Dine-In">{tStatus('Dine-In')}</option>
              <option value="Takeaway">{tStatus('Takeaway')}</option>
              <option value="Delivery">{tStatus('Delivery')}</option>
            </select>
          </div>
          <div>
            <label className="label-text">
              {orderType === 'Dine-In'
                ? t('quickOrder.diningTable')
                : t('quickOrder.fulfillmentChannel')}
            </label>
            {orderType === 'Dine-In' ? (
              <select
                className="input-field"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
              >
                {tables.map((tItem) => (
                  <option key={tItem.id} value={tItem.number}>
                    {tItem.number} ({tZone(tItem.location)} · {tItem.capacity} {t('common.seats')})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                readOnly
                className="input-field opacity-80 cursor-default"
                value={
                  orderType === 'Delivery'
                    ? t('quickOrder.courierDispatch')
                    : t('quickOrder.counterPickup')
                }
              />
            )}
          </div>
        </div>

        {/* Dish Picker */}
        <div>
          <label className="label-text">{t('quickOrder.selectDishes')}</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {availableMenu.map((dish) => {
              const dishText = tDish(dish);
              const existing = selectedItems.find((i) => i.menuId === dish.id);
              return (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => addDishToOrder(dish)}
                  className={`group flex items-center justify-between gap-3 p-2.5 rounded-2xl border text-left transition-all ${
                    existing
                      ? 'border-gold-400 bg-gold-50/60 dark:bg-gold-500/10'
                      : 'border-ivory-300/80 dark:border-white/10 hover:border-gold-400 bg-ivory-50/70 dark:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-ivory-200 dark:bg-white/10 shrink-0 shadow-sm">
                      <img
                        src={dish.image || FALLBACK_FOOD_IMAGE}
                        alt={dishText.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                        }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {existing && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-bl-lg bg-gold-400 text-charcoal-950 text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                          {existing.qty}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100 truncate">
                        {dishText.name}
                      </p>
                      <p className="text-[11px] text-charcoal-500 truncate mt-0.5">
                        {tCategory(dish.category)} · {formatPrice(dish.price, settings.currency)}
                      </p>
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded-xl bg-gold-100 group-hover:bg-gold-400 text-charcoal-900 flex items-center justify-center shrink-0 transition-colors">
                    <Plus className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Items */}
        <div className="rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600 dark:text-ivory-300 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-lavender-600" />
              {t('quickOrder.orderSummary')} ({selectedItems.reduce((s, i) => s + i.qty, 0)}{' '}
              {t('common.items')})
            </span>
            <span className="text-base font-extrabold text-charcoal-900 dark:text-ivory-50">
              {formatPrice(orderTotal, settings.currency)}
            </span>
          </div>

          {selectedItems.length === 0 ? (
            <p className="text-xs text-charcoal-500 text-center py-3">
              {t('quickOrder.emptyHint')}
            </p>
          ) : (
            <div className="space-y-2">
              {selectedItems.map((item) => {
                const matchedDish = menu.find((m) => m.id === item.menuId);
                const thumb = item.image || matchedDish?.image || FALLBACK_FOOD_IMAGE;
                return (
                  <div
                    key={item.menuId}
                    className="flex items-center justify-between gap-2.5 text-xs bg-white dark:bg-[#1E1C1A] px-3 py-2 rounded-xl border border-ivory-200 dark:border-white/10"
                  >
                    <img
                      src={thumb}
                      alt={tDishNameById(item.menuId, item.name)}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-8 h-8 rounded-lg object-cover shrink-0"
                    />
                    <span className="font-semibold text-charcoal-800 dark:text-ivory-100 truncate flex-1">
                      {tDishNameById(item.menuId, item.name)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuId, -1)}
                        className="w-6 h-6 rounded-lg bg-ivory-100 dark:bg-white/10 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuId, 1)}
                        className="w-6 h-6 rounded-lg bg-gold-100 text-charcoal-900 flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-bold min-w-[90px] text-right whitespace-nowrap">
                      {formatPrice(item.price * item.qty, settings.currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.menuId, -item.qty)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text">{t('quickOrder.paymentStatus')}</label>
            <select
              className="input-field"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
            >
              <option value="Paid">{tStatus('Paid')}</option>
              <option value="Unpaid">{tStatus('Unpaid')}</option>
            </select>
          </div>
          <div>
            <label className="label-text">{t('quickOrder.kitchenNotes')}</label>
            <input
              type="text"
              className="input-field"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('quickOrder.kitchenNotesPlaceholder')}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setIsQuickOrderOpen(false)}
            className="btn-secondary text-sm"
          >
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-gold text-sm">
            {t('quickOrder.submitBtn')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toasts, dismissToast } = useRestaurant();

  return (
    <div className="min-h-screen flex bg-ivory-100 dark:bg-[#141312]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <QuickOrderModal />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}


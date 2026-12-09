import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  Eye,
  Filter,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Paid', 'Unpaid', 'Refunded'];

const STATUS_BADGES = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  Preparing: 'bg-lavender-100 text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300',
  Ready: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const PAYMENT_BADGES = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300',
  Unpaid: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300',
  Refunded: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300',
};

export default function Orders() {
  const { t, tStatus, tDishNameById, tZone, formatPrice } = useLanguage();
  const {
    orders,
    tables,
    settings,
    globalSearch,
    updateOrder,
    deleteOrder,
    setIsQuickOrderOpen,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [viewOrder, setViewOrder] = useState(null);
  const [editOrder, setEditOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = settings.currency || 'UZS';

  const filteredOrders = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return orders.filter((o) => {
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.tableNumber.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchesDate = !dateFilter || o.date === dateFilter;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, search, globalSearch, statusFilter, dateFilter]);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editOrder) return;
    updateOrder(editOrder.id, {
      customerName: editOrder.customerName,
      tableNumber: editOrder.tableNumber,
      orderType: editOrder.orderType,
      status: editOrder.status,
      paymentStatus: editOrder.paymentStatus,
      notes: editOrder.notes,
    });
    setEditOrder(null);
  };

  const columns = [
    {
      key: 'id',
      label: t('dashboard.orderId'),
      render: (row) => (
        <div>
          <span className="font-bold text-lavender-600 dark:text-lavender-300">{row.id}</span>
          <p className="text-[11px] text-charcoal-400">{tStatus(row.orderType)}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: t('dashboard.customer'),
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <img
            src={row.customerAvatar}
            alt={row.customerName}
            className="w-8 h-8 rounded-full object-cover"
          />
          <div>
            <p className="font-semibold text-charcoal-900 dark:text-ivory-100">{row.customerName}</p>
            <p className="text-[11px] text-charcoal-500">{row.tableNumber}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      label: t('ordersPage.dishes'),
      render: (row) => (
        <div className="max-w-[220px]">
          <p className="text-xs font-medium truncate">
            {row.items.map((i) => `${i.qty}× ${tDishNameById(i.menuId, i.name)}`).join(', ')}
          </p>
          <p className="text-[11px] text-charcoal-400">
            {row.items.reduce((s, i) => s + i.qty, 0)} {t('common.items')}
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      label: t('common.total'),
      render: (row) => (
        <span className="font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
          {formatPrice(row.total, currency)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: t('dashboard.payment'),
      render: (row) => (
        <select
          value={row.paymentStatus}
          onChange={(e) => updateOrder(row.id, { paymentStatus: e.target.value })}
          className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer focus:outline-none ${
            PAYMENT_BADGES[row.paymentStatus] || ''
          }`}
        >
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p} className="bg-white text-charcoal-900">
              {tStatus(p)}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      label: t('dashboard.orderStatus'),
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => updateOrder(row.id, { status: e.target.value })}
          className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer focus:outline-none ${
            STATUS_BADGES[row.status] || ''
          }`}
        >
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st} className="bg-white text-charcoal-900">
              {tStatus(st)}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'date',
      label: t('common.date'),
      render: (row) => (
        <span className="text-xs text-charcoal-500 whitespace-nowrap">
          {row.date} <br /> {row.time}
        </span>
      ),
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewOrder(row)}
            className="p-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 text-charcoal-700 dark:text-ivory-200"
            title="View details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditOrder({ ...row })}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600 dark:text-lavender-300"
            title="Edit order"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300"
            title="Delete order"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('ordersPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">{t('ordersPage.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsQuickOrderOpen(true)}
          className="btn-gold text-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('ordersPage.newOrder')}
        </button>
      </div>

      {/* Status Quick Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...ORDER_STATUSES].map((st) => {
          const count =
            st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all border ${
                statusFilter === st
                  ? 'bg-charcoal-900 text-white border-charcoal-900 dark:bg-gold-400 dark:text-charcoal-950 dark:border-gold-400 shadow-sm'
                  : 'bg-white dark:bg-[#1E1C1A] text-charcoal-600 dark:text-ivory-200 border-ivory-300/80 dark:border-white/10 hover:border-gold-400'
              }`}
            >
              {st === 'All' ? t('common.all') : tStatus(st)}{' '}
              <span className="opacity-70 ml-1">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Date Filters */}
      <div className="card-surface p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('ordersPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <div className="relative sm:w-52">
          <Calendar className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        {(search || statusFilter !== 'All' || dateFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setDateFilter('');
            }}
            className="btn-secondary text-xs"
          >
            <Filter className="w-3.5 h-3.5" />
            {t('common.reset')}
          </button>
        )}
      </div>

      {/* Orders Table */}
      <DataTable
        columns={columns}
        data={filteredOrders}
        emptyTitle={t('ordersPage.emptyTitle')}
        emptyDescription={t('ordersPage.emptyDesc')}
        emptyAction={
          <button type="button" onClick={() => setIsQuickOrderOpen(true)} className="btn-gold text-sm">
            <Plus className="w-4 h-4" />
            {t('ordersPage.createOrder')}
          </button>
        }
      />

      {/* View Order Details Modal */}
      <Modal
        isOpen={Boolean(viewOrder)}
        onClose={() => setViewOrder(null)}
        title={`${t('ordersPage.orderDetails')} · ${viewOrder?.id || ''}`}
        subtitle={`${viewOrder?.date || ''} · ${viewOrder?.time || ''} · ${tStatus(viewOrder?.orderType)}`}
      >
        {viewOrder && (
          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={viewOrder.customerAvatar}
                  alt={viewOrder.customerName}
                  className="w-11 h-11 rounded-full object-cover"
                />
                <div>
                  <p className="font-bold text-charcoal-900 dark:text-ivory-50">
                    {viewOrder.customerName}
                  </p>
                  <p className="text-xs text-charcoal-500">{viewOrder.tableNumber}</p>
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    STATUS_BADGES[viewOrder.status]
                  }`}
                >
                  {tStatus(viewOrder.status)}
                </span>
                <p className="text-xs text-charcoal-500 mt-1">
                  {t('dashboard.payment')}: <strong>{tStatus(viewOrder.paymentStatus)}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-500">
                {t('ordersPage.orderedItems')}
              </h4>
              {viewOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-ivory-50/70 dark:bg-white/[0.02] border border-ivory-200/70 dark:border-white/5 text-sm"
                >
                  <span>
                    <strong className="text-lavender-600">{item.qty}×</strong>{' '}
                    {tDishNameById(item.menuId, item.name)}
                  </span>
                  <span className="font-bold whitespace-nowrap">
                    {formatPrice(item.price * item.qty, currency)}
                  </span>
                </div>
              ))}
            </div>

            {viewOrder.notes && (
              <div className="p-3.5 rounded-2xl bg-gold-50 dark:bg-gold-500/10 border border-gold-200/80 text-xs text-charcoal-800 dark:text-gold-200">
                <strong>{t('quickOrder.kitchenNotes')}:</strong> {viewOrder.notes}
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-ivory-200 dark:border-white/10">
              <span className="text-sm font-semibold text-charcoal-500">
                {t('ordersPage.grandTotal')}
              </span>
              <span className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
                {formatPrice(viewOrder.total, currency)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Order Modal */}
      <Modal
        isOpen={Boolean(editOrder)}
        onClose={() => setEditOrder(null)}
        title={`${t('ordersPage.editOrder')} ${editOrder?.id || ''}`}
        subtitle={t('ordersPage.editOrderSub')}
      >
        {editOrder && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">{t('quickOrder.customerName')}</label>
                <input
                  type="text"
                  className="input-field"
                  value={editOrder.customerName}
                  onChange={(e) =>
                    setEditOrder((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="label-text">{t('quickOrder.diningTable')}</label>
                <select
                  className="input-field"
                  value={editOrder.tableNumber}
                  onChange={(e) =>
                    setEditOrder((prev) => ({ ...prev, tableNumber: e.target.value }))
                  }
                >
                  {tables.map((tblItem) => (
                    <option key={tblItem.id} value={tblItem.number}>
                      {tblItem.number} ({tZone(tblItem.location)})
                    </option>
                  ))}
                  <option value="Delivery">{tStatus('Delivery')}</option>
                  <option value="Takeaway">{tStatus('Takeaway')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">{t('dashboard.orderStatus')}</label>
                <select
                  className="input-field"
                  value={editOrder.status}
                  onChange={(e) => setEditOrder((prev) => ({ ...prev, status: e.target.value }))}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {tStatus(s)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">{t('quickOrder.paymentStatus')}</label>
                <select
                  className="input-field"
                  value={editOrder.paymentStatus}
                  onChange={(e) =>
                    setEditOrder((prev) => ({ ...prev, paymentStatus: e.target.value }))
                  }
                >
                  {PAYMENT_STATUSES.map((p) => (
                    <option key={p} value={p}>
                      {tStatus(p)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">{t('ordersPage.specialNotes')}</label>
              <textarea
                rows={3}
                className="input-field"
                value={editOrder.notes || ''}
                onChange={(e) => setEditOrder((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditOrder(null)} className="btn-secondary">
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn-gold">
                {t('common.saveChanges')}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteOrder(deleteTarget.id)}
        title={t('ordersPage.deleteTitle')}
        message={`${t('ordersPage.deleteMsg')} (${deleteTarget?.id})`}
      />
    </div>
  );
}


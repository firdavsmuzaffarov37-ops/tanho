import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const STATUS_BADGES = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  Cancelled: 'bg-ivory-200 text-charcoal-600 dark:bg-white/10 dark:text-ivory-300',
};

const EMPTY_FORM = {
  customerName: '',
  phone: '',
  email: '',
  date: '2026-12-08',
  time: '19:30',
  guests: '4',
  tableNumber: 'T-01',
  specialRequests: '',
  status: 'Pending',
};

export default function Reservations() {
  const { t, tStatus } = useLanguage();
  const {
    reservations,
    tables,
    globalSearch,
    addReservation,
    updateReservation,
    deleteReservation,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return reservations.filter((r) => {
      const matchSearch =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.tableNumber.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [reservations, search, globalSearch, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, tableNumber: tables[0]?.number || 'T-01' });
    setModalOpen(true);
  };

  const openEdit = (res) => {
    setEditingId(res.id);
    setForm({
      customerName: res.customerName,
      phone: res.phone,
      email: res.email,
      date: res.date,
      time: res.time,
      guests: String(res.guests),
      tableNumber: res.tableNumber,
      specialRequests: res.specialRequests || '',
      status: res.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) return;
    if (editingId) {
      updateReservation(editingId, form);
    } else {
      addReservation(form);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'id',
      label: t('reservationsPage.booking'),
      render: (row) => (
        <div>
          <span className="font-bold text-lavender-600 dark:text-lavender-300">{row.id}</span>
          <p className="text-[11px] text-charcoal-500">{row.tableNumber}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: t('reservationsPage.guestDetails'),
      render: (row) => (
        <div>
          <p className="font-bold text-charcoal-900 dark:text-ivory-100">{row.customerName}</p>
          <p className="text-xs text-charcoal-500">
            {row.phone} · {row.email}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      label: t('reservationsPage.dateTime'),
      render: (row) => (
        <div className="text-xs font-semibold">
          <p className="flex items-center gap-1.5 text-charcoal-800 dark:text-ivory-100">
            <CalendarCheck className="w-3.5 h-3.5 text-lavender-600" />
            {row.date}
          </p>
          <p className="flex items-center gap-1.5 text-charcoal-500 mt-0.5">
            <Clock className="w-3.5 h-3.5" />
            {row.time}
          </p>
        </div>
      ),
    },
    {
      key: 'guests',
      label: t('common.guests'),
      render: (row) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory-100 dark:bg-white/10 text-xs font-bold">
          <Users className="w-3.5 h-3.5 text-gold-600" />
          {row.guests}
        </span>
      ),
    },
    {
      key: 'specialRequests',
      label: t('reservationsPage.specialRequests'),
      render: (row) => (
        <span className="text-xs text-charcoal-600 dark:text-ivory-300 max-w-[200px] block truncate">
          {row.specialRequests || t('reservationsPage.none')}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('common.status'),
      render: (row) => (
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
            STATUS_BADGES[row.status] || STATUS_BADGES.Pending
          }`}
        >
          {tStatus(row.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          {row.status !== 'Approved' && (
            <button
              type="button"
              onClick={() => updateReservation(row.id, { status: 'Approved' })}
              className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600"
              title="Approve reservation"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          {row.status === 'Pending' && (
            <button
              type="button"
              onClick={() => updateReservation(row.id, { status: 'Rejected' })}
              className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 text-amber-600"
              title="Reject reservation"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600"
            title="Edit reservation"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600"
            title="Delete reservation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('reservationsPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">{t('reservationsPage.subtitle')}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('reservationsPage.newReservation')}
        </button>
      </div>

      <div className="card-surface p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('reservationsPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                statusFilter === st
                  ? 'bg-charcoal-900 text-white border-charcoal-900 dark:bg-gold-400 dark:text-charcoal-950'
                  : 'bg-ivory-50 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
              }`}
            >
              {st === 'All' ? t('common.all') : tStatus(st)}
            </button>
          ))}
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('reservationsPage.editTitle') : t('reservationsPage.createTitle')}
        subtitle={t('reservationsPage.modalSub')}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">{t('quickOrder.customerName')}</label>
              <input
                type="text"
                className="input-field"
                value={form.customerName}
                onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('auth.phoneLabel')}</label>
              <input
                type="tel"
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+1 (212) 555-0148"
                required
              />
            </div>
            <div>
              <label className="label-text">{t('auth.emailLabel')}</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="guest@example.com"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="label-text">{t('common.date')}</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('common.time')}</label>
              <input
                type="time"
                className="input-field"
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('common.guests')}</label>
              <input
                type="number"
                min="1"
                max="30"
                className="input-field"
                value={form.guests}
                onChange={(e) => setForm((p) => ({ ...p, guests: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('tablesPage.tableNumber')}</label>
              <select
                className="input-field"
                value={form.tableNumber}
                onChange={(e) => setForm((p) => ({ ...p, tableNumber: e.target.value }))}
              >
                {tables.map((tblItem) => (
                  <option key={tblItem.id} value={tblItem.number}>
                    {tblItem.number} ({tblItem.capacity} {t('common.seats')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label-text">{t('reservationsPage.specialRequests')}</label>
              <input
                type="text"
                className="input-field"
                value={form.specialRequests}
                onChange={(e) => setForm((p) => ({ ...p, specialRequests: e.target.value }))}
              />
            </div>
            <div>
              <label className="label-text">{t('common.status')}</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="Pending">{tStatus('Pending')}</option>
                <option value="Approved">{tStatus('Approved')}</option>
                <option value="Rejected">{tStatus('Rejected')}</option>
                <option value="Cancelled">{tStatus('Cancelled')}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('reservationsPage.saveBtn') : t('reservationsPage.bookBtn')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteReservation(deleteTarget.id)}
        title={t('reservationsPage.deleteTitle')}
        message={`${deleteTarget?.id} · ${deleteTarget?.customerName}`}
      />
    </div>
  );
}


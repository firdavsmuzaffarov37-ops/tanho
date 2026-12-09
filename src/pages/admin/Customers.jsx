import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Edit3,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const TIER_STYLES = {
  VIP: 'bg-gold-100 text-charcoal-950 border border-gold-300 dark:bg-gold-500/20 dark:text-gold-300',
  Gold: 'bg-lavender-100 text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300',
  Regular: 'bg-ivory-200 text-charcoal-700 dark:bg-white/10 dark:text-ivory-200',
};

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  tier: 'Regular',
  favoriteDish: '',
  notes: '',
};

export default function Customers() {
  const { t, tStatus, tDishNameById, formatPrice } = useLanguage();
  const {
    customers,
    orders,
    settings,
    globalSearch,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [profileCustomer, setProfileCustomer] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = settings.currency || 'UZS';

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return customers.filter((c) => {
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q);
      const matchTier = tierFilter === 'All' || c.tier === tierFilter;
      return matchSearch && matchTier;
    });
  }, [customers, search, globalSearch, tierFilter]);

  const customerOrderHistory = useMemo(() => {
    if (!profileCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === profileCustomer.id ||
        o.customerName.toLowerCase() === profileCustomer.name.toLowerCase()
    );
  }, [orders, profileCustomer]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cust) => {
    setEditingId(cust.id);
    setForm({
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      tier: cust.tier || 'Regular',
      favoriteDish: cust.favoriteDish || '',
      notes: cust.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCustomer(editingId, form);
    } else {
      addCustomer(form);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'name',
      label: t('dashboard.customer'),
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.avatar}
            alt={row.name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-ivory-200 dark:ring-white/10"
          />
          <div>
            <p className="font-bold text-charcoal-900 dark:text-ivory-100">{row.name}</p>
            <p className="text-xs text-charcoal-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: t('customersPage.contact'),
      render: (row) => <span className="text-xs font-medium">{row.phone}</span>,
    },
    {
      key: 'tier',
      label: t('customersPage.membership'),
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
            TIER_STYLES[row.tier] || TIER_STYLES.Regular
          }`}
        >
          <Award className="w-3 h-3" />
          {tStatus(row.tier)}
        </span>
      ),
    },
    {
      key: 'totalOrders',
      label: t('nav.orders'),
      render: (row) => <span className="font-bold">{row.totalOrders}</span>,
    },
    {
      key: 'totalSpent',
      label: t('customersPage.totalSpending'),
      render: (row) => (
        <span className="font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
          {formatPrice(row.totalSpent, currency)}
        </span>
      ),
    },
    {
      key: 'registeredAt',
      label: t('customersPage.registered'),
      render: (row) => <span className="text-xs text-charcoal-500">{row.registeredAt}</span>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setProfileCustomer(row)}
            className="p-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 text-charcoal-700 dark:text-ivory-200"
            title="View guest profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600"
            title="Edit customer"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600"
            title="Delete customer"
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
            {t('customersPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">
            {customers.length} {t('customersPage.guestsLabel')}{' '}
            <strong>
              {formatPrice(
                customers.reduce((s, c) => s + Number(c.totalSpent || 0), 0),
                currency
              )}
            </strong>
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('customersPage.addCustomer')}
        </button>
      </div>

      <div className="card-surface p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('customersPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'VIP', 'Gold', 'Regular'].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                tierFilter === tier
                  ? 'bg-charcoal-900 text-white border-charcoal-900 dark:bg-gold-400 dark:text-charcoal-950'
                  : 'bg-ivory-50 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 border-ivory-300 dark:border-white/10'
              }`}
            >
              {tier === 'All' ? t('common.all') : tStatus(tier)}
            </button>
          ))}
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      {/* Customer Profile Modal */}
      <Modal
        isOpen={Boolean(profileCustomer)}
        onClose={() => setProfileCustomer(null)}
        title={t('customersPage.profileTitle')}
        subtitle={`${t('customersPage.memberSince')} ${profileCustomer?.registeredAt || ''}`}
        size="lg"
      >
        {profileCustomer && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/10">
              <div className="flex items-center gap-4">
                <img
                  src={profileCustomer.avatar}
                  alt={profileCustomer.name}
                  className="w-16 h-16 rounded-2xl object-cover shadow-sm"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50">
                      {profileCustomer.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        TIER_STYLES[profileCustomer.tier] || TIER_STYLES.Regular
                      }`}
                    >
                      {tStatus(profileCustomer.tier)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-charcoal-500 mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {profileCustomer.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {profileCustomer.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {profileCustomer.registeredAt}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-charcoal-500">{t('customersPage.totalSpending')}</p>
                <p className="text-2xl font-extrabold text-lavender-600 dark:text-lavender-300">
                  {formatPrice(profileCustomer.totalSpent, currency)}
                </p>
                <p className="text-xs text-charcoal-500">
                  {profileCustomer.totalOrders} {t('customersPage.totalVisits')}
                </p>
              </div>
            </div>

            {profileCustomer.notes && (
              <div className="p-4 rounded-2xl bg-gold-50/80 dark:bg-gold-500/10 border border-gold-200/80 text-xs text-charcoal-800 dark:text-gold-200">
                <strong>{t('customersPage.preferences')}:</strong> {profileCustomer.notes}
                {profileCustomer.favoriteDish && (
                  <span className="block mt-1">
                    <strong>{t('customersPage.favoriteDish')}:</strong>{' '}
                    {profileCustomer.favoriteDish}
                  </span>
                )}
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-500 mb-3 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-lavender-600" />
                {t('customersPage.recentHistory')} ({customerOrderHistory.length})
              </h4>
              {customerOrderHistory.length === 0 ? (
                <p className="text-sm text-charcoal-500 py-4 text-center rounded-2xl bg-ivory-50 dark:bg-white/[0.02]">
                  {t('customersPage.noOrdersYet')}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {customerOrderHistory.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-ivory-200 dark:border-white/10 text-xs"
                    >
                      <div>
                        <p className="font-bold text-charcoal-900 dark:text-ivory-100">
                          {ord.id} ·{' '}
                          <span className="text-lavender-600">{tStatus(ord.status)}</span>
                        </p>
                        <p className="text-charcoal-500 mt-0.5">
                          {ord.items.map((i) => `${i.qty}× ${tDishNameById(i.menuId, i.name)}`).join(', ')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-extrabold text-charcoal-900 dark:text-ivory-50">
                          {formatPrice(ord.total, currency)}
                        </p>
                        <p className="text-charcoal-400">{ord.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Customer Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('customersPage.editCustomer') : t('customersPage.addNewCustomer')}
        subtitle={t('customersPage.modalSub')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('auth.fullNameLabel')}</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('customersPage.membership')}</label>
              <select
                className="input-field"
                value={form.tier}
                onChange={(e) => setForm((p) => ({ ...p, tier: e.target.value }))}
              >
                <option value="Regular">{tStatus('Regular')}</option>
                <option value="Gold">{tStatus('Gold')}</option>
                <option value="VIP">{tStatus('VIP')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('auth.emailLabel')}</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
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
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">{t('customersPage.favoriteDish')}</label>
            <input
              type="text"
              className="input-field"
              value={form.favoriteDish}
              onChange={(e) => setForm((p) => ({ ...p, favoriteDish: e.target.value }))}
            />
          </div>

          <div>
            <label className="label-text">{t('customersPage.notesLabel')}</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('customersPage.saveProfile') : t('customersPage.addCustomer')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteCustomer(deleteTarget.id)}
        title={t('customersPage.deleteTitle')}
        message={`${deleteTarget?.name}`}
      />
    </div>
  );
}


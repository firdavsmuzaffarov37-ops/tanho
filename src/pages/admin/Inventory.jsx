import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Edit3,
  Minus,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const getStockStatus = (item) => {
  if (Number(item.quantity) <= 0) return 'Out of Stock';
  if (Number(item.quantity) <= Number(item.minThreshold || 10)) return 'Low Stock';
  return 'In Stock';
};

const STOCK_BADGES = {
  'In Stock': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'Low Stock': 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  'Out of Stock': 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const EMPTY_FORM = {
  name: '',
  category: 'Pantry',
  quantity: '',
  minThreshold: '10',
  unit: 'kg',
  purchasePrice: '',
  supplier: '',
};

export default function Inventory() {
  const { t, tStatus, tIngredient, tUnit, formatPrice } = useLanguage();
  const {
    inventory,
    settings,
    globalSearch,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = settings.currency || 'UZS';

  const lowStockItems = useMemo(
    () => inventory.filter((i) => getStockStatus(i) !== 'In Stock'),
    [inventory]
  );

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return inventory.filter((item) => {
      const status = getStockStatus(item);
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [inventory, search, globalSearch, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category || 'Pantry',
      quantity: String(item.quantity),
      minThreshold: String(item.minThreshold || 10),
      unit: item.unit,
      purchasePrice: String(item.purchasePrice),
      supplier: item.supplier,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateInventoryItem(editingId, form);
    } else {
      addInventoryItem(form);
    }
    setModalOpen(false);
  };

  const adjustQuantity = (item, delta) => {
    const nextQty = Math.max(0, Number((Number(item.quantity) + delta).toFixed(2)));
    updateInventoryItem(item.id, { quantity: nextQty });
  };

  const columns = [
    {
      key: 'name',
      label: t('inventoryPage.ingredient'),
      render: (row) => (
        <div>
          <p className="font-bold text-charcoal-900 dark:text-ivory-100">{tIngredient(row)}</p>
          <p className="text-xs text-charcoal-500">{row.category}</p>
        </div>
      ),
    },
    {
      key: 'quantity',
      label: t('inventoryPage.stockQty'),
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => adjustQuantity(row, -1)}
            className="w-7 h-7 rounded-lg bg-ivory-100 hover:bg-ivory-200 dark:bg-white/10 flex items-center justify-center"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="font-extrabold min-w-[68px] text-center">
            {row.quantity} {tUnit(row.unit)}
          </span>
          <button
            type="button"
            onClick={() => adjustQuantity(row, 1)}
            className="w-7 h-7 rounded-lg bg-gold-100 hover:bg-gold-200 text-charcoal-950 flex items-center justify-center"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
    {
      key: 'purchasePrice',
      label: t('inventoryPage.unitCost'),
      render: (row) => (
        <span className="font-bold whitespace-nowrap">
          {formatPrice(row.purchasePrice, currency)} / {tUnit(row.unit)}
        </span>
      ),
    },
    {
      key: 'supplier',
      label: t('inventoryPage.supplier'),
      render: (row) => <span className="text-xs font-medium">{row.supplier}</span>,
    },
    {
      key: 'status',
      label: t('inventoryPage.stockStatus'),
      render: (row) => {
        const status = getStockStatus(row);
        return (
          <span
            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
              STOCK_BADGES[status]
            }`}
          >
            {tStatus(status)}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const totalInventoryValue = inventory.reduce(
    (s, i) => s + Number(i.quantity || 0) * Number(i.purchasePrice || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('inventoryPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">{t('inventoryPage.subtitle')}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('inventoryPage.addIngredient')}
        </button>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="rounded-3xl p-5 bg-gradient-to-r from-amber-50 via-gold-50 to-rose-50 dark:from-amber-500/15 dark:to-rose-500/15 border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-charcoal-900 dark:text-ivory-50">
                {t('inventoryPage.lowStockAlert')} · {lowStockItems.length}{' '}
                {t('inventoryPage.requireRestocking')}
              </h3>
              <p className="text-xs text-charcoal-600 dark:text-ivory-200 mt-1">
                {lowStockItems
                  .map((i) => `${tIngredient(i)} (${i.quantity} ${tUnit(i.unit)})`)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('Low Stock')}
            className="btn-secondary text-xs shrink-0 self-start sm:self-auto"
          >
            {t('inventoryPage.filterLowStock')}
          </button>
        </div>
      )}

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-charcoal-500">
              {t('inventoryPage.trackedIngredients')}
            </p>
            <p className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
              {inventory.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </div>
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-charcoal-500">
              {t('inventoryPage.totalStockValue')}
            </p>
            <p className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
              {formatPrice(totalInventoryValue, currency)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
            {t('inventoryPage.liveValuation')}
          </span>
        </div>
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-charcoal-500">
              {t('inventoryPage.alertsTriggered')}
            </p>
            <p className="text-2xl font-extrabold text-rose-600">{lowStockItems.length}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
            {t('inventoryPage.actionNeeded')}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('inventoryPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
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
        title={editingId ? t('inventoryPage.editIngredient') : t('inventoryPage.addInventoryItem')}
        subtitle={t('inventoryPage.modalSub')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('inventoryPage.ingredientName')}</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('menuPage.category')}</label>
              <input
                type="text"
                className="input-field"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-text">{t('inventoryPage.stockQty')}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="input-field"
                value={form.quantity}
                onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('inventoryPage.minAlertLevel')}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="input-field"
                value={form.minThreshold}
                onChange={(e) => setForm((p) => ({ ...p, minThreshold: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('inventoryPage.unit')}</label>
              <select
                className="input-field"
                value={form.unit}
                onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
              >
                <option value="kg">kg</option>
                <option value="liters">liters</option>
                <option value="pcs">pcs</option>
                <option value="cans">cans</option>
                <option value="boxes">boxes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">
                {t('inventoryPage.purchasePrice')} ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                value={form.purchasePrice}
                onChange={(e) => setForm((p) => ({ ...p, purchasePrice: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('inventoryPage.supplier')}</label>
              <input
                type="text"
                className="input-field"
                value={form.supplier}
                onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('inventoryPage.saveIngredient') : t('inventoryPage.addToPantry')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteInventoryItem(deleteTarget.id)}
        title={t('inventoryPage.deleteTitle')}
        message={`"${deleteTarget?.name}"`}
      />
    </div>
  );
}


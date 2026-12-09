import React, { useMemo, useState } from 'react';
import { Armchair, Edit3, MapPin, Plus, Trash2, Users } from 'lucide-react';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const LOCATIONS = [
  'Main Dining Hall',
  'Window Lounge',
  'Garden Terrace',
  'Private VIP Room',
  'Chef Counter',
];

const STATUS_STYLES = {
  Available: {
    card: 'border-emerald-300/90 bg-emerald-50/60 dark:bg-emerald-500/10 dark:border-emerald-500/30',
    badge: 'bg-emerald-500 text-white',
    chair: 'bg-emerald-400/70',
  },
  Occupied: {
    card: 'border-lavender-300 bg-lavender-50/70 dark:bg-lavender-500/15 dark:border-lavender-500/30',
    badge: 'bg-lavender-600 text-white',
    chair: 'bg-lavender-400/80',
  },
  Reserved: {
    card: 'border-gold-300 bg-gold-50/80 dark:bg-gold-500/15 dark:border-gold-500/30',
    badge: 'bg-gold-400 text-charcoal-950',
    chair: 'bg-gold-400/80',
  },
};

const EMPTY_FORM = {
  number: '',
  capacity: '4',
  location: 'Main Dining Hall',
  status: 'Available',
};

export default function Tables() {
  const { t, tStatus, tZone } = useLanguage();
  const { tables, addTable, updateTable, deleteTable } = useRestaurant();

  const [statusFilter, setStatusFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summary = useMemo(() => {
    return {
      total: tables.length,
      available: tables.filter((t) => t.status === 'Available').length,
      occupied: tables.filter((t) => t.status === 'Occupied').length,
      reserved: tables.filter((t) => t.status === 'Reserved').length,
      seats: tables.reduce((s, t) => s + Number(t.capacity || 0), 0),
    };
  }, [tables]);

  const filteredTables = useMemo(() => {
    return tables.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchZone = zoneFilter === 'All' || t.location === zoneFilter;
      return matchStatus && matchZone;
    });
  }, [tables, statusFilter, zoneFilter]);

  const groupedByZone = useMemo(() => {
    const groups = {};
    filteredTables.forEach((t) => {
      if (!groups[t.location]) groups[t.location] = [];
      groups[t.location].push(t);
    });
    return Object.entries(groups);
  }, [filteredTables]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, number: `T-${String(tables.length + 1).padStart(2, '0')}` });
    setModalOpen(true);
  };

  const openEdit = (tbl) => {
    setEditingId(tbl.id);
    setForm({
      number: tbl.number,
      capacity: String(tbl.capacity),
      location: tbl.location,
      status: tbl.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.number.trim()) return;
    if (editingId) {
      updateTable(editingId, form);
    } else {
      addTable(form);
    }
    setModalOpen(false);
  };

  const cycleStatus = (tbl) => {
    const order = ['Available', 'Reserved', 'Occupied'];
    const next = order[(order.indexOf(tbl.status) + 1) % order.length];
    updateTable(tbl.id, { status: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('tablesPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">
            {summary.total} {t('tablesPage.subtitleMid')} {summary.seats}{' '}
            {t('tablesPage.subtitleEnd')}
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('tablesPage.addTable')}
        </button>
      </div>

      {/* Live Floor Legend & Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-charcoal-500">{t('tablesPage.allTables')}</p>
            <p className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
              {summary.total}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-ivory-100 dark:bg-white/5 flex items-center justify-center text-charcoal-700 dark:text-ivory-200">
            <Armchair className="w-5 h-5" />
          </div>
        </div>
        <div className="card-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-600">{tStatus('Available')}</p>
            <p className="text-2xl font-extrabold text-emerald-600">{summary.available}</p>
          </div>
          <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
        </div>
        <div className="card-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-lavender-600">{tStatus('Occupied')}</p>
            <p className="text-2xl font-extrabold text-lavender-600">{summary.occupied}</p>
          </div>
          <span className="w-3.5 h-3.5 rounded-full bg-lavender-600 ring-4 ring-lavender-500/20" />
        </div>
        <div className="card-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gold-600">{tStatus('Reserved')}</p>
            <p className="text-2xl font-extrabold text-gold-600">{summary.reserved}</p>
          </div>
          <span className="w-3.5 h-3.5 rounded-full bg-gold-400 ring-4 ring-gold-400/25" />
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Available', 'Occupied', 'Reserved'].map((st) => (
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

        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="input-field sm:w-56 py-2"
        >
          <option value="All">{t('tablesPage.allZones')}</option>
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {tZone(loc)}
            </option>
          ))}
        </select>
      </div>

      {/* Floor Plan Zones */}
      <div className="space-y-6">
        {groupedByZone.map(([zone, zoneTables]) => (
          <div key={zone} className="card-surface p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 dark:text-lavender-300 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
                    {tZone(zone)}
                  </h2>
                  <p className="text-xs text-charcoal-500">
                    {zoneTables.length} {t('tablesPage.tablesInZone')}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-charcoal-500">
                {t('tablesPage.cycleHint')}
              </span>
            </div>

            {/* Visual Floor Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {zoneTables.map((tbl) => {
                const st = STATUS_STYLES[tbl.status] || STATUS_STYLES.Available;
                const seatsTop = Math.ceil(Math.min(tbl.capacity, 8) / 2);
                const seatsBottom = Math.floor(Math.min(tbl.capacity, 8) / 2);
                return (
                  <div
                    key={tbl.id}
                    className={`relative rounded-3xl border-2 p-5 transition-all hover:shadow-card ${st.card}`}
                  >
                    {/* Top row of stylized chairs */}
                    <div className="flex justify-center gap-2 mb-3">
                      {Array.from({ length: seatsTop }).map((_, i) => (
                        <span key={i} className={`w-6 h-2 rounded-full ${st.chair}`} />
                      ))}
                    </div>

                    {/* Tabletop */}
                    <div className="rounded-2xl bg-white dark:bg-[#1E1C1A] border border-ivory-300/80 dark:border-white/10 p-4 shadow-soft text-center">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50">
                          {tbl.number}
                        </span>
                        <button
                          type="button"
                          onClick={() => cycleStatus(tbl)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-transform hover:scale-105 ${st.badge}`}
                        >
                          {tStatus(tbl.status)}
                        </button>
                      </div>

                      <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-charcoal-600 dark:text-ivory-300 py-1">
                        <Users className="w-3.5 h-3.5 text-lavender-600" />
                        {tbl.capacity} {t('common.seats')}
                      </div>

                      {tbl.currentOrder && (
                        <p className="text-[11px] font-bold text-lavender-600 dark:text-lavender-300 mt-1">
                          Ref: {tbl.currentOrder}
                        </p>
                      )}

                      <div className="mt-3 pt-3 border-t border-ivory-200 dark:border-white/10 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(tbl)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-ivory-100 hover:bg-ivory-200 dark:bg-white/5 text-xs font-semibold text-charcoal-700 dark:text-ivory-200"
                        >
                          <Edit3 className="w-3 h-3" />
                          {t('common.edit')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tbl)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-xs font-semibold text-rose-600"
                        >
                          <Trash2 className="w-3 h-3" />
                          {t('common.delete')}
                        </button>
                      </div>
                    </div>

                    {/* Bottom row of stylized chairs */}
                    <div className="flex justify-center gap-2 mt-3">
                      {Array.from({ length: seatsBottom }).map((_, i) => (
                        <span key={i} className={`w-6 h-2 rounded-full ${st.chair}`} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Table Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('tablesPage.editTable') : t('tablesPage.addNewTable')}
        subtitle={t('tablesPage.modalSub')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('tablesPage.tableNumber')}</label>
              <input
                type="text"
                className="input-field"
                value={form.number}
                onChange={(e) => setForm((p) => ({ ...p, number: e.target.value }))}
                placeholder="T-13"
                required
              />
            </div>
            <div>
              <label className="label-text">{t('tablesPage.seatingCapacity')}</label>
              <input
                type="number"
                min="1"
                max="24"
                className="input-field"
                value={form.capacity}
                onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('tablesPage.floorZone')}</label>
              <select
                className="input-field"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {tZone(loc)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">{t('tablesPage.currentStatus')}</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="Available">{tStatus('Available')}</option>
                <option value="Reserved">{tStatus('Reserved')}</option>
                <option value="Occupied">{tStatus('Occupied')}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('tablesPage.updateTable') : t('tablesPage.addToFloor')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTable(deleteTarget.id)}
        title={t('tablesPage.removeTitle')}
        message={`${deleteTarget?.number} (${deleteTarget?.location})`}
      />
    </div>
  );
}


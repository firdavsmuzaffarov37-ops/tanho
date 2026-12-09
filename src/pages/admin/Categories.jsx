import React, { useMemo, useState } from 'react';
import { Edit3, FolderKanban, Plus, Search, Trash2, UtensilsCrossed } from 'lucide-react';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const COLOR_SWATCHES = ['#F5C428', '#8B5CF6', '#10B981', '#EF4444', '#EC4899', '#0EA5E9', '#D97706'];

const EMPTY_FORM = {
  name: '',
  description: '',
  color: '#F5C428',
  status: 'Active',
};

export default function Categories() {
  const { t, tStatus, tCategory, tCategoryDesc } = useLanguage();
  const { categories, menu, globalSearch, addCategory, updateCategory, deleteCategory } =
    useRestaurant();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return categories.filter((c) => {
      const catName = tCategory(c.name).toLowerCase();
      const catDesc = tCategoryDesc(c).toLowerCase();
      return (
        !q ||
        c.name.toLowerCase().includes(q) ||
        catName.includes(q) ||
        catDesc.includes(q)
      );
    });
  }, [categories, search, globalSearch, tCategory, tCategoryDesc]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description || '',
      color: cat.color || '#F5C428',
      status: cat.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCategory(editingId, { ...form, name: form.name.trim() });
    } else {
      addCategory({ ...form, name: form.name.trim() });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('categoriesPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">
            {t('categoriesPage.subtitlePrefix')} {categories.length}{' '}
            {t('categoriesPage.subtitleSuffix')}
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('categoriesPage.newCategory')}
        </button>
      </div>

      <div className="card-surface p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('categoriesPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((cat) => {
          const itemCount = menu.filter((m) => m.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="card-surface p-5 flex flex-col justify-between hover:shadow-card hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: cat.color || '#F5C428' }}
                  >
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      cat.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-ivory-200 text-charcoal-600 dark:bg-white/10 dark:text-ivory-300'
                    }`}
                  >
                    {tStatus(cat.status)}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50 mt-4">
                  {tCategory(cat.name)}
                </h3>
                <p className="text-xs text-charcoal-500 dark:text-ivory-300/70 mt-1 leading-relaxed min-h-[36px]">
                  {tCategoryDesc(cat)}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-ivory-200/80 dark:border-white/10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal-700 dark:text-ivory-200">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-lavender-600" />
                  {itemCount}{' '}
                  {itemCount === 1
                    ? t('categoriesPage.dishSingular')
                    : t('categoriesPage.dishPlural')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600"
                    title="Edit category"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600"
                    title="Delete category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('categoriesPage.editCategory') : t('categoriesPage.createCategory')}
        subtitle={t('categoriesPage.modalSub')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">{t('categoriesPage.nameLabel')}</label>
            <input
              type="text"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={t('categoriesPage.nameLabel')}
              required
            />
          </div>
          <div>
            <label className="label-text">{t('categoriesPage.descLabel')}</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={t('categoriesPage.descLabel')}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('categoriesPage.colorLabel')}</label>
              <div className="flex items-center gap-2 pt-1">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, color: swatch }))}
                    className={`w-7 h-7 rounded-full transition-transform ${
                      form.color === swatch ? 'scale-110 ring-2 ring-offset-2 ring-charcoal-900' : ''
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="label-text">{t('common.status')}</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="Active">{tStatus('Active')}</option>
                <option value="Hidden">{tStatus('Hidden')}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('categoriesPage.updateBtn') : t('categoriesPage.createBtn')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteCategory(deleteTarget.id)}
        title={t('categoriesPage.deleteTitle')}
        message={`"${deleteTarget?.name}"`}
      />
    </div>
  );
}


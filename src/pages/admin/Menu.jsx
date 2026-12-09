import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Edit3,
  LayoutGrid,
  List,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import FoodCard from '../../components/FoodCard';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { FALLBACK_FOOD_IMAGE, FOOD_IMAGES } from '../../assets/images';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Burgers',
  image: '',
  available: true,
  featured: false,
  prepTime: '12 min',
};

export default function Menu() {
  const { t, tCategory, tDish, formatPrice } = useLanguage();
  const {
    menu,
    categories,
    settings,
    globalSearch,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
  } = useRestaurant();

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = settings.currency || 'UZS';

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?.name || 'Burgers' });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: item.category,
      image: item.image || '',
      available: Boolean(item.available),
      featured: Boolean(item.featured),
      prepTime: item.prepTime || '12 min',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setFormError('Image must be smaller than 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Dish name is required.');
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setFormError('Please enter a valid price greater than 0.');
      return;
    }
    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim() || 'Chef-crafted signature dish.',
      price: Number(form.price),
      image: form.image.trim() || FOOD_IMAGES.truffleBurger,
    };

    if (editingId) {
      updateMenuItem(editingId, payload);
    } else {
      addMenuItem(payload);
    }
    setModalOpen(false);
  };

  const filteredMenu = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    const list = menu.filter((item) => {
      const dishText = tDish(item);
      const catLabel = tCategory(item.category);
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        dishText.name.toLowerCase().includes(q) ||
        dishText.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        catLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'popular') return (b.ordersCount || 0) - (a.ordersCount || 0);
      if (sortBy === 'name') return tDish(a).name.localeCompare(tDish(b).name);
      return Number(b.featured) - Number(a.featured);
    });
  }, [menu, search, globalSearch, selectedCategory, sortBy, tDish, tCategory]);

  const tableColumns = [
    {
      key: 'name',
      label: t('menuPage.dish'),
      render: (row) => {
        const dishText = tDish(row);
        return (
          <div className="flex items-center gap-3">
            <img
              src={row.image || FALLBACK_FOOD_IMAGE}
              alt={dishText.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_FOOD_IMAGE;
              }}
              className="w-12 h-12 rounded-2xl object-cover shrink-0"
            />
            <div>
              <p className="font-bold text-charcoal-900 dark:text-ivory-100 flex items-center gap-1.5">
                {dishText.name}
                {row.featured && <Star className="w-3.5 h-3.5 text-gold-500 fill-current" />}
              </p>
              <p className="text-xs text-charcoal-500 max-w-xs truncate">{dishText.description}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'category',
      label: t('menuPage.category'),
      render: (row) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-lavender-50 dark:bg-lavender-500/15 text-lavender-700 dark:text-lavender-300">
          {tCategory(row.category)}
        </span>
      ),
    },
    {
      key: 'price',
      label: t('menuPage.price'),
      render: (row) => (
        <span className="font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
          {formatPrice(row.price, currency)}
        </span>
      ),
    },
    {
      key: 'available',
      label: t('menuPage.availability'),
      render: (row) => (
        <button
          type="button"
          onClick={() => updateMenuItem(row.id, { available: !row.available })}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
            row.available
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
          }`}
        >
          {row.available ? t('menuPage.inStockDish') : t('menuPage.soldOut')}
        </button>
      ),
    },
    {
      key: 'ordersCount',
      label: t('nav.orders'),
      render: (row) => <span className="font-semibold">{row.ordersCount || 0}</span>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(row)}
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('menuPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">
            {menu.length} {t('menuPage.subtitleItems')} {categories.length}{' '}
            {t('menuPage.subtitleCats')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-2xl bg-white dark:bg-[#1E1C1A] border border-ivory-300 dark:border-white/10 p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-lavender-100 text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300'
                  : 'text-charcoal-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              {t('menuPage.cards')}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'table'
                  ? 'bg-lavender-100 text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300'
                  : 'text-charcoal-500'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              {t('menuPage.table')}
            </button>
          </div>

          <button type="button" onClick={openCreateModal} className="btn-gold text-sm">
            <Plus className="w-4 h-4" />
            {t('menuPage.addDish')}
          </button>
        </div>
      </div>

      {/* Category Filter Bar — Inspired by Reference Image 3 */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...categories.map((c) => c.name)].map((catName) => {
          const count =
            catName === 'All' ? menu.length : menu.filter((m) => m.category === catName).length;
          return (
            <button
              key={catName}
              type="button"
              onClick={() => setSelectedCategory(catName)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
                selectedCategory === catName
                  ? 'bg-gold-400 text-charcoal-950 border-gold-400 shadow-gold'
                  : 'bg-white dark:bg-[#1E1C1A] text-charcoal-600 dark:text-ivory-200 border-ivory-300/80 dark:border-white/10 hover:border-gold-400'
              }`}
            >
              {catName === 'All' ? t('common.all') : tCategory(catName)}{' '}
              <span className="opacity-70 ml-1">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Sorting Toolbar */}
      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('menuPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input-field sm:w-60"
        >
          <option value="featured">{t('menuPage.sortFeatured')}</option>
          <option value="popular">{t('menuPage.sortPopular')}</option>
          <option value="price-asc">{t('menuPage.sortPriceAsc')}</option>
          <option value="price-desc">{t('menuPage.sortPriceDesc')}</option>
          <option value="name">{t('menuPage.sortName')}</option>
        </select>
      </div>

      {/* Cards Grid or Data Table */}
      {viewMode === 'grid' ? (
        filteredMenu.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <p className="font-bold text-charcoal-900 dark:text-ivory-50">
              {t('menuPage.noItems')}
            </p>
            <p className="text-sm text-charcoal-500 mt-1">{t('menuPage.noItemsDesc')}</p>
            <button type="button" onClick={openCreateModal} className="btn-gold text-sm mt-4">
              <Plus className="w-4 h-4" />
              {t('menuPage.addFirstDish')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredMenu.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                currency={currency}
                onEdit={openEditModal}
                onDelete={setDeleteTarget}
                onToggleAvailability={(it) => updateMenuItem(it.id, { available: !it.available })}
                onToggleFeatured={(it) => updateMenuItem(it.id, { featured: !it.featured })}
              />
            ))}
          </div>
        )
      ) : (
        <DataTable columns={tableColumns} data={filteredMenu} />
      )}

      {/* Create / Edit Dish Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('menuPage.editDish') : t('menuPage.addNewDish')}
        subtitle={t('menuPage.modalSub')}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('menuPage.foodName')}</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Black Truffle Wagyu Burger"
                required
              />
            </div>
            <div>
              <label className="label-text">{t('menuPage.category')}</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {tCategory(cat.name)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">
                {t('menuPage.price')} ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="24.50"
                required
              />
            </div>
            <div>
              <label className="label-text">{t('menuPage.prepTime')}</label>
              <input
                type="text"
                className="input-field"
                value={form.prepTime}
                onChange={(e) => setForm((p) => ({ ...p, prepTime: e.target.value }))}
                placeholder="14 min"
              />
            </div>
          </div>

          <div>
            <label className="label-text">{t('menuPage.description')}</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={t('menuPage.description')}
            />
          </div>

          {/* Image Upload + URL Input */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8 space-y-2">
              <label className="label-text">{t('menuPage.foodImage')}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                />
                <label className="btn-secondary cursor-pointer shrink-0 text-xs px-3.5">
                  <Upload className="w-4 h-4" />
                  {t('menuPage.upload')}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div className="sm:col-span-4">
              <div className="h-24 rounded-2xl overflow-hidden border border-ivory-300 dark:border-white/10 bg-ivory-50 dark:bg-white/5">
                <img
                  src={form.image || FALLBACK_FOOD_IMAGE}
                  alt="Preview"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm((p) => ({ ...p, available: e.target.checked }))}
                className="w-4 h-4 rounded accent-gold-400"
              />
              {t('menuPage.availableLabel')}
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="w-4 h-4 rounded accent-gold-400"
              />
              {t('menuPage.featuredLabel')}
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('menuPage.saveDish') : t('menuPage.addDishBtn')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMenuItem(deleteTarget.id)}
        title={t('menuPage.deleteTitle')}
        message={`"${deleteTarget?.name}"`}
      />
    </div>
  );
}


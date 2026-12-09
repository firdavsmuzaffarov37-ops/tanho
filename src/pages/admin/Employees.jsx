import React, { useMemo, useState } from 'react';
import { Briefcase, DollarSign, Edit3, Plus, Search, Trash2, Users } from 'lucide-react';
import DataTable from '../../components/DataTable';
import Modal, { ConfirmDialog } from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';

const STATUS_BADGES = {
  Active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'On Leave': 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Inactive: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  position: '',
  department: 'Kitchen',
  salary: '',
  status: 'Active',
};

export default function Employees() {
  const { t, tStatus, tDept, formatPrice } = useLanguage();
  const {
    employees,
    settings,
    globalSearch,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = settings.currency || 'UZS';

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return employees.filter((e) => {
      const matchSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [employees, search, globalSearch, statusFilter]);

  const totalPayroll = employees.reduce((s, e) => s + Number(e.salary || 0), 0);
  const activeCount = employees.filter((e) => e.status === 'Active').length;

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      position: emp.position,
      department: emp.department || 'Kitchen',
      salary: String(emp.salary),
      status: emp.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.position.trim()) return;
    if (editingId) {
      updateEmployee(editingId, form);
    } else {
      addEmployee(form);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'name',
      label: t('employeesPage.employee'),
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
      key: 'position',
      label: t('employeesPage.roleDept'),
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal-900 dark:text-ivory-100">{row.position}</p>
          <p className="text-xs text-charcoal-500">{tDept(row.department)}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      label: t('employeesPage.phone'),
      render: (row) => <span className="text-xs font-medium">{row.phone}</span>,
    },
    {
      key: 'salary',
      label: t('employeesPage.monthlySalary'),
      render: (row) => (
        <span className="font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
          {formatPrice(row.salary, currency)}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('common.status'),
      render: (row) => (
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
            STATUS_BADGES[row.status] || STATUS_BADGES.Active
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
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600"
            title="Edit employee"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 text-rose-600"
            title="Delete employee"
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
            {t('employeesPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">{t('employeesPage.subtitle')}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          {t('employeesPage.addEmployee')}
        </button>
      </div>

      {/* Staff Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-surface p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-charcoal-500">{t('employeesPage.totalStaff')}</p>
            <p className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
              {employees.length}
            </p>
          </div>
        </div>
        <div className="card-surface p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-charcoal-500">
              {t('employeesPage.activeOnDuty')}
            </p>
            <p className="text-2xl font-extrabold text-emerald-600">{activeCount}</p>
          </div>
        </div>
        <div className="card-surface p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-100 dark:bg-gold-500/20 text-gold-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-charcoal-500">
              {t('employeesPage.monthlyPayroll')}
            </p>
            <p className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
              {formatPrice(totalPayroll, currency)}
            </p>
          </div>
        </div>
      </div>

      <div className="card-surface p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('employeesPage.searchPlaceholder')}
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Active', 'On Leave', 'Inactive'].map((st) => (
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
        title={editingId ? t('employeesPage.editEmployee') : t('employeesPage.addNewEmployee')}
        subtitle={t('employeesPage.modalSub')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">{t('employeesPage.employee')}</label>
              <input
                type="text"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('employeesPage.positionLabel')}</label>
              <input
                type="text"
                className="input-field"
                value={form.position}
                onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
                required
              />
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">{t('employeesPage.departmentLabel')}</label>
              <select
                className="input-field"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              >
                <option value="Kitchen">{tDept('Kitchen')}</option>
                <option value="Service">{tDept('Service')}</option>
                <option value="Management">{tDept('Management')}</option>
                <option value="Bar">{tDept('Bar')}</option>
              </select>
            </div>
            <div>
              <label className="label-text">
                {t('employeesPage.salaryLabel')} ({currency})
              </label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.salary}
                onChange={(e) => setForm((p) => ({ ...p, salary: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">{t('employeesPage.employmentStatus')}</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="Active">{tStatus('Active')}</option>
                <option value="On Leave">{tStatus('On Leave')}</option>
                <option value="Inactive">{tStatus('Inactive')}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-gold">
              {editingId ? t('common.saveChanges') : t('employeesPage.addEmployee')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteEmployee(deleteTarget.id)}
        title={t('employeesPage.removeTitle')}
        message={`${deleteTarget?.name} (${deleteTarget?.position})`}
      />
    </div>
  );
}


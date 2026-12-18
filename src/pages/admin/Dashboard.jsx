import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Armchair,
  ArrowRight,
  Calendar,
  Clock,
  DollarSign,
  Flame,
  Receipt,
  ShoppingBag,
  Users,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import { OrderStatusDonut, RevenueAreaChart } from '../../components/Charts';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { ANALYTICS_SERIES } from '../../utils/storage';
import { FALLBACK_FOOD_IMAGE } from '../../assets/images';

const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  Preparing: 'bg-lavender-100 text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300',
  Ready: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

const PAYMENT_STYLES = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20',
  Unpaid: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/20',
  Refunded: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/20',
};

export default function Dashboard() {
  const { t, tStatus, tBranch, tCategory, tDish, tDishNameById, formatPrice } = useLanguage();
  const { orders, menu, customers, tables, settings, branches, activeBranchId } = useRestaurant();
  const navigate = useNavigate();

  const [revenuePeriod, setRevenuePeriod] = useState('monthly');
  const [orderRange, setOrderRange] = useState('Monthly');

  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];
  const currency = settings.currency || 'UZS';

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const liveOrdersRevenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalRevenue = 632000000 + liveOrdersRevenue;
    const totalOrdersCount = 279 + orders.length;
    const pendingCount = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Confirmed'
    ).length;
    const completedCount = orders.filter(
      (o) => o.status === 'Delivered' || o.status === 'Ready'
    ).length;
    const cancelledCount = orders.filter((o) => o.status === 'Cancelled').length;
    const avgOrderValue = validOrders.length > 0 ? liveOrdersRevenue / validOrders.length : 385000;

    const occupied = tables.filter((t) => t.status === 'Occupied').length;
    const reserved = tables.filter((t) => t.status === 'Reserved').length;
    const available = tables.filter((t) => t.status === 'Available').length;
    const occupancyRate =
      tables.length > 0 ? Math.round(((occupied + reserved) / tables.length) * 100) : 0;

    return {
      totalRevenue,
      totalOrdersCount,
      pendingCount,
      completedCount,
      cancelledCount,
      avgOrderValue,
      occupied,
      reserved,
      available,
      occupancyRate,
    };
  }, [orders, tables]);

  const revenueData = ANALYTICS_SERIES[revenuePeriod] || ANALYTICS_SERIES.monthly;
  const periodIncomeTotal = revenueData.reduce((s, d) => s + d.revenue, 0);
  const periodExpenseTotal = revenueData.reduce((s, d) => s + d.expense, 0);

  const orderDonutData = [
    { name: t('dashboard.completed'), value: metrics.completedCount + 60, color: '#10B981' },
    { name: t('dashboard.pending'), value: metrics.pendingCount + 25, color: '#F5C428' },
    { name: t('dashboard.cancelled'), value: metrics.cancelledCount + 7, color: '#EF4444' },
  ];
  const totalDonut = orderDonutData.reduce((s, d) => s + d.value, 0) || 1;

  const popularDishes = useMemo(() => {
    return [...menu]
      .sort((a, b) => (b.ordersCount || 0) - (a.ordersCount || 0))
      .slice(0, 5);
  }, [menu]);

  const recentOrdersColumns = [
    {
      key: 'id',
      label: t('dashboard.orderId'),
      render: (row) => (
        <span className="font-bold text-lavender-600 dark:text-lavender-300">{row.id}</span>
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
            className="w-8 h-8 rounded-full object-cover ring-2 ring-ivory-200 dark:ring-white/10"
          />
          <div>
            <p className="font-semibold text-charcoal-900 dark:text-ivory-100 leading-tight">
              {row.customerName}
            </p>
            <p className="text-[11px] text-charcoal-500">
              {tStatus(row.orderType)} · {row.tableNumber}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      label: t('ordersPage.dishes'),
      render: (row) => (
        <div className="max-w-[200px] truncate text-xs text-charcoal-600 dark:text-ivory-300">
          {row.items.map((i) => `${i.qty}× ${tDishNameById(i.menuId, i.name)}`).join(', ')}
        </div>
      ),
    },
    {
      key: 'total',
      label: t('common.total'),
      render: (row) => (
        <span className="font-bold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
          {formatPrice(row.total, currency)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: t('dashboard.payment'),
      render: (row) => (
        <span
          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
            PAYMENT_STYLES[row.paymentStatus] || PAYMENT_STYLES.Unpaid
          }`}
        >
          {tStatus(row.paymentStatus)}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('dashboard.orderStatus'),
      render: (row) => (
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold ${
            ORDER_STATUS_STYLES[row.status] || ORDER_STATUS_STYLES.Pending
          }`}
        >
          {tStatus(row.status)}
        </span>
      ),
    },
    {
      key: 'date',
      label: t('common.date'),
      render: (row) => (
        <span className="text-xs text-charcoal-500 whitespace-nowrap">
          {row.date} · {row.time}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 dark:text-ivory-50 tracking-tight">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm text-charcoal-500 dark:text-ivory-300/70 mt-0.5">
            {t('dashboard.welcomePrefix')} {tBranch(activeBranch).name} ·{' '}
            {t('dashboard.subtitleSuffix')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto bg-white dark:bg-[#1E1C1A] border border-ivory-300/80 dark:border-white/10 rounded-2xl px-4 py-2.5 shadow-soft">
          <div className="w-8 h-8 rounded-xl bg-lavender-100 dark:bg-lavender-500/20 text-lavender-600 dark:text-lavender-300 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400">
              {t('dashboard.reportingPeriod')}
            </p>
            <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100">
              Nov 7, 2026 – Dec 7, 2026
            </p>
          </div>
        </div>
      </div>

      {/* 6 KPI Stat Cards (2 balanced rows of 3 spacious cards for UZS figures) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <StatCard
          title={t('dashboard.totalRevenue')}
          value={formatPrice(metrics.totalRevenue, currency)}
          change="+14.2%"
          comparison={t('dashboard.vsLast30')}
          positive
          icon={DollarSign}
          tone="lavender"
        />
        <StatCard
          title={t('dashboard.totalOrders')}
          value={metrics.totalOrdersCount.toLocaleString()}
          change="+8.6%"
          comparison={t('dashboard.vsLast30')}
          positive
          icon={ShoppingBag}
          tone="gold"
        />
        <StatCard
          title={t('dashboard.totalCustomers')}
          value={(65 + customers.length).toLocaleString()}
          change="+11.4%"
          comparison={t('dashboard.vsLast30')}
          positive
          icon={Users}
          tone="emerald"
        />
        <StatCard
          title={t('dashboard.avgOrderValue')}
          value={formatPrice(metrics.avgOrderValue, currency)}
          change="+4.8%"
          comparison={t('dashboard.vsLastWeek')}
          positive
          icon={Receipt}
          tone="sky"
        />
        <StatCard
          title={t('dashboard.pendingOrders')}
          value={metrics.pendingCount}
          change="-3.1%"
          comparison={t('dashboard.fasterPrep')}
          positive
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title={t('dashboard.tableOccupancy')}
          value={`${metrics.occupancyRate}%`}
          change="+6.5%"
          comparison={`${metrics.occupied + metrics.reserved}/${tables.length} ${t('dashboard.activeTables')}`}
          positive
          icon={Armchair}
          tone="rose"
        />
      </div>

      {/* Section A (Revenue Overview) + Section B (Order Analytics) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Order Analytics — Reference Image 2 inspired */}
        <div className="xl:col-span-5 card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
                  {t('dashboard.ordersSummary')}
                </h2>
                <p className="text-xs text-charcoal-500">{t('dashboard.ordersSummarySub')}</p>
              </div>
              <div className="inline-flex rounded-xl bg-ivory-100 dark:bg-white/5 p-1 text-xs font-semibold">
                {[
                  { key: 'Monthly', label: t('common.monthly') },
                  { key: 'Weekly', label: t('common.weekly') },
                  { key: 'Today', label: t('common.today') },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setOrderRange(tab.key)}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      orderRange === tab.key
                        ? 'bg-white dark:bg-[#2A2724] text-charcoal-900 dark:text-white shadow-sm'
                        : 'text-charcoal-500 hover:text-charcoal-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Green New Orders Banner */}
            <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-sm">
                  {metrics.pendingCount + 21}
                </span>
                <span className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 flex items-center gap-1.5">
                  {t('dashboard.activeOrders')}
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/orders')}
                className="inline-flex items-center gap-1 text-xs font-bold text-lavender-600 dark:text-lavender-300 hover:underline"
              >
                {t('dashboard.manageOrders')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 Mini Order Breakdown Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <div className="p-3 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/5">
                <p className="text-xl font-extrabold text-charcoal-900 dark:text-ivory-50">
                  {totalDonut}
                </p>
                <p className="text-[11px] font-medium text-charcoal-500 mt-0.5">
                  {t('dashboard.totalOrders')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/5">
                <p className="text-xl font-extrabold text-emerald-600">
                  {orderDonutData[0].value}
                </p>
                <p className="text-[11px] font-medium text-charcoal-500 mt-0.5">
                  {t('dashboard.completed')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/5">
                <p className="text-xl font-extrabold text-gold-600">
                  {orderDonutData[1].value}
                </p>
                <p className="text-[11px] font-medium text-charcoal-500 mt-0.5">
                  {t('dashboard.pending')}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] border border-ivory-200 dark:border-white/5">
                <p className="text-xl font-extrabold text-rose-600">
                  {orderDonutData[2].value}
                </p>
                <p className="text-[11px] font-medium text-charcoal-500 mt-0.5">
                  {t('dashboard.cancelled')}
                </p>
              </div>
            </div>
          </div>

          {/* Donut + Progress Bars */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
            <div className="sm:col-span-5">
              <OrderStatusDonut data={orderDonutData} height={165} />
            </div>
            <div className="sm:col-span-7 space-y-3">
              {orderDonutData.map((entry) => {
                const pct = Math.round((entry.value / totalDonut) * 100);
                return (
                  <div key={entry.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-charcoal-700 dark:text-ivory-200">
                        {entry.name} ({pct}%)
                      </span>
                      <span className="font-bold text-charcoal-900 dark:text-ivory-100">
                        {entry.value}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-ivory-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: entry.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Revenue Overview — Reference Image 2 dual-area spline */}
        <div className="xl:col-span-7 card-surface p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
                {t('dashboard.revenueOverview')}
              </h2>
              <p className="text-xs text-charcoal-500">{t('dashboard.revenueOverviewSub')}</p>
            </div>

            <div className="inline-flex rounded-xl bg-ivory-100 dark:bg-white/5 p-1 text-xs font-semibold">
              {[
                { key: 'daily', label: t('common.daily') },
                { key: 'weekly', label: t('common.weekly') },
                { key: 'monthly', label: t('common.monthly') },
              ].map((tabItem) => (
                <button
                  key={tabItem.key}
                  type="button"
                  onClick={() => setRevenuePeriod(tabItem.key)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    revenuePeriod === tabItem.key
                      ? 'bg-white dark:bg-[#2A2724] text-lavender-600 dark:text-lavender-300 shadow-sm'
                      : 'text-charcoal-500 hover:text-charcoal-800'
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>
          </div>

          {/* Summary figures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div className="p-3.5 rounded-2xl bg-lavender-50/70 dark:bg-lavender-500/10 border border-lavender-200/60 dark:border-lavender-500/20">
              <div className="flex items-center gap-2 text-xs font-semibold text-lavender-600 dark:text-lavender-300">
                <span className="w-2.5 h-2.5 rounded-full bg-lavender-600" />
                {t('dashboard.totalIncome')}
              </div>
              <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50 mt-1">
                {formatPrice(periodIncomeTotal, currency)}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-gold-50/90 dark:bg-gold-500/10 border border-gold-200/80 dark:border-gold-500/20">
              <div className="flex items-center gap-2 text-xs font-semibold text-gold-600 dark:text-gold-300">
                <span className="w-2.5 h-2.5 rounded-full bg-gold-500" />
                {t('dashboard.operatingCost')}
              </div>
              <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50 mt-1">
                {formatPrice(periodExpenseTotal, currency)}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                {t('dashboard.dailyAvgSales')}
              </div>
              <p className="text-lg font-extrabold text-charcoal-900 dark:text-ivory-50 mt-1">
                {formatPrice(periodIncomeTotal / revenueData.length, currency)}
              </p>
            </div>
          </div>

          <RevenueAreaChart data={revenueData} currency={currency} height={260} />
        </div>
      </div>

      {/* Section C (Popular Dishes) + Section E (Table Occupancy) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Popular Dishes */}
        <div className="xl:col-span-7 card-surface p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50 flex items-center gap-2">
                {t('dashboard.popularDishes')}
                <Flame className="w-4 h-4 text-gold-500" />
              </h2>
              <p className="text-xs text-charcoal-500">{t('dashboard.popularDishesSub')}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/menu')}
              className="text-xs font-bold text-lavender-600 dark:text-lavender-300 hover:underline flex items-center gap-1"
            >
              {t('dashboard.viewFullMenu')} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {popularDishes.map((dish, idx) => {
              const dishRevenue = (dish.ordersCount || 0) * dish.price;
              const dishText = tDish(dish);
              return (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-ivory-50/80 dark:bg-white/[0.02] hover:bg-ivory-100/90 dark:hover:bg-white/5 border border-ivory-200/70 dark:border-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-6 text-xs font-extrabold text-charcoal-400">
                      0{idx + 1}
                    </span>
                    <img
                      src={dish.image || FALLBACK_FOOD_IMAGE}
                      alt={dishText.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-12 h-12 rounded-2xl object-cover shrink-0 shadow-sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 truncate">
                        {dishText.name}
                      </p>
                      <p className="text-xs text-charcoal-500">
                        {tCategory(dish.category)} · {formatPrice(dish.price, currency)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-charcoal-900 dark:text-ivory-50 whitespace-nowrap">
                      {formatPrice(dishRevenue, currency)}
                    </p>
                    <p className="text-xs font-semibold text-lavender-600 dark:text-lavender-300">
                      {dish.ordersCount} {t('common.orders')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Table Occupancy */}
        <div className="xl:col-span-5 card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
                  {t('dashboard.tableOccupancy')}
                </h2>
                <p className="text-xs text-charcoal-500">{t('dashboard.tableOccupancySub')}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/tables')}
                className="text-xs font-bold text-lavender-600 dark:text-lavender-300 hover:underline flex items-center gap-1"
              >
                {t('dashboard.floorPlan')} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3 Status Cards */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 text-center">
                <p className="text-2xl font-extrabold text-emerald-600">{metrics.available}</p>
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mt-1">
                  {tStatus('Available')}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gold-50 dark:bg-gold-500/10 border border-gold-200 dark:border-gold-500/20 text-center">
                <p className="text-2xl font-extrabold text-gold-600">{metrics.reserved}</p>
                <p className="text-xs font-semibold text-charcoal-800 dark:text-gold-300 mt-1">
                  {tStatus('Reserved')}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-lavender-50 dark:bg-lavender-500/10 border border-lavender-200 dark:border-lavender-500/20 text-center">
                <p className="text-2xl font-extrabold text-lavender-600">{metrics.occupied}</p>
                <p className="text-xs font-semibold text-lavender-700 dark:text-lavender-300 mt-1">
                  {tStatus('Occupied')}
                </p>
              </div>
            </div>

            {/* Mini visual table pills */}
            <div className="grid grid-cols-4 gap-2.5">
              {tables.slice(0, 12).map((tbl) => {
                const statusClass =
                  tbl.status === 'Available'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                    : tbl.status === 'Reserved'
                    ? 'bg-gold-100/90 border-gold-300 text-charcoal-900 dark:bg-gold-500/20 dark:border-gold-500/30 dark:text-gold-200'
                    : 'bg-lavender-100 border-lavender-300 text-lavender-800 dark:bg-lavender-500/20 dark:border-lavender-500/30 dark:text-lavender-200';
                return (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => navigate('/admin/tables')}
                    className={`p-2.5 rounded-2xl border text-center transition-transform hover:scale-[1.03] ${statusClass}`}
                  >
                    <p className="text-xs font-extrabold">{tbl.number}</p>
                    <p className="text-[10px] opacity-80">
                      {tbl.capacity} {t('common.seats')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-ivory-200 dark:border-white/10 flex items-center justify-between text-xs">
            <span className="text-charcoal-500">{t('dashboard.totalCapacity')}</span>
            <span className="font-extrabold text-charcoal-900 dark:text-ivory-50">
              {tables.reduce((sum, tblItem) => sum + Number(tblItem.capacity || 0), 0)}{' '}
              {t('common.guests')}
            </span>
          </div>
        </div>
      </div>

      {/* Section D: Recent Orders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
              {t('dashboard.recentOrders')}
            </h2>
            <p className="text-xs text-charcoal-500">{t('dashboard.recentOrdersSub')}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
            className="btn-secondary text-xs py-2"
          >
            {t('dashboard.viewAllOrders')}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <DataTable columns={recentOrdersColumns} data={orders.slice(0, 6)} />
      </div>
    </div>
  );
}


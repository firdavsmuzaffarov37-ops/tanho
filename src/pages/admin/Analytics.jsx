import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  DollarSign,
  Download,
  Flame,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import {
  CategoryRevenueBar,
  CustomerGrowthArea,
  OrderStatusDonut,
  RevenueAreaChart,
} from '../../components/Charts';
import { useLanguage } from '../../context/LanguageContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { ANALYTICS_SERIES, exportToCSV } from '../../utils/storage';
import { FALLBACK_FOOD_IMAGE } from '../../assets/images';

export default function Analytics() {
  const { t, tStatus, tCategory, tDish, formatPrice } = useLanguage();
  const { menu, orders, categories, settings, showToast } = useRestaurant();
  const [period, setPeriod] = useState('monthly');
  const currency = settings.currency || 'UZS';

  const series = ANALYTICS_SERIES[period] || ANALYTICS_SERIES.monthly;
  const totalRev = series.reduce((s, d) => s + d.revenue, 0);
  const totalExp = series.reduce((s, d) => s + d.expense, 0);
  const totalOrders = series.reduce((s, d) => s + d.orders, 0);
  const netProfit = totalRev - totalExp;
  const marginPct = totalRev > 0 ? ((netProfit / totalRev) * 100).toFixed(1) : '0.0';

  const categoryRevenueData = useMemo(() => {
    return categories.map((cat) => {
      const catItems = menu.filter((m) => m.category === cat.name);
      const revenue = catItems.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.ordersCount || 0),
        0
      );
      return {
        name: tCategory(cat.name),
        revenue: Math.round(revenue),
        dishes: catItems.length,
      };
    });
  }, [categories, menu, tCategory]);

  const bestSellingDishes = useMemo(() => {
    return [...menu]
      .sort((a, b) => (b.ordersCount || 0) * b.price - (a.ordersCount || 0) * a.price)
      .slice(0, 6);
  }, [menu]);

  const orderBreakdown = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'Delivered' || o.status === 'Ready').length + 148;
    const inProgress =
      orders.filter((o) => ['Pending', 'Confirmed', 'Preparing'].includes(o.status)).length + 34;
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length + 12;
    return [
      { name: tStatus('Completed'), value: completed, color: '#10B981' },
      { name: tStatus('In Progress'), value: inProgress, color: '#F5C428' },
      { name: tStatus('Cancelled'), value: cancelled, color: '#EF4444' },
    ];
  }, [orders, tStatus]);

  const handleDownloadRevenue = () => {
    exportToCSV(
      `aurelia-${period}-revenue-report.csv`,
      series.map((row) => ({
        Period: row.label,
        Revenue: row.revenue,
        OperatingCost: row.expense,
        NetProfit: row.revenue - row.expense,
        Orders: row.orders,
        ActiveCustomers: row.customers,
      }))
    );
    showToast(`Downloaded ${period} revenue report (CSV)`);
  };

  const handleDownloadMenuReport = () => {
    exportToCSV(
      'aurelia-menu-performance-report.csv',
      menu.map((m) => ({
        Dish: m.name,
        Category: m.category,
        Price: m.price,
        Orders: m.ordersCount || 0,
        EstimatedRevenue: Number(((m.ordersCount || 0) * m.price).toFixed(2)),
        Available: m.available ? 'Yes' : 'No',
      }))
    );
    showToast('Downloaded menu performance report (CSV)');
  };

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-50">
            {t('analyticsPage.title')}
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">{t('analyticsPage.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadMenuReport}
            className="btn-secondary text-xs"
          >
            <Download className="w-4 h-4" />
            {t('analyticsPage.menuReportCsv')}
          </button>
          <button type="button" onClick={handleDownloadRevenue} className="btn-gold text-xs">
            <Download className="w-4 h-4" />
            {t('analyticsPage.exportReport')} ({t(`common.${period}`)})
          </button>
        </div>
      </div>

      {/* Period Selector Tabs */}
      <div className="card-surface p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'daily', label: t('analyticsPage.dailyRevenue') },
            { key: 'weekly', label: t('analyticsPage.weeklyRevenue') },
            { key: 'monthly', label: t('analyticsPage.monthlyRevenue') },
            { key: 'yearly', label: t('analyticsPage.yearlyRevenue') },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPeriod(tab.key)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                period === tab.key
                  ? 'bg-lavender-600 text-white shadow-sm'
                  : 'bg-ivory-100 dark:bg-white/5 text-charcoal-600 dark:text-ivory-200 hover:bg-ivory-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-charcoal-500 px-2">
          {t('analyticsPage.netProfitMargin')}:{' '}
          <strong className="text-emerald-600">{marginPct}%</strong>
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={`${t('analyticsPage.grossRevenue')} (${t(`common.${period}`)})`}
          value={formatPrice(totalRev, currency)}
          change="+16.8%"
          comparison={t('dashboard.vsLast30')}
          positive
          icon={DollarSign}
          tone="lavender"
        />
        <StatCard
          title={t('analyticsPage.netProfit')}
          value={formatPrice(netProfit, currency)}
          change={`${marginPct}%`}
          comparison={t('analyticsPage.netProfitMargin')}
          positive
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title={t('analyticsPage.ordersVolume')}
          value={totalOrders.toLocaleString()}
          change="+11.2%"
          comparison={t('dashboard.vsLast30')}
          positive
          icon={ShoppingBag}
          tone="gold"
        />
        <StatCard
          title={t('analyticsPage.avgSpend')}
          value={formatPrice(totalRev / (totalOrders || 1), currency)}
          change="+4.5%"
          comparison={t('dashboard.vsLastWeek')}
          positive
          icon={Users}
          tone="sky"
        />
      </div>

      {/* Main Revenue Chart + Order Statistics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 card-surface p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
                {t('analyticsPage.revenueVsCost')} ({t(`common.${period}`)})
              </h2>
              <p className="text-xs text-charcoal-500">{t('analyticsPage.financialTrajectory')}</p>
            </div>
            <BarChart3 className="w-5 h-5 text-lavender-600" />
          </div>
          <RevenueAreaChart data={series} currency={currency} height={300} />
        </div>

        <div className="xl:col-span-4 card-surface p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
              {t('analyticsPage.orderStats')}
            </h2>
            <p className="text-xs text-charcoal-500">{t('analyticsPage.completionMix')}</p>
          </div>

          <div className="my-3">
            <OrderStatusDonut data={orderBreakdown} height={195} />
          </div>

          <div className="space-y-2.5">
            {orderBreakdown.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-ivory-50 dark:bg-white/[0.03] text-xs"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-extrabold text-charcoal-900 dark:text-ivory-50">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue by Category + Customer Growth */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 card-surface p-6">
          <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
            {t('analyticsPage.revenueByCategory')}
          </h2>
          <p className="text-xs text-charcoal-500 mb-5">{t('analyticsPage.revenueByCategorySub')}</p>
          <CategoryRevenueBar data={categoryRevenueData} currency={currency} height={270} />
        </div>

        <div className="xl:col-span-5 card-surface p-6">
          <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">
            {t('analyticsPage.customerGrowth')}
          </h2>
          <p className="text-xs text-charcoal-500 mb-5">
            {t('analyticsPage.customerGrowthSub')} ({t(`common.${period}`)})
          </p>
          <CustomerGrowthArea data={series} height={270} />
        </div>
      </div>

      {/* Best-Selling Dishes */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50 flex items-center gap-2">
              {t('analyticsPage.bestSelling')}
              <Flame className="w-4 h-4 text-gold-500" />
            </h2>
            <p className="text-xs text-charcoal-500">{t('analyticsPage.bestSellingSub')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {bestSellingDishes.map((dish, idx) => {
            const rev = (dish.ordersCount || 0) * dish.price;
            const dishText = tDish(dish);
            return (
              <div
                key={dish.id}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-ivory-50/90 dark:bg-white/[0.03] border border-ivory-200/80 dark:border-white/5"
              >
                <span className="w-7 h-7 rounded-xl bg-gold-100 text-charcoal-950 font-extrabold text-xs flex items-center justify-center shrink-0">
                  #{idx + 1}
                </span>
                <img
                  src={dish.image || FALLBACK_FOOD_IMAGE}
                  alt={dishText.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                  }}
                  className="w-12 h-12 rounded-2xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-50 truncate">
                    {dishText.name}
                  </p>
                  <p className="text-xs text-charcoal-500">
                    {dish.ordersCount} {t('analyticsPage.sold')} · {tCategory(dish.category)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-lavender-600 dark:text-lavender-300 whitespace-nowrap">
                    {formatPrice(rev, currency)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


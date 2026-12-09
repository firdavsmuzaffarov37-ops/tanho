import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const formatAxisNumber = (v) => {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return v;
};

const CustomTooltip = ({ active, payload, label, currency = 'UZS', isMoney = true }) => {
  const { formatPrice } = useLanguage();
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl bg-charcoal-950/95 text-white px-4 py-3 shadow-float border border-white/10 text-xs">
      <p className="font-bold text-ivory-200 mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-ivory-300">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-bold text-white">
            {isMoney ? formatPrice(entry.value, currency) : entry.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export function RevenueAreaChart({ data, currency = 'UZS', showExpense = true, height = 270 }) {
  const { t } = useLanguage();
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="aureliaRevenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="aureliaExpenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F5C428" stopOpacity={0.34} />
              <stop offset="95%" stopColor="#F5C428" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EAE4D7" strokeOpacity={0.65} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#78716C' }}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#78716C' }}
            tickFormatter={formatAxisNumber}
          />
          <Tooltip content={<CustomTooltip currency={currency} isMoney />} />
          <Area
            type="monotone"
            dataKey="revenue"
            name={t('dashboard.totalIncome')}
            stroke="#7C3AED"
            strokeWidth={3}
            fill="url(#aureliaRevenueGrad)"
            activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: '#7C3AED' }}
          />
          {showExpense && (
            <Area
              type="monotone"
              dataKey="expense"
              name={t('dashboard.operatingCost')}
              stroke="#E5AE12"
              strokeWidth={2.5}
              fill="url(#aureliaExpenseGrad)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff', fill: '#E5AE12' }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrderStatusDonut({ data, height = 180 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={76}
            paddingAngle={4}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip isMoney={false} />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryRevenueBar({ data, currency = 'UZS', height = 270 }) {
  const { t } = useLanguage();
  const palette = ['#7C3AED', '#F5C428', '#10B981', '#EC4899', '#0EA5E9', '#D97706', '#8B5CF6'];
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EAE4D7" strokeOpacity={0.65} />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#78716C' }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#78716C' }}
            tickFormatter={formatAxisNumber}
          />
          <Tooltip content={<CustomTooltip currency={currency} isMoney />} />
          <Bar dataKey="revenue" name={t('dashboard.totalIncome')} radius={[10, 10, 4, 4]} maxBarSize={42}>
            {data.map((entry, idx) => (
              <Cell key={entry.name} fill={palette[idx % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CustomerGrowthArea({ data, height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="aureliaCustomerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EAE4D7" strokeOpacity={0.65} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#78716C' }}
            dy={8}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#78716C' }} />
          <Tooltip content={<CustomTooltip isMoney={false} />} />
          <Area
            type="monotone"
            dataKey="customers"
            name="Active Customers"
            stroke="#10B981"
            strokeWidth={3}
            fill="url(#aureliaCustomerGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}


import React from 'react';
import { Inbox } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
  keyField = 'id',
}) {
  const { t } = useLanguage();
  if (loading) {
    return (
      <div className="card-surface p-6 space-y-3">
        {[1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="h-12 rounded-2xl bg-ivory-200/70 dark:bg-white/5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card-surface p-12 text-center flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-lavender-100 dark:bg-lavender-500/15 text-lavender-600 dark:text-lavender-300 flex items-center justify-center mb-4">
          <Inbox className="w-7 h-7" />
        </div>
        <h4 className="text-base font-bold text-charcoal-900 dark:text-ivory-50">
          {emptyTitle || t('common.noRecords')}
        </h4>
        <p className="text-sm text-charcoal-500 dark:text-ivory-300/70 max-w-md mt-1">
          {emptyDescription || t('common.noRecordsDesc')}
        </p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-ivory-200 dark:border-white/10 bg-ivory-50/90 dark:bg-white/[0.02]">
              {columns.map((col) => (
                <th
                  key={col.key || col.label}
                  className={`py-3.5 px-5 text-[11px] font-bold uppercase tracking-wider text-charcoal-500 dark:text-ivory-300/70 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : ''
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-200/70 dark:divide-white/5">
            {data.map((row, idx) => (
              <tr
                key={row[keyField] ?? idx}
                className="hover:bg-ivory-50/90 dark:hover:bg-white/[0.03] transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key || col.label}
                    className={`py-4 px-5 text-sm text-charcoal-800 dark:text-ivory-100 ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.className || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


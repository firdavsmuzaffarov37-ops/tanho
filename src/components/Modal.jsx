import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  footer,
}) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeMap = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-charcoal-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${sizeMap[size] || sizeMap.md} max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#1E1C1A] border border-ivory-300/80 dark:border-white/10 shadow-float overflow-hidden transition-all duration-200`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-ivory-200 dark:border-white/10">
          <div>
            <h3 className="text-lg font-bold text-charcoal-900 dark:text-ivory-50">{title}</h3>
            {subtitle && (
              <p className="text-xs text-charcoal-500 dark:text-ivory-300/70 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-charcoal-500 hover:bg-ivory-100 dark:hover:bg-white/10 hover:text-charcoal-900 dark:hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 bg-ivory-50/80 dark:bg-white/[0.02] border-t border-ivory-200 dark:border-white/10 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel,
  variant = 'danger',
}) {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || t('common.confirmAction')} size="sm">
      <div className="flex items-start gap-4">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
            variant === 'danger'
              ? 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
              : 'bg-gold-100 text-gold-600'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-charcoal-600 dark:text-ivory-200 leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-secondary text-sm">
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm?.();
            onClose?.();
          }}
          className={`inline-flex items-center justify-center rounded-2xl px-5 py-2.5 text-sm font-semibold transition-all ${
            variant === 'danger'
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
              : 'btn-gold'
          }`}
        >
          {confirmLabel || t('common.delete')}
        </button>
      </div>
    </Modal>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null;

  const styleMap = {
    success: {
      icon: CheckCircle2,
      bg: 'bg-white dark:bg-[#24211E] border-emerald-200 dark:border-emerald-500/30',
      iconColor: 'text-emerald-500',
    },
    warning: {
      icon: AlertTriangle,
      bg: 'bg-white dark:bg-[#24211E] border-amber-200 dark:border-amber-500/30',
      iconColor: 'text-amber-500',
    },
    info: {
      icon: Info,
      bg: 'bg-white dark:bg-[#24211E] border-lavender-200 dark:border-lavender-500/30',
      iconColor: 'text-lavender-600',
    },
    error: {
      icon: AlertTriangle,
      bg: 'bg-white dark:bg-[#24211E] border-red-200 dark:border-red-500/30',
      iconColor: 'text-red-500',
    },
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const cfg = styleMap[toast.type] || styleMap.success;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl border shadow-float ${cfg.bg}`}
          >
            <Icon className={`w-5 h-5 shrink-0 ${cfg.iconColor}`} />
            <p className="text-sm font-medium text-charcoal-800 dark:text-ivory-100 flex-1">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-charcoal-400 hover:text-charcoal-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}


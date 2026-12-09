import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LANGUAGES, TRANSLATIONS } from '../utils/translations';
import {
  BRANCH_TRANSLATIONS,
  CATEGORY_TRANSLATIONS,
  DEPT_TRANSLATIONS,
  DISH_TRANSLATIONS,
  INVENTORY_TRANSLATIONS,
  NOTIFICATION_TRANSLATIONS,
  UNIT_TRANSLATIONS,
  ZONE_TRANSLATIONS,
} from '../utils/dataTranslations';
import { formatCurrency } from '../utils/storage';

const LANG_STORAGE_KEY = 'aurelia_language_v1';
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {
      // ignore
    }
    return 'uz';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = useCallback((code) => {
    if (TRANSLATIONS[code]) {
      setLanguageState(code);
    }
  }, []);

  const t = useCallback(
    (path, fallback = '') => {
      const parts = path.split('.');
      let node = TRANSLATIONS[language];
      for (const p of parts) {
        if (node && typeof node === 'object' && p in node) {
          node = node[p];
        } else {
          node = undefined;
          break;
        }
      }
      if (typeof node === 'string') return node;

      let enNode = TRANSLATIONS.en;
      for (const p of parts) {
        if (enNode && typeof enNode === 'object' && p in enNode) {
          enNode = enNode[p];
        } else {
          enNode = undefined;
          break;
        }
      }
      return typeof enNode === 'string' ? enNode : fallback || path;
    },
    [language]
  );

  const tStatus = useCallback(
    (statusValue) => {
      if (!statusValue) return '';
      return (
        TRANSLATIONS[language]?.statuses?.[statusValue] ||
        TRANSLATIONS.en?.statuses?.[statusValue] ||
        statusValue
      );
    },
    [language]
  );

  const tCategory = useCallback(
    (catName) => {
      if (!catName) return '';
      return CATEGORY_TRANSLATIONS[catName]?.[language]?.name || catName;
    },
    [language]
  );

  const tCategoryDesc = useCallback(
    (cat) => {
      if (!cat) return '';
      return CATEGORY_TRANSLATIONS[cat.name]?.[language]?.description || cat.description || '';
    },
    [language]
  );

  const tDish = useCallback(
    (dish) => {
      if (!dish) return { name: '', description: '' };
      const mapped = DISH_TRANSLATIONS[dish.id]?.[language];
      if (mapped) return mapped;
      return { name: dish.name || '', description: dish.description || '' };
    },
    [language]
  );

  const tDishNameById = useCallback(
    (menuId, fallbackName) => {
      return DISH_TRANSLATIONS[menuId]?.[language]?.name || fallbackName || '';
    },
    [language]
  );

  const tZone = useCallback(
    (zone) => ZONE_TRANSLATIONS[zone]?.[language] || zone || '',
    [language]
  );

  const tDept = useCallback(
    (dept) => DEPT_TRANSLATIONS[dept]?.[language] || dept || '',
    [language]
  );

  const tBranch = useCallback(
    (branch) => {
      if (!branch) return { name: '', city: '' };
      return BRANCH_TRANSLATIONS[branch.id]?.[language] || { name: branch.name, city: branch.city };
    },
    [language]
  );

  const tIngredient = useCallback(
    (item) => {
      if (!item) return '';
      return INVENTORY_TRANSLATIONS[item.id]?.[language] || item.name || '';
    },
    [language]
  );

  const tNotification = useCallback(
    (notif) => {
      if (!notif) return { title: '', message: '', time: '' };
      return (
        NOTIFICATION_TRANSLATIONS[notif.id]?.[language] || {
          title: notif.title,
          message: notif.message,
          time: notif.time,
        }
      );
    },
    [language]
  );

  const tUnit = useCallback(
    (unit) => UNIT_TRANSLATIONS[unit]?.[language] || unit || '',
    [language]
  );

  const tPrepTime = useCallback(
    (prepTime) => {
      if (!prepTime) return '';
      const suffix = language === 'uz' ? 'daq' : language === 'ru' ? 'мин' : 'min';
      return String(prepTime).replace(/min/gi, suffix);
    },
    [language]
  );

  const formatPrice = useCallback(
    (amount, currency = 'UZS') => formatCurrency(amount, currency, language),
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        tStatus,
        tCategory,
        tCategoryDesc,
        tDish,
        tDishNameById,
        tZone,
        tDept,
        tBranch,
        tIngredient,
        tNotification,
        tUnit,
        tPrepTime,
        formatPrice,
        LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
};

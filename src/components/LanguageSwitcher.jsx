import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage, LANGUAGES } = useLanguage();

  return (
    <div
      className="inline-flex items-center gap-0.5 h-11 rounded-2xl bg-ivory-100 dark:bg-white/5 border border-ivory-300/80 dark:border-white/10 px-1.5 shrink-0"
      role="group"
      aria-label="Language switcher"
    >
      {!compact && (
        <Globe className="w-3.5 h-3.5 text-lavender-600 dark:text-lavender-300 ml-1 mr-0.5 hidden 2xl:block shrink-0" />
      )}
      {LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            title={lang.label}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none whitespace-nowrap transition-all ${
              active
                ? 'bg-gold-400 text-charcoal-950 shadow-sm'
                : 'text-charcoal-600 dark:text-ivory-300 hover:text-charcoal-950 dark:hover:text-white'
            }`}
          >
            {lang.short}
          </button>
        );
      })}
    </div>
  );
}


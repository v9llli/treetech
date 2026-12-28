import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../data/types';
import { STRINGS, type Strings } from './strings';

const KEY = 'tt.lang';

function initialLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

interface Value { lang: Lang; t: Strings; toggle: () => void }
const Context = createContext<Value | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
  }, [lang]);

  const value = { lang, t: STRINGS[lang], toggle: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')) };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useLang() {
  const v = useContext(Context);
  if (!v) throw new Error('LanguageProvider missing');
  return v;
}

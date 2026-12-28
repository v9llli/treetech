import { useEffect } from 'react';
import { useLang } from '../i18n/LanguageContext';

export function useTitle(page?: string) {
  const { t } = useLang();
  useEffect(() => {
    document.title = page ? `${page} · ${t.brand}` : t.brand;
  }, [page, t]);
}

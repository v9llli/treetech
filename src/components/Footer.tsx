import { useLang } from '../i18n/LanguageContext';

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <span>{t.footer}</span>
        <span className="footer-note">{t.demoNote}</span>
      </div>
    </footer>
  );
}

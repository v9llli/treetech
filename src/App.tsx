import { Component, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ErrorState } from './components/States';
import { StoreProvider } from './data/store';
import { LanguageProvider, useLang } from './i18n/LanguageContext';
import { ScrollTrigger } from './lib/motion';
import { Add } from './pages/Add';
import { Detail } from './pages/Detail';
import { Home } from './pages/Home';
import { MapPage } from './pages/MapPage';
import { NotFound } from './pages/NotFound';
import { Recommend } from './pages/Recommend';
import { Seedlings } from './pages/Seedlings';

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ErrorState onRetry={() => location.reload()} /> : this.props.children;
  }
}

function Layout() {
  const { pathname } = useLocation();
  const { t, lang } = useLang();

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
  }, [pathname]);

  // Text direction and web fonts both move things, so scroll positions are measured again.
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [lang, pathname]);

  return (
    <div className="app">
      <a href="#main" className="skip">{t.skip}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/seedlings" element={<Seedlings />} />
            <Route path="/seedlings/:id" element={<Detail />} />
            <Route path="/add" element={<Add />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/recommend" element={<Recommend />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <StoreProvider>
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </StoreProvider>
    </LanguageProvider>
  );
}

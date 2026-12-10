import { useState, useEffect, useCallback } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { themeLivrea } from './themes';
import { LivreaPortfolio } from './components/LivreaPortfolio';
import { LegalPage, type LegalTab } from './components/LegalPage';

type AppRoute = '/' | '/privacy' | '/cookies';

function resolveRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/privacy') return '/privacy';
  if (normalized === '/cookies' || normalized === '/cookie') return '/cookies';
  return '/';
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'Matteo Benassi — Computer Engineering student',
  '/privacy': 'Privacy Policy — Matteo Benassi',
  '/cookies': 'Cookie Policy — Matteo Benassi',
};

export function App() {
  const [emailCopied, setEmailCopied] = useState(false);
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : '/',
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.title = ROUTE_TITLES[route];
  }, [route]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback((target: AppRoute) => {
    if (typeof window !== 'undefined' && window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
  }, []);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('info@benassimatteo.dev');
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    }
  };

  const legalTab: LegalTab | null =
    route === '/privacy' ? 'privacy' : route === '/cookies' ? 'cookies' : null;

  return (
    <Theme theme={themeLivrea} mode="dark">
      {legalTab ? (
        <LegalPage tab={legalTab} onNavigate={handleNavigate} />
      ) : (
        <LivreaPortfolio
          onCopyEmail={handleCopyEmail}
          emailCopied={emailCopied}
          onNavigate={handleNavigate}
        />
      )}
    </Theme>
  );
}

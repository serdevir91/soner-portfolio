import { lazy, Suspense, useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import published from './data/portfolio.json';
import { UI } from './lib/i18n';
import Site from './site/Site';
import CvPage from './cv/CvPage';

const Editor = lazy(() => import('./admin/Editor'));

const readHash = () => {
  const h = window.location.hash;
  if (h.startsWith('#/cv')) return 'cv';
  if (h.startsWith('#/admin') || h === '#admin') return 'admin';
  return 'site';
};

const stored = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};
const store = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* private mode */ }
};

// The menu of erdevirlabs.com. It is the same on every page there (tools/build.py, top()).
function SiteMenu({ lang }) {
  const tx = UI[lang];
  return (
    <header className="sitebar">
      <div className="wrap">
        <a href="https://erdevirlabs.com/" className="brand"><img src="https://erdevirlabs.com/icons/mark.svg" alt="" width="30" height="28" />Erdevir <span>Labs</span></a>
        <nav aria-label="Erdevir Labs">
          <a href="https://erdevirlabs.com/">{tx.menuApps}</a>
          <a href="#top" aria-current="page">{tx.menuPortfolio}</a>
          <a href="https://erdevirlabs.com/contact/?about=portfolio">{tx.contact}</a>
        </nav>
      </div>
    </header>
  );
}

function Nav({ lang, setLang, theme, setTheme, route }) {
  const tx = UI[lang];
  const links = [
    ['#experience', tx.experience], ['#projects', tx.projectsShort], ['#apps', tx.apps],
  ];
  return (
    <div className="top wrap">
      <a href="#top" className="brand">Soner Erdevir</a>
      <nav aria-label={tx.menu}>
        {links.map(([href, label]) => <a key={href} href={href} className="nav-sec">{label}</a>)}
        <a href="#/cv" aria-current={route === 'cv' ? 'page' : undefined}>CV</a>
        <button type="button" className="nav-btn" onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')} aria-label={tx.language}>
          {lang === 'tr' ? 'EN' : 'TR'}
        </button>
        <button type="button" className="nav-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={tx.theme}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </nav>
    </div>
  );
}

function Footer({ name, studio, github }) {
  return (
    <footer className="foot wrap">
      <span>© {new Date().getFullYear()} {name}</span>
      {studio?.url && <a href={studio.url}>{studio.name}</a>}
      {github && <a href={github} target="_blank" rel="noreferrer">GitHub</a>}
    </footer>
  );
}

export default function App() {
  const [route, setRoute] = useState(readHash);
  const [lang, setLang] = useState(() => stored('portfolio_lang', navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en'));
  const [theme, setTheme] = useState(() => stored('portfolio_theme', window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

  useEffect(() => {
    const onHash = () => {
      const next = readHash();
      setRoute(prev => {
        if (prev !== next) window.scrollTo(0, 0);
        return next;
      });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    store('portfolio_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    store('portfolio_lang', lang);
  }, [lang]);

  // When coming back to the site with a section hash, scroll to that section.
  useEffect(() => {
    if (route !== 'site') return;
    const id = window.location.hash.slice(1);
    if (id && !id.startsWith('/')) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, [route]);

  if (route === 'admin') {
    return (
      <Suspense fallback={<div className="loading">…</div>}>
        <Editor published={published} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
      </Suspense>
    );
  }

  const nav = <Nav lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} route={route} />;
  return (
    <>
      <SiteMenu lang={lang} />
      {route === 'cv'
        ? <><div className="stage">{nav}</div><CvPage data={published} lang={lang} /></>
        : <Site data={published} lang={lang} nav={nav} />}
      <Footer name={published.profile?.name} studio={published.studio} github={published.profile?.github} />
    </>
  );
}

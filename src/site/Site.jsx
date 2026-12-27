import { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { L, UI, formatRange, isCurrent, assetUrl, displayUrl } from '../lib/i18n';
import CvMenu from '../components/CvMenu';
import './site.css';

// Same visual system as the Erdevir Labs site: one coloured stage, then flat rows on a plain page.

const list = value => (Array.isArray(value) ? value : []);

function Lines({ items }) {
  if (!items?.length) return null;
  return <ul className="lines">{items.map((b, i) => <li key={i}>{b}</li>)}</ul>;
}

function Lead({ data, lang, tx, nav }) {
  const p = data.profile || {};
  const current = list(data.experience).find(isCurrent);
  return (
    <div className="stage" id="top">
      {nav}
      <div className="lead wrap">
        <div>
          <h1>{p.name}</h1>
          <p className="line">{L(p.headline, lang) || L(p.title, lang)}</p>
          <div className="go">
            <CvMenu data={data} lang={lang} />
            {p.email && <a className="btn btn-ghost" href={`mailto:${p.email}`}>{tx.sendEmail}</a>}
          </div>
          <p className="now">
            {current && <span>{L(current.role, lang)}, {L(current.company, lang)}</span>}
            {L(p.location, lang) && <span>{L(p.location, lang)}</span>}
          </p>
        </div>
        {p.avatar && <img className="photo" src={assetUrl(p.avatar)} alt={p.name} width="640" height="640" />}
      </div>
    </div>
  );
}

function About({ data, lang }) {
  const p = data.profile || {};
  return (
    <section className="facts wrap" id="about">
      <p className="txt">{L(p.bio, lang)}</p>
      {list(p.highlights).length > 0 && (
        <dl>
          {p.highlights.map((h, i) => (
            <div key={i}><dt>{L(h.value, lang)}</dt><dd>{L(h.label, lang)}</dd></div>
          ))}
        </dl>
      )}
    </section>
  );
}

function Experience({ data, lang, tx }) {
  const items = list(data.experience);
  if (!items.length) return null;
  return (
    <section className="list wrap" id="experience">
      <h2 className="big">{tx.workExperience}</h2>
      <ol className="rows">
        {items.map(e => (
          <li key={e.id} className="entry">
            <p className="when">{formatRange(e, lang, true)}</p>
            <div>
              <h3>{L(e.role, lang)}</h3>
              <p className="org">{[L(e.company, lang), L(e.location, lang)].filter(Boolean).join(', ')}</p>
            </div>
            <Lines items={e.bullets?.[lang] || e.bullets?.en} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Projects({ data, lang, tx }) {
  const items = list(data.projects);
  if (!items.length) return null;
  return (
    <section className="list wrap" id="projects">
      <h2 className="big">{tx.projects}</h2>
      <div className="works">
        {items.map(pr => (
          <article key={pr.id} className="work">
            <div>
              <h3>{L(pr.name, lang)}</h3>
              {L(pr.subtitle, lang) && <p className="sub">{L(pr.subtitle, lang)}</p>}
              <p className="org">{[L(pr.role, lang), formatRange(pr, lang, true)].filter(Boolean).join(', ')}</p>
            </div>
            <div>
              <Lines items={pr.bullets?.[lang] || pr.bullets?.en} />
              {list(pr.tags).length > 0 && <p className="tags">{pr.tags.map(t => L(t, lang)).join(', ')}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AppLinks({ app, tx }) {
  const links = [
    app.playStoreUrl && [app.playStoreUrl, 'Google Play'],
    app.microsoftStoreUrl && [app.microsoftStoreUrl, 'Microsoft Store'],
    app.testFlightUrl && [app.testFlightUrl, tx.testFlight],
    app.githubUrl && [app.githubUrl, tx.source],
  ].filter(Boolean);
  if (!links.length) return <p className="get"><span>{list(app.platforms).join(', ')}</span></p>;
  return <p className="get">{links.map(([href, label]) => <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a>)}</p>;
}

const APPS_FIRST = 8;

function Apps({ data, lang, tx, preview }) {
  const apps = list(data.apps);
  const studio = data.studio;
  const [showAll, setShowAll] = useState(false);
  if (!apps.length) return null;
  const shown = showAll || preview ? apps : apps.slice(0, APPS_FIRST);
  return (
    <section className="list wrap" id="apps">
      <h2 className="big">{lang === 'tr' ? 'Uygulamalar ve araçlar' : 'Apps and tools'}</h2>
      <p className="under">{tx.appsLead}</p>
      <ul className="rows">
        {shown.map(app => (
          <li key={app.id} className="row">
            {app.icon
              ? <img src={assetUrl(app.icon)} alt="" width="56" height="56" loading="lazy" />
              : <span className="mono-icon" aria-hidden="true">{(app.name || '?').slice(0, 1)}</span>}
            <div>
              <h3>{app.webUrl ? <a href={app.webUrl}>{app.name}</a> : app.name}</h3>
              <p>{L(app.tagline, lang)}</p>
            </div>
            <AppLinks app={app} tx={tx} />
          </li>
        ))}
      </ul>
      <div className="go">
        {apps.length > APPS_FIRST && !preview && (
          <button type="button" className="btn btn-solid" onClick={() => setShowAll(v => !v)} aria-expanded={showAll}>
            {showAll ? tx.showFewer : tx.showAllApps(apps.length)}
          </button>
        )}
        {studio?.url && <a className="btn btn-ghost" href={studio.url}>{tx.allApps}</a>}
      </div>
    </section>
  );
}

function Skills({ data, lang, tx }) {
  const groups = list(data.skills);
  if (!groups.length) return null;
  const langs = list(data.languages);
  return (
    <section className="list wrap" id="skills">
      <h2 className="big">{tx.technicalSkills}</h2>
      <dl className="table">
        {groups.map(g => (
          <div key={g.id}><dt>{L(g.category, lang)}</dt><dd>{list(g.tags).map(t => L(t, lang)).join(', ')}</dd></div>
        ))}
        {langs.length > 0 && (
          <div>
            <dt>{tx.languages}</dt>
            <dd>{langs.map(l => `${L(l.name, lang)} (${L(l.level, lang)})`).join(', ')}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function Education({ data, lang, tx }) {
  const items = list(data.education);
  if (!items.length) return null;
  return (
    <section className="list wrap" id="education">
      <h2 className="big">{tx.education}</h2>
      <ol className="rows">
        {items.map(ed => (
          <li key={ed.id} className="entry">
            <p className="when">{formatRange(ed, lang, true)}</p>
            <div>
              <h3>{L(ed.school, lang)}</h3>
              <p className="org">{L(ed.location, lang)}</p>
            </div>
            <p className="what">{L(ed.degree, lang)}{L(ed.note, lang) && <><br /><b>{L(ed.note, lang)}</b></>}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function References({ data, lang, tx }) {
  const refs = list(data.references);
  if (!refs.length) return null;
  return (
    <section className="list wrap" id="references">
      <h2 className="big">{tx.references}</h2>
      <ul className="refs">
        {refs.map(r => (
          <li key={r.id}>
            <h3>{r.name}</h3>
            <p>{[L(r.role, lang), L(r.organization, lang)].filter(Boolean).join(', ')}</p>
            {L(r.department, lang) && <p>{L(r.department, lang)}</p>}
            <p className="get">
              {r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}
              {r.phone && <a href={`tel:${r.phone.replace(/\s+/g, '')}`}>{r.phone}</a>}
              {r.profileUrl && <a href={r.profileUrl} target="_blank" rel="noreferrer">{displayUrl(r.profileUrl)}</a>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contact({ data, tx }) {
  const p = data.profile || {};
  return (
    <section className="who" id="contact">
      <div className="wrap">
        <div>
          <h2 className="big">{tx.getInTouch}</h2>
          <p className="txt">{tx.contactLead}</p>
        </div>
        <div className="reach">
          {p.email && <a className="mail" href={`mailto:${p.email}`}><Mail size={22} aria-hidden="true" /> {p.email}</a>}
          {p.phone && <a href={`tel:${p.phone.replace(/\s+/g, '')}`}><Phone size={18} aria-hidden="true" /> {p.phone}</a>}
          <p className="get">
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
            {p.github && <a href={p.github} target="_blank" rel="noreferrer">GitHub</a>}
            <a href="#/cv">{tx.viewCv}</a>
            <a href="https://erdevirlabs.com/contact/?about=portfolio">{tx.askForm}</a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Site({ data, lang, nav = null, preview = false }) {
  const tx = UI[lang];
  const props = { data, lang, tx };
  return (
    <main className="site">
      <Lead {...props} nav={nav} />
      <About {...props} />
      <Experience {...props} />
      <Projects {...props} />
      <Apps {...props} preview={preview} />
      <Skills {...props} />
      <Education {...props} />
      <References {...props} />
      <Contact {...props} />
    </main>
  );
}

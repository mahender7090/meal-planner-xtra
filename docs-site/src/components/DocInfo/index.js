import React from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import { usePluginData } from '@docusaurus/useGlobalData';
import styles from './styles.module.css';

// Fixed time zone (the project reads "today" in Europe/Brussels), so the server build and the browser agree.
const format = (iso) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));

function Person({ name, role }) {
  return (
    <span>
      <strong>{name}</strong>
      {role ? ` (${role})` : ''}
    </span>
  );
}

export default function DocInfo() {
  const { metadata, frontMatter } = useDoc();
  const data = usePluginData('doc-history');
  const key = (metadata.source || '').replace(/^@site\/\.\.\/[^/]+\//, '');
  const info = data && data.docs ? data.docs[key] : undefined;
  if (!info) {
    // A page that was added while the site was running: the history is read when the site starts.
    return (
      <div className={styles.box} role="note" aria-label="Document information">
        <p className={styles.local}>
          Document information is not loaded yet for this page. Restart the site (stop it, then `npm start`) to load it.
        </p>
      </div>
    );
  }

  const { created, last, people, history, localChange, changes } = info;
  // Owner: set `owner:` in the document's front matter to override. Otherwise the person who added it.
  const declaredOwner = frontMatter.owner || null;
  const author = frontMatter.author || null;

  return (
    <div className={styles.box} role="note" aria-label="Document information">
      <dl className={styles.grid}>
        <div>
          <dt>Owner</dt>
          <dd>
            {declaredOwner ? (
              declaredOwner
            ) : created ? (
              <Person name={created.name} role={created.role} />
            ) : (
              'not shared yet'
            )}
            {!declaredOwner && created ? <span className={styles.hint}> (added it)</span> : null}
          </dd>
        </div>
        {author ? (
          <div>
            <dt>Author (document)</dt>
            <dd>{String(author)}</dd>
          </div>
        ) : null}
        <div>
          <dt>Created</dt>
          <dd>{created ? format(created.date) : 'not shared yet'}</dd>
        </div>
        <div>
          <dt>Last changed</dt>
          <dd>
            {last ? (
              <>
                <Person name={last.name} role={last.role} />, {format(last.date)}
              </>
            ) : (
              'not shared yet'
            )}
          </dd>
        </div>
        <div>
          <dt>Changes by</dt>
          <dd>
            {people.length
              ? people.map((p, i) => (
                  <React.Fragment key={p.name}>
                    {i ? ', ' : ''}
                    {p.name} ({p.changes})
                  </React.Fragment>
                ))
              : 'nobody yet'}
          </dd>
        </div>
      </dl>
      {localChange ? (
        <p className={styles.local}>
          {localChange === 'new' ? 'New on this machine' : 'Edited on this machine'}: not yet shared with the team.
        </p>
      ) : null}
      {history.length ? (
        <details className={styles.details}>
          <summary>History ({changes} {changes === 1 ? 'change' : 'changes'})</summary>
          <ul>
            {history.map((h) => (
              <li key={h.date + h.name}>
                {format(h.date)}: {h.name}
                {h.role ? ` (${h.role})` : ''}
              </li>
            ))}
            {changes > history.length ? <li>and {changes - history.length} earlier</li> : null}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

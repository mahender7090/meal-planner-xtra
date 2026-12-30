// Reads the repository history of every document under the docs folder, so each page can show
// who created it, who changed it and when. Runs at start and on every build; no extra tools needed.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const SKIP_DIRS = new Set(['node_modules', '.git']);

function git(cwd, args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  } catch {
    return null;
  }
}

function listMarkdown(dir, skip) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || skip.some((s) => full.split(path.sep).join('/').includes(s))) continue;
      out.push(...listMarkdown(full, skip));
    } else if (/\.mdx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

// "Update by Wim Luyckx (Analyst), team santa — ..." gives the role.
function roleOf(subject) {
  const m = /\(([^()]+)\),\s*team\b/.exec(subject || '');
  return m ? m[1] : '';
}

module.exports = function docHistoryPlugin(context, options) {
  const docsDir = path.resolve(context.siteDir, options.docsPath);
  const skip = options.skip || [];

  return {
    name: 'doc-history',

    getPathsToWatch() {
      return [path.join(docsDir, '**/*.{md,mdx}')];
    },

    async loadContent() {
      const root = (git(docsDir, ['rev-parse', '--show-toplevel']) || '').trim();
      if (!root) return { docs: {} };

      const docs = {};
      for (const file of listMarkdown(docsDir, skip)) {
        const key = path.relative(docsDir, file).split(path.sep).join('/');
        const rel = path.relative(root, file).split(path.sep).join('/');

        const log = git(root, ['log', '--follow', '--no-merges', '--format=%an%x09%aI%x09%s', '--', rel]);
        const commits = (log || '')
          .split('\n')
          .filter(Boolean)
          .map((line) => {
            const [name, date, ...subject] = line.split('\t');
            return { name, date, role: roleOf(subject.join('\t')) };
          });

        const status = (git(root, ['status', '--porcelain', '--', rel]) || '').trim();
        const localChange = status ? (status.startsWith('??') ? 'new' : 'edited') : '';

        const people = new Map();
        for (const c of commits) {
          const p = people.get(c.name) || { name: c.name, role: '', changes: 0, last: c.date };
          p.changes += 1;
          if (!p.role && c.role) p.role = c.role; // newest commit first, so the newest known role
          people.set(c.name, p);
        }

        docs[key] = {
          created: commits.length ? commits[commits.length - 1] : null,
          last: commits.length ? commits[0] : null,
          changes: commits.length,
          people: [...people.values()],
          history: commits.slice(0, 10),
          localChange,
        };
      }
      return { docs };
    },

    async contentLoaded({ content, actions }) {
      actions.setGlobalData(content);
    },
  };
};

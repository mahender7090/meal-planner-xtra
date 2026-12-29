# docs-site

Docusaurus site for the team. It renders `../initiative-store/` in place (nothing is copied), including the mermaid diagrams.

**Open it locally**

```
cd docs-site
npm install     # first time only
npm start       # opens http://localhost:3000
```

After a teammate shares new work, bring it in (`node .claude/hooks/workspace.js update` from the repo root); the dev server reloads by itself.

- `npm run build` writes a static copy to `build/`; `npm run serve` serves it.
- This folder is not in the root `package.json` workspaces, so it has its own `node_modules` and lock file.
- Config: `docusaurus.config.js` (docs path, mermaid, plain-markdown mode). Do not put documents here; they belong in `initiative-store/`.

## Who owns and changed each document

Every page shows a box under the breadcrumbs: **Owner**, **Created**, **Last changed** (who, role, when), **Changes by** (each person and how many changes) and a **History** list.

- It is read from the repository history by `plugins/doc-history.js`. Nothing to maintain by hand.
- **Owner** is the person who first added the document. To name someone else, add `owner: "Name (Role)"` to the document's front matter. If the document has an `author:` line, it is shown too.
- **Roles** come from the shared work, which records them. Older commits without a role show the name only.
- **Dates** are when the work was shared with the team (when the session ended or someone pressed share), not when it was typed. Times are Europe/Brussels.
- A document that is new or edited on your machine but not yet shared shows "not yet shared with the team".
- Merge commits are ignored. A document that was renamed keeps its history.
- After a teammate shares work and you pull it in, refresh the page. Restart the server if the box looks stale.

## If a page does not update (OneDrive)

If this repo sits inside a OneDrive folder, OneDrive can briefly lock files in `docs-site/.docusaurus/` while the server reloads and log an `EBUSY` error. Refresh the browser. If it persists, stop the server, run `npm run clear`, and start again.

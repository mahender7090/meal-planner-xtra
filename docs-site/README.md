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

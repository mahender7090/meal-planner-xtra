// Docusaurus site for the team. It reads the BMad output in ../initiative-store in place:
// nothing is copied, so what the PO, PM, Analyst and Architect write shows up here after a refresh.
// @ts-check

/** Turn BMad folder names into readable sidebar labels (initiative-foo-bar -> Foo bar). */
function prettify(label) {
  const text = label.replace(/^(initiative|program|epic)-/, '').replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function prettifyItems(items) {
  return items.map((item) =>
    item.type === 'category'
      ? { ...item, label: prettify(item.label), items: prettifyItems(item.items) }
      : item,
  );
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Meal Planner',
  tagline: 'Team documentation, rendered from initiative-store/',
  url: 'http://localhost:3000',
  baseUrl: '/',
  favicon: undefined,

  // Some documents link to files that are not docs (recipe data, code). Warn, do not fail.
  onBrokenLinks: 'warn',
  onBrokenAnchors: 'warn',

  markdown: {
    // .md files are plain CommonMark (text like <x> or {y} is not parsed as JSX). Only .mdx is MDX.
    format: 'detect',
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'warn' },
  },
  themes: ['@docusaurus/theme-mermaid'],
  plugins: [['./plugins/doc-history', { docsPath: '../initiative-store', skip: ['exercise/data/'] }]],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: '../initiative-store',
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          exclude: [
            '**/node_modules/**',
            'exercise/data/**', // recipe data, not documentation
          ],
          sidebarItemsGenerator: async ({ defaultSidebarItemsGenerator, ...args }) =>
            prettifyItems(await defaultSidebarItemsGenerator(args)),
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],

  themeConfig: {
    navbar: {
      title: 'Meal Planner',
      items: [],
    },
    docs: { sidebar: { hideable: true } },
    mermaid: { theme: { light: 'neutral', dark: 'dark' } },
    colorMode: { respectPrefersColorScheme: true },
    footer: { style: 'dark', copyright: 'Source: initiative-store/ in the repository.' },
  },
};

module.exports = config;

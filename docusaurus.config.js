// @ts-check

const codeThemes = require('prism-react-renderer').themes

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'YOURLS',
  tagline: 'Your Own URL Shortener',
  url: 'https://yourls.org',
  baseUrl: '/',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  favicon: 'assets/images/favicon.svg',

  // GitHub pages deployment config.
  organizationName: 'YOURLS',
  projectName: 'website',

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/YOURLS/website/edit/main/',
        },
        blog: {
          showReadingTime: true,
          blogSidebarTitle: 'Latest posts',
          blogSidebarCount: 10,
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  plugins: [
    [
      require.resolve('./plugins/llms-txt'),
      {
        intro:
          'YOURLS is a self-hosted URL shortener written in PHP with a MySQL database. ' +
          'It provides an admin interface, click statistics, a JSON/XML/plain text API (`yourls-api.php`) ' +
          'and a plugin system built on actions and filters (`yourls_add_action()`, `yourls_add_filter()`). ' +
          'Plugins can also short-circuit most core functions with `shunt_*` filters.',
        sidebarLabels: { docs: 'Documentation', dev: 'Development' },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'assets/images/splash.png',
      navbar: {
        title: 'YOURLS',
        logo: {
          alt: 'YOURLS Logo',
          src: 'assets/images/favicon.svg',
        },
        items: [
          {
            type: 'search',
            position: 'left',
          },
          {
            type: 'doc',
            docId: 'introduction',
            position: 'right',
            label: 'Docs',
          },
          {
            type: 'docSidebar',
            position: 'right',
            sidebarId: 'dev',
            label: 'Development',
          },
          { to: '/blog', label: 'Blog', position: 'right' },
          {
            type: 'dropdown',
            position: 'right',
            label: 'Resources',
            items: [
              {
                label: 'Awesome YOURLS',
                href: 'https://github.com/YOURLS/awesome',
              },
              {
                label: 'Plugin sample',
                href: 'https://github.com/YOURLS/plugin-sample',
              },
            ],
          },
          {
            type: 'dropdown',
            position: 'right',
            label: 'References',
            items: [
              { label: 'Hooklist', href: 'https://yourls.org/hooklist.php' },
              { label: 'XRef', href: 'https://yourls.org/xref/' },
            ],
          },
          { to: 'sponsor', label: 'Sponsor', position: 'right' },
          {
            href: 'https://github.com/YOURLS/YOURLS',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `Code licensed MIT, documentation CC BY 4.0<br>Copyright © 2009-present · YOURLS Contributors`,
      },
      prism: {
        theme: codeThemes.github,
        darkTheme: codeThemes.dracula,
        additionalLanguages: ['php', 'apacheconf', 'nginx'],
      },
      algolia: {
        appId: '0OPRSQO7WN',
        apiKey: '690f80e826ffeb1920dea258742fb626', // gitleaks:allow (public Algolia search-only key)
        indexName: 'yourls',
      },
    }),
}

module.exports = config

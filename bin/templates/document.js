import { html } from '@lit-labs/ssr';

export default (body, meta = {}, sidebar = '', aside = '', pagination = '') => html`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${meta.title ? `${meta.title} - Docs` : 'Docs'}</title>
    <style>
      .cloak:has(:not(:defined)) { animation: 2s step-end fouce-cloak; }
      @keyframes fouce-cloak {
          from { opacity: 0; }
          to { opacity: 1; }
      }
    </style>
    <link rel="preload" href="/assets/css/main.css" as="style">
    <link rel="preload" href="/assets/css/highlight.css" as="style">
    <link rel="stylesheet" href="/assets/css/main.css">
    <link rel="stylesheet" href="/assets/css/highlight.css">
    <script type="importmap">
    {
        "imports": {
            "lit": "/assets/js/libs/lit.js"
        }
    }
    </script>
    <script type="module" src="/assets/js/components.js" defer></script>
    <script type="module" src="/assets/js/main.js" defer></script>
  </head>
  <body class="cloak">
    <input type="checkbox" id="nav-toggle" class="nav-toggle-input">
    <a href="#main" class="skip-link">Skip to content</a>
    <header class="header">
      <div class="header-inner">
        <label for="nav-toggle" class="nav-toggle-btn" aria-label="Toggle navigation">
          <span></span>
        </label>
        <a href="/" class="logo">Docs</a>
        <nav aria-label="Main navigation"></nav>
      </div>
    </header>
    <label for="nav-toggle" class="nav-backdrop"></label>
    <div class="page">
      <nav class="sidebar" aria-label="Sidebar navigation">${sidebar}</nav>
      <main id="main" class="main" tabindex="-1">${body}${pagination}</main>
      <aside class="toc" aria-label="On this page">${aside}</aside>
    </div>
  </body>
</html>`;

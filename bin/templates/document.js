export default (body, meta = {}, sidebar = '', aside = '') => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${meta.title ? `${meta.title} - Docs` : 'Docs'}</title>
    <link rel="preload" href="/assets/css/main.css" as="style">
    <link rel="preload" href="/assets/css/highlight.css" as="style">
    <link rel="stylesheet" href="/assets/css/main.css">
    <link rel="stylesheet" href="/assets/css/highlight.css">
    <script type="module" src="/assets/js/main.js" defer></script>
  </head>
  <body>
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
      <main id="main" class="main" tabindex="-1">${body}</main>
      <aside class="toc" aria-label="On this page">${aside}</aside>
    </div>
  </body>
</html>`;

# AGENT.md

## What This Repo Is

A server-side rendered documentation site that treats markdown files as a file-based CMS. On startup, it reads all `.md` files from the `/docs` and `/elements` directories, parses their frontmatter, and loads them into an in-memory SQLite database. From there, Fastify serves rendered HTML, raw markdown, a search index, and an LLM-friendly navigation export.

## Project Structure

```
bin/
  server.js                  — Fastify server entry point (port 3000)
  build.js                   — esbuild bundler config
  templates/
    document.js              — HTML page template
    404.js / 5xx.js          — Error page templates
    client/
      js/main.js             — Client-side JS entry point
      css/                   — Stylesheet sources (main, vars, base, layout, navigation)
  plugins/
    database/database.js     — SQLite in-memory DB with FTS5 full-text search
    database/tree.js         — Hierarchical tree builder from DB rows
    hierarchy/hierarchy.js   — Glob-watches docs/**/*.md and elements/**/*.md, registers routes
    markdown/markdown.js     — unified/remark pipeline; HTML and raw MD processors
    markdown/toc.js          — rehype plugin; extracts h2/h3 headings into vfile.data.toc
    markdown/links.js        — remark plugin; rewrites internal links to absolute URLs with correct extension
    navigation/navigation.js — Navigation plugin; renders sidebar HTML
    navigation/nav.js        — Navigation rendering helpers
    caching/caching.js       — LRU response cache with x-cache headers
assets/                      — Build output (JS and CSS bundles, gitignored)
docs/                        — Markdown documentation source files
elements/                    — Markdown element/component documentation source files
static/                      — Static assets served directly
```

## Routes

| Route | Description |
|---|---|
| `GET /` | Welcome / landing page |
| `GET /llms.txt` | Full navigation tree as plain markdown (for LLMs) |
| `GET /search-index.json` | Paginated search index of all documents |
| `GET /:path.html` | Rendered HTML for a markdown document |
| `GET /:path.md` | Raw markdown source for a document |

## Runtime Stack

| Concern | Tool |
|---|---|
| HTTP server | [Fastify](https://fastify.dev/) v5 |
| Compression | `@fastify/compress` (Brotli) |
| Static files | `@fastify/static` |
| Database | SQLite in-memory via `better-sqlite3`-style prepared statements |
| Full-text search | SQLite FTS5 virtual table |
| Markdown parsing | `unified` + `remark-parse` + `remark-gfm` |
| Markdown → HTML | `remark-rehype` + `rehype-raw` + `rehype-slug` + `rehype-stringify` |
| Markdown → Markdown | `remark-stringify` (link rewriting for raw `.md` output) |
| Syntax highlighting | `rehype-highlight` + `highlight.js` |
| Frontmatter parsing | `gray-matter` |
| Response caching | `lru-cache` (max 2000 entries) |

## Build Stack

| Concern | Tool |
|---|---|
| Bundler | [esbuild](https://esbuild.github.io/) |
| JS output | `assets/js/main.js` (ESM, minified) |
| CSS output | `assets/css/main.css` + `assets/css/highlight.css` |

## npm Scripts

```bash
npm run build   # Bundle client JS and CSS via esbuild
npm start       # Start server
npm run dev     # Start server with --watch (restarts on file changes)
```

## Markdown Frontmatter

Each `.md` file can include frontmatter parsed by `gray-matter`:

| Field | Type | Description |
|---|---|---|
| `title` | string | Document title |
| `categories` | string[] | Tags for category filtering |
| `order` | string[] | Ordered list of child paths for sidebar ordering |

`_index.md` files in a folder act as folder metadata (title and ordering), not as standalone documents.

## Key Behaviours

- **In-memory DB**: populated at startup; no persistence between restarts.
- **Dynamic routes**: registered per `.md` file found by the hierarchy plugin at startup.
- **Caching**: LRU cache on all routes except `/assets/` and `/static/`; cache hits add `x-cache: HIT` header.
- **Link rewriting**: internal links in markdown are rewritten to absolute URLs at render time. `.html` requests produce links ending in `.html`; `.md` requests produce links ending in `.md`. External links and fragment-only links are left untouched.
- **Raw HTML in markdown**: embedded HTML (including web components) is preserved in output via `rehype-raw`.
- **CSS design tokens**: defined in `bin/templates/client/css/vars.css` — color palette, typography (Inter), layout dimensions.
- **Layout**: semantic HTML with header, sidebar nav, main content area, and TOC aside panel; mobile nav uses a checkbox toggle.

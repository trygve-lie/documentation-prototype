import { join } from 'node:path';

import { PORT } from './config.js';

import { renderThunked, html } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';

import fastifyCompress from '@fastify/compress';
import fastifyEtag from '@fastify/etag';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';

import pluginDatabase from './plugins/database/database.js';
import pluginNavigation from './plugins/navigation/navigation.js';
import pluginHierarchy from './plugins/hierarchy/hierarchy.js';
import pluginMarkdown from './plugins/markdown/markdown.js';
import pluginCaching from './plugins/caching/caching.js';

import document from './templates/document.js';
import search from './templates/search.js';

const app = Fastify({ 
  logger: true, 
  disableRequestLogging: true, 
  routerOptions: { 
    ignoreTrailingSlash: true 
  } 
});

await app.register(fastifyCompress, { encodings: ['br'] });
await app.register(fastifyEtag);

await app.register(pluginDatabase, {});
await app.register(pluginNavigation, {});
await app.register(pluginHierarchy, {});
await app.register(pluginMarkdown, {});
await app.register(pluginCaching, {
  exclude: ['/assets/', '/static/'],
  enabled: true,
});

await app.register(fastifyStatic, {
  root: join(process.cwd(), 'assets'),
  prefix: '/assets/',
  decorateReply: false,
  maxAge: 3600 * 1000,
});

await app.register(fastifyStatic, {
  root: join(process.cwd(), 'static'),
  prefix: '/static/',
  decorateReply: false,
  maxAge: 3600 * 1000,
});

app.get('/', async (request, reply) => {
  const page = document(html`<h1>Hello hello</h1>`, { title: 'Welcome to WARP' });

  reply.headers({
      "content-type": "text/html;charset=utf-8",
  });

  return reply.send(await collectResult(renderThunked(page, {
    deferHydration: false
  })));
});

app.get('/llms.txt', async (request, reply) => {
  const base = `${request.protocol}://${request.hostname}`;

  const renderNodes = (nodes, depth = 2) => {
    const lines = [];
    const heading = '#'.repeat(Math.min(depth, 4));
    for (const { title, path, doc, children } of nodes) {
      if (doc) lines.push(`- [${title}](${base}/${path}.md)`);
      if (children.length > 0) {
        if (!doc) lines.push(`\n${heading} ${title}`);
        lines.push(renderNodes(children, depth + 1));
      }
    }
    return lines.join('\n');
  };

  const sections = app.db.tree().map((node) => {
    const heading = `## ${node.title}`;
    const body = node.doc
      ? `- [${node.title}](${base}/${node.path}.md)\n${renderNodes(node.children, 3)}`
      : renderNodes(node.children, 3);
    return `${heading}\n\n${body}`;
  }).join('\n\n');

  const content = `# Documentation\n\n> An overview of all documents available on this server.\n\n${sections}\n`;
  return reply.mdRAW({ content });
});

app.get('/search', async (request, reply) => {
  const q = (request.query.q ?? '').trim();
  const ftsQuery = q.split(/\s+/).filter(Boolean).map(t => `${t.replace(/["*^]/g, '')}*`).join(' ');
  let results = [];
  try {
    results = ftsQuery ? app.db.search(ftsQuery) : [];
  } catch {
    results = [];
  }
  const sidebar = app.navigation.menu();
  const page = document(search(q, results), { title: 'Search' }, sidebar);
  reply.headers({ 'content-type': 'text/html;charset=utf-8' });
  return reply.send(await collectResult(renderThunked(page, { deferHydration: false })));
});

app.get('/search-index.json', async (request, reply) => {
  const page  = Math.max(0, parseInt(request.query.page  ?? '0',  10) || 0);
  const limit = Math.min(100, Math.max(1, parseInt(request.query.limit ?? '20', 10) || 20));
  const base  = `${request.protocol}://${request.hostname}`;

  const { total, documents } = app.db.paginate({ page, limit });
  const totalPages = Math.ceil(total / limit);

  return reply.type('application/json').send({
    total,
    page,
    limit,
    next: page < totalPages - 1 ? `${base}/search-index.json?page=${page + 1}&limit=${limit}` : null,
    documents: documents.map(({ path, title, content, categories }) => ({
      title,
      text:       content,
      location:   `${base}/${path}.html`,
      path,
      categories,
    })),
  });
});

app.setNotFoundHandler((request, reply) => {
  reply.code(404).type('text/plain').send('404 Not Found');
});

try {
  const address = await app.listen({ port: PORT });
  // app.log.info(`Listening on ${address}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

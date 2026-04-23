import { readFile, glob } from 'node:fs/promises';
import { sep, basename } from 'node:path';
import matter from 'gray-matter';
import fp from 'fastify-plugin';

import document from '../../templates/document.js';

const EXCLUDE = ['node_modules', 'README.md'];

const formatDuration = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60_000).toFixed(2)}min`;
};

export default fp(
  async (fastify, {} = {}) => {
    const start = performance.now();
    let count = 0;
    const matches = glob('{elements,docs}/**/*.md', {
      cwd: process.cwd(),
      exclude: (entry) => EXCLUDE.some((pattern) => entry?.includes(pattern)),
    });
    for await (const match of matches) {
      const markdown = await readFile(match, 'utf-8');
      const { content, data } = matter(markdown);

      const pathname = new URL(match.replaceAll(sep, '/'), 'file:///').pathname;
      const url = pathname.slice(1, -'.md'.length);

      if (basename(match) === '_index.md') {
        const folderPath = url.slice(0, -'/_index'.length);
        fastify.db.insertFolderMeta(folderPath, data.title ?? '', data.order ?? []);
        continue;
      }

      fastify.db.insert(url, data.title ?? '', content, data.categories ?? []);
      fastify.log.debug(`Loading: ${url}`);
      count++;

      fastify.route({
        method: 'GET',
        url: `/${url}.html`,
        config: { key: url },
        handler: async function (request, reply) {
          const { key } = request.routeOptions.config;
          const file = fastify.db.get(key);
          try {
            const base = `${request.protocol}://${request.host}`;
            return reply.mdHTML(file, document, fastify.navigation.menu(key), base, fastify.navigation.pagination(key));
          } catch {
            return reply.code(404).type('text/plain').send('404 Not Found');
          }
        },
      });

      fastify.route({
        method: 'GET',
        url: `/${url}.md`,
        config: { key: url },
        handler: async function (request, reply) {
          const { key } = request.routeOptions.config;
          const file = fastify.db.get(key);
          try {
            const base = `${request.protocol}://${request.host}`;
            return reply.mdRAW(file, base);
          } catch {
            return reply.code(404).type('text/plain').send('404 Not Found');
          }
        },
      });
    }

    const duration = Math.round(performance.now() - start);
    fastify.log.info(`Loaded ${count} markdown files in ${formatDuration(duration)}`);
  },
  {
    fastify: '5',
    name: 'plugin-hierarchy',
    dependencies: ['plugin-database', 'plugin-navigation'],
  },
);

import fp from 'fastify-plugin';
import { toRenderTree, renderNav } from './menu.js';
import { flattenTree } from './pagination.js';

export default fp(
  async (fastify, {} = {}) => {
    let renderTree = [];

    fastify.addHook('onReady', async () => {
      renderTree = toRenderTree(fastify.db.tree());
    });

    fastify.decorate('navigation', {
      render(activePath = '') {
        const activeHref = activePath ? `/${activePath}.html` : null;
        return renderNav(renderTree, activeHref);
      },
      neighbors(path) {
        const flat = flattenTree(renderTree);
        const idx = flat.findIndex(({ href }) => href === `/${path}.html`);
        return {
          prev: idx > 0 ? flat[idx - 1] : null,
          next: idx < flat.length - 1 ? flat[idx + 1] : null,
        };
      },
    });
  },
  {
    fastify: '5',
    name: 'plugin-navigation',
    dependencies: ['plugin-database'],
  },
);

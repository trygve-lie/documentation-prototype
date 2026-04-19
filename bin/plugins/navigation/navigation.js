import fp from 'fastify-plugin';
import { toRenderTree, renderNav } from './nav.js';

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
    });
  },
  {
    fastify: '5',
    name: 'plugin-navigation',
    dependencies: ['plugin-database'],
  },
);

import fp from 'fastify-plugin';

import { renderPagination } from './pagination.js';
import { renderMenu } from './menu.js';

/**
 * @param {object[]} dbTree
 * @returns {{ renderTree: RenderNode[], flatTree: { href: string, label: string }[] }}
 */
const toRenderTree = (dbTree) => {
  const flatTree = [];
  const visit = ({ title, doc, children }) => {
    const href = doc ? `/${doc.path}.html` : null;
    if (href) flatTree.push({ href, label: title });
    return { label: title, href, children: children.map(visit) };
  };
  return { renderTree: dbTree.map(visit), flatTree };
};

export default fp(
  async (fastify, {} = {}) => {
    let renderTree = [];
    let flatTree = [];

    fastify.addHook('onReady', async () => {
      ({ renderTree, flatTree } = toRenderTree(fastify.db.tree()));
    });

    fastify.decorate('navigation', {
      menu(currentPath = '') {
        const activeHref = currentPath ? `/${currentPath}.html` : null;
        return renderMenu(renderTree, activeHref);
      },
      pagination(currentPath = '') {
        const idx = flatTree.findIndex(({ href }) => href === `/${currentPath}.html`);
        const prev = idx > 0 ? flatTree[idx - 1] : null;
        const next = idx < flatTree.length - 1 ? flatTree[idx + 1] : null;
        return renderPagination(prev, next);
      },
    });
  },
  {
    fastify: '5',
    name: 'plugin-navigation',
    dependencies: ['plugin-database'],
  },
);

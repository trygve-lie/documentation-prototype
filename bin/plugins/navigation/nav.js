/**
 * @typedef {{ label: string, href: string | null, children: RenderNode[] }} RenderNode
 */

/**
 * Maps a db tree node to a render node.
 *
 * @param {{ title: string, doc: { path: string } | null, children: object[] }} node
 * @returns {RenderNode}
 */
const toRenderNode = ({ title, doc, children }) => ({
  label: title,
  href: doc ? `/${doc.path}.html` : null,
  children: children.map(toRenderNode),
});

/**
 * Maps a db tree to an array of render nodes.
 *
 * @param {object[]} dbTree
 * @returns {RenderNode[]}
 */
export const toRenderTree = (dbTree) => dbTree.map(toRenderNode);

/**
 * Renders a single navigation node to HTML.
 *
 * @param {RenderNode} node
 * @param {string | null} activeHref
 * @returns {string}
 */
const renderNode = ({ label, href, children }, activeHref) => {
  const nested = children.length
    ? `<ul>${children.map((n) => renderNode(n, activeHref)).join('')}</ul>`
    : '';
  const inner = href
    ? `<a href="${href}"${href === activeHref ? ' class="active"' : ''}>${label}</a>`
    : `<span class="nav-heading">${label}</span>`;
  return `<li>${inner}${nested}</li>`;
};

/**
 * Renders an array of render nodes to a navigation HTML string.
 *
 * @param {RenderNode[]} nodes
 * @param {string | null} activeHref - href of the currently active page
 * @returns {string}
 */
export const renderNav = (nodes, activeHref = null) => {
  if (!nodes.length) return '';
  return `<ul>${nodes.map((n) => renderNode(n, activeHref)).join('')}</ul>`;
};

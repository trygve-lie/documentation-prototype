import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';

/**
 * @typedef {{ label: string, href: string | null, children: RenderNode[] }} RenderNode
 */

/**
 * @param {{ title: string, doc: { path: string } | null, children: object[] }} node
 * @returns {RenderNode}
 */
const toRenderNode = ({ title, doc, children }) => ({
  label: title,
  href: doc ? `/${doc.path}.html` : null,
  children: children.map(toRenderNode),
});

/**
 * @param {object[]} dbTree
 * @returns {RenderNode[]}
 */
export const toRenderTree = (dbTree) => dbTree.map(toRenderNode);

/**
 * @param {RenderNode} node
 * @param {string | null} activeHref
 */
const renderNode = ({ label, href, children }, activeHref) => {
  const nested = children.length
    ? html`<ul>${children.map((n) => renderNode(n, activeHref))}</ul>`
    : nothing;
  const inner = href
    ? html`<a href="${href}" class="${href === activeHref ? 'active' : nothing}">${label}</a>`
    : html`<span class="nav-heading">${label}</span>`;
  return html`<li>${inner}${nested}</li>`;
};

/**
 * @param {RenderNode[]} nodes
 * @param {string | null} activeHref
 */
export const renderNav = (nodes, activeHref = null) => {
  if (!nodes.length) return nothing;
  return html`<ul>${nodes.map((n) => renderNode(n, activeHref))}</ul>`;
};

import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';

/**
 * @param {RenderNode} node
 * @param {string | null} currentPath
 */
const renderNode = ({ label, href, children }, currentPath) => {
  const nested = children.length
    ? html`<ul>${children.map((n) => renderNode(n, currentPath))}</ul>`
    : nothing;
  const inner = href
    ? html`<a href="${href}" class="${href === currentPath ? 'active' : nothing}">${label}</a>`
    : html`<span class="nav-heading">${label}</span>`;
  return html`<li>${inner}${nested}</li>`;
};

/**
 * @param {RenderNode[]} nodes
 * @param {string | null} currentPath
 */
export const renderMenu = (nodes, currentPath = null) => {
  if (!nodes.length) return nothing;
  return html`<ul>${nodes.map((n) => renderNode(n, currentPath))}</ul>`;
};

import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';

const containsActive = (node, activeHref) =>
  node.href === activeHref || node.children.some(child => containsActive(child, activeHref));

const renderNode = ({ label, href, children }, activeHref, depth = 0) => {
  if (href) {
    return html`<li class="${href === activeHref ? 'active' : nothing}"><a href="${href}">${label}</a></li>`;
  }

  if (depth === 0) {
    return [
      html`<li class="nav-heading">${label}</li>`,
      children.map(child => renderNode(child, activeHref, depth + 1)),
    ];
  }

  const isOpen = activeHref ? containsActive({ href, children }, activeHref) : false;
  return html`<li>
    <details ?open="${isOpen}">
      <summary>${label}</summary>
      <ol>${children.map(child => renderNode(child, activeHref, depth + 1))}</ol>
    </details>
  </li>`;
};

/**
 * @param {RenderNode[]} nodes
 * @param {string | null} activeHref
 */
export const renderMenu = (nodes, activeHref = null) => {
  if (!nodes.length) return nothing;
  return html`<ol>${nodes.map(node => renderNode(node, activeHref, 0))}</ol>`;
};

import { visit } from 'unist-util-visit';
import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';

const extractText = (node) => {
  if (node.type === 'text') return node.value;
  if (node.children) return node.children.map(extractText).join('');
  return '';
};

export const tocPlugin = () => (tree, file) => {
  const roots = [];
  let currentH2 = null;

  visit(tree, 'element', (node) => {
    if (node.tagName !== 'h2' && node.tagName !== 'h3') return;
    const id = node.properties?.id;
    if (!id) return;
    const entry = { label: extractText(node), href: `#${id}`, children: [] };
    if (node.tagName === 'h2') {
      roots.push(entry);
      currentH2 = entry;
    } else if (currentH2) {
      currentH2.children.push(entry);
    }
  });

  file.data.toc = roots;
};

const renderNode = ({ label, href, children }) => {
  const nested = children.length ? html`<ul>${children.map(renderNode)}</ul>` : nothing;
  return html`<li><a href="${href}">${label}</a>${nested}</li>`;
};

export const renderToc = (nodes) => {
  if (!nodes.length) return nothing;
  return html`<b>On this page:</b><br><ul>${nodes.map(renderNode)}</ul>`;
};

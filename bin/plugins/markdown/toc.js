import { visit } from 'unist-util-visit';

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
  const nested = children.length ? `<ul>${children.map(renderNode).join('')}</ul>` : '';
  return `<li><a href="${href}">${label}</a>${nested}</li>`;
};

export const renderToc = (nodes) => {
  if (!nodes.length) return '';
  return `<ul>${nodes.map(renderNode).join('')}</ul>`;
};

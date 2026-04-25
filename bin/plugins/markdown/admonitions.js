import { visit } from 'unist-util-visit';

const TYPES = new Set(['note', 'tip', 'warning', 'danger', 'info']);

export const admonitionsPlugin = () => (tree) => {
  visit(tree, 'containerDirective', (node) => {
    if (!TYPES.has(node.name)) return;
    node.data = {
      hName: 'div',
      hProperties: { class: `admonition admonition-${node.name}` },
    };
    if (node.children[0]?.data?.directiveLabel) {
      node.children[0].data.hName = 'p';
      node.children[0].data.hProperties = { class: 'admonition-title' };
    }
  });
};

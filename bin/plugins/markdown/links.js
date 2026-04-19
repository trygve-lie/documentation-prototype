import { visit } from 'unist-util-visit';

const EXTERNAL = /^([a-z][a-z\d+\-.]*:|\/\/)/i;

export const linkRewritePlugin = () => (tree, file) => {
  const { base = '', extension = '.html' } = file.data;

  visit(tree, 'link', (node) => {
    const url = node.url;
    if (!url || url.startsWith('#') || EXTERNAL.test(url)) return;

    const [path, fragment] = url.split('#');
    const normalized = path.replace(/\.md$/, '').replace(/\/$/, '') + extension;
    node.url = fragment ? `${base}${normalized}#${fragment}` : `${base}${normalized}`;
  });
};

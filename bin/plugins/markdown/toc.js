/**
 * @typedef {{ label: string, href: string | null, children: RenderNode[] }} RenderNode
 */

/**
 * Converts a markdown-it token stream directly to a render tree.
 * h2 headings become roots; h3 headings nest under the preceding h2.
 *
 * @param {object[]} tokens
 * @returns {RenderNode[]}
 */
export const toRenderTree = (tokens) => {
  const roots = [];
  let currentH2 = null;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'heading_open') continue;
    const level = parseInt(tokens[i].tag.slice(1));
    if (level < 2 || level > 3) continue;
    const id = tokens[i].attrGet('id');
    const text = tokens[i + 1].children
      .filter((t) => t.type === 'text' || t.type === 'code_inline')
      .map((t) => t.content)
      .join('');
    if (!id) continue;
    const node = { label: text, href: `#${id}`, children: [] };
    if (level === 2) { roots.push(node); currentH2 = node; }
    else if (level === 3 && currentH2) { currentH2.children.push(node); }
  }
  return roots;
};

/**
 * Renders a single TOC node to HTML.
 *
 * @param {RenderNode} node
 * @returns {string}
 */
const renderNode = ({ label, href, children }) => {
  const nested = children.length
    ? `<ul>${children.map(renderNode).join('')}</ul>`
    : '';
  return `<li><a href="${href}">${label}</a>${nested}</li>`;
};

/**
 * Renders an array of render nodes to a TOC HTML string.
 *
 * @param {RenderNode[]} nodes
 * @returns {string}
 */
export const renderToc = (nodes) => {
  if (!nodes.length) return '';
  return `<ul>${nodes.map(renderNode).join('')}</ul>`;
};

/**
 * Converts a markdown-it token stream to a rendered TOC HTML string.
 *
 * @param {object[]} tokens
 * @returns {string}
 */
export const toc = (tokens) => renderToc(toRenderTree(tokens));

export default toc;

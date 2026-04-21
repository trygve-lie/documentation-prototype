/**
 * Flattens the render tree into an ordered list of linked nodes via depth-first traversal.
 *
 * @param {{ href: string | null, label: string, children: object[] }[]} nodes
 * @returns {{ href: string, label: string }[]}
 */
export const flattenTree = (nodes) => {
  const result = [];
  const visit = ({ href, label, children }) => {
    if (href) result.push({ href, label });
    children.forEach(visit);
  };
  nodes.forEach(visit);
  return result;
};

/**
 * Renders prev/next pagination HTML.
 *
 * @param {{ href: string, label: string } | null} prev
 * @param {{ href: string, label: string } | null} next
 * @returns {string}
 */
export const renderPagination = (prev, next) => {
  if (!prev && !next) return '';
  const prevHtml = prev
    ? `<a href="${prev.href}" class="pagination-prev">
        <span class="pagination-hint">Previous</span>
        <span class="pagination-title">${prev.label}</span>
      </a>`
    : '';
  const nextHtml = next
    ? `<a href="${next.href}" class="pagination-next">
        <span class="pagination-hint">Next</span>
        <span class="pagination-title">${next.label}</span>
      </a>`
    : '';
  return `<nav class="pagination" aria-label="Page navigation">${prevHtml}${nextHtml}</nav>`;
};

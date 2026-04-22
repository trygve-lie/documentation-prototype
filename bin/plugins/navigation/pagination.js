import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';


/**
 * @param {{ href: string, label: string } | null} prev
 * @param {{ href: string, label: string } | null} next
 */
export const renderPagination = (prev, next) => {
  if (!prev && !next) return nothing;
  return html`<nav class="pagination" aria-label="Page navigation">
    ${prev ? html`<a href="${prev.href}" class="pagination-prev">
      <span class="pagination-hint">Previous</span>
      <span class="pagination-title">${prev.label}</span>
    </a>` : nothing}
    ${next ? html`<a href="${next.href}" class="pagination-next">
      <span class="pagination-hint">Next</span>
      <span class="pagination-title">${next.label}</span>
    </a>` : nothing}
  </nav>`;
};

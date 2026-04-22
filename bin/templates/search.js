import { html } from '@lit-labs/ssr';
import { nothing } from 'lit';

const renderResults = (query, results) => {
  if (!query) return nothing;
  if (!results.length) return html`<p class="search-empty">No results for <strong>${query}</strong>.</p>`;
  return html`
    <p class="search-count">${results.length} result${results.length === 1 ? '' : 's'} for <strong>${query}</strong></p>
    <ol class="search-results">
      ${results.map(({ path, title }) => html`
        <li class="search-result">
          <a class="search-result-title" href="/${path}.html">${title || path}</a>
          <span class="search-result-path">${path}</span>
        </li>`)}
    </ol>`;
};

export default (query = '', results = []) => html`
  <div class="search-page">
    <h1>Search</h1>
    <form class="search-form" action="/search" method="get">
      <input class="search-input" type="search" name="q" value="${query}" placeholder="Search documentation…" autofocus autocomplete="off">
      <button class="search-button" type="submit">Search</button>
    </form>
    ${renderResults(query, results)}
  </div>`;

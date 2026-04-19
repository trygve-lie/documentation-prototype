import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import hljs from 'highlight.js/lib/core';
import html from 'highlight.js/lib/languages/xml';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import fp from 'fastify-plugin';

import toc from './toc.js';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('json', json);
hljs.registerLanguage('html', html);
hljs.registerLanguage('jsx', javascript);
hljs.registerLanguage('xml', html);
hljs.registerLanguage('svg', html);
hljs.registerLanguage('css', css);
hljs.registerLanguage('sh', bash);

const md = new MarkdownIt({
  html: true,
  highlight: (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre><code class="hljs language-${lang}">${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
    }
    return `<pre><code class="hljs">${md.utils.escapeHtml(str)}</code></pre>`;
  },
});

md.use(anchor);

export default fp(
  async (fastify, {} = {}) => {

    // NB: An arrow function will break use of 'this'
    fastify.decorateReply('mdHTML', function (markdown, template, sidebar = '') {
      const { data, content } = markdown;
      const tokens = md.parse(content, {});
      const aside = toc(tokens);
      const body = md.renderer.render(tokens, md.options, {});
      return this.type('text/html; charset=utf-8').send(template(body, data, sidebar, aside));
    });

    // NB: An arrow function will break use of 'this'
    fastify.decorateReply('mdRAW', function (markdown) {
      const { content } = markdown;
      return this.type('text/markdown; charset=utf-8').send(content);
    });
  },
  {
    fastify: '5',
    name: 'plugin-markdown',
  },
);

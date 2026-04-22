import { renderThunked, html } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import remarkStringify from 'remark-stringify';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';

import javascript from 'highlight.js/lib/languages/javascript';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';

import fp from 'fastify-plugin';
import { tocPlugin, renderToc } from './toc.js';
import { linkRewritePlugin } from './links.js';

const htmlProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(linkRewritePlugin)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSlug)
  .use(rehypeHighlight, {
    languages: {
      javascript, js: javascript, jsx: javascript,
      bash, shell: bash, sh: bash,
      json,
      html: xml, xml, svg: xml,
      css,
    },
  })
  .use(tocPlugin)
  .use(rehypeStringify);

const rawProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(linkRewritePlugin)
  .use(remarkStringify);

export default fp(
  async (fastify, {} = {}) => {

    // NB: An arrow function will break use of 'this'
    fastify.decorateReply('mdHTML', async function (markdown, template, sidebar = '', base = '', pagination = '') {
      const { data, content } = markdown;
      const vfile = { value: content, data: { base, extension: '.html' } };
      const result = await htmlProcessor.process(vfile);

      const body = unsafeHTML(result.toString());
      const aside = renderToc(result.data.toc ?? []);

      this.headers({
          "content-type": "text/html;charset=utf-8",
      });

      const page = template(body, data, sidebar, aside, pagination);

      return this.send(await collectResult(renderThunked(page, {
        deferHydration: false
      })));

      // return this.type('text/html; charset=utf-8').send(template(body, data, sidebar, aside, pagination));
    });

    // NB: An arrow function will break use of 'this'
    fastify.decorateReply('mdRAW', async function (markdown, base = '') {
      const { content } = markdown;
      const vfile = { value: content, data: { base, extension: '.md' } };
      const result = await rawProcessor.process(vfile);
      return this.type('text/markdown; charset=utf-8').send(String(result));
    });
  },
  {
    fastify: '5',
    name: 'plugin-markdown',
  },
);

import { renderThunked, html } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import remarkStringify from 'remark-stringify';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';
import remarkRehype from 'remark-rehype';
import remarkParse from 'remark-parse';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import remarkDirective from 'remark-directive';
import { unified } from 'unified';

import javascript from 'highlight.js/lib/languages/javascript';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import yaml from 'highlight.js/lib/languages/yaml';

import fp from 'fastify-plugin';

import { tocPlugin, renderToc } from './toc.js';
import { linkRewritePlugin } from './links.js';
import { admonitionsPlugin } from './admonitions.js';

const htmlProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(admonitionsPlugin)
  .use(linkRewritePlugin)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSlug)
  .use(rehypeHighlight, {
    languages: {
      javascript, js: javascript, jsx: javascript,
      bash, shell: bash, sh: bash,
      html: xml, xml, svg: xml,
      yaml, yml: yaml,
      json,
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
    fastify.decorateReply('mdHTML', async function (markdown, template, menu = '', base = '', pagination = '') {
      const { data, content } = markdown;
      const vfile = { value: content, data: { base, extension: '.html' } };
      const result = await htmlProcessor.process(vfile);

      const body = unsafeHTML(result.toString());
      const aside = renderToc(result.data.toc ?? []);
      const page = template(body, data, menu, aside, pagination);

      this.headers({
          "content-type": "text/html;charset=utf-8",
      });

      return this.send(await collectResult(renderThunked(page, {
        deferHydration: false
      })));
    });

    // NB: An arrow function will break use of 'this'
    fastify.decorateReply('mdRAW', async function (markdown, base = '') {
      const { content } = markdown;
      const vfile = { value: content, data: { base, extension: '.md' } };
      const result = await rawProcessor.process(vfile);

      this.headers({
          "content-type": "text/markdown; charset=utf-8",
      });

      return this.send(result.toString());
    });
  },
  {
    fastify: '5',
    name: 'plugin-markdown',
  },
);

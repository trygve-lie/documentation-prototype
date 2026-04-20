import { LRUCache } from 'lru-cache';
import fp from 'fastify-plugin';

const createCacheKey = (request) => {
  return `${request.protocol}://${request.host}${request.url}`;
};

export default fp(
  async (fastify, { enabled = true, exclude = [] } = {}) => {
    if (!enabled) return;

    const cache = new LRUCache({ max: 2000 });

    const isExcluded = (url) => exclude.some((prefix) => url.startsWith(prefix));

    fastify.addHook('onRequest', async (request, reply) => {
      if (isExcluded(request.url)) return;
      const key = createCacheKey(request);
      const cached = cache.get(key);
      if (cached) {
        request.log.debug(`cache hit: ${key}`);
        return reply
          .header('x-cache', 'HIT')
          .type(cached.contentType)
          .send(cached.payload);
      }
    });

    fastify.addHook('onSend', async (request, reply, payload) => {
      if (isExcluded(request.url)) return payload;
      reply.header('cache-control', 'public, no-cache');
      const key = createCacheKey(request);
      if (cache.has(key)) {
        return payload;
      }
      if (reply.statusCode === 200) {
        request.log.debug(`cache miss: ${key}`);
        reply.header('x-cache', 'MISS');
        cache.set(key, {
          contentType: reply.getHeader('content-type'),
          payload,
        });
      }
      return payload;
    });
  },
  {
    fastify: '5',
    name: 'plugin-caching',
  },
);

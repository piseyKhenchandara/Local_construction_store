'use strict';

/**
 * Edge gateway.
 *
 * One public address for the browser, one owner per path. Keeping the routing
 * table here means the frontend never learns about ports, and a service can be
 * replaced without touching web code.
 */

const http = require('node:http');

const DEFAULT_PORT = 4000;
const DEFAULT_TIMEOUT_MS = 10_000;
const HEALTH_TIMEOUT_MS = 2_000;
const DEFAULT_UPSTREAMS = {
  catalog: 'http://localhost:4001',
  order: 'http://localhost:4002',
  auth: 'http://localhost:4003',
};

const PORT = Number(process.env.PORT ?? DEFAULT_PORT);
const TIMEOUT_MS = Number(process.env.GATEWAY_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);

// Longest prefix wins, so order here is irrelevant but clarity is not.
const ROUTES = [
  { prefix: '/api/product', service: 'catalog', url: toUrl('CATALOG_SERVICE_URL', 'catalog') },
  { prefix: '/api/category', service: 'catalog', url: toUrl('CATALOG_SERVICE_URL', 'catalog') },
  { prefix: '/api/upload', service: 'catalog', url: toUrl('CATALOG_SERVICE_URL', 'catalog') },
  { prefix: '/api/order', service: 'order', url: toUrl('ORDER_SERVICE_URL', 'order') },
  { prefix: '/api/auth', service: 'auth', url: toUrl('AUTH_SERVICE_URL', 'auth') },
].sort((a, b) => b.prefix.length - a.prefix.length);

function toUrl(envName, service) {
  const raw = process.env[envName] ?? DEFAULT_UPSTREAMS[service];
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:') throw new Error('only http:// upstreams are supported');
    return url;
  } catch (error) {
    // Fail at startup: a gateway with a bad route table serves 502s forever.
    throw new Error(`Invalid ${envName} ("${raw}"): ${error.message}`);
  }
}

function log(level, message, fields = {}) {
  process.stdout.write(
    `${JSON.stringify({ level, time: new Date().toISOString(), message, ...fields })}\n`,
  );
}

function writeJson(res, status, payload) {
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
  });
  res.end(body);
}

function matchRoute(pathname) {
  return ROUTES.find(
    (route) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
  );
}

function proxy(req, res, route) {
  const headers = { ...req.headers };
  delete headers.host;
  headers['x-forwarded-for'] = req.socket.remoteAddress ?? '';
  headers['x-forwarded-proto'] = 'http';
  headers['x-forwarded-host'] = req.headers.host ?? '';

  const upstream = http.request(
    {
      hostname: route.url.hostname,
      port: route.url.port || 80,
      method: req.method,
      path: req.url,
      headers,
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers);
      upstreamRes.pipe(res);
    },
  );

  upstream.setTimeout(TIMEOUT_MS, () => {
    upstream.destroy(new Error(`no response within ${TIMEOUT_MS}ms`));
  });

  upstream.on('error', (error) => {
    log('error', 'upstream request failed', { service: route.service, error: error.message });
    writeJson(res, 502, {
      status: 'unavailable',
      service: route.service,
      message: 'Upstream service is unreachable',
    });
  });

  req.on('aborted', () => upstream.destroy());
  req.pipe(upstream);
}

async function health(res) {
  const services = [...new Map(ROUTES.map((route) => [route.service, route])).values()];
  const checks = await Promise.all(
    services.map(async ({ service, url }) => {
      const startedAt = Date.now();
      try {
        const response = await fetch(new URL('/api/health', url), {
          signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
        });
        return {
          service,
          status: response.ok ? 'up' : 'down',
          code: response.status,
          durationMs: Date.now() - startedAt,
        };
      } catch (error) {
        return {
          service,
          status: 'down',
          error: error.name,
          durationMs: Date.now() - startedAt,
        };
      }
    }),
  );

  const healthy = checks.every((check) => check.status === 'up');
  writeJson(res, healthy ? 200 : 503, {
    status: healthy ? 'ok' : 'degraded',
    services: checks,
  });
}

const server = http.createServer((req, res) => {
  const startedAt = Date.now();
  const pathname = new URL(req.url, 'http://gateway').pathname;
  const route = matchRoute(pathname);

  res.on('finish', () => {
    log('info', 'request', {
      method: req.method,
      path: pathname,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
      service: route?.service ?? 'gateway',
    });
  });

  if (req.method === 'GET' && pathname === '/health') {
    void health(res);
    return;
  }

  if (!route) {
    writeJson(res, 404, { status: 'not_found', message: 'No service owns this path' });
    return;
  }

  proxy(req, res, route);
});

server.on('clientError', (error, socket) => {
  log('warn', 'client error', { error: error.message });
  if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    log('info', 'shutting down', { signal });
    server.close(() => process.exit(0));
  });
}

server.listen(PORT, () => {
  log('info', 'gateway listening', {
    port: PORT,
    routes: ROUTES.map(({ prefix, service, url }) => ({ prefix, service, upstream: url.origin })),
  });
});

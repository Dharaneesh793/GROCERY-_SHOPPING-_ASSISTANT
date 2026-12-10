const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { GroceryStore, ValidationError, formatTextReceipt } = require('./lib/store');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    const maxBytes = 1024 * 1024; // 1 MB guard

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        reject(new ValidationError('Request payload is too large.', 413));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new ValidationError('Invalid JSON request body.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function serveStaticFile(res, publicDir, requestPath) {
  const safePath = requestPath === '/' ? '/index.html' : requestPath;
  const resolved = path.resolve(publicDir, '.' + safePath);
  if (!resolved.startsWith(path.resolve(publicDir))) {
    sendJson(res, 403, { error: 'Forbidden' });
    return true;
  }

  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    return false;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(resolved);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': content.length,
  });
  res.end(content);
  return true;
}

function createAppServer(options = {}) {
  const rootDir = __dirname;
  const dataFilePath = options.dataFilePath || path.join(rootDir, 'data', 'store.json');
  const publicDir = options.publicDir || path.join(rootDir, 'public');
  const store = new GroceryStore(dataFilePath);

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method.toUpperCase();

    try {
      if (pathname === '/api/health' && method === 'GET') {
        sendJson(res, 200, { status: 'ok', authRequired: false });
        return;
      }

      if (pathname === '/api/state' && method === 'GET') {
        sendJson(res, 200, store.getFullState());
        return;
      }

      if (pathname === '/api/products' && method === 'GET') {
        sendJson(res, 200, { products: store.getFullState().products });
        return;
      }

      if (pathname === '/api/products' && method === 'POST') {
        const body = await parseJsonBody(req);
        const product = store.addProduct(body);
        sendJson(res, 201, { product, state: store.getFullState() });
        return;
      }

      if (pathname === '/api/products/reset' && method === 'POST') {
        const state = store.resetDefaultCatalog();
        sendJson(res, 200, { state });
        return;
      }

      const productIdMatch = pathname.match(/^\/api\/products\/(\d+)$/);
      if (productIdMatch) {
        const id = Number(productIdMatch[1]);
        if (method === 'PUT' || method === 'PATCH') {
          const body = await parseJsonBody(req);
          const product = store.updateProduct(id, body);
          sendJson(res, 200, { product, state: store.getFullState() });
          return;
        }
        if (method === 'DELETE') {
          const removed = store.deleteProduct(id);
          sendJson(res, 200, { removed, state: store.getFullState() });
          return;
        }
      }

      if (pathname === '/api/cart/items' && method === 'POST') {
        const body = await parseJsonBody(req);
        const state = store.addToCart(body.productId, body.quantity ?? 1);
        sendJson(res, 200, { state });
        return;
      }

      const cartItemMatch = pathname.match(/^\/api\/cart\/items\/(\d+)$/);
      if (cartItemMatch) {
        const productId = Number(cartItemMatch[1]);
        if (method === 'PATCH' || method === 'PUT') {
          const body = await parseJsonBody(req);
          const state = store.updateCartQuantity(productId, body.quantity);
          sendJson(res, 200, { state });
          return;
        }
        if (method === 'DELETE') {
          const state = store.removeFromCart(productId);
          sendJson(res, 200, { state });
          return;
        }
      }

      if (pathname === '/api/cart' && method === 'DELETE') {
        const state = store.clearCart();
        sendJson(res, 200, { state });
        return;
      }

      if (pathname === '/api/cart/bundle' && method === 'POST') {
        const body = await parseJsonBody(req);
        const { listId, items, replaceCart } = body;
        let bundleItems = items;
        if (listId) {
          const full = store.getFullState();
          const list = full.savedLists.find((l) => l.id === listId);
          if (!list) {
            throw new ValidationError('Requested shopping list or bundle was not found.', 404);
          }
          bundleItems = list.items;
        }
        const result = store.applyBundleItems(bundleItems, Boolean(replaceCart));
        sendJson(res, 200, result);
        return;
      }

      if (pathname === '/api/lists' && method === 'POST') {
        const body = await parseJsonBody(req);
        const state = store.saveCurrentCartAsList(body.name, body.description);
        sendJson(res, 201, { state });
        return;
      }

      const listMatch = pathname.match(/^\/api\/lists\/([^/]+)$/);
      if (listMatch && method === 'DELETE') {
        const state = store.deleteSavedList(decodeURIComponent(listMatch[1]));
        sendJson(res, 200, { state });
        return;
      }

      if (pathname === '/api/checkout' && method === 'POST') {
        const body = await parseJsonBody(req);
        const result = store.checkout(body);
        sendJson(res, 201, result);
        return;
      }

      if (pathname === '/api/orders' && method === 'GET') {
        const full = store.getFullState();
        sendJson(res, 200, { orders: full.orders, summary: full.summary });
        return;
      }

      const orderTextMatch = pathname.match(/^\/api\/orders\/([^/]+)\/text$/);
      if (orderTextMatch && method === 'GET') {
        const receiptNo = decodeURIComponent(orderTextMatch[1]);
        const order = store.getOrder(receiptNo);
        const text = order.textReceipt || formatTextReceipt(order);
        res.writeHead(200, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `attachment; filename="${order.receiptNo}.txt"`,
          'Content-Length': Buffer.byteLength(text),
        });
        res.end(text);
        return;
      }

      const reorderMatch = pathname.match(/^\/api\/orders\/([^/]+)\/reorder$/);
      if (reorderMatch && method === 'POST') {
        const receiptNo = decodeURIComponent(reorderMatch[1]);
        const result = store.reorder(receiptNo);
        sendJson(res, 200, result);
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'API endpoint not found.' });
        return;
      }

      if (method === 'GET' || method === 'HEAD') {
        if (serveStaticFile(res, publicDir, pathname)) {
          return;
        }
        // Fallback to SPA entry
        if (serveStaticFile(res, publicDir, '/index.html')) {
          return;
        }
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      if (err instanceof ValidationError) {
        sendJson(res, err.statusCode || 400, { error: err.message });
        return;
      }
      console.error('Unhandled server error:', err);
      sendJson(res, 500, { error: 'Internal server error.' });
    }
  });

  server.store = store;
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`Grocery Shopping Assistant running at http://${host}:${port} (No login required)`);
  });
}

module.exports = { createAppServer };

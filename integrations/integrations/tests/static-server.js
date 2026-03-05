const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

const PORT = Number(process.env.PORT || 5173);
const ROOT = process.cwd();

const server = http.createServer((req, res) => {
  try {
    const url = (req.url || '/').split('?')[0] || '/';
    let filePath = path.join(ROOT, url.replace(/^\/+/, ''));
    if (url === '/') filePath = path.join(ROOT, 'integrations/tests/fixtures/index.html');
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    fs.createReadStream(filePath).on('error', () => {
      res.statusCode = 500;
      res.end('err');
    }).pipe(res);
  } catch {
    res.statusCode = 500;
    res.end('err');
  }
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`static server on http://localhost:${PORT}`);
});



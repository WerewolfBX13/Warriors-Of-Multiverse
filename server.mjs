import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
};

function resolveSafeFile(urlPath) {
  let cleanPath = decodeURIComponent(urlPath.split('?')[0] || '/');
  if (cleanPath === '/' || cleanPath === '/index.html') {
    return path.join(__dirname, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  }

  const normalized = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
  const rel = normalized.replace(/^[/\\]+/, '');

  const candidates = [
    path.join(__dirname, rel),
    path.join(__dirname, 'Warriors_Of_Multiverse', rel),
  ];

  if (rel === 'three.min.js') {
    candidates.push(path.join(__dirname, 'node_modules', 'three', 'build', 'three.min.js'));
  }

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(__dirname)) continue;
    try {
      const stat = fs.statSync(resolved);
      if (stat.isFile()) return resolved;
    } catch {
      // try next candidate
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const filePath = resolveSafeFile(req.url || '/');
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Warriors Of Multiverse dev server running on http://0.0.0.0:${PORT}`);
});

/**
 * Мінімальний статичний сервер без залежностей (для тестів і локального перегляду).
 * Поводиться як GitHub Pages: віддає файли з кореня репозиторію, "/" -> index.html.
 *
 *   node scripts/serve.js            -> http://localhost:4173
 *   PORT=8080 node scripts/serve.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 4173;

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let filePath = path.join(ROOT, urlPath);

    // Не випускаємо запити за межі репозиторію та не віддаємо службові теки.
    if (!filePath.startsWith(ROOT) || /[\\/](node_modules|\.git)([\\/]|$)/.test(filePath)) {
        res.writeHead(403).end('Forbidden');
        return;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
            return;
        }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(filePath)] || 'application/octet-stream' });
        res.end(data);
    });
}).listen(PORT, () => {
    console.log(`English Practice: http://localhost:${PORT}`);
});
